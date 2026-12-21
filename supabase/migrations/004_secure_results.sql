-- O organizador não pode consultar atribuições nem hashes.
REVOKE SELECT ON public.participants FROM authenticated;

GRANT SELECT (id, draw_id, name, created_at)
ON public.participants TO authenticated;

-- Concluir sorteio atomicamente.
CREATE OR REPLACE FUNCTION public.complete_draw(
    p_draw_id UUID,
    p_assignments JSONB
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_owner_id UUID;
    v_status TEXT;
    v_count INTEGER;
BEGIN
    SELECT owner_id, status
    INTO v_owner_id, v_status
    FROM public.draws
    WHERE id = p_draw_id
    FOR UPDATE;

    IF NOT FOUND OR v_owner_id <> (SELECT auth.uid()) THEN
        RAISE EXCEPTION 'Sorteio não encontrado ou acesso negado';
    END IF;

    IF v_status <> 'draft' THEN
        RAISE EXCEPTION 'Sorteio não está em preparação';
    END IF;

    IF jsonb_typeof(p_assignments) <> 'array' THEN
        RAISE EXCEPTION 'Atribuições inválidas';
    END IF;

    SELECT count(*)
    INTO v_count
    FROM public.participants
    WHERE draw_id = p_draw_id;

    IF v_count < 2 OR v_count > 32
       OR jsonb_array_length(p_assignments) <> v_count THEN
        RAISE EXCEPTION 'Quantidade de participantes inválida';
    END IF;

    -- Cada participante deve aparecer uma única vez.
    IF (
        SELECT count(DISTINCT x.participant_id)
        FROM jsonb_to_recordset(p_assignments) AS x(
            participant_id UUID,
            assigned_participant_id UUID,
            access_token_hash TEXT
        )
    ) <> v_count THEN
        RAISE EXCEPTION 'Participantes duplicados ou ausentes';
    END IF;

    -- Todos os participantes e destinatários devem pertencer ao sorteio.
    IF EXISTS (
        SELECT 1
        FROM jsonb_to_recordset(p_assignments) AS x(
            participant_id UUID,
            assigned_participant_id UUID,
            access_token_hash TEXT
        )
        LEFT JOIN public.participants p
            ON p.id = x.participant_id AND p.draw_id = p_draw_id
        LEFT JOIN public.participants target
            ON target.id = x.assigned_participant_id
            AND target.draw_id = p_draw_id
        WHERE p.id IS NULL
           OR target.id IS NULL
           OR x.participant_id = x.assigned_participant_id
           OR x.access_token_hash IS NULL
           OR x.access_token_hash = ''
    ) THEN
        RAISE EXCEPTION 'Atribuição inválida';
    END IF;

    -- Cada destinatário deve aparecer uma única vez.
    IF (
        SELECT count(DISTINCT x.assigned_participant_id)
        FROM jsonb_to_recordset(p_assignments) AS x(
            participant_id UUID,
            assigned_participant_id UUID,
            access_token_hash TEXT
        )
    ) <> v_count THEN
        RAISE EXCEPTION 'Distribuição não é bijetiva';
    END IF;

    -- Validar restrições fixas e proibidas.
    IF EXISTS (
        SELECT 1
        FROM jsonb_to_recordset(p_assignments) AS x(
            participant_id UUID,
            assigned_participant_id UUID,
            access_token_hash TEXT
        )
        JOIN public.draw_restrictions r
            ON r.draw_id = p_draw_id
            AND r.participant_id = x.participant_id
        WHERE
            (r.type = 'fixed'
                AND r.target_participant_id <> x.assigned_participant_id)
            OR
            (r.type = 'forbidden'
                AND r.target_participant_id = x.assigned_participant_id)
    ) THEN
        RAISE EXCEPTION 'Restrições não respeitadas';
    END IF;

    UPDATE public.participants p
    SET
        assigned_participant_id = x.assigned_participant_id,
        access_token_hash = x.access_token_hash
    FROM jsonb_to_recordset(p_assignments) AS x(
        participant_id UUID,
        assigned_participant_id UUID,
        access_token_hash TEXT
    )
    WHERE p.id = x.participant_id
      AND p.draw_id = p_draw_id;

    UPDATE public.draws
    SET status = 'completed',
        completed_at = now()
    WHERE id = p_draw_id;
END;
$$;

-- Somente usuários autenticados podem concluir seus sorteios.
REVOKE ALL ON FUNCTION public.complete_draw(UUID, JSONB)
FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.complete_draw(UUID, JSONB)
TO authenticated;

-- Consulta pública de resultado: retorna somente o nome sorteado.
CREATE OR REPLACE FUNCTION public.get_draw_result(p_token_hash TEXT)
RETURNS TABLE (recipient_name TEXT)
LANGUAGE SQL
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT target.name
    FROM public.participants participant
    JOIN public.draws draw
        ON draw.id = participant.draw_id
    JOIN public.participants target
        ON target.id = participant.assigned_participant_id
       AND target.draw_id = participant.draw_id
    WHERE participant.access_token_hash = p_token_hash
      AND draw.status = 'completed'
    LIMIT 1;
$$;

REVOKE ALL ON FUNCTION public.get_draw_result(TEXT)
FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.get_draw_result(TEXT)
TO anon, authenticated;

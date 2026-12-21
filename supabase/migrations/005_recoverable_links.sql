ALTER TABLE public.participants
ADD COLUMN access_token_encrypted TEXT;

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
  v_participant_count INTEGER;
  v_assignment_count INTEGER;
BEGIN
  SELECT d.owner_id, d.status
  INTO v_owner_id, v_status
  FROM public.draws AS d
  WHERE d.id = p_draw_id
  FOR UPDATE;

  IF v_owner_id IS NULL OR v_owner_id <> auth.uid() THEN
    RAISE EXCEPTION 'Sorteio não encontrado ou acesso não autorizado.';
  END IF;

  IF v_status <> 'draft' THEN
    RAISE EXCEPTION 'Este sorteio não pode mais ser concluído.';
  END IF;

  IF p_assignments IS NULL OR pg_catalog.jsonb_typeof(p_assignments) <> 'array' THEN
    RAISE EXCEPTION 'Distribuição inválida.';
  END IF;

  SELECT pg_catalog.count(*)
  INTO v_participant_count
  FROM public.participants AS p
  WHERE p.draw_id = p_draw_id;

  SELECT pg_catalog.count(*)
  INTO v_assignment_count
  FROM pg_catalog.jsonb_to_recordset(p_assignments) AS a(
    participant_id UUID,
    assigned_participant_id UUID,
    access_token_hash TEXT,
    access_token_encrypted TEXT
  );

  IF v_participant_count < 2 OR v_participant_count > 32
     OR v_assignment_count <> v_participant_count THEN
    RAISE EXCEPTION 'Quantidade de participantes inválida.';
  END IF;

  IF (
    SELECT pg_catalog.count(DISTINCT a.participant_id)
    FROM pg_catalog.jsonb_to_recordset(p_assignments) AS a(
      participant_id UUID,
      assigned_participant_id UUID,
      access_token_hash TEXT,
      access_token_encrypted TEXT
    )
  ) <> v_assignment_count THEN
    RAISE EXCEPTION 'Participantes duplicados na distribuição.';
  END IF;

  IF (
    SELECT pg_catalog.count(DISTINCT a.assigned_participant_id)
    FROM pg_catalog.jsonb_to_recordset(p_assignments) AS a(
      participant_id UUID,
      assigned_participant_id UUID,
      access_token_hash TEXT,
      access_token_encrypted TEXT
    )
  ) <> v_assignment_count THEN
    RAISE EXCEPTION 'Destinatários duplicados na distribuição.';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM pg_catalog.jsonb_to_recordset(p_assignments) AS a(
      participant_id UUID,
      assigned_participant_id UUID,
      access_token_hash TEXT,
      access_token_encrypted TEXT
    )
    LEFT JOIN public.participants AS p
      ON p.id = a.participant_id
      AND p.draw_id = p_draw_id
    LEFT JOIN public.participants AS target
      ON target.id = a.assigned_participant_id
      AND target.draw_id = p_draw_id
    WHERE p.id IS NULL
      OR target.id IS NULL
      OR a.participant_id = a.assigned_participant_id
      OR a.access_token_hash IS NULL
      OR a.access_token_hash = ''
      OR a.access_token_encrypted IS NULL
      OR a.access_token_encrypted = ''
  ) THEN
    RAISE EXCEPTION 'Existem dados inválidos na distribuição.';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM public.draw_restrictions AS r
    JOIN pg_catalog.jsonb_to_recordset(p_assignments) AS a(
      participant_id UUID,
      assigned_participant_id UUID,
      access_token_hash TEXT,
      access_token_encrypted TEXT
    ) ON a.participant_id = r.participant_id
    WHERE r.draw_id = p_draw_id
      AND (
        (r.type = 'fixed' AND a.assigned_participant_id <> r.target_participant_id)
        OR
        (r.type = 'forbidden' AND a.assigned_participant_id = r.target_participant_id)
      )
  ) THEN
    RAISE EXCEPTION 'A distribuição viola uma restrição do sorteio.';
  END IF;

  UPDATE public.participants AS p
  SET
    assigned_participant_id = a.assigned_participant_id,
    access_token_hash = a.access_token_hash,
    access_token_encrypted = a.access_token_encrypted
  FROM pg_catalog.jsonb_to_recordset(p_assignments) AS a(
    participant_id UUID,
    assigned_participant_id UUID,
    access_token_hash TEXT,
    access_token_encrypted TEXT
  )
  WHERE p.id = a.participant_id
    AND p.draw_id = p_draw_id;

  UPDATE public.draws
  SET
    status = 'completed',
    completed_at = pg_catalog.now()
  WHERE id = p_draw_id;
END;
$$;

REVOKE ALL ON FUNCTION public.complete_draw(UUID, JSONB) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.complete_draw(UUID, JSONB) TO authenticated;

CREATE OR REPLACE FUNCTION public.get_draw_links(p_draw_id UUID)
RETURNS TABLE (
  participant_id UUID,
  participant_name TEXT,
  access_token_encrypted TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF auth.uid() IS NULL OR NOT EXISTS (
    SELECT 1
    FROM public.draws AS d
    WHERE d.id = p_draw_id
      AND d.owner_id = auth.uid()
      AND d.status = 'completed'
  ) THEN
    RAISE EXCEPTION 'Sorteio não encontrado ou acesso não autorizado.';
  END IF;

  RETURN QUERY
  SELECT
    p.id,
    p.name,
    p.access_token_encrypted
  FROM public.participants AS p
  WHERE p.draw_id = p_draw_id
  ORDER BY p.created_at, p.id;
END;
$$;

REVOKE ALL ON FUNCTION public.get_draw_links(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_draw_links(UUID) TO authenticated;

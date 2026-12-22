-- Reabre o mesmo sorteio e remove a distribuição anterior na mesma transação.
CREATE OR REPLACE FUNCTION public.reopen_draw(p_draw_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_owner_id UUID;
  v_status TEXT;
BEGIN
  SELECT d.owner_id, d.status INTO v_owner_id, v_status
  FROM public.draws AS d
  WHERE d.id = p_draw_id
  FOR UPDATE;

  IF auth.uid() IS NULL OR v_owner_id IS NULL OR v_owner_id <> auth.uid() THEN
    RAISE EXCEPTION 'Sorteio não encontrado ou acesso não autorizado.';
  END IF;
  IF v_status <> 'completed' THEN
    RAISE EXCEPTION 'Somente sorteios concluídos podem ser reabertos.';
  END IF;

  UPDATE public.participants
  SET assigned_participant_id = NULL,
      access_token_hash = NULL,
      access_token_encrypted = NULL
  WHERE draw_id = p_draw_id;

  UPDATE public.draws
  SET status = 'draft', completed_at = NULL
  WHERE id = p_draw_id;
END;
$$;

REVOKE ALL ON FUNCTION public.reopen_draw(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.reopen_draw(UUID) TO authenticated;

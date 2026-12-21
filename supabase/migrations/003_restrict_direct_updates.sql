-- Sorteios: organizadores podem alterar somente o nome.
REVOKE UPDATE ON public.draws FROM authenticated;
GRANT UPDATE (name) ON public.draws TO authenticated;

-- Participantes: organizadores podem alterar somente o nome.
REVOKE UPDATE ON public.participants FROM authenticated;
GRANT UPDATE (name) ON public.participants TO authenticated;

-- Restrições: alterações devem ocorrer por exclusão e criação.
REVOKE UPDATE ON public.draw_restrictions FROM authenticated;

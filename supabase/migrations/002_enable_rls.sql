-- Habilitar RLS
ALTER TABLE public.draws ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.draw_restrictions ENABLE ROW LEVEL SECURITY;

-- Sorteios: cada usuário acessa somente os próprios
CREATE POLICY "Owners can view their draws"
ON public.draws
FOR SELECT
TO authenticated
USING (owner_id = (SELECT auth.uid()));

CREATE POLICY "Owners can create their draws"
ON public.draws
FOR INSERT
TO authenticated
WITH CHECK (owner_id = (SELECT auth.uid()));

CREATE POLICY "Owners can update their draft draws"
ON public.draws
FOR UPDATE
TO authenticated
USING (
    owner_id = (SELECT auth.uid())
    AND status = 'draft'
)
WITH CHECK (
    owner_id = (SELECT auth.uid())
);

CREATE POLICY "Owners can delete their draft draws"
ON public.draws
FOR DELETE
TO authenticated
USING (
    owner_id = (SELECT auth.uid())
    AND status = 'draft'
);

-- Participantes: acesso somente aos sorteios do proprietário
CREATE POLICY "Owners can view their participants"
ON public.participants
FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.draws
        WHERE draws.id = participants.draw_id
        AND draws.owner_id = (SELECT auth.uid())
    )
);

CREATE POLICY "Owners can insert participants in draft draws"
ON public.participants
FOR INSERT
TO authenticated
WITH CHECK (
    assigned_participant_id IS NULL
    AND access_token_hash IS NULL
    AND EXISTS (
        SELECT 1
        FROM public.draws
        WHERE draws.id = participants.draw_id
        AND draws.owner_id = (SELECT auth.uid())
        AND draws.status = 'draft'
    )
);

CREATE POLICY "Owners can update participants in draft draws"
ON public.participants
FOR UPDATE
TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.draws
        WHERE draws.id = participants.draw_id
        AND draws.owner_id = (SELECT auth.uid())
        AND draws.status = 'draft'
    )
)
WITH CHECK (
    EXISTS (
        SELECT 1
        FROM public.draws
        WHERE draws.id = participants.draw_id
        AND draws.owner_id = (SELECT auth.uid())
        AND draws.status = 'draft'
    )
);

CREATE POLICY "Owners can delete participants in draft draws"
ON public.participants
FOR DELETE
TO authenticated
USING (
    assigned_participant_id IS NULL
    AND access_token_hash IS NULL
    AND EXISTS (
        SELECT 1
        FROM public.draws
        WHERE draws.id = participants.draw_id
        AND draws.owner_id = (SELECT auth.uid())
        AND draws.status = 'draft'
    )
);

-- Restrições: acesso somente aos sorteios do proprietário
CREATE POLICY "Owners can view their restrictions"
ON public.draw_restrictions
FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.draws
        WHERE draws.id = draw_restrictions.draw_id
        AND draws.owner_id = (SELECT auth.uid())
    )
);

CREATE POLICY "Owners can insert restrictions in draft draws"
ON public.draw_restrictions
FOR INSERT
TO authenticated
WITH CHECK (
    EXISTS (
        SELECT 1
        FROM public.draws
        WHERE draws.id = draw_restrictions.draw_id
        AND draws.owner_id = (SELECT auth.uid())
        AND draws.status = 'draft'
    )
);

CREATE POLICY "Owners can update restrictions in draft draws"
ON public.draw_restrictions
FOR UPDATE
TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.draws
        WHERE draws.id = draw_restrictions.draw_id
        AND draws.owner_id = (SELECT auth.uid())
        AND draws.status = 'draft'
    )
)
WITH CHECK (
    EXISTS (
        SELECT 1
        FROM public.draws
        WHERE draws.id = draw_restrictions.draw_id
        AND draws.owner_id = (SELECT auth.uid())
        AND draws.status = 'draft'
    )
);

CREATE POLICY "Owners can delete restrictions in draft draws"
ON public.draw_restrictions
FOR DELETE
TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.draws
        WHERE draws.id = draw_restrictions.draw_id
        AND draws.owner_id = (SELECT auth.uid())
        AND draws.status = 'draft'
    )
);

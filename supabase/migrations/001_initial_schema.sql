-- Sorteios
CREATE TABLE public.draws (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL CHECK (length(trim(name)) > 0),
    status TEXT NOT NULL DEFAULT 'draft'
        CHECK (status IN ('draft', 'completed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    completed_at TIMESTAMPTZ,

    UNIQUE (id),

    CHECK (
        (status = 'draft' AND completed_at IS NULL)
        OR
        (status = 'completed' AND completed_at IS NOT NULL)
    )
);

-- Participantes
CREATE TABLE public.participants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    draw_id UUID NOT NULL REFERENCES public.draws(id) ON DELETE CASCADE,
    name TEXT NOT NULL CHECK (length(trim(name)) > 0),
    assigned_participant_id UUID,
    access_token_hash TEXT UNIQUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    UNIQUE (draw_id, id),
    UNIQUE (draw_id, assigned_participant_id),

    CHECK (
        assigned_participant_id IS NULL
        OR assigned_participant_id <> id
    ),

    FOREIGN KEY (draw_id, assigned_participant_id)
        REFERENCES public.participants(draw_id, id)
);

-- Restrições
CREATE TABLE public.draw_restrictions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    draw_id UUID NOT NULL REFERENCES public.draws(id) ON DELETE CASCADE,
    participant_id UUID NOT NULL,
    target_participant_id UUID NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('forbidden', 'fixed')),

    CHECK (participant_id <> target_participant_id),

    UNIQUE (draw_id, participant_id, target_participant_id, type),

    FOREIGN KEY (draw_id, participant_id)
        REFERENCES public.participants(draw_id, id)
        ON DELETE CASCADE,

    FOREIGN KEY (draw_id, target_participant_id)
        REFERENCES public.participants(draw_id, id)
        ON DELETE CASCADE
);

-- Apenas uma atribuição fixa por participante
CREATE UNIQUE INDEX one_fixed_restriction_per_participant
ON public.draw_restrictions(draw_id, participant_id)
WHERE type = 'fixed';

-- Índices auxiliares
CREATE INDEX idx_draws_owner ON public.draws(owner_id);
CREATE INDEX idx_participants_draw ON public.participants(draw_id);
CREATE INDEX idx_restrictions_draw ON public.draw_restrictions(draw_id);

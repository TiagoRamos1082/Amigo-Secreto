import type { DrawDraft } from "./draft";

export type LocalDraw = { id: string; draft: DrawDraft };
export type LocalWorkspace = { version: 1; draws: readonly LocalDraw[] };

export const emptyWorkspace: LocalWorkspace = { version: 1, draws: [] };

export function createLocalDraw(
  workspace: LocalWorkspace,
  id: string,
  name: string,
): LocalWorkspace | null {
  const trimmed = name.trim();
  if (!trimmed || !id || workspace.draws.some((draw) => draw.id === id)) return null;
  return {
    ...workspace,
    draws: [
      ...workspace.draws,
      {
        id,
        draft: { name: trimmed, status: "draft", participants: [], restrictions: [] },
      },
    ],
  };
}

export function updateLocalDraw(
  workspace: LocalWorkspace,
  id: string,
  draft: DrawDraft,
  expected?: DrawDraft,
): LocalWorkspace | null {
  const current = workspace.draws.find((draw) => draw.id === id);
  if (!current || current.draft.status === "completed") return null;
  if (expected && JSON.stringify(current.draft) !== JSON.stringify(expected)) return null;
  return {
    ...workspace,
    draws: workspace.draws.map((draw) => (draw.id === id ? { ...draw, draft } : draw)),
  };
}

export function deleteLocalDraw(workspace: LocalWorkspace, id: string): LocalWorkspace | null {
  const draw = workspace.draws.find((item) => item.id === id);
  if (!draw) return null;
  return { ...workspace, draws: workspace.draws.filter((item) => item.id !== id) };
}

export function reopenLocalDraw(
  workspace: LocalWorkspace,
  id: string,
  expected: DrawDraft,
): LocalWorkspace | null {
  const current = workspace.draws.find((draw) => draw.id === id);
  if (
    !current ||
    current.draft.status !== "completed" ||
    JSON.stringify(current.draft) !== JSON.stringify(expected)
  )
    return null;
  return {
    ...workspace,
    draws: workspace.draws.map((draw) =>
      draw.id === id ? { ...draw, draft: { ...draw.draft, status: "draft" } } : draw,
    ),
  };
}

/** Rejects incomplete or incompatible saved data instead of overwriting it. */
export function parseWorkspace(raw: string | null): LocalWorkspace | null {
  if (raw === null) return emptyWorkspace;
  try {
    const value: unknown = JSON.parse(raw);
    if (
      !value ||
      typeof value !== "object" ||
      !("version" in value) ||
      value.version !== 1 ||
      !("draws" in value) ||
      !Array.isArray(value.draws)
    )
      return null;
    const drawIds = new Set<string>();
    for (const draw of value.draws) {
      if (
        !draw ||
        typeof draw.id !== "string" ||
        !draw.id ||
        drawIds.has(draw.id) ||
        !draw.draft ||
        typeof draw.draft.name !== "string" ||
        !draw.draft.name.trim() ||
        !["draft", "completed"].includes(draw.draft.status) ||
        !Array.isArray(draw.draft.participants) ||
        draw.draft.participants.length > 32 ||
        !Array.isArray(draw.draft.restrictions)
      )
        return null;
      drawIds.add(draw.id);
      const participantIds = new Set<string>();
      for (const participant of draw.draft.participants) {
        if (
          !participant ||
          typeof participant.id !== "string" ||
          !participant.id ||
          participantIds.has(participant.id) ||
          typeof participant.name !== "string" ||
          !participant.name.trim()
        )
          return null;
        participantIds.add(participant.id);
      }
      for (const rule of draw.draft.restrictions) {
        if (
          !rule ||
          !["forbidden", "fixed"].includes(rule.type) ||
          !participantIds.has(rule.participantId) ||
          !participantIds.has(rule.targetId) ||
          rule.participantId === rule.targetId
        )
          return null;
      }
    }
    return value as LocalWorkspace;
  } catch {
    return null;
  }
}

export function localDrawHref(id: string): string {
  return `/preview/espaco-local/editar?id=${encodeURIComponent(id)}`;
}

import type { Participant } from "./draft";

export type DemoLink = { id: string; name: string; url: string };

/** Display-only examples. These addresses do not open participant results. */
export function makeDemoLinks(participants: readonly Participant[]): DemoLink[] {
  return participants.map((participant, index) => ({
    id: participant.id,
    name: participant.name,
    url: `https://example.com/s/participante-${index + 1}`,
  }));
}

export function formatDemoLinks(links: readonly DemoLink[]): string {
  return links.map(({ name, url }) => `${name}: ${url}`).join("\n");
}

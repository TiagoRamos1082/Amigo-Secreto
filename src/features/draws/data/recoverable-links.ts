import "server-only";
import { getDraw } from "./draws";
import { decryptToken } from "./token-crypto";
import { getSiteUrl } from "./site-url";
import type { CompletionLink } from "../domain/completion-state";

export async function getRecoverableDrawLinks(id: string): Promise<CompletionLink[]> {
  const { client, draw } = await getDraw(id);

  if (!draw || draw.status !== "completed") {
    return [];
  }

  const { data, error } = await client.rpc("get_draw_links", {
    p_draw_id: id,
  });

  if (error || !data) {
    throw new Error("Não foi possível recuperar os links deste sorteio.");
  }

  const siteUrl = getSiteUrl();

  const rows = data as {
    participant_id: string;
    participant_name: string;
    access_token_encrypted: string | null;
  }[];

  return rows.map((row) => {
    if (!row.access_token_encrypted) {
      throw new Error("Um dos links deste sorteio não pode ser recuperado.");
    }

    const token = decryptToken(row.access_token_encrypted);

    return {
      id: row.participant_id,
      name: row.participant_name,
      url: new URL(`/s/${token}`, siteUrl).toString(),
    };
  });
}

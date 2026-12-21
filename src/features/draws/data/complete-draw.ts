"use server";

import { createHash, randomBytes, randomInt } from "node:crypto";
import { revalidatePath } from "next/cache";
import { getDraw } from "./draws";
import { encryptToken } from "./token-crypto";
import { getSiteUrl } from "./site-url";
import { drawRandomLottery } from "@/features/lottery/random-draw";
import type { LotteryRestriction } from "@/features/lottery/assign";
import type { CompletionState } from "../domain/completion-state";

const initialState: CompletionState = {
  message: "",
  links: [],
};

export async function completeDraw(
  _previousState: CompletionState,
  formData: FormData,
): Promise<CompletionState> {
  const id = String(formData.get("drawId") ?? "");

  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
    return { ...initialState, message: "Identificador do sorteio inválido." };
  }

  const { client, draw } = await getDraw(id);

  if (!draw || draw.status !== "draft") {
    return { ...initialState, message: "Este sorteio não está disponível para conclusão." };
  }

  try {
    const [people, rules] = await Promise.all([
      client.from("participants").select("id, name").eq("draw_id", id).order("created_at"),
      client
        .from("draw_restrictions")
        .select("participant_id, target_participant_id, type")
        .eq("draw_id", id),
    ]);

    if (people.error || rules.error) {
      return { ...initialState, message: "Não foi possível carregar os dados do sorteio." };
    }

    const participants = people.data ?? [];

    if (participants.length < 2 || participants.length > 32) {
      return { ...initialState, message: "O sorteio precisa ter entre 2 e 32 participantes." };
    }

    const restrictions: LotteryRestriction[] = (rules.data ?? []).map((rule) => ({
      participantId: rule.participant_id,
      targetId: rule.target_participant_id,
      type: rule.type as "fixed" | "forbidden",
    }));

    const result = drawRandomLottery(
      {
        participantIds: participants.map((person) => person.id),
        restrictions,
      },
      () => randomInt(0, 2 ** 32) / 2 ** 32,
    );

    if (result.status !== "success") {
      const message =
        result.status === "invalid"
          ? result.reason
          : result.status === "unsatisfiable"
            ? "Não existe uma distribuição válida para estas regras."
            : "Não foi possível encontrar uma distribuição dentro do limite de tentativas.";

      return { ...initialState, message };
    }

    const siteUrl = getSiteUrl();
    const names = new Map(participants.map((person) => [person.id, person.name]));

    const assignments = result.assignments.map((assignment) => {
      const token = randomBytes(32).toString("base64url");

      return {
        participant_id: assignment.participantId,
        assigned_participant_id: assignment.targetId,
        access_token_hash: createHash("sha256").update(token).digest("hex"),
        access_token_encrypted: encryptToken(token),
        url: new URL(`/s/${token}`, siteUrl).toString(),
      };
    });

    const { error } = await client.rpc("complete_draw", {
      p_draw_id: id,
      p_assignments: assignments.map(
        ({
          participant_id,
          assigned_participant_id,
          access_token_hash,
          access_token_encrypted,
        }) => ({
          participant_id,
          assigned_participant_id,
          access_token_hash,
          access_token_encrypted,
        }),
      ),
    });

    if (error) {
      return {
        ...initialState,
        message: "Não foi possível concluir o sorteio. Nenhuma distribuição foi confirmada.",
      };
    }

    revalidatePath("/dashboard");

    return {
      message: "Sorteio concluído! Entregue cada link somente ao participante correspondente.",
      links: assignments.map((assignment) => ({
        id: assignment.participant_id,
        name: names.get(assignment.participant_id) ?? "Participante",
        url: assignment.url,
      })),
    };
  } catch {
    return {
      ...initialState,
      message: "Ocorreu um erro ao concluir o sorteio. Confira a configuração do servidor.",
    };
  }
}

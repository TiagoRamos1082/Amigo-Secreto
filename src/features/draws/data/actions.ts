"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { drawClient, getDraw } from "./draws";
import { checkDraft } from "../domain/check-draft";

function value(form: FormData, key: string) {
  return String(form.get(key) ?? "").trim();
}

function drawError(id: string, message: string): never {
  redirect(`/sorteios/${encodeURIComponent(id)}?erro=${encodeURIComponent(message)}`);
}

async function draftClient(id: string) {
  const { client, draw } = await getDraw(id);
  if (!draw || draw.status !== "draft") drawError(id, "Sorteio indisponível para edição.");
  return client;
}

function refresh(id: string) {
  revalidatePath("/dashboard");
  revalidatePath(`/sorteios/${id}`);
  redirect(`/sorteios/${id}`);
}

export async function createDraw(form: FormData) {
  const { client, user } = await drawClient();
  const name = value(form, "name");
  const requestId = value(form, "requestId");
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(requestId))
    redirect("/dashboard?erro=Atualize%20a%20p%C3%A1gina%20e%20tente%20novamente.");
  if (!name || name.length > 120)
    redirect("/dashboard?erro=Informe%20um%20nome%20de%20at%C3%A9%20120%20caracteres.");
  const { data, error } = await client
    .from("draws")
    .insert({ id: requestId, name, owner_id: user.id })
    .select("id")
    .single();
  if (error?.code === "23505") {
    const { data: existing } = await client
      .from("draws")
      .select("id")
      .eq("id", requestId)
      .eq("owner_id", user.id)
      .maybeSingle();
    if (existing) redirect(`/sorteios/${existing.id}`);
  }
  if (error || !data)
    redirect("/dashboard?erro=N%C3%A3o%20foi%20poss%C3%ADvel%20criar%20o%20sorteio.");
  revalidatePath("/dashboard");
  redirect(`/sorteios/${data.id}`);
}

export async function deleteDraw(id: string) {
  const { client, draw } = await getDraw(id);
  if (!draw) {
    redirect("/dashboard?erro=Sorteio%20indispon%C3%ADvel.");
  }
  const { data, error } = await client
    .from("draws")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();
  if (error || !data) {
    redirect("/dashboard?erro=N%C3%A3o%20foi%20poss%C3%ADvel%20excluir%20o%20sorteio.");
  }
  revalidatePath("/dashboard");
  revalidatePath(`/sorteios/${id}`);
  redirect("/dashboard");
}

export async function reopenDraw(id: string) {
  const { client, draw } = await getDraw(id);
  if (!draw || draw.status !== "completed") drawError(id, "Sorteio indisponível para reabertura.");
  const { error } = await client.rpc("reopen_draw", { p_draw_id: id });
  if (error) drawError(id, "Não foi possível reabrir o sorteio.");
  revalidatePath("/dashboard");
  revalidatePath(`/sorteios/${id}`);
  redirect(`/sorteios/${id}#verificacao`);
}

export async function renameDraw(id: string, form: FormData) {
  const client = await draftClient(id);
  const name = value(form, "name");
  if (!name || name.length > 120) drawError(id, "Informe um nome de até 120 caracteres.");
  const { error } = await client.from("draws").update({ name }).eq("id", id).eq("status", "draft");
  if (error) drawError(id, "Não foi possível salvar o nome.");
  refresh(id);
}

export async function addParticipant(id: string, form: FormData) {
  const client = await draftClient(id);
  const name = value(form, "name");
  if (!name || name.length > 120) drawError(id, "Informe um nome de até 120 caracteres.");
  const { count, error: countError } = await client
    .from("participants")
    .select("id", { count: "exact", head: true })
    .eq("draw_id", id);
  if (countError || count === null) drawError(id, "Não foi possível contar os participantes.");
  if (count >= 32) drawError(id, "O limite é de 32 participantes.");
  const { error } = await client.from("participants").insert({ draw_id: id, name });
  if (error) drawError(id, "Não foi possível adicionar o participante.");
  refresh(id);
}

export async function editParticipant(id: string, form: FormData) {
  const client = await draftClient(id);
  const name = value(form, "name");
  const participant = value(form, "participant");
  if (!name || name.length > 120 || !participant) drawError(id, "Informe um nome válido.");
  const { error } = await client
    .from("participants")
    .update({ name })
    .eq("draw_id", id)
    .eq("id", participant);
  if (error) drawError(id, "Não foi possível editar o participante.");
  refresh(id);
}

export async function removeParticipant(id: string, form: FormData) {
  const client = await draftClient(id);
  const { error } = await client
    .from("participants")
    .delete()
    .eq("draw_id", id)
    .eq("id", value(form, "participant"));
  if (error) drawError(id, "Não foi possível remover o participante.");
  refresh(id);
}

export async function addRestriction(id: string, form: FormData) {
  const client = await draftClient(id);
  const participant = value(form, "participant");
  const target = value(form, "target");
  const type = value(form, "type");
  if (!participant || !target || participant === target || !["fixed", "forbidden"].includes(type)) {
    drawError(id, "Escolha dois participantes diferentes e uma regra.");
  }
  const rule = {
    draw_id: id,
    participant_id: participant,
    target_participant_id: target,
    type,
  };
  const rows = [rule];
  if (type === "forbidden" && form.get("reciprocal") === "on") {
    const { data: existing, error: readError } = await client
      .from("draw_restrictions")
      .select("participant_id, target_participant_id, type")
      .eq("draw_id", id);
    if (readError) drawError(id, "Não foi possível consultar as regras.");
    if (
      !existing?.some(
        (item) =>
          item.participant_id === target &&
          item.target_participant_id === participant &&
          item.type === type,
      )
    ) {
      rows.push({ ...rule, participant_id: target, target_participant_id: participant });
    }
  }
  const { error } = await client.from("draw_restrictions").insert(rows);
  if (error) drawError(id, "Não foi possível adicionar a regra. Confira possíveis conflitos.");
  refresh(id);
}

export async function removeRestriction(id: string, form: FormData) {
  const client = await draftClient(id);
  const { error } = await client
    .from("draw_restrictions")
    .delete()
    .eq("draw_id", id)
    .eq("id", value(form, "restriction"));
  if (error) drawError(id, "Não foi possível remover a regra.");
  refresh(id);
}

export async function checkDraw(id: string) {
  const { client, draw } = await getDraw(id);
  if (!draw || draw.status !== "draft") drawError(id, "Sorteio indisponível para verificação.");
  const [people, rules] = await Promise.all([
    client.from("participants").select("id, name").eq("draw_id", id),
    client
      .from("draw_restrictions")
      .select("participant_id, target_participant_id, type")
      .eq("draw_id", id),
  ]);
  if (people.error || rules.error) drawError(id, "Não foi possível verificar o sorteio.");
  const result = checkDraft({
    name: draw.name,
    status: "draft",
    participants: (people.data ?? []).map((person) => ({ id: person.id, name: person.name })),
    restrictions: (rules.data ?? []).map((rule) => ({
      participantId: rule.participant_id,
      targetId: rule.target_participant_id,
      type: rule.type as "fixed" | "forbidden",
    })),
  });
  const message =
    result.status === "invalid"
      ? result.message
      : result.status === "unsatisfiable"
        ? "Não existe distribuição válida para estas regras."
        : result.status === "search_limit"
          ? "O limite de busca foi atingido. Revise as regras."
          : "Tudo certo! Existe uma distribuição válida para estas regras.";
  redirect(
    `/sorteios/${id}?verificacao=${result.status}&aviso=${encodeURIComponent(message)}#verificacao`,
  );
}

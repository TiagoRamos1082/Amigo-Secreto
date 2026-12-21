import Link from "next/link";
import SubmitButton from "@/components/submit-button";
import { notFound } from "next/navigation";
import { getDraw } from "@/features/draws/data/draws";
import {
  renameDraw,
  addParticipant,
  removeParticipant,
  addRestriction,
  removeRestriction,
  checkDraw,
} from "@/features/draws/data/actions";

const input = "min-h-11 min-w-0 rounded-xl border border-[#d9c9b8] bg-white px-3";
const button = "min-h-11 rounded-full bg-[#236a64] px-4 font-semibold text-white";
const secondary = "min-h-11 rounded-full border border-[#236a64] px-4 font-semibold text-[#236a64]";
const card = "rounded-3xl border border-[#e6dacc] bg-white/70 p-5";

export default async function DrawPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ erro?: string; aviso?: string; verificacao?: string }>;
}) {
  const { id } = await params;
  const { erro, aviso, verificacao } = await searchParams;
  const { client, draw } = await getDraw(id);
  if (!draw) notFound();
  const [people, rules] = await Promise.all([
    client.from("participants").select("id, name").eq("draw_id", id).order("created_at"),
    client
      .from("draw_restrictions")
      .select("id, participant_id, target_participant_id, type")
      .eq("draw_id", id),
  ]);
  if (people.error || rules.error)
    throw new Error("Não foi possível carregar os dados do sorteio.");
  const participants = (people.data ?? []) as { id: string; name: string }[];
  const restrictions = (rules.data ?? []) as {
    id: string;
    participant_id: string;
    target_participant_id: string;
    type: string;
  }[];
  const names = new Map(participants.map((person) => [person.id, person.name]));
  const editable = draw.status === "draft";

  return (
    <main className="flex-1 bg-[#fff8ed] text-[#183c38]">
      <div className="mx-auto max-w-3xl space-y-5 px-4 py-8 sm:px-8">
        <Link
          href="/dashboard"
          className="inline-flex min-h-11 items-center font-semibold text-[#236a64] underline"
        >
          ← Meus sorteios
        </Link>
        <p className="text-sm font-semibold text-[#236a64]">
          {editable ? "Em preparação" : "Concluído"}
        </p>
        <h1 className="break-words text-3xl font-bold">{draw.name}</h1>
        {erro && (
          <p role="alert" className="text-[#8d4235]">
            {erro}
          </p>
        )}
        {editable && (
          <section className={card}>
            <h2 className="text-xl font-bold">Alterar nome</h2>
            <form action={renameDraw.bind(null, id)} className="mt-3 flex flex-wrap gap-2">
              <input
                aria-label="Nome do sorteio"
                name="name"
                defaultValue={draw.name}
                required
                maxLength={120}
                className={input}
              />
              <SubmitButton className={button} loadingText="Salvando...">
                Salvar nome
              </SubmitButton>
            </form>
          </section>
        )}
        <section className={card}>
          <h2 className="text-xl font-bold">Participantes ({participants.length}/32)</h2>
          {editable && participants.length < 32 && (
            <form action={addParticipant.bind(null, id)} className="mt-3 flex flex-wrap gap-2">
              <input
                aria-label="Nome do participante"
                name="name"
                required
                maxLength={120}
                placeholder="Nome do participante"
                className={input}
              />
              <SubmitButton className={button} loadingText="Adicionando...">
                Adicionar
              </SubmitButton>
            </form>
          )}
          {!participants.length && <p className="mt-3">Nenhum participante adicionado.</p>}
          <ul className="mt-3 divide-y divide-[#e6dacc]">
            {participants.map((person) => (
              <li key={person.id} className="py-3">
                {editable ? (
                  <form
                    action={removeParticipant.bind(null, id)}
                    className="flex flex-wrap items-center justify-between gap-2"
                  >
                    <input type="hidden" name="participant" value={person.id} />
                    <span className="break-words font-semibold">{person.name}</span>
                    <SubmitButton loadingText="Removendo..." className={secondary}>
                      Remover
                    </SubmitButton>
                  </form>
                ) : (
                  person.name
                )}
              </li>
            ))}
          </ul>
        </section>
        <section className={card}>
          <h2 className="text-xl font-bold">Restrições</h2>
          {editable && participants.length >= 2 && (
            <form action={addRestriction.bind(null, id)} className="mt-3 space-y-3">
              <div className="flex flex-wrap gap-2">
                <select aria-label="Participante" name="participant" required className={input}>
                  <option value="">Participante</option>
                  {participants.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
                <select aria-label="Regra" name="type" className={input}>
                  <option value="forbidden">Não pode tirar</option>
                  <option value="fixed">Deve tirar</option>
                </select>
                <select aria-label="Destinatário" name="target" required className={input}>
                  <option value="">Destinatário</option>
                  {participants.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <label className="flex min-h-11 items-center gap-3 rounded-xl bg-[#fff8ed] px-3 py-2 text-sm font-semibold">
                <input type="checkbox" name="reciprocal" className="size-5 accent-[#236a64]" />
                Aplicar para ambas as partes?
              </label>
              <SubmitButton className={button} loadingText="Adicionando...">
                Adicionar regra
              </SubmitButton>
            </form>
          )}
          {!restrictions.length && <p className="mt-3">Nenhuma regra adicionada.</p>}
          <ul className="mt-3 space-y-2">
            {restrictions.map((rule) => (
              <li key={rule.id} className="flex flex-wrap items-center gap-3">
                <span>
                  {names.get(rule.participant_id)}{" "}
                  {rule.type === "fixed" ? "deve tirar" : "não pode tirar"}{" "}
                  {names.get(rule.target_participant_id)}
                </span>
                {editable && (
                  <form action={removeRestriction.bind(null, id)}>
                    <input type="hidden" name="restriction" value={rule.id} />
                    <SubmitButton className={secondary} loadingText="Removendo...">
                      Remover regra
                    </SubmitButton>
                  </form>
                )}
              </li>
            ))}
          </ul>
        </section>
        {editable && (
          <section id="verificacao" className={card}>
            <h2 className="text-xl font-bold">Verificar sorteio</h2>
            <p className="mt-2 text-sm text-[#42605b]">
              Confira se existe uma distribuição válida para os participantes e as regras.
            </p>
            <form action={checkDraw.bind(null, id)} className="mt-4">
              <SubmitButton className={button} loadingText="Verificando...">
                Verificar regras
              </SubmitButton>
            </form>
            {aviso && verificacao && (
              <p
                role="status"
                className={`mt-4 rounded-xl p-4 text-sm ${verificacao === "ready" ? "bg-[#d5e9dd] text-[#245b45]" : "bg-[#fce0d3] text-[#8d4235]"}`}
              >
                {aviso}
              </p>
            )}
          </section>
        )}
        <p className="text-sm text-[#42605b]">
          A conclusão e a distribuição de links individuais ainda estão pendentes nesta versão.
        </p>
      </div>
    </main>
  );
}

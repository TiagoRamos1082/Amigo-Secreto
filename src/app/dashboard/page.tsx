import Link from "next/link";
import { randomUUID } from "node:crypto";
import SubmitButton from "@/components/submit-button";
import type { Metadata } from "next";
import { signOut } from "@/features/auth/actions";
import { createDraw, deleteDraw } from "@/features/draws/data/actions";
import DeleteDrawButton from "@/features/draws/components/delete-draw-button";
import { drawClient } from "@/features/draws/data/draws";

export const metadata: Metadata = { title: "Meus sorteios | Amigo Secreto" };

export default async function Dashboard({
  searchParams,
}: {
  searchParams: Promise<{ erro?: string }>;
}) {
  const { client, user } = await drawClient();
  const { erro } = await searchParams;
  const { data: draws, error } = await client
    .from("draws")
    .select("id, name, status")
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false });
  const ids = (draws ?? []).map((draw) => draw.id);
  const { data: participants, error: countError } = ids.length
    ? await client.from("participants").select("draw_id").in("draw_id", ids)
    : { data: [], error: null };
  const counts = new Map<string, number>();
  for (const participant of participants ?? []) {
    counts.set(participant.draw_id, (counts.get(participant.draw_id) ?? 0) + 1);
  }

  return (
    <main className="flex-1 bg-[#fff8ed] text-[#183c38]">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-8">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e6dacc] pb-5">
          <Link href="/" className="text-xl font-bold">
            ✦ Amigo Secreto
          </Link>
          <form action={signOut}>
            <SubmitButton
              loadingText="Saindo..."
              className="min-h-11 rounded-full border border-[#236a64] px-5 font-semibold"
            >
              Sair
            </SubmitButton>
          </form>
        </header>
        <p className="mt-8 text-sm font-semibold text-[#236a64]">Área do organizador</p>
        <h1 className="mt-2 text-4xl font-bold">Meus sorteios</h1>
        <form
          action={createDraw}
          className="my-8 rounded-3xl border border-[#e6dacc] bg-white/70 p-5"
        >
          <input type="hidden" name="requestId" value={randomUUID()} />
          <h2 className="text-xl font-bold">Criar sorteio</h2>
          <label htmlFor="name" className="mt-3 block font-semibold">
            Nome do sorteio
          </label>
          <div className="mt-2 flex flex-wrap gap-3">
            <input
              id="name"
              name="name"
              required
              maxLength={120}
              className="min-h-11 min-w-0 flex-1 rounded-xl border border-[#d9c9b8] bg-white px-3"
            />
            <SubmitButton
              loadingText="Criando..."
              className="min-h-11 rounded-full bg-[#236a64] px-5 font-semibold text-white"
            >
              Criar sorteio
            </SubmitButton>
          </div>
        </form>
        {erro && (
          <p role="alert" className="mb-4 text-[#8d4235]">
            {erro}
          </p>
        )}
        {error || countError ? (
          <p role="alert">Não foi possível carregar os sorteios. Tente novamente.</p>
        ) : !draws?.length ? (
          <p className="rounded-3xl border border-dashed border-[#d9c9b8] p-8">
            Nenhum sorteio por enquanto.
          </p>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {draws.map((draw) => (
              <li key={draw.id} className="rounded-3xl border border-[#e6dacc] bg-white/70 p-5">
                <p className="text-sm font-semibold text-[#236a64]">
                  {draw.status === "draft" ? "Em preparação" : "Concluído"}
                </p>
                <h2 className="mt-3 break-words text-xl font-bold">{draw.name}</h2>
                <p className="mt-2">{counts.get(draw.id) ?? 0} participantes</p>
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <Link
                    href={`/sorteios/${draw.id}`}
                    className="inline-flex min-h-11 items-center font-semibold text-[#236a64] underline"
                  >
                    Abrir sorteio
                  </Link>
                  <DeleteDrawButton name={draw.name} action={deleteDraw.bind(null, draw.id)} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}

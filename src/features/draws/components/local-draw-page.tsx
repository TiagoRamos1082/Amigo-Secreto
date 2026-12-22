"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import DraftEditor from "./draft-editor";
import {
  readWorkspace,
  saveWorkspace,
  useLocalWorkspace,
  useWorkspaceReady,
} from "./use-local-workspace";
import { reopenLocalDraw, updateLocalDraw } from "../domain/local-workspace";

const listHref = "/preview/espaco-local";

export default function LocalDrawPage() {
  const id = useSearchParams().get("id");
  const workspace = useLocalWorkspace();
  const ready = useWorkspaceReady();
  const router = useRouter();

  if (!ready) return <p role="status">Carregando sorteio local...</p>;

  const draw = workspace?.draws.find((item) => item.id === id);

  return (
    <>
      <Link
        href={listHref}
        className="mb-4 inline-flex min-h-11 items-center font-semibold text-[#236a64] hover:underline"
      >
        ← Voltar aos sorteios
      </Link>
      {!workspace ? (
        <p role="alert" className="rounded-xl bg-[#fce0d3] p-4 text-[#8d4235]">
          Os dados locais não puderam ser lidos.
        </p>
      ) : !draw ? (
        <p role="status" className="rounded-xl border border-[#e6dacc] bg-white/70 p-5">
          Sorteio não encontrado neste navegador.
        </p>
      ) : (
        <DraftEditor
          key={draw.id}
          startingDraft={draw.draft}
          onBack={() => router.push(listHref)}
          onReopen={(previous) => {
            const current = readWorkspace();
            const next = current && reopenLocalDraw(current, draw.id, previous);
            return !!next && saveWorkspace(next);
          }}
          onDraftChange={(draft, previous) => {
            const current = readWorkspace();
            const next = current && updateLocalDraw(current, draw.id, draft, previous);
            return !!next && saveWorkspace(next);
          }}
        />
      )}
    </>
  );
}

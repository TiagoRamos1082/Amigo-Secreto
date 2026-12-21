"use client";

import Link from "next/link";
import { useMemo, useState, useSyncExternalStore, type FormEvent } from "react";
import DraftEditor from "./draft-editor";
import {
  createLocalDraw,
  parseWorkspace,
  updateLocalDraw,
  type LocalWorkspace as Workspace,
} from "../domain/local-workspace";

const storageKey = "amigo-secreto:local-workspace:v1";
const updateEvent = "amigo-secreto:workspace-updated";

function subscribe(listener: () => void) {
  window.addEventListener("storage", listener);
  window.addEventListener(updateEvent, listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener(updateEvent, listener);
  };
}

function readSnapshot(): string | null {
  try {
    return window.localStorage.getItem(storageKey);
  } catch {
    return null;
  }
}

function serverSnapshot(): null {
  return null;
}

function saveWorkspace(workspace: Workspace): boolean {
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(workspace));
    window.dispatchEvent(new Event(updateEvent));
    return true;
  } catch {
    return false;
  }
}

export default function LocalWorkspace() {
  const raw = useSyncExternalStore(subscribe, readSnapshot, serverSnapshot);
  const workspace = useMemo(() => parseWorkspace(raw), [raw]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [notice, setNotice] = useState("");

  function createDraw(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const current = parseWorkspace(readSnapshot());
    if (!current) {
      setNotice("Os dados locais não puderam ser lidos.");
      return;
    }
    const id = crypto.randomUUID();
    const next = createLocalDraw(current, id, name);
    if (!next) {
      setNotice("Informe um nome para o sorteio.");
      return;
    }
    if (!saveWorkspace(next)) {
      setNotice("Não foi possível salvar neste navegador.");
      return;
    }
    setName("");
    setNotice("");
    setSelectedId(id);
  }

  if (!workspace) {
    return (
      <p role="alert" className="rounded-xl bg-[#fce0d3] p-4 text-[#8d4235]">
        Os dados locais não puderam ser lidos. Nenhuma alteração foi gravada.
      </p>
    );
  }

  const selected = workspace.draws.find((draw) => draw.id === selectedId);

  if (selected) {
    return (
      <>
        <button
          type="button"
          className="mb-4 inline-flex min-h-11 items-center font-semibold text-[#236a64] hover:underline"
          onClick={() => setSelectedId(null)}
        >
          ← Voltar aos sorteios
        </button>
        <DraftEditor
          key={selected.id}
          startingDraft={selected.draft}
          onBack={() => setSelectedId(null)}
          onDraftChange={(draft, previous) => {
            const current = parseWorkspace(readSnapshot());
            const next = current && updateLocalDraw(current, selected.id, draft, previous);
            return !!next && saveWorkspace(next);
          }}
        />
      </>
    );
  }

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-[#e6dacc] bg-white/70 p-5 sm:p-6">
        <h2 className="text-xl font-bold">Criar sorteio local</h2>
        <form className="mt-4" onSubmit={createDraw}>
          <label htmlFor="new-draw-name" className="mb-2 block text-sm font-semibold">
            Nome do sorteio
          </label>
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              id="new-draw-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="min-h-11 min-w-0 flex-1 rounded-xl border border-[#d9c9b8] bg-white px-3"
              placeholder="Ex. Amigo secreto da família"
            />
            <button
              type="submit"
              className="min-h-11 rounded-full bg-[#236a64] px-5 font-semibold text-white hover:bg-[#19534f]"
            >
              Criar sorteio
            </button>
          </div>
        </form>
        {notice && (
          <p role="alert" className="mt-3 text-sm text-[#9d4035]">
            {notice}
          </p>
        )}
      </section>
      <section>
        <h2 className="mb-4 text-xl font-bold">Sorteios neste navegador</h2>
        {workspace.draws.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-[#d9c9b8] p-5 text-[#42605b]">
            Nenhum sorteio local criado ainda.
          </p>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {workspace.draws.map((draw) => (
              <li
                key={draw.id}
                className="min-w-0 rounded-3xl border border-[#e6dacc] bg-white/70 p-5"
              >
                <span className="rounded-full bg-[#fce0d3] px-3 py-1 text-xs font-semibold text-[#8d4235]">
                  {draw.draft.status === "draft" ? "Em preparação" : "Concluído na prévia"}
                </span>
                <h3 className="mt-4 break-words text-xl font-bold">{draw.draft.name}</h3>
                <p className="mt-2 text-sm text-[#42605b]">
                  {draw.draft.participants.length} participantes
                </p>
                <button
                  type="button"
                  className="mt-3 min-h-11 font-semibold text-[#236a64] hover:underline"
                  onClick={() => setSelectedId(draw.id)}
                >
                  Abrir sorteio
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
      <Link
        href="/preview/painel"
        className="inline-flex min-h-11 items-center font-semibold text-[#236a64] hover:underline"
      >
        ← Voltar à prévia do painel
      </Link>
    </div>
  );
}

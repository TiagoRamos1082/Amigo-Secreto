import Link from "next/link";
import type { ReactNode } from "react";
import DrawList, { type DrawSummary } from "./draw-list";

export default function DrawPanel({
  draws,
  children,
}: {
  draws: readonly DrawSummary[];
  children?: ReactNode;
}) {
  return (
    <main className="flex-1 bg-[#fff8ed] text-[#183c38]">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-8 sm:py-10">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e6dacc] pb-5">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-2 text-xl font-bold tracking-tight"
          >
            <span
              aria-hidden="true"
              className="grid size-9 place-items-center rounded-xl bg-[#236a64] text-lg text-white"
            >
              ✦
            </span>
            Amigo Secreto
          </Link>
          <span className="rounded-full bg-[#fce0d3] px-3 py-1 text-xs font-semibold text-[#8d4235]">
            Prévia do painel
          </span>
        </header>
        <div className="flex flex-col gap-5 py-8 sm:flex-row sm:items-end sm:justify-between sm:py-10">
          <div>
            <p className="text-sm font-semibold text-[#236a64]">Área do organizador</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Meus sorteios</h1>
            <p className="mt-2 max-w-lg text-[#42605b]">
              Acompanhe seus sorteios e veja quais ainda estão em preparação.
            </p>
          </div>
        </div>
        <DrawList draws={draws} />
        {children}
      </div>
    </main>
  );
}

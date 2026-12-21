import Link from "next/link";
import type { ReactNode } from "react";
import GiftIllustration from "@/components/gift-illustration";

export default function AuthShell({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <main className="flex flex-1 flex-col bg-[#fff8ed] text-[#183c38]">
      <header className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-8 sm:py-5">
        <Link href="/" className="flex items-center gap-2 text-xl font-bold tracking-tight">
          <span
            aria-hidden="true"
            className="grid size-9 place-items-center rounded-xl bg-[#236a64] text-lg text-white"
          >
            ✦
          </span>
          Amigo Secreto
        </Link>
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#236a64] px-4 text-sm font-semibold text-[#236a64] hover:bg-[#d5e9dd] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#236a64]"
        >
          <span aria-hidden="true">←</span> Voltar ao início
        </Link>
      </header>
      <div className="mx-auto grid w-full max-w-5xl flex-1 content-center items-center gap-6 px-4 pb-10 pt-4 sm:px-8 sm:py-12 md:grid-cols-2 md:gap-10">
        <aside className="relative hidden overflow-hidden rounded-[2rem] bg-[#f4a38e] p-6 md:block lg:p-8">
          <p className="inline-block rounded-full bg-[#fce0d3] px-4 py-1.5 text-sm font-semibold text-[#8d4235]">
            Sorteios em grupo
          </p>
          <div className="flex justify-center">
            <GiftIllustration />
          </div>
          <p className="max-w-sm text-2xl font-bold leading-tight tracking-tight">
            Um presente, uma surpresa, uma turma reunida.
          </p>
          <p className="mt-2 text-sm leading-relaxed text-[#493a32]">
            Organize seu amigo secreto e compartilhe os links individuais com a turma.
          </p>
        </aside>
        <div className="flex items-center justify-between gap-3 rounded-3xl bg-[#f4a38e] px-4 py-2 md:hidden">
          <p className="font-bold tracking-tight">Sorteios em grupo</p>
          <div className="w-24 shrink-0">
            <GiftIllustration />
          </div>
        </div>
        <section className="rounded-[2rem] border border-[#e6dacc] bg-white/70 p-5 shadow-sm sm:p-8">
          <p className="mb-3 inline-block rounded-full bg-[#fce0d3] px-3 py-1 text-xs font-semibold text-[#8d4235]">
            Área do organizador
          </p>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
          <p className="mb-6 mt-2 leading-relaxed text-[#42605b]">{description}</p>
          {children}
        </section>
      </div>
    </main>
  );
}

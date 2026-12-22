import GiftIllustration from "@/components/gift-illustration";
import Link from "next/link";
import { Suspense } from "react";
import HomeNavigation from "@/features/profile/components/home-navigation";
import { createClient } from "@/lib/supabase/server";

const steps = [
  {
    title: "Reúna a turma",
    description: "Crie um sorteio e adicione os nomes dos participantes.",
  },
  {
    title: "Combine as regras",
    description: "Defina proibições ou pares fixos, se precisar.",
  },
  {
    title: "Compartilhe os links",
    description: "Faça o sorteio e envie a cada pessoa seu link individual.",
  },
];

export default function Home() {
  return (
    <Suspense
      fallback={
        <main className="flex-1 bg-[#fff8ed] p-8 text-[#183c38]">Carregando início...</main>
      }
    >
      <HomeContent />
    </Suspense>
  );
}

async function HomeContent() {
  const client = await createClient();
  const {
    data: { user },
  } = await client.auth.getUser();
  const fullName = user?.user_metadata.full_name;
  const name = user
    ? typeof fullName === "string" && fullName.trim()
      ? fullName.trim()
      : "Meu perfil"
    : null;
  return (
    <main className="flex-1 bg-[#fff8ed] text-[#183c38]">
      <header className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-3 px-4 py-4 sm:px-8 sm:py-5">
        <Link href="/" className="flex items-center gap-2 text-xl font-bold tracking-tight">
          <span
            aria-hidden="true"
            className="grid size-9 place-items-center rounded-xl bg-[#236a64] text-lg text-white"
          >
            ✦
          </span>
          Amigo Secreto
        </Link>
        <HomeNavigation name={name} />
      </header>

      <section className="mx-auto grid max-w-6xl items-center gap-6 px-4 py-8 sm:gap-8 sm:px-8 sm:py-16 md:grid-cols-2">
        <div>
          <p className="mb-5 inline-block rounded-full bg-[#fce0d3] px-4 py-1.5 text-sm font-semibold text-[#8d4235]">
            Sorteios em grupo
          </p>
          <h1 className="text-[clamp(2rem,6vw,3.75rem)] font-bold leading-[1.08] tracking-tight">
            Seu amigo secreto começa aqui.
          </h1>
          <p className="mt-5 max-w-lg text-base leading-relaxed sm:text-lg text-[#42605b]">
            Organize os participantes, escolha as regras e faça o sorteio em poucos passos. Cada
            pessoa recebe seu próprio link para descobrir quem tirou.
          </p>
          <Link
            href={user ? "/dashboard" : "/cadastro"}
            className="mt-6 inline-flex min-h-11 items-center rounded-full sm:mt-8 bg-[#236a64] px-6 py-3.5 font-semibold text-white hover:bg-[#19534f]"
          >
            Começar um sorteio{" "}
            <span aria-hidden="true" className="ml-2">
              →
            </span>
          </Link>
        </div>
        <div className="flex min-w-0 justify-center rounded-[2rem] bg-[#f4a38e] px-4 py-3 sm:py-9">
          <GiftIllustration />
        </div>
      </section>

      <section
        aria-labelledby="como-funciona"
        className="mx-auto max-w-6xl px-4 pb-10 pt-4 sm:px-8 sm:pb-16"
      >
        <h2 id="como-funciona" className="mb-6 text-2xl font-bold tracking-tight sm:text-3xl">
          Como funciona
        </h2>
        <ol className="grid gap-3 sm:grid-cols-3 sm:gap-4">
          {steps.map((step, index) => (
            <li
              key={step.title}
              className="rounded-2xl border border-[#e6dacc] bg-white/60 p-4 sm:p-6"
            >
              <span className="mb-4 inline-grid size-9 place-items-center rounded-full bg-[#fce0d3] font-bold text-[#8d4235]">
                {index + 1}
              </span>
              <h3 className="text-lg font-bold">{step.title}</h3>
              <p className="mt-2 leading-relaxed text-[#42605b]">{step.description}</p>
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}

import Link from "next/link";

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

function GiftIllustration() {
  return (
    <svg
      viewBox="0 0 420 340"
      role="img"
      aria-label="Ilustração de um presente com laço"
      className="w-full max-w-md"
    >
      <circle cx="215" cy="166" r="130" fill="#F9B29F" />
      <circle cx="215" cy="166" r="106" fill="#FBC7B8" />
      <ellipse cx="216" cy="304" rx="140" ry="14" fill="#D87865" opacity=".35" />
      <g transform="rotate(-8 211 194)">
        <rect x="100" y="151" width="222" height="140" rx="12" fill="#236A64" />
        <path d="M100 169h222v14H100z" fill="#19534F" />
        <path d="M194 151h34v140h-34z" fill="#FFE0A5" />
        <rect x="91" y="130" width="240" height="39" rx="9" fill="#36877D" />
        <path d="M194 130h34v39h-34z" fill="#FFE0A5" />
        <path d="M211 131c-29-4-61-13-57-32 4-20 40-11 57 32Z" fill="#F8CC80" />
        <path d="M211 131c29-4 61-13 57-32-4-20-40-11-57 32Z" fill="#F8CC80" />
        <circle cx="211" cy="129" r="12" fill="#FFE0A5" />
      </g>
      <g fill="#FFF1CC">
        <path d="m65 91 4 13 13 4-13 4-4 13-4-13-13-4 13-4z" />
        <path d="m346 57 3 10 10 3-10 3-3 10-3-10-10-3 10-3z" />
        <circle cx="74" cy="224" r="4" />
        <circle cx="355" cy="193" r="5" />
      </g>
      <path
        d="m115 48 7 9m214 195 9 5M43 168l10-3"
        stroke="#C85D4E"
        strokeWidth="5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function Home() {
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
        <nav aria-label="Navegação principal" className="flex items-center gap-3 sm:gap-5">
          <Link
            href="/login"
            className="inline-flex min-h-11 items-center text-sm font-semibold hover:underline"
          >
            Entrar
          </Link>
          <Link
            href="/cadastro"
            className="inline-flex min-h-11 items-center rounded-full bg-[#236a64] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#19534f]"
          >
            Criar conta
          </Link>
        </nav>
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
            href="/cadastro"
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

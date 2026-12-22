import Link from "next/link";

export default function HomeLogoLink() {
  return (
    <Link
      href="/"
      aria-label="Amigo Secreto — voltar ao início"
      className="group inline-flex min-h-11 items-center gap-2 rounded-2xl border border-transparent px-2 py-1 transition-colors hover:border-[#d9c9b8] hover:bg-white/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#236a64]"
    >
      <span
        aria-hidden="true"
        className="grid size-9 place-items-center rounded-xl bg-[#236a64] text-lg text-white"
      >
        ✦
      </span>
      <span className="flex flex-col leading-tight">
        <span className="text-xl font-bold">Amigo Secreto</span>
        <span className="text-xs font-semibold text-[#236a64] group-hover:underline">
          ← Voltar ao início
        </span>
      </span>
    </Link>
  );
}

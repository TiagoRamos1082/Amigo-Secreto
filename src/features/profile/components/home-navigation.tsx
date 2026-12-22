import Link from "next/link";
import { signOut } from "@/features/auth/actions";

export default function HomeNavigation({ name }: { name: string | null }) {
  if (name === null) {
    return (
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
    );
  }

  return (
    <nav aria-label="Navegação principal">
      <details className="relative">
        <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-full border border-[#d9c9b8] bg-white/70 px-3 py-1.5 font-semibold [&::-webkit-details-marker]:hidden">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            className="size-6"
          >
            <circle cx="12" cy="8" r="4" />
            <path d="M4 21v-2a8 8 0 0 1 16 0v2" />
          </svg>
          <span className="max-w-36 truncate">{name}</span>
          <span aria-hidden="true">⌄</span>
        </summary>
        <div className="absolute right-0 z-10 mt-2 w-52 rounded-2xl border border-[#e6dacc] bg-white p-2 shadow-lg">
          <Link href="/perfil" className="block rounded-xl px-3 py-2.5 hover:bg-[#fff8ed]">
            Alterar nome
          </Link>
          <Link href="/dashboard" className="block rounded-xl px-3 py-2.5 hover:bg-[#fff8ed]">
            Meus sorteios
          </Link>
          <form action={signOut}>
            <button
              type="submit"
              className="w-full rounded-xl px-3 py-2.5 text-left hover:bg-[#fff8ed]"
            >
              Sair
            </button>
          </form>
        </div>
      </details>
    </nav>
  );
}

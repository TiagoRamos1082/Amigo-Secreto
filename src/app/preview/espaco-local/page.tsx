import type { Metadata } from "next";
import LocalWorkspace from "@/features/draws/components/local-workspace";

export const metadata: Metadata = {
  title: "Espaço local | Amigo Secreto",
  robots: { index: false, follow: false },
};

export default function LocalWorkspacePage() {
  return (
    <main className="flex-1 bg-[#fff8ed] text-[#183c38]">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-8 sm:py-10">
        <p className="inline-flex rounded-full bg-[#fce0d3] px-3 py-1 text-xs font-semibold text-[#8d4235]">
          Ambiente local de demonstração
        </p>
        <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">Meus sorteios locais</h1>
        <p className="mb-6 mt-2 max-w-2xl text-[#42605b]">
          Os dados ficam neste navegador. Os sorteios e links são demonstrativos.
        </p>
        <LocalWorkspace />
      </div>
    </main>
  );
}

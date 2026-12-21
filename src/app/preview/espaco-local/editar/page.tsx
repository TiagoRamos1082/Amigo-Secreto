import type { Metadata } from "next";
import { Suspense } from "react";
import LocalDrawPage from "@/features/draws/components/local-draw-page";

export const metadata: Metadata = {
  title: "Editar sorteio local | Amigo Secreto",
  robots: { index: false, follow: false },
};

export default function EditLocalDrawPage() {
  return (
    <main className="flex-1 bg-[#fff8ed] text-[#183c38]">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-8 sm:py-10">
        <p className="inline-flex rounded-full bg-[#fce0d3] px-3 py-1 text-xs font-semibold text-[#8d4235]">
          Ambiente local de demonstração
        </p>
        <h1 className="mb-5 mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
          Editar sorteio local
        </h1>
        <Suspense fallback={<p role="status">Carregando sorteio local...</p>}>
          <LocalDrawPage />
        </Suspense>
      </div>
    </main>
  );
}

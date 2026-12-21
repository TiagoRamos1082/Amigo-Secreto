export type DrawSummary = {
  id: string;
  name: string;
  status: "draft" | "completed";
  participantCount: number;
};

const statusLabels = {
  draft: "Em preparação",
  completed: "Concluído",
};

export default function DrawList({ draws }: { draws: readonly DrawSummary[] }) {
  if (draws.length === 0) {
    return (
      <section className="rounded-3xl border border-dashed border-[#d9c9b8] bg-white/60 px-5 py-12 text-center sm:px-8">
        <span
          aria-hidden="true"
          className="mx-auto mb-4 grid size-12 place-items-center rounded-2xl bg-[#fce0d3] text-2xl text-[#8d4235]"
        >
          ✦
        </span>
        <h2 className="text-xl font-bold text-[#183c38]">Nenhum sorteio por enquanto</h2>
        <p className="mx-auto mt-2 max-w-md text-[#42605b]">
          Quando você criar seu primeiro sorteio, ele aparecerá aqui.
        </p>
      </section>
    );
  }

  return (
    <ul aria-label="Lista de sorteios" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {draws.map((draw) => (
        <li
          key={draw.id}
          className="min-w-0 rounded-3xl border border-[#e6dacc] bg-white/70 p-5 sm:p-6"
        >
          <span
            className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
              draw.status === "draft"
                ? "bg-[#fce0d3] text-[#8d4235]"
                : "bg-[#d5e9dd] text-[#245b45]"
            }`}
          >
            {statusLabels[draw.status]}
          </span>
          <h2 className="mt-5 break-words text-xl font-bold tracking-tight text-[#183c38]">
            {draw.name}
          </h2>
          <p className="mt-2 text-sm text-[#42605b]">
            {draw.participantCount} {draw.participantCount === 1 ? "participante" : "participantes"}
          </p>
        </li>
      ))}
    </ul>
  );
}

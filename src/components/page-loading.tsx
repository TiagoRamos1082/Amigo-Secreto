export default function PageLoading({ message = "Preparando sua página" }: { message?: string }) {
  return (
    <main className="loading-page flex min-h-[75vh] flex-1 items-center justify-center px-4 py-10 text-[#183c38] sm:px-8">
      <section
        role="status"
        aria-live="polite"
        aria-label={message}
        className="w-full max-w-xl rounded-[2rem] border border-[#e6dacc] bg-[#fffdf8] px-5 py-8 text-center shadow-[0_18px_55px_rgba(97,65,42,0.10)] sm:px-10 sm:py-10"
      >
        <div className="mx-auto mb-3 flex w-fit items-center gap-2 rounded-full bg-[#fce0d3] px-4 py-2 text-sm font-bold text-[#8d4235]">
          <span aria-hidden="true">✦</span>
          Amigo Secreto
        </div>
        <svg
          viewBox="0 0 260 166"
          aria-hidden="true"
          className="mx-auto mb-4 h-36 w-56 sm:h-44 sm:w-64"
        >
          <circle cx="130" cy="80" r="67" fill="#f9b29f" />
          <circle cx="130" cy="80" r="54" fill="#fbc7b8" />
          <ellipse cx="130" cy="148" rx="67" ry="8" fill="#d87865" opacity=".3" />
          <g className="loading-gift">
            <g transform="rotate(-7 130 94)">
              <rect x="81" y="77" width="98" height="62" rx="7" fill="#236a64" />
              <path d="M81 89h98v8H81z" fill="#19534f" />
              <path d="M122 77h16v62h-16z" fill="#ffe0a5" />
              <rect x="76" y="66" width="108" height="19" rx="5" fill="#36877d" />
              <path d="M122 66h16v19h-16z" fill="#ffe0a5" />
              <path
                d="M130 66c-15-2-30-8-27-18 3-11 20-5 27 18Zm0 0c15-2 30-8 27-18-3-11-20-5-27 18Z"
                fill="#f8cc80"
              />
              <circle cx="130" cy="65" r="6" fill="#ffe0a5" />
            </g>
          </g>
          <g fill="#ffe9b9">
            <path className="loading-sparkle" d="m49 43 3 9 9 3-9 3-3 9-3-9-9-3 9-3z" />
            <path className="loading-sparkle" d="m208 37 2 7 7 2-7 2-2 7-2-7-7-2 7-2z" />
            <circle cx="211" cy="112" r="4" />
            <circle cx="48" cy="111" r="3" />
          </g>
        </svg>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{message}</h1>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-[#42605b] sm:text-base">
          Só um instante enquanto carregamos a interface.
        </p>
        <div
          aria-hidden="true"
          className="loading-track mx-auto mt-6 h-2 max-w-xs overflow-hidden rounded-full bg-[#e6dacc]"
        >
          <div className="loading-indicator h-full w-1/3 rounded-full bg-[#236a64]" />
        </div>
      </section>
    </main>
  );
}

export default function ParticipantResult({
  drawName,
  recipientName,
}: {
  drawName: string;
  recipientName: string;
}) {
  return (
    <section className="w-full max-w-lg overflow-hidden rounded-[2rem] border border-[#e6dacc] bg-white/70 text-center shadow-sm">
      <div className="flex justify-center bg-[#f4a38e] px-6 py-6">
        <svg viewBox="0 0 220 150" className="h-32 w-48" aria-hidden="true">
          <circle cx="110" cy="73" r="65" fill="#f9b29f" />
          <rect x="52" y="66" width="116" height="70" rx="9" fill="#236a64" />
          <rect x="99" y="65" width="22" height="71" fill="#ffe0a5" />
          <rect x="46" y="53" width="128" height="24" rx="6" fill="#36877d" />
          <path d="M99 53h22v24H99z" fill="#ffe0a5" />
          <path
            d="M110 54c-23-2-35-8-32-19 4-13 24-7 32 19Zm0 0c23-2 35-8 32-19-4-13-24-7-32 19Z"
            fill="#f8cc80"
          />
          <circle cx="110" cy="53" r="7" fill="#ffe0a5" />
        </svg>
      </div>
      <div className="px-5 py-8 sm:px-8 sm:py-10">
        <p className="text-sm font-semibold text-[#236a64]">{drawName}</p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#183c38] sm:text-4xl">
          Seu amigo secreto é
        </h1>
        <p className="mt-4 break-words text-4xl font-bold tracking-tight text-[#236a64] sm:text-5xl">
          {recipientName}
        </p>
        <p className="mt-5 text-[#42605b]">
          Agora é só preparar o presente. Feliz troca de presentes!
        </p>
      </div>
    </section>
  );
}

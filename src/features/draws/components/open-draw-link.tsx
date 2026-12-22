import Link from "next/link";

export default function OpenDrawLink({ href }: { href: string }) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#236a64] bg-[#236a64] px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#19534f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#236a64] motion-reduce:transition-none"
    >
      Abrir sorteio
      <svg
        aria-hidden="true"
        className="size-4"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M5 12h14m-6-6 6 6-6 6" />
      </svg>
    </Link>
  );
}

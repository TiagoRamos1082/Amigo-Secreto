import Link from "next/link";

export default function OpenDrawLink({ href }: { href: string }) {
  return (
    <Link
      href={href}
      className="group inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#236a64] bg-[#236a64] px-4 text-sm font-semibold text-white shadow-sm transition-[background-color,box-shadow,transform] hover:-translate-y-0.5 hover:bg-[#19534f] hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#236a64] active:translate-y-0 motion-reduce:transform-none motion-reduce:transition-none"
    >
      Abrir sorteio
      <svg
        aria-hidden="true"
        className="size-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transform-none motion-reduce:transition-none"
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

"use client";

import Link from "next/link";
import { makeDemoLinks } from "../domain/demo-links";
import type { Participant } from "../domain/draft";
import LinkDistribution from "./link-distribution";

export default function DemoLinkDistribution({
  participants,
}: {
  participants: readonly Participant[];
}) {
  return (
    <>
      <LinkDistribution links={makeDemoLinks(participants)} demo />
      <Link
        href="/preview/resultado"
        className="distribution-action mt-3 inline-flex min-h-11 items-center rounded-lg px-2 font-semibold text-[#236a64] underline hover:bg-[#d5e9dd]"
      >
        Ver exemplo da tela do participante
      </Link>
    </>
  );
}

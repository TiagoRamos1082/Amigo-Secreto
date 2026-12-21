import type { Metadata } from "next";
import { createHash } from "node:crypto";
import { notFound } from "next/navigation";
import ParticipantResult from "@/features/draws/components/participant-result";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Seu resultado | Amigo Secreto",
  robots: {
    index: false,
    follow: false,
    noarchive: true,
  },
};

export default async function ParticipantPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;

  if (!/^[A-Za-z0-9_-]{43}$/.test(token)) {
    notFound();
  }

  const tokenHash = createHash("sha256").update(token).digest("hex");
  const client = await createClient();

  const { data, error } = await client.rpc("get_draw_result", {
    p_token_hash: tokenHash,
  });

  if (error || !data) {
    notFound();
  }

  const results = data as { recipient_name: string }[];
  const result = results[0];

  if (!result?.recipient_name) {
    notFound();
  }

  return (
    <main className="flex flex-1 flex-col items-center justify-center bg-[#fff8ed] px-4 py-8 text-[#183c38] sm:py-12">
      <ParticipantResult drawName="Resultado do sorteio" recipientName={result.recipient_name} />
    </main>
  );
}

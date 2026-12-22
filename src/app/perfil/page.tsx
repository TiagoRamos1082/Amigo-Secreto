import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import NameForm from "@/features/profile/components/name-form";

export const metadata: Metadata = { title: "Meu perfil | Amigo Secreto" };

export default function ProfilePage() {
  return (
    <Suspense
      fallback={
        <main className="flex-1 bg-[#fff8ed] p-8 text-[#183c38]">Carregando perfil...</main>
      }
    >
      <ProfileContent />
    </Suspense>
  );
}

async function ProfileContent() {
  const client = await createClient();
  const {
    data: { user },
  } = await client.auth.getUser();
  if (!user) redirect("/login");

  const name = typeof user.user_metadata.full_name === "string" ? user.user_metadata.full_name : "";
  return (
    <main className="flex-1 bg-[#fff8ed] text-[#183c38]">
      <div className="mx-auto max-w-xl px-4 py-8 sm:px-8">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center font-semibold text-[#236a64] underline"
        >
          ← Voltar ao início
        </Link>
        <h1 className="my-6 text-4xl font-bold">Meu perfil</h1>
        <section className="rounded-3xl border border-[#e6dacc] bg-white/70 p-5 sm:p-7">
          <h2 className="mb-5 text-xl font-bold">Alterar nome</h2>
          <NameForm name={name} />
        </section>
      </div>
    </main>
  );
}

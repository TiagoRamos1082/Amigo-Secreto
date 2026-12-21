"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signUp } from "@/features/auth/actions";
import SubmitButton from "@/components/submit-button";

export default function SignupForm() {
  const [state, formAction] = useActionState(signUp, {});

  return (
    <>
      <form action={formAction} className="space-y-5">
        <div>
          <label htmlFor="name" className="mb-2 block text-sm font-semibold text-[#183c38]">
            Nome
          </label>
          <input
            id="name"
            name="name"
            type="text"
            required
            autoComplete="name"
            className="min-h-12 w-full rounded-xl border border-[#d9c9b8] bg-white px-4 py-3 text-[#183c38] outline-none focus:border-[#236a64] focus:ring-2 focus:ring-[#d5e9dd]"
          />
        </div>

        <div>
          <label htmlFor="email" className="mb-2 block text-sm font-semibold text-[#183c38]">
            E-mail
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            className="min-h-12 w-full rounded-xl border border-[#d9c9b8] bg-white px-4 py-3 text-[#183c38] outline-none focus:border-[#236a64] focus:ring-2 focus:ring-[#d5e9dd]"
          />
        </div>

        <div>
          <label htmlFor="password" className="mb-2 block text-sm font-semibold text-[#183c38]">
            Senha
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            minLength={6}
            autoComplete="new-password"
            className="min-h-12 w-full rounded-xl border border-[#d9c9b8] bg-white px-4 py-3 text-[#183c38] outline-none focus:border-[#236a64] focus:ring-2 focus:ring-[#d5e9dd]"
          />
        </div>

        {state.error && (
          <p role="alert" className="rounded-xl bg-[#fce0d3] p-3 text-sm text-[#8d4235]">
            {state.error}
          </p>
        )}

        <SubmitButton
          loadingText="Criando conta..."
          className="min-h-12 w-full rounded-full bg-[#236a64] px-4 py-3 font-semibold text-white transition hover:bg-[#19534f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#236a64]"
        >
          Criar conta
        </SubmitButton>
      </form>

      <p className="mt-6 text-center text-sm text-[#42605b]">
        Já possui uma conta?{" "}
        <Link href="/login" className="font-semibold text-[#236a64] underline">
          Entrar
        </Link>
      </p>
    </>
  );
}

"use client";

import { useActionState } from "react";
import { signIn } from "@/features/auth/actions";
import SubmitButton from "@/components/submit-button";

export default function LoginForm() {
  const [state, formAction] = useActionState(signIn, {});

  return (
    <form action={formAction} className="space-y-5">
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
          autoComplete="current-password"
          className="min-h-12 w-full rounded-xl border border-[#d9c9b8] bg-white px-4 py-3 text-[#183c38] outline-none focus:border-[#236a64] focus:ring-2 focus:ring-[#d5e9dd]"
        />
      </div>

      {state.error && (
        <p role="alert" className="rounded-xl bg-[#fce0d3] p-3 text-sm text-[#8d4235]">
          {state.error}
        </p>
      )}

      <SubmitButton
        loadingText="Entrando..."
        className="min-h-12 w-full rounded-full bg-[#236a64] px-4 py-3 font-semibold text-white transition hover:bg-[#19534f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#236a64]"
      >
        Entrar
      </SubmitButton>
    </form>
  );
}

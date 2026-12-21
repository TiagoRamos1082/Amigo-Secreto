"use client";

import { useActionState } from "react";
import Link from "next/link";
import { requestPasswordReset } from "@/features/auth/actions";

export default function ForgotPasswordForm() {
  const [state, formAction, isPending] = useActionState(
    requestPasswordReset,
    {},
  );

  return (
    <>
      <form action={formAction} className="space-y-5">
        <div>
          <label
            htmlFor="email"
            className="mb-2 block text-sm font-semibold text-[#183c38]"
          >
            E-mail
          </label>

          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="voce@exemplo.com"
            required
            className="min-h-12 w-full rounded-xl border border-[#d9c9b8] bg-white px-4 py-3 text-[#183c38] outline-none focus:border-[#236a64] focus:ring-2 focus:ring-[#d5e9dd]"
          />
        </div>

        {state.error && (
          <p role="alert" className="text-sm text-red-600">
            {state.error}
          </p>
        )}

        {state.message && (
          <p role="status" className="text-sm text-[#236a64]">
            {state.message}
          </p>
        )}

        <button
          type="submit"
          disabled={isPending}
          className="min-h-12 w-full rounded-full bg-[#236a64] px-4 py-3 font-semibold text-white transition hover:bg-[#1b5550] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? "Enviando..." : "Enviar link de recuperação"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm">
        <Link href="/login" className="font-semibold text-[#236a64] underline">
          ← Voltar ao login
        </Link>
      </p>
    </>
  );
}

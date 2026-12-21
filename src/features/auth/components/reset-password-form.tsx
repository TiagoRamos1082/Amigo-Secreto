"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { updatePassword } from "@/features/auth/actions";

const inputClass =
  "min-h-12 w-full rounded-xl border border-[#d9c9b8] bg-white px-4 py-3 text-[#183c38] outline-none focus:border-[#236a64] focus:ring-2 focus:ring-[#d5e9dd]";

export default function ResetPasswordForm() {
  const [state, formAction, isPending] = useActionState(
    updatePassword,
    {},
  );

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [validationError, setValidationError] = useState("");

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    if (password !== confirmPassword) {
      event.preventDefault();
      setValidationError("As senhas não coincidem.");
      return;
    }

    setValidationError("");
  }

  const error = validationError || state.error;

  return (
    <>
      <form action={formAction} onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label
            htmlFor="password"
            className="mb-2 block text-sm font-semibold text-[#183c38]"
          >
            Nova senha
          </label>

          <input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            minLength={6}
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            aria-describedby="password-hint"
            className={inputClass}
          />

          <p id="password-hint" className="mt-2 text-sm text-[#42605b]">
            Use pelo menos 6 caracteres.
          </p>
        </div>

        <div>
          <label
            htmlFor="confirm-password"
            className="mb-2 block text-sm font-semibold text-[#183c38]"
          >
            Confirmar nova senha
          </label>

          <input
            id="confirm-password"
            type="password"
            autoComplete="new-password"
            minLength={6}
            required
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            className={inputClass}
          />
        </div>

        {error && (
          <p role="alert" className="text-sm text-red-600">
            {error}
          </p>
        )}

        {state.message && (
          <p role="status" className="text-sm text-[#236a64]">
            {state.message}
          </p>
        )}

        <button
          type="submit"
          disabled={isPending || Boolean(state.message)}
          className="min-h-12 w-full rounded-full bg-[#236a64] px-4 py-3 font-semibold text-white transition hover:bg-[#1b5550] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? "Salvando..." : "Salvar nova senha"}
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

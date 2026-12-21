import Link from "next/link";
import AuthShell from "@/features/auth/components/auth-shell";

const inputClass =
  "min-h-12 w-full rounded-xl border border-[#d9c9b8] bg-white px-4 py-3 text-[#183c38] outline-none focus:border-[#236a64] focus:ring-2 focus:ring-[#d5e9dd]";

export default function ResetPasswordPage() {
  return (
    <AuthShell
      title="Redefinir senha"
      description="Escolha uma nova senha para sua conta e confirme nos campos abaixo."
    >
      <div className="space-y-5">
        <div>
          <label htmlFor="password" className="mb-2 block text-sm font-semibold text-[#183c38]">
            Nova senha
          </label>
          <input
            id="password"
            type="password"
            autoComplete="new-password"
            minLength={6}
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
            className={inputClass}
          />
        </div>
        <button
          type="button"
          disabled
          className="min-h-12 w-full rounded-full bg-[#236a64] px-4 py-3 font-semibold text-white opacity-80"
        >
          Salvar nova senha
        </button>
        <p className="text-sm text-[#42605b]">Tela visual em preparação.</p>
      </div>
      <p className="mt-6 text-center text-sm">
        <Link href="/login" className="font-semibold text-[#236a64] underline">
          ← Voltar ao login
        </Link>
      </p>
    </AuthShell>
  );
}

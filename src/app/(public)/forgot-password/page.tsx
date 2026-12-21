import Link from "next/link";
import AuthShell from "@/features/auth/components/auth-shell";

export default function ForgotPasswordPage() {
  return (
    <AuthShell
      title="Esqueci a senha"
      description="Informe o e-mail da sua conta para solicitar um link de recuperação."
    >
      <div className="space-y-5">
        <div>
          <label htmlFor="email" className="mb-2 block text-sm font-semibold text-[#183c38]">
            E-mail
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="voce@exemplo.com"
            className="min-h-12 w-full rounded-xl border border-[#d9c9b8] bg-white px-4 py-3 text-[#183c38] outline-none focus:border-[#236a64] focus:ring-2 focus:ring-[#d5e9dd]"
          />
        </div>
        <button
          type="button"
          disabled
          className="min-h-12 w-full rounded-full bg-[#236a64] px-4 py-3 font-semibold text-white opacity-80"
        >
          Enviar link de recuperação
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

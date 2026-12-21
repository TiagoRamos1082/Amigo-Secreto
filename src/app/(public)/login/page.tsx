import Link from "next/link";
import { Suspense } from "react";
import AuthShell from "@/features/auth/components/auth-shell";
import LoginForm from "@/features/auth/components/login-form";

type LoginPageProps = {
  searchParams: Promise<{
    message?: string;
  }>;
};

async function LoginContent({ searchParams }: LoginPageProps) {
  const { message } = await searchParams;

  return (
    <>
      {message && (
        <p role="status" className="mb-5 rounded-xl bg-[#d5e9dd] p-3 text-sm text-[#245b45]">
          {message}
        </p>
      )}
      <LoginForm />
      <p className="mt-4 text-center text-sm">
        <Link href="/forgot-password" className="font-semibold text-[#236a64] underline">
          Esqueci a senha
        </Link>
      </p>
      <p className="mt-6 text-center text-sm text-[#42605b]">
        Ainda não possui uma conta?{" "}
        <Link href="/cadastro" className="font-semibold text-[#236a64] underline">
          Criar conta
        </Link>
      </p>
    </>
  );
}

export default function LoginPage({ searchParams }: LoginPageProps) {
  return (
    <AuthShell
      title="Bem-vindo de volta!"
      description="Entre na sua conta para organizar seus sorteios."
    >
      <Suspense fallback={<p className="text-[#42605b]">Carregando...</p>}>
        <LoginContent searchParams={searchParams} />
      </Suspense>
    </AuthShell>
  );
}

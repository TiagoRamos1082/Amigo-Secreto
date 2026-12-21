import Link from "next/link";
import { Suspense } from "react";
import LoginForm from "@/features/auth/components/login-form";

type LoginPageProps = {
  searchParams: Promise<{
    message?: string;
  }>;
};

async function LoginContent({ searchParams }: LoginPageProps) {
  const { message } = await searchParams;

  return (
    <div className="w-full max-w-md rounded-xl border border-gray-800 bg-gray-900 p-8">
      <h1 className="mb-2 text-3xl font-bold text-white">
        Bem-vindo de volta!
      </h1>

      <p className="mb-8 text-gray-400">
        Entre na sua conta para organizar seus sorteios.
      </p>

      {message && (
        <p className="mb-5 rounded-lg bg-green-900/40 p-3 text-sm text-green-300">
          {message}
        </p>
      )}

      <LoginForm />

      <p className="mt-6 text-center text-sm text-gray-400">
        Ainda não possui uma conta?{" "}
        <Link href="/cadastro" className="text-blue-400 hover:underline">
          Criar conta
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage({ searchParams }: LoginPageProps) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-950 px-4">
      <Suspense
        fallback={
          <div className="w-full max-w-md rounded-xl bg-gray-900 p-8 text-gray-400">
            Carregando...
          </div>
        }
      >
        <LoginContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

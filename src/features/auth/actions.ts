"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type AuthState = {
  error?: string;
  message?: string;
};

export async function signUp(_prevState: AuthState, formData: FormData): Promise<AuthState> {
  const supabase = await createClient();

  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!name || !email || !password) {
    return { error: "Preencha todos os campos." };
  }

  if (name.length < 2) {
    return { error: "O nome deve ter pelo menos 2 caracteres." };
  }

  if (password.length < 6) {
    return { error: "A senha deve ter pelo menos 6 caracteres." };
  }

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: name },
    },
  });

  if (error) {
    return { error: error.message };
  }

  const message = encodeURIComponent("Confira seu e-mail para confirmar o cadastro.");

  redirect(`/login?message=${message}`);
}

export async function signIn(_prevState: AuthState, formData: FormData): Promise<AuthState> {
  const supabase = await createClient();

  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { error: "Preencha todos os campos." };
  }

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return { error: "E-mail ou senha incorretos." };
  }

  redirect("/dashboard");
}

export async function signOut() {
  const supabase = await createClient();

  await supabase.auth.signOut();

  redirect("/login");
}

export async function requestPasswordReset(
  _prevState: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const startedAt = Date.now();

  console.info("[AUTH_RECOVER] started");

  const supabase = await createClient();

  const email = String(formData.get("email") ?? "").trim();

  if (!email) {
    console.info("[AUTH_RECOVER] rejected: missing_email");
    return { error: "Informe seu e-mail." };
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

  if (!siteUrl) {
    console.error("[AUTH_RECOVER] failed: missing_site_url");
    return { error: "Não foi possível iniciar a recuperação de senha." };
  }

  const redirectTo = new URL("/auth/confirm", siteUrl);
  redirectTo.searchParams.set("next", "/reset-password");

  console.info("[AUTH_RECOVER] sending request");

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: redirectTo.toString(),
  });

  const duration = Date.now() - startedAt;

  if (error) {
    console.error("[AUTH_RECOVER] supabase_error", {
      name: error.name,
      status: error.status,
      code: error.code,
      duration_ms: duration,
    });

    return { error: "Não foi possível enviar o e-mail de recuperação." };
  }

  console.info("[AUTH_RECOVER] success", {
    duration_ms: duration,
  });

  return {
    message: "Se o e-mail estiver cadastrado, você receberá um link de recuperação.",
  };
}

export async function updatePassword(
  _prevState: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const supabase = await createClient();

  const password = String(formData.get("password") ?? "");

  if (password.length < 6) {
    return { error: "A senha deve ter pelo menos 6 caracteres." };
  }

  const { data: { user }, error: userError } = await supabase.auth.getUser();

  if (userError || !user) {
    return { error: "Sua sessão expirou. Solicite um novo link de recuperação." };
  }

  const { error } = await supabase.auth.updateUser({
    password,
  });

  if (error) {
    return { error: "Não foi possível atualizar sua senha." };
  }

  return {
    message: "Senha atualizada com sucesso.",
  };
}

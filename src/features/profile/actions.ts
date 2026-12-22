"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type ProfileState = { error?: string; message?: string };

export async function updateName(
  _previous: ProfileState,
  formData: FormData,
): Promise<ProfileState> {
  const name = String(formData.get("name") ?? "").trim();
  if (name.length < 2 || name.length > 120) {
    return { error: "O nome deve ter entre 2 e 120 caracteres." };
  }

  const client = await createClient();
  const {
    data: { user },
  } = await client.auth.getUser();
  if (!user) return { error: "Entre na sua conta para alterar o nome." };

  const { error } = await client.auth.updateUser({ data: { full_name: name } });
  if (error) return { error: "Não foi possível alterar o nome. Tente novamente." };

  revalidatePath("/");
  revalidatePath("/perfil");
  return { message: "Nome atualizado com sucesso." };
}

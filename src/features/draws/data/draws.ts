import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function drawClient() {
  const client = await createClient();
  const {
    data: { user },
  } = await client.auth.getUser();
  if (!user) redirect("/login");
  return { client, user };
}

export async function getDraw(id: string) {
  const { client, user } = await drawClient();
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
    return { client, draw: null };
  }
  const { data, error } = await client
    .from("draws")
    .select("id, name, status")
    .eq("id", id)
    .eq("owner_id", user.id)
    .maybeSingle();
  if (error) throw new Error("Não foi possível carregar o sorteio.");
  return {
    client,
    draw: data as { id: string; name: string; status: "draft" | "completed" } | null,
  };
}

import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;

  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/";

  const safeNext = next.startsWith("/") && !next.startsWith("//")
    ? next
    : "/";

  if (!code) {
    return NextResponse.redirect(
      new URL("/login?error=invalid_link", origin),
    );
  }

  const supabase = await createClient();

  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    return NextResponse.redirect(
      new URL("/login?error=invalid_link", origin),
    );
  }

  return NextResponse.redirect(new URL(safeNext, origin));
}

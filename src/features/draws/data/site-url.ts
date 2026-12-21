import "server-only";

export function getSiteUrl(): string {
  const value = process.env.NEXT_PUBLIC_SITE_URL;

  if (!value) {
    throw new Error("A URL pública do site não está configurada.");
  }

  let url: URL;

  try {
    url = new URL(value);
  } catch {
    throw new Error("A URL pública do site está inválida.");
  }

  const isLocalhost = url.hostname === "localhost" || url.hostname === "127.0.0.1";

  if (url.protocol !== "https:" && !(isLocalhost && url.protocol === "http:")) {
    throw new Error("A URL pública precisa utilizar HTTPS.");
  }

  return url.origin;
}

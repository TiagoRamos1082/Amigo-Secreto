import "server-only";
import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

function getEncryptionKey(): Buffer {
  const value = process.env.DRAW_TOKEN_ENCRYPTION_KEY;

  if (!value || !/^[0-9a-f]{64}$/i.test(value)) {
    throw new Error("A chave de criptografia dos links não está configurada corretamente.");
  }

  return Buffer.from(value, "hex");
}

export function encryptToken(token: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", getEncryptionKey(), iv);

  const encrypted = Buffer.concat([cipher.update(token, "utf8"), cipher.final()]);

  const authTag = cipher.getAuthTag();

  return [
    iv.toString("base64url"),
    authTag.toString("base64url"),
    encrypted.toString("base64url"),
  ].join(".");
}

export function decryptToken(payload: string): string {
  const parts = payload.split(".");

  if (parts.length !== 3 || parts.some((part) => !/^[A-Za-z0-9_-]+$/.test(part))) {
    throw new Error("Não foi possível recuperar um link do sorteio.");
  }

  const [iv, authTag, encrypted] = parts.map((part) => Buffer.from(part, "base64url"));

  if (iv.length !== 12 || authTag.length !== 16 || encrypted.length === 0) {
    throw new Error("Não foi possível recuperar um link do sorteio.");
  }

  try {
    const decipher = createDecipheriv("aes-256-gcm", getEncryptionKey(), iv);
    decipher.setAuthTag(authTag);

    const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()]);

    return decrypted.toString("utf8");
  } catch {
    throw new Error("Não foi possível recuperar um link do sorteio.");
  }
}

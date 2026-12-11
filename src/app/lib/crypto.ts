import crypto from "node:crypto";

const algorithm = "aes-256-gcm";
const ivLength = 12;
const tagLength = 16;
const tokenVersion = "v2";

function getPassphrase(): string {
  const passphrase = process.env.SECRET_PASSPHRASE;
  if (!passphrase || passphrase.length < 32) {
    throw new Error(
      "SECRET_PASSPHRASE must be set to at least 32 characters. Run `npm run generate-secret`.",
    );
  }
  return passphrase;
}

export function encrypt(text: string): string {
  const iv = crypto.randomBytes(ivLength);
  const salt = crypto.randomBytes(16); // Unique salt for each encryption
  const key = crypto.scryptSync(getPassphrase(), salt, 32);
  const cipher = crypto.createCipheriv(algorithm, key, iv, {
    authTagLength: tagLength,
  });
  const encrypted = Buffer.concat([
    cipher.update(text, "utf8"),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();
  return [tokenVersion, iv, salt, tag, encrypted]
    .map((part) =>
      typeof part === "string" ? part : part.toString("base64url"),
    )
    .join(":");
}

export function decrypt(token: string): string {
  const parts = token.split(":");
  if (parts.length !== 5 || parts[0] !== tokenVersion) {
    throw new Error("Invalid token format");
  }
  const [iv, salt, tag, encrypted] = parts
    .slice(1)
    .map((part) => Buffer.from(part, "base64url"));
  if (iv.length !== ivLength || tag.length !== tagLength) {
    throw new Error("Invalid token format");
  }
  const key = crypto.scryptSync(getPassphrase(), salt, 32);
  const decipher = crypto.createDecipheriv(algorithm, key, iv, {
    authTagLength: tagLength,
  });
  decipher.setAuthTag(tag);
  return Buffer.concat([
    decipher.update(encrypted),
    decipher.final(),
  ]).toString("utf8");
}

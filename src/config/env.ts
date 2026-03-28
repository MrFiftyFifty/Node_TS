function requireEnv(name: string): string {
  const v = process.env[name];
  if (!v) {
    throw new Error(`${name} is required`);
  }
  return v;
}

const portRaw = process.env.PORT;
const PORT = portRaw ? Number(portRaw) : 3000;
if (Number.isNaN(PORT) || PORT < 1) {
  throw new Error("PORT must be a positive number");
}

const JWT_SECRET = requireEnv("JWT_SECRET");
if (JWT_SECRET.length < 32) {
  throw new Error("JWT_SECRET must be at least 32 characters");
}

export const env = {
  PORT,
  JWT_SECRET,
  DATABASE_URL: requireEnv("DATABASE_URL"),
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN ?? "24h",
} as const;

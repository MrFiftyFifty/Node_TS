import { prisma } from "../../lib/prisma.js";
import { hashPassword, verifyPassword } from "../../lib/password.js";
import { signAccessToken } from "../../lib/jwt.js";
import { HttpError } from "../../middleware/httpError.js";
import { toPublicUser, type PublicUser } from "../users/user.types.js";

export async function register(input: {
  fullName: string;
  birthDate: Date;
  email: string;
  password: string;
}): Promise<{ user: PublicUser; token: string }> {
  const email = input.email.trim().toLowerCase();
  const passwordHash = await hashPassword(input.password);
  const user = await prisma.user.create({
    data: {
      fullName: input.fullName.trim(),
      birthDate: input.birthDate,
      email,
      passwordHash,
    },
  });
  const token = signAccessToken({ sub: user.id, role: user.role });
  return { user: toPublicUser(user), token };
}

export async function login(input: {
  email: string;
  password: string;
}): Promise<{ token: string; user: PublicUser }> {
  const email = input.email.trim().toLowerCase();
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    throw new HttpError(401, "Invalid email or password");
  }
  const ok = await verifyPassword(input.password, user.passwordHash);
  if (!ok) {
    throw new HttpError(401, "Invalid email or password");
  }
  if (!user.isActive) {
    throw new HttpError(401, "Account is blocked");
  }
  const token = signAccessToken({ sub: user.id, role: user.role });
  return { token, user: toPublicUser(user) };
}

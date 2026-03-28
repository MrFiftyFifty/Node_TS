import { prisma } from "../../lib/prisma.js";
import { HttpError } from "../../middleware/httpError.js";
import { toPublicUser, type PublicUser } from "./user.types.js";
import type { Role } from "../../generated/prisma/enums.js";

export async function getUserById(
  id: string,
  authUserId: string,
  authRole: Role
): Promise<PublicUser> {
  if (authRole !== "ADMIN" && authUserId !== id) {
    throw new HttpError(403, "Forbidden");
  }
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) {
    throw new HttpError(404, "User not found");
  }
  return toPublicUser(user);
}

export async function listUsers(
  page: number,
  limit: number,
  authRole: Role
): Promise<{ users: PublicUser[]; total: number; page: number; limit: number }> {
  if (authRole !== "ADMIN") {
    throw new HttpError(403, "Forbidden");
  }
  const skip = (page - 1) * limit;
  const [users, total] = await Promise.all([
    prisma.user.findMany({
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
    }),
    prisma.user.count(),
  ]);
  return {
    users: users.map(toPublicUser),
    total,
    page,
    limit,
  };
}

export async function blockUser(
  id: string,
  authUserId: string,
  authRole: Role
): Promise<PublicUser> {
  const isSelf = authUserId === id;
  if (authRole !== "ADMIN" && !isSelf) {
    throw new HttpError(403, "Forbidden");
  }
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) {
    throw new HttpError(404, "User not found");
  }
  const updated = await prisma.user.update({
    where: { id },
    data: { isActive: false },
  });
  return toPublicUser(updated);
}

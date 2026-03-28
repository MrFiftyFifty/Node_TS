import type { NextFunction, Request, Response } from "express";
import { prisma } from "../lib/prisma.js";
import { verifyAccessToken } from "../lib/jwt.js";
import { HttpError } from "./httpError.js";

export async function requireAuth(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    next(new HttpError(401, "Authentication required"));
    return;
  }
  const token = header.slice("Bearer ".length).trim();
  if (!token) {
    next(new HttpError(401, "Authentication required"));
    return;
  }
  try {
    const { sub, role } = verifyAccessToken(token);
    const user = await prisma.user.findUnique({ where: { id: sub } });
    if (!user || !user.isActive) {
      next(new HttpError(401, "Account inactive or not found"));
      return;
    }
    req.auth = { sub, role };
    next();
  } catch (e) {
    next(e);
  }
}

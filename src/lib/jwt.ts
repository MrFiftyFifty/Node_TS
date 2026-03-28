import jwt from "jsonwebtoken";
import type { StringValue } from "ms";
import type { Role } from "../generated/prisma/enums.js";
import { env } from "../config/env.js";

export type AccessTokenPayload = {
  sub: string;
  role: Role;
};

export function signAccessToken(payload: AccessTokenPayload): string {
  const options: jwt.SignOptions = {
    expiresIn: env.JWT_EXPIRES_IN as StringValue,
  };
  return jwt.sign(
    { sub: payload.sub, role: payload.role },
    env.JWT_SECRET,
    options
  );
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  const decoded = jwt.verify(token, env.JWT_SECRET);
  if (typeof decoded !== "object" || decoded === null) {
    throw new jwt.JsonWebTokenError("Invalid token");
  }
  const o = decoded as Record<string, unknown>;
  const sub = o.sub;
  const role = o.role;
  if (typeof sub !== "string" || (role !== "ADMIN" && role !== "USER")) {
    throw new jwt.JsonWebTokenError("Invalid token");
  }
  return { sub, role };
}

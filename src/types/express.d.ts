import type { Role } from "../generated/prisma/enums.js";

declare global {
  namespace Express {
    interface Request {
      auth?: {
        sub: string;
        role: Role;
      };
    }
  }
}

export {};

import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { ZodError } from "zod";
import { Prisma } from "../generated/prisma/client.js";
import { HttpError } from "./httpError.js";

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof ZodError) {
    const first = err.issues[0];
    const message = first?.message ?? "Validation failed";
    res.status(400).json({ message });
    return;
  }
  if (err instanceof HttpError) {
    res.status(err.statusCode).json({ message: err.message });
    return;
  }
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") {
      res.status(409).json({ message: "Email already registered" });
      return;
    }
    if (err.code === "P2025") {
      res.status(404).json({ message: "Not found" });
      return;
    }
  }
  if (err instanceof jwt.TokenExpiredError) {
    res.status(401).json({ message: "Token expired" });
    return;
  }
  if (err instanceof jwt.JsonWebTokenError) {
    res.status(401).json({ message: "Invalid token" });
    return;
  }
  console.error(err);
  res.status(500).json({ message: "Internal server error" });
}

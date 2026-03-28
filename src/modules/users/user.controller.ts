import type { Request, Response, NextFunction } from "express";
import { HttpError } from "../../middleware/httpError.js";
import { listUsersQuerySchema } from "../../schemas/user.schemas.js";
import * as userService from "./user.service.js";

function paramId(req: Request): string {
  const raw = req.params.id;
  const id = Array.isArray(raw) ? raw[0] : raw;
  return id ?? "";
}

export async function getById(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const auth = req.auth;
    if (!auth) {
      next(new HttpError(500, "Missing auth"));
      return;
    }
    const user = await userService.getUserById(paramId(req), auth.sub, auth.role);
    res.json(user);
  } catch (e) {
    next(e);
  }
}

export async function list(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const auth = req.auth;
    if (!auth) {
      next(new HttpError(500, "Missing auth"));
      return;
    }
    const query = listUsersQuerySchema.parse(req.query);
    const result = await userService.listUsers(
      query.page,
      query.limit,
      auth.role
    );
    res.json(result);
  } catch (e) {
    next(e);
  }
}

export async function block(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const auth = req.auth;
    if (!auth) {
      next(new HttpError(500, "Missing auth"));
      return;
    }
    const user = await userService.blockUser(paramId(req), auth.sub, auth.role);
    res.json(user);
  } catch (e) {
    next(e);
  }
}

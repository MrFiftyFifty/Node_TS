import { Router } from "express";
import { requireAuth } from "../../middleware/auth.js";
import * as userController from "./user.controller.js";

export const userRouter = Router();

userRouter.use(requireAuth);
userRouter.get("/", userController.list);
userRouter.get("/:id", userController.getById);
userRouter.patch("/:id/block", userController.block);

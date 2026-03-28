import express from "express";
import { authRouter } from "./modules/auth/auth.routes.js";
import { userRouter } from "./modules/users/user.routes.js";
import { errorHandler } from "./middleware/errorHandler.js";

export function createApp() {
  const app = express();
  app.use(express.json());
  app.use("/auth", authRouter);
  app.use("/users", userRouter);
  app.use(errorHandler);
  return app;
}

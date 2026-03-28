import { z } from "zod";

export const registerBodySchema = z.object({
  fullName: z.string().min(1).max(200),
  birthDate: z.coerce.date(),
  email: z.string().email().max(320),
  password: z.string().min(8).max(128),
});

export const loginBodySchema = z.object({
  email: z.string().email().max(320),
  password: z.string().min(1).max(128),
});

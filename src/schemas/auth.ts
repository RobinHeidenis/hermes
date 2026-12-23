import { z } from "zod";

export const loginSchema = z.object({
  username: z.string().min(1).max(30),
  password: z.string().min(10).max(64),
});

export const signupSchema = loginSchema.extend({
  email: z.email("Invalid email"),
});

export const updateUserSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.email("Invalid email"),
});

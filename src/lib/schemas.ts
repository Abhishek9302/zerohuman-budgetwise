import { z } from "zod";

export const signupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  fullName: z.string().min(2),
  baseCurrency: z.string().length(3).default("USD"),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export const accountSchema = z.object({
  name: z.string().min(1),
  type: z.enum(["checking", "savings", "credit_card", "cash"]),
  currency: z.string().length(3),
  balanceMinor: z.number().int(),
});

export const categorySchema = z.object({
  name: z.string().min(1),
  kind: z.enum(["income", "expense"]),
  icon: z.string().min(1),
  color: z.string().min(4),
});

export const transactionSchema = z.object({
  accountId: z.string().min(1),
  categoryId: z.string().min(1),
  type: z.enum(["income", "expense"]),
  amountMinor: z.number().int().positive(),
  currency: z.string().length(3),
  transactionDate: z.string().min(1),
  notes: z.string().optional(),
});

export const budgetSchema = z.object({
  categoryId: z.string().min(1),
  month: z.string().regex(/^\d{4}-\d{2}$/),
  amountMinor: z.number().int().positive(),
});

export const goalSchema = z.object({
  name: z.string().min(1),
  currency: z.string().length(3),
  targetAmountMinor: z.number().int().positive(),
  savedAmountMinor: z.number().int().nonnegative(),
  deadline: z.string().min(1),
});

export const recurringSchema = z.object({
  accountId: z.string().min(1),
  categoryId: z.string().min(1),
  type: z.enum(["income", "expense"]),
  amountMinor: z.number().int().positive(),
  currency: z.string().length(3),
  frequency: z.enum(["weekly", "monthly"]),
  nextRunDate: z.string().min(1),
  notes: z.string().optional(),
});

export const settingsSchema = z.object({
  baseCurrency: z.string().length(3),
  theme: z.enum(["light", "dark"]),
});

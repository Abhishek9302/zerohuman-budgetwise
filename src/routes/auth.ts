import { Router } from "express";
import bcrypt from "bcryptjs";
import { loadDb, saveDb, id } from "../lib/store";
import { loginSchema, settingsSchema, signupSchema } from "../lib/schemas";
import { requireAuth, signToken, type AuthenticatedRequest } from "../middleware/auth";
import { validateBody } from "../middleware/validate";

export const authRouter = Router();

authRouter.post("/signup", validateBody(signupSchema), async (req, res) => {
  const db = loadDb();
  if (db.users.some((user) => user.email === req.body.email)) {
    return res.status(409).json({ message: "Email already exists." });
  }

  const user = {
    id: id("user"),
    email: req.body.email,
    passwordHash: await bcrypt.hash(req.body.password, 10),
    fullName: req.body.fullName,
    baseCurrency: req.body.baseCurrency,
    theme: "dark" as const,
  };

  db.users.push(user);
  const defaults = [
    { name: "Salary", kind: "income" as const, icon: "wallet", color: "#22c55e" },
    { name: "Food", kind: "expense" as const, icon: "utensils", color: "#f97316" },
    { name: "Rent", kind: "expense" as const, icon: "house", color: "#8b5cf6" },
    { name: "Transport", kind: "expense" as const, icon: "car", color: "#3b82f6" }
  ];
  db.categories.push(...defaults.map((category) => ({ ...category, id: id("cat"), userId: user.id })));
  saveDb(db);
  return res.status(201).json({ token: signToken(user.id), user: { ...user, passwordHash: undefined } });
});

authRouter.post("/login", validateBody(loginSchema), async (req, res) => {
  const db = loadDb();
  const user = db.users.find((entry) => entry.email === req.body.email);
  if (!user || !(await bcrypt.compare(req.body.password, user.passwordHash))) {
    return res.status(401).json({ message: "Invalid credentials." });
  }
  return res.json({ token: signToken(user.id), user: { ...user, passwordHash: undefined } });
});

authRouter.get("/me", requireAuth, (req: AuthenticatedRequest, res) => {
  const db = loadDb();
  const user = db.users.find((entry) => entry.id === req.userId);
  return user ? res.json({ user: { ...user, passwordHash: undefined } }) : res.status(404).json({ message: "User not found." });
});

authRouter.post("/forgot-password", (req, res) => {
  const email = String(req.body?.email ?? "");
  return res.json({ message: `Password reset requested for ${email || "unknown user"}.`, delivery: "token generation placeholder" });
});

authRouter.post("/reset-password", (req, res) => {
  return res.json({ message: "Password reset endpoint is wired for token-based completion." });
});

authRouter.patch("/settings", requireAuth, validateBody(settingsSchema), (req: AuthenticatedRequest, res) => {
  const db = loadDb();
  const user = db.users.find((entry) => entry.id === req.userId);
  if (!user) return res.status(404).json({ message: "User not found." });
  user.baseCurrency = req.body.baseCurrency;
  user.theme = req.body.theme;
  saveDb(db);
  return res.json({ user: { ...user, passwordHash: undefined } });
});

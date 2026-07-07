import { Router } from "express";
import { stringify } from "csv-stringify/sync";
import { loadDb, saveDb, id } from "../lib/store";
import { budgetSchema, accountSchema, categorySchema, goalSchema, recurringSchema, transactionSchema } from "../lib/schemas";
import { requireAuth, type AuthenticatedRequest } from "../middleware/auth";
import { validateBody } from "../middleware/validate";

export const financeRouter = Router();
financeRouter.use(requireAuth);

function owned<T extends { id: string; userId: string }>(items: T[], req: AuthenticatedRequest, idParam: string) {
  return items.find((item) => item.userId === req.userId && item.id === idParam);
}

function signedAmount(type: "income" | "expense", amountMinor: number) {
  return type === "income" ? amountMinor : -amountMinor;
}

function requireOwnedAccount(db: ReturnType<typeof loadDb>, req: AuthenticatedRequest, accountId: string) {
  return db.accounts.find((account) => account.userId === req.userId && account.id === accountId);
}

function requireOwnedCategory(db: ReturnType<typeof loadDb>, req: AuthenticatedRequest, categoryId: string) {
  return db.categories.find((category) => category.userId === req.userId && category.id === categoryId);
}

financeRouter.get("/accounts", (req: AuthenticatedRequest, res) => {
  const db = loadDb();
  res.json(db.accounts.filter((account) => account.userId === req.userId));
});
financeRouter.post("/accounts", validateBody(accountSchema), (req: AuthenticatedRequest, res) => {
  const db = loadDb();
  const account = { id: id("acct"), userId: req.userId!, ...req.body };
  db.accounts.push(account);
  saveDb(db);
  res.status(201).json(account);
});
financeRouter.patch("/accounts/:id", validateBody(accountSchema.partial()), (req: AuthenticatedRequest, res) => {
  const db = loadDb();
  const account = owned(db.accounts, req, String(req.params.id));
  if (!account) return res.status(404).json({ message: "Account not found." });
  Object.assign(account, req.body);
  saveDb(db);
  res.json(account);
});
financeRouter.delete("/accounts/:id", (req: AuthenticatedRequest, res) => {
  const db = loadDb();
  db.accounts = db.accounts.filter((item) => !(item.userId === req.userId && item.id === String(req.params.id)));
  saveDb(db);
  res.status(204).send();
});

financeRouter.get("/categories", (req: AuthenticatedRequest, res) => {
  const db = loadDb();
  const kind = req.query.kind ? String(req.query.kind) : undefined;
  res.json(db.categories.filter((category) => category.userId === req.userId && (!kind || category.kind === kind)));
});
financeRouter.post("/categories", validateBody(categorySchema), (req: AuthenticatedRequest, res) => {
  const db = loadDb();
  const category = { id: id("cat"), userId: req.userId!, ...req.body };
  db.categories.push(category);
  saveDb(db);
  res.status(201).json(category);
});
financeRouter.patch("/categories/:id", validateBody(categorySchema.partial()), (req: AuthenticatedRequest, res) => {
  const db = loadDb();
  const category = owned(db.categories, req, String(req.params.id));
  if (!category) return res.status(404).json({ message: "Category not found." });
  Object.assign(category, req.body);
  saveDb(db);
  res.json(category);
});
financeRouter.delete("/categories/:id", (req: AuthenticatedRequest, res) => {
  const db = loadDb();
  db.categories = db.categories.filter((item) => !(item.userId === req.userId && item.id === String(req.params.id)));
  saveDb(db);
  res.status(204).send();
});

financeRouter.get("/transactions", (req: AuthenticatedRequest, res) => {
  const db = loadDb();
  const page = Number(req.query.page ?? 1);
  const pageSize = Number(req.query.pageSize ?? 20);
  const filtered = db.transactions.filter((transaction) => {
    if (transaction.userId !== req.userId) return false;
    if (req.query.accountId && transaction.accountId !== req.query.accountId) return false;
    if (req.query.categoryId && transaction.categoryId !== req.query.categoryId) return false;
    if (req.query.from && transaction.transactionDate < String(req.query.from)) return false;
    if (req.query.to && transaction.transactionDate > String(req.query.to)) return false;
    if (req.query.minAmount && transaction.amountMinor < Number(req.query.minAmount)) return false;
    if (req.query.maxAmount && transaction.amountMinor > Number(req.query.maxAmount)) return false;
    return true;
  });
  const start = (page - 1) * pageSize;
  res.json({ total: filtered.length, items: filtered.slice(start, start + pageSize) });
});
financeRouter.post("/transactions", validateBody(transactionSchema), (req: AuthenticatedRequest, res) => {
  const db = loadDb();
  const account = requireOwnedAccount(db, req, req.body.accountId);
  if (!account) return res.status(404).json({ message: "Account not found." });
  const category = requireOwnedCategory(db, req, req.body.categoryId);
  if (!category) return res.status(404).json({ message: "Category not found." });

  const transaction = { id: id("txn"), userId: req.userId!, baseAmountMinor: req.body.amountMinor, ...req.body };
  db.transactions.push(transaction);
  account.balanceMinor += signedAmount(req.body.type, req.body.amountMinor);
  saveDb(db);
  res.status(201).json(transaction);
});
financeRouter.patch("/transactions/:id", validateBody(transactionSchema.partial()), (req: AuthenticatedRequest, res) => {
  const db = loadDb();
  const transaction = owned(db.transactions, req, String(req.params.id));
  if (!transaction) return res.status(404).json({ message: "Transaction not found." });

  const originalSignedAmount = signedAmount(transaction.type, transaction.amountMinor);
  const originalAccount = requireOwnedAccount(db, req, transaction.accountId);
  if (!originalAccount) return res.status(404).json({ message: "Account not found." });

  const nextAccountId = req.body.accountId ?? transaction.accountId;
  const nextCategoryId = req.body.categoryId ?? transaction.categoryId;
  const nextType = req.body.type ?? transaction.type;
  const nextAmountMinor = req.body.amountMinor ?? transaction.amountMinor;

  const nextAccount = requireOwnedAccount(db, req, nextAccountId);
  if (!nextAccount) return res.status(404).json({ message: "Account not found." });
  const nextCategory = requireOwnedCategory(db, req, nextCategoryId);
  if (!nextCategory) return res.status(404).json({ message: "Category not found." });

  originalAccount.balanceMinor -= originalSignedAmount;
  nextAccount.balanceMinor += signedAmount(nextType, nextAmountMinor);

  Object.assign(transaction, req.body, {
    accountId: nextAccount.id,
    categoryId: nextCategory.id,
    type: nextType,
    amountMinor: nextAmountMinor,
  });
  if (req.body.amountMinor !== undefined) transaction.baseAmountMinor = req.body.amountMinor;
  saveDb(db);
  res.json(transaction);
});
financeRouter.delete("/transactions/:id", (req: AuthenticatedRequest, res) => {
  const db = loadDb();
  const transaction = owned(db.transactions, req, String(req.params.id));
  if (!transaction) return res.status(404).json({ message: "Transaction not found." });

  const account = requireOwnedAccount(db, req, transaction.accountId);
  if (!account) return res.status(404).json({ message: "Account not found." });

  account.balanceMinor -= signedAmount(transaction.type, transaction.amountMinor);
  db.transactions = db.transactions.filter((item) => item.id !== transaction.id);
  saveDb(db);
  res.status(204).send();
});

financeRouter.get("/budgets", (req: AuthenticatedRequest, res) => {
  const db = loadDb();
  const month = String(req.query.month ?? "");
  res.json(db.budgets.filter((budget) => budget.userId === req.userId && (!month || budget.month === month)));
});
financeRouter.post("/budgets", validateBody(budgetSchema), (req: AuthenticatedRequest, res) => {
  const db = loadDb();
  const budget = { id: id("budget"), userId: req.userId!, ...req.body };
  db.budgets.push(budget);
  saveDb(db);
  res.status(201).json(budget);
});
financeRouter.patch("/budgets/:id", validateBody(budgetSchema.partial()), (req: AuthenticatedRequest, res) => {
  const db = loadDb();
  const budget = owned(db.budgets, req, String(req.params.id));
  if (!budget) return res.status(404).json({ message: "Budget not found." });
  Object.assign(budget, req.body);
  saveDb(db);
  res.json(budget);
});
financeRouter.delete("/budgets/:id", (req: AuthenticatedRequest, res) => {
  const db = loadDb();
  db.budgets = db.budgets.filter((item) => !(item.userId === req.userId && item.id === String(req.params.id)));
  saveDb(db);
  res.status(204).send();
});

financeRouter.get("/goals", (req: AuthenticatedRequest, res) => {
  const db = loadDb();
  res.json(db.goals.filter((goal) => goal.userId === req.userId));
});
financeRouter.post("/goals", validateBody(goalSchema), (req: AuthenticatedRequest, res) => {
  const db = loadDb();
  const goal = { id: id("goal"), userId: req.userId!, ...req.body };
  db.goals.push(goal);
  saveDb(db);
  res.status(201).json(goal);
});
financeRouter.patch("/goals/:id", validateBody(goalSchema.partial()), (req: AuthenticatedRequest, res) => {
  const db = loadDb();
  const goal = owned(db.goals, req, String(req.params.id));
  if (!goal) return res.status(404).json({ message: "Goal not found." });
  Object.assign(goal, req.body);
  saveDb(db);
  res.json(goal);
});
financeRouter.delete("/goals/:id", (req: AuthenticatedRequest, res) => {
  const db = loadDb();
  db.goals = db.goals.filter((item) => !(item.userId === req.userId && item.id === String(req.params.id)));
  saveDb(db);
  res.status(204).send();
});

financeRouter.get("/recurring-transactions", (req: AuthenticatedRequest, res) => {
  const db = loadDb();
  res.json(db.recurringTransactions.filter((item) => item.userId === req.userId));
});
financeRouter.post("/recurring-transactions", validateBody(recurringSchema), (req: AuthenticatedRequest, res) => {
  const db = loadDb();
  const recurring = { id: id("rec"), userId: req.userId!, ...req.body };
  db.recurringTransactions.push(recurring);
  saveDb(db);
  res.status(201).json(recurring);
});
financeRouter.patch("/recurring-transactions/:id", validateBody(recurringSchema.partial()), (req: AuthenticatedRequest, res) => {
  const db = loadDb();
  const recurring = owned(db.recurringTransactions, req, String(req.params.id));
  if (!recurring) return res.status(404).json({ message: "Recurring template not found." });
  Object.assign(recurring, req.body);
  saveDb(db);
  res.json(recurring);
});
financeRouter.delete("/recurring-transactions/:id", (req: AuthenticatedRequest, res) => {
  const db = loadDb();
  db.recurringTransactions = db.recurringTransactions.filter((item) => !(item.userId === req.userId && item.id === String(req.params.id)));
  saveDb(db);
  res.status(204).send();
});

financeRouter.get("/settings", (req: AuthenticatedRequest, res) => {
  const db = loadDb();
  const user = db.users.find((item) => item.id === req.userId);
  if (!user) return res.status(404).json({ message: "User not found." });
  res.json({ baseCurrency: user.baseCurrency, theme: user.theme });
});

financeRouter.get("/dashboard/summary", (req: AuthenticatedRequest, res) => {
  const db = loadDb();
  const accounts = db.accounts.filter((item) => item.userId === req.userId);
  const transactions = db.transactions.filter((item) => item.userId === req.userId);
  const budgets = db.budgets.filter((item) => item.userId === req.userId);
  const income = transactions.filter((item) => item.type === "income").reduce((sum, item) => sum + item.baseAmountMinor, 0);
  const expense = transactions.filter((item) => item.type === "expense").reduce((sum, item) => sum + item.baseAmountMinor, 0);
  const netWorth = accounts.reduce((sum, item) => sum + item.balanceMinor, 0);
  const spentByCategory = db.categories
    .filter((category) => category.userId === req.userId && category.kind === "expense")
    .map((category) => ({
      category: category.name,
      total: transactions.filter((item) => item.categoryId === category.id).reduce((sum, item) => sum + item.baseAmountMinor, 0),
    }));
  res.json({ netWorth, income, expense, budgeted: budgets.reduce((sum, item) => sum + item.amountMinor, 0), spentByCategory });
});
financeRouter.get("/reports/monthly", (req: AuthenticatedRequest, res) => {
  const month = String(req.query.month ?? "");
  const db = loadDb();
  const items = db.transactions.filter((item) => item.userId === req.userId && item.transactionDate.startsWith(month));
  res.json({ month, items, total: items.reduce((sum, item) => sum + (item.type === "income" ? item.baseAmountMinor : -item.baseAmountMinor), 0) });
});
financeRouter.get("/reports/yearly", (req: AuthenticatedRequest, res) => {
  const year = String(req.query.year ?? "");
  const db = loadDb();
  const items = db.transactions.filter((item) => item.userId === req.userId && item.transactionDate.startsWith(year));
  res.json({ year, items, total: items.reduce((sum, item) => sum + (item.type === "income" ? item.baseAmountMinor : -item.baseAmountMinor), 0) });
});
financeRouter.get("/reports/category-breakdown", (req: AuthenticatedRequest, res) => {
  const db = loadDb();
  const breakdown = db.categories
    .filter((category) => category.userId === req.userId)
    .map((category) => ({
      category: category.name,
      total: db.transactions
        .filter((item) => item.userId === req.userId && item.categoryId === category.id)
        .reduce((sum, item) => sum + item.baseAmountMinor, 0),
    }));
  res.json(breakdown);
});
financeRouter.get("/reports/export/transactions.csv", (req: AuthenticatedRequest, res) => {
  const db = loadDb();
  const records = db.transactions.filter((item) => item.userId === req.userId);
  const csv = stringify(records, { header: true });
  res.setHeader("Content-Type", "text/csv");
  res.send(csv);
});

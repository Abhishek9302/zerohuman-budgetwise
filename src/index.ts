import express from "express";
import cors from "cors";
import { authRouter } from "./routes/auth";
import { financeRouter } from "./routes/finance";
import { loadDb, saveDb } from "./lib/store";

function materializeRecurringTransactions() {
  const db = loadDb();
  const today = new Date().toISOString().slice(0, 10);
  let changed = false;

  for (const recurring of db.recurringTransactions) {
    if (recurring.nextRunDate > today) continue;
    const alreadyGenerated = db.transactions.some(
      (transaction) => transaction.recurringTransactionId === recurring.id && transaction.transactionDate === recurring.nextRunDate,
    );
    if (alreadyGenerated) continue;

    db.transactions.push({
      id: `txn_${Math.random().toString(36).slice(2, 10)}`,
      userId: recurring.userId,
      accountId: recurring.accountId,
      categoryId: recurring.categoryId,
      type: recurring.type,
      amountMinor: recurring.amountMinor,
      currency: recurring.currency,
      baseAmountMinor: recurring.amountMinor,
      transactionDate: recurring.nextRunDate,
      notes: recurring.notes,
      recurringTransactionId: recurring.id,
    });

    const next = new Date(recurring.nextRunDate);
    next.setDate(next.getDate() + (recurring.frequency === "weekly" ? 7 : 30));
    recurring.nextRunDate = next.toISOString().slice(0, 10);
    changed = true;
  }

  if (changed) saveDb(db);
}

const app = express();
app.use(cors());
app.use(express.json());
app.get("/health", (_req, res) => res.json({ ok: true, app: "BudgetWise API" }));
app.use("/api/v1/auth", authRouter);
app.use("/api/v1", financeRouter);
app.use((error: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  res.status(500).json({ message: error.message || "Unexpected server error." });
});

materializeRecurringTransactions();
const port = Number(process.env.PORT ?? 4000);
app.listen(port, () => {
  console.log(`[budgetwise] API listening on ${port}`);
});

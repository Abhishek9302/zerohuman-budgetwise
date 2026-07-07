export type AccountType = "checking" | "savings" | "credit_card" | "cash";
export type TransactionType = "income" | "expense";
export type Frequency = "weekly" | "monthly";

export type User = {
  id: string;
  email: string;
  passwordHash: string;
  fullName: string;
  baseCurrency: string;
  theme: "light" | "dark";
};

export type Account = {
  id: string;
  userId: string;
  name: string;
  type: AccountType;
  currency: string;
  balanceMinor: number;
};

export type Category = {
  id: string;
  userId: string;
  name: string;
  kind: TransactionType;
  icon: string;
  color: string;
};

export type Transaction = {
  id: string;
  userId: string;
  accountId: string;
  categoryId: string;
  type: TransactionType;
  amountMinor: number;
  currency: string;
  baseAmountMinor: number;
  transactionDate: string;
  notes?: string;
  recurringTransactionId?: string;
};

export type Budget = {
  id: string;
  userId: string;
  categoryId: string;
  month: string;
  amountMinor: number;
};

export type Goal = {
  id: string;
  userId: string;
  name: string;
  currency: string;
  targetAmountMinor: number;
  savedAmountMinor: number;
  deadline: string;
};

export type RecurringTransaction = {
  id: string;
  userId: string;
  accountId: string;
  categoryId: string;
  type: TransactionType;
  amountMinor: number;
  currency: string;
  frequency: Frequency;
  nextRunDate: string;
  notes?: string;
};

export type Session = {
  id: string;
  userId: string;
  refreshToken: string;
};

export type DatabaseShape = {
  users: User[];
  accounts: Account[];
  categories: Category[];
  transactions: Transaction[];
  budgets: Budget[];
  recurringTransactions: RecurringTransaction[];
  goals: Goal[];
  sessions: Session[];
};

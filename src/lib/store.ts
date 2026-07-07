import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { DatabaseShape } from "../models/types";

const dbPath = join(process.cwd(), "data", "budgetwise.json");

const seed: DatabaseShape = {
  users: [],
  accounts: [],
  categories: [],
  transactions: [],
  budgets: [],
  recurringTransactions: [],
  goals: [],
  sessions: [],
};

export function loadDb(): DatabaseShape {
  if (!existsSync(dbPath)) {
    writeFileSync(dbPath, JSON.stringify(seed, null, 2));
    return structuredClone(seed);
  }
  return JSON.parse(readFileSync(dbPath, "utf8")) as DatabaseShape;
}

export function saveDb(data: DatabaseShape) {
  writeFileSync(dbPath, JSON.stringify(data, null, 2));
}

export function id(prefix: string) {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

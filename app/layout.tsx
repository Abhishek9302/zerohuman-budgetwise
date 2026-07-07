import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "BudgetWise",
  description: "Personal finance tracker with accounts, budgets, goals, and reporting.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

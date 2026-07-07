# ABH-3: Build a full-stack personal finance tracker app called "BudgetWise".

Build a full-stack personal finance tracker app called "BudgetWise".



TECH STACK:

\- Frontend: React + TypeScript + Vite + Tailwind CSS + shadcn/ui + Recharts

\- Backend: Node.js + Express + TypeScript + Drizzle ORM

\- Database: PostgreSQL



FEATURES REQUIRED:

1\. Authentication: Signup, login, logout with JWT; password reset

2\. Accounts: Add multiple accounts (checking, savings, credit card, cash) with balances

3\. Transactions: Add/edit/delete income & expense transactions with amount, date, account, category, notes

4\. Categories: Default + custom categories with icons and colors (e.g. Food, Rent, Salary)

5\. Budgets: Set monthly budget per category; track spent vs remaining with progress bars

6\. Recurring transactions: Mark a transaction as recurring (weekly/monthly) and auto-generate

7\. Dashboard: Net worth, this-month income vs expense, spending-by-category pie chart, cash-flow line chart (Recharts)

8\. Reports: Monthly/yearly reports, category breakdown, exportable to CSV

9\. Goals: Savings goals with target amount, deadline, and progress

10\. Search & filter: Filter transactions by date range, account, category, amount

11\. Multi-currency: Store currency per account; show totals in a base currency

12\. Settings: Base currency, theme, category management



DESIGN REQUIREMENTS:

\- Dark mode support

\- Clean, minimal UI like Linear/Mint

\- Smooth animations on transitions

\- Responsive for desktop, tablet, mobile

\- Sidebar navigation

\- Command palette (Cmd+K) for quick add-transaction



DATABASE SCHEMA:

\- users, accounts, categories, transactions, budgets, recurring\_transactions, goals, sessions



API REQUIREMENTS:

\- RESTful API with proper HTTP status codes

\- JWT authentication middleware

\- Input validation (zod) on all endpoints

\- Pagination + filtering for list endpoints

\- Aggregation endpoints for dashboard/reports



DEPLOYMENT:

\- Frontend: Deploy to Vercel

\- Backend: Deploy to AWS ECS Fargate (Docker)

\- Database: AWS RDS PostgreSQL

\- All three connected and fully functional after deploy



Use MCP tools actively:

\- GitHub MCP: create repo interactions, push code, raise PR

\- Sequential Thinking MCP: plan the architecture step by step

\- Memory MCP: store design decisions across agent phases

\- PostgreSQL MCP: verify schema design

\- Fetch MCP: look up API patterns/docs

\- codebase-reader MCP: review generated code during Pedant phase

\- Playwright MCP: run basic smoke tests after deployment



Use the fullstack-dev skill for code generation patterns.



Push all code to: [https://github.com/Abhishek9302/zerohuman-budgetwise](https://github.com/Abhishek9302/zerohuman-budgetwise)

Raise a PR when complete.

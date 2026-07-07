import { BudgetProgress } from "@/components/BudgetProgress";
import { MetricCard } from "@/components/MetricCard";
import { SectionCard } from "@/components/SectionCard";
import { SidebarNav } from "@/components/SidebarNav";

const metrics = [
  { label: "Net worth", value: "$42,820", change: "+8.1% vs last month" },
  { label: "Income", value: "$8,450", change: "+$1,200 this month" },
  { label: "Expenses", value: "$5,180", change: "-$420 under plan", positive: true },
  { label: "Savings rate", value: "38%", change: "+6 pts this month" },
];

const transactions = [
  ["Salary", "Income", "+$4,500", "Checking"],
  ["Rent", "Housing", "-$1,700", "Checking"],
  ["Groceries", "Food", "-$136", "Credit Card"],
  ["ETF Auto Invest", "Savings", "-$600", "Brokerage"],
];

export default function HomePage() {
  return (
    <main className="shell">
      <SidebarNav />
      <div className="content">
        <header className="hero card">
          <div>
            <p className="eyebrow">Overview</p>
            <h2>BudgetWise keeps budgets, transactions, goals, and reports in one calm place.</h2>
            <p className="muted">Built for multi-account tracking, recurring cash flow, category budgets, and fast search.</p>
          </div>
          <div className="command-card">
            <span className="pill">⌘K Quick add transaction</span>
            <span className="pill">Dark mode ready</span>
            <span className="pill">Multi-currency aware</span>
          </div>
        </header>

        <section className="metric-grid">
          {metrics.map((metric) => (
            <MetricCard key={metric.label} {...metric} />
          ))}
        </section>

        <section className="two-column">
          <SectionCard title="Budget progress">
            <div className="stack">
              <BudgetProgress name="Food" spent={624} limit={900} />
              <BudgetProgress name="Transport" spent={192} limit={350} />
              <BudgetProgress name="Shopping" spent={410} limit={500} />
            </div>
          </SectionCard>

          <SectionCard title="Savings goals">
            <div className="stack small-gap">
              <div className="goal-row"><strong>Emergency fund</strong><span>$8,500 / $12,000</span></div>
              <div className="goal-row"><strong>Japan trip</strong><span>$2,400 / $4,000</span></div>
              <div className="goal-row"><strong>New bike</strong><span>$780 / $1,500</span></div>
            </div>
          </SectionCard>
        </section>

        <SectionCard title="Recent transactions">
          <div className="table">
            <div className="table-row heading"><span>Description</span><span>Category</span><span>Amount</span><span>Account</span></div>
            {transactions.map((row) => (
              <div key={row[0]} className="table-row"><span>{row[0]}</span><span>{row[1]}</span><span>{row[2]}</span><span>{row[3]}</span></div>
            ))}
          </div>
        </SectionCard>
      </div>
    </main>
  );
}

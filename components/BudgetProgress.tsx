type BudgetProgressProps = {
  name: string;
  spent: number;
  limit: number;
};

export function BudgetProgress({ name, spent, limit }: BudgetProgressProps) {
  const percent = Math.min(100, Math.round((spent / limit) * 100));
  const remaining = limit - spent;

  return (
    <div className="budget-row">
      <div className="budget-copy">
        <strong>{name}</strong>
        <span>${spent.toFixed(2)} spent · ${remaining.toFixed(2)} left</span>
      </div>
      <div className="progress-shell">
        <div className="progress-bar" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}

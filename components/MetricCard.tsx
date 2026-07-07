type MetricCardProps = {
  label: string;
  value: string;
  change: string;
  positive?: boolean;
};

export function MetricCard({ label, value, change, positive = true }: MetricCardProps) {
  return (
    <section className="card metric-card">
      <p className="muted">{label}</p>
      <h3>{value}</h3>
      <span className={positive ? "pill positive" : "pill negative"}>{change}</span>
    </section>
  );
}

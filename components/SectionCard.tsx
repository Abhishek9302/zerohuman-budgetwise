export function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="card section-card">
      <div className="section-header">
        <h2>{title}</h2>
      </div>
      {children}
    </section>
  );
}

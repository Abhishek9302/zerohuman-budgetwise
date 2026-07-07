const items = ["Dashboard", "Accounts", "Transactions", "Budgets", "Goals", "Reports", "Settings"];

export function SidebarNav() {
  return (
    <aside className="sidebar card">
      <div>
        <p className="eyebrow">BudgetWise</p>
        <h1>Personal finance, minus the chaos.</h1>
      </div>
      <nav>
        {items.map((item) => (
          <a key={item} href={`#${item.toLowerCase()}`} className="nav-link">
            {item}
          </a>
        ))}
      </nav>
    </aside>
  );
}

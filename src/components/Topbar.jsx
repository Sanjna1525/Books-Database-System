const PAGE_META = {
  dashboard: { title: 'Dashboard', emoji: '📊' },
  orders:    { title: 'Orders',    emoji: '📦' },
  inventory: { title: 'Inventory', emoji: '📚' },
  customers: { title: 'Customers', emoji: '👥' },
  analytics: { title: 'Analytics', emoji: '📈' },
  reports:   { title: 'Reports',   emoji: '📋' },
}

export default function Topbar({ page }) {
  const meta = PAGE_META[page] || {}
  return (
    <div className="topbar">
      <div className="topbar-title">
        {meta.emoji} {meta.title}
      </div>
      <div className="topbar-actions">
        <span
          style={{
            fontSize: 12,
            color: 'var(--ink3)',
            background: 'var(--cream2)',
            padding: '4px 10px',
            borderRadius: 20,
            border: '1px solid var(--cream3)',
          }}
        >
          SQL.js v1.10 • SQLite in browser
        </span>
      </div>
    </div>
  )
}

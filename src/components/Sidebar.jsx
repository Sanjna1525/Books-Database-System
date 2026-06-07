const NAV = [
  {
    section: 'Main',
    items: [
      { id: 'dashboard', icon: '📊', label: 'Dashboard' },
      { id: 'orders', icon: '📦', label: 'Orders' },
    ],
  },
  {
    section: 'Catalogue',
    items: [{ id: 'inventory', icon: '📚', label: 'Inventory' }],
  },
  {
    section: 'CRM',
    items: [{ id: 'customers', icon: '👥', label: 'Customers' }],
  },
  {
    section: 'Insights',
    items: [
      { id: 'analytics', icon: '📈', label: 'Analytics' },
      { id: 'reports', icon: '📋', label: 'Reports' },
    ],
  },
]

export default function Sidebar({ page, setPage }) {
  return (
    <div className="sidebar">
      <div className="sidebar-logo">
        <h1>📖 BookVault</h1>
        <p>Management System</p>
      </div>

      <div className="sidebar-nav">
        {NAV.map((group) => (
          <div key={group.section} className="nav-group">
            <div className="nav-label">{group.section}</div>
            {group.items.map((item) => (
              <div
                key={item.id}
                className={`nav-item ${page === item.id ? 'active' : ''}`}
                onClick={() => setPage(item.id)}
              >
                <span className="nav-icon">{item.icon}</span>
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        ))}
      </div>

      <div className="sidebar-footer">
        <p>SQLite • React • In-Browser</p>
        <p style={{ marginTop: 2, fontSize: 10, color: '#5a5040' }}>No server required</p>
      </div>
    </div>
  )
}

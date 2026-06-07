import { useState } from 'react'
import { DBContext, useDB } from './context/DBContext'
import { ToastProvider } from './context/ToastContext'
import Sidebar from './components/Sidebar'
import Topbar from './components/Topbar'
import Dashboard from './pages/Dashboard'
import Orders from './pages/Orders'
import Inventory from './pages/Inventory'
import Customers from './pages/Customers'
import Analytics from './pages/Analytics'
import Reports from './pages/Reports'

function AppShell() {
  const [page, setPage] = useState('dashboard')
  const pages = { dashboard:<Dashboard/>, orders:<Orders/>, inventory:<Inventory/>, customers:<Customers/>, analytics:<Analytics/>, reports:<Reports/> }
  return (
    <div className="app-layout">
      <Sidebar page={page} setPage={setPage} />
      <div className="main">
        <Topbar page={page} />
        <div className="content">{pages[page] || <Dashboard/>}</div>
      </div>
    </div>
  )
}

export default function App() {
  const dbHook = useDB()
  return (
    <DBContext.Provider value={dbHook}>
      <ToastProvider>
        <AppShell />
      </ToastProvider>
    </DBContext.Provider>
  )
}

import { useEffect, useRef } from 'react'
import { Chart } from 'chart.js/auto'
import { useDBContext } from '../context/DBContext'
import { fmt, fmtN, CHART_COLORS, STATUS_BADGE } from '../utils/helpers'

export default function Dashboard() {
  const { store } = useDBContext()
  const r1 = useRef(), r2 = useRef(), ci1 = useRef(), ci2 = useRef()

  const books       = store.getAll('books')
  const orders      = store.getAll('orders')
  const orderItems  = store.getAll('order_items')
  const customers   = store.getAll('customers')

  const delivered   = orders.filter(o => o.status !== 'pending')
  const totalRevenue = delivered.reduce((s, o) => s + o.total, 0)
  const pending     = orders.filter(o => o.status === 'pending' || o.status === 'processing').length
  const lowStock    = books.filter(b => b.stock <= b.min_stock).sort((a,b) => a.stock - b.stock).slice(0,5)
  const recentOrders = [...orders].sort((a,b) => b.id - a.id).slice(0,6)

  // top books by units sold
  const bookSales = {}
  orderItems.forEach(i => {
    if (!bookSales[i.book_id]) bookSales[i.book_id] = { title: i.book_title, sold: 0, revenue: 0 }
    bookSales[i.book_id].sold += i.quantity
    bookSales[i.book_id].revenue += i.subtotal
  })
  const topBooks = Object.values(bookSales).sort((a,b) => b.sold - a.sold).slice(0,5)

  // monthly revenue
  const monthly = {}
  delivered.forEach(o => {
    const m = (o.created_at || '').slice(5,7)
    if (m) monthly[m] = (monthly[m] || 0) + o.total
  })
  const MONTHS = ['','Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
  const monthLabels = Object.keys(monthly).sort()
  const monthData   = monthLabels.map(m => monthly[m])

  // genre counts
  const genreCount = {}
  books.forEach(b => { genreCount[b.genre] = (genreCount[b.genre] || 0) + 1 })
  const genres = Object.entries(genreCount)

  useEffect(() => {
    if (!r1.current) return
    ci1.current?.destroy()
    ci1.current = new Chart(r1.current, {
      type: 'bar',
      data: { labels: monthLabels.map(m => MONTHS[parseInt(m)]), datasets: [{ label:'Revenue', data: monthData, backgroundColor:'rgba(200,144,26,0.75)', borderRadius:4 }] },
      options: { responsive:true, plugins:{legend:{display:false}}, scales:{y:{ticks:{callback:v=>'₹'+v.toLocaleString('en-IN')}}} }
    })
    return () => ci1.current?.destroy()
  }, [])

  useEffect(() => {
    if (!r2.current || !genres.length) return
    ci2.current?.destroy()
    ci2.current = new Chart(r2.current, {
      type: 'doughnut',
      data: { labels: genres.map(g=>g[0]), datasets:[{ data:genres.map(g=>g[1]), backgroundColor:CHART_COLORS, borderWidth:2, borderColor:'#faf7f2' }] },
      options: { responsive:true, plugins:{legend:{position:'bottom',labels:{font:{size:11},padding:12}}} }
    })
    return () => ci2.current?.destroy()
  }, [])

  return (
    <div>
      <div className="stats-grid">
        <div className="stat-card gold"><div className="stat-label">Total Revenue</div><div className="stat-value">{fmt(totalRevenue)}</div><div className="stat-sub">Delivered &amp; shipped orders</div></div>
        <div className="stat-card sage"><div className="stat-label">Total Orders</div><div className="stat-value">{fmtN(orders.length)}</div><div className="stat-sub">{pending} pending / processing</div></div>
        <div className="stat-card sky"><div className="stat-label">Books in Catalogue</div><div className="stat-value">{fmtN(books.length)}</div><div className="stat-sub">{lowStock.length} with low stock</div></div>
        <div className="stat-card rust"><div className="stat-label">Customers</div><div className="stat-value">{fmtN(customers.length)}</div><div className="stat-sub">Active accounts</div></div>
      </div>

      <div className="charts-grid">
        <div className="chart-card"><div className="chart-title">📊 Monthly Revenue</div><canvas ref={r1}/></div>
        <div className="chart-card"><div className="chart-title">📚 Books by Genre</div><canvas ref={r2}/></div>
      </div>

      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
        <div className="card">
          <div className="card-header"><span className="card-title">🏆 Top Selling Books</span></div>
          <div className="card-body" style={{padding:'12px 16px'}}>
            {topBooks.map((b,i) => (
              <div className="top-item" key={i}>
                <div className={`rank ${['r1','r2','r3','',''][i]}`}>{i+1}</div>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{fontSize:13,fontWeight:500,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{b.title}</div>
                  <div style={{fontSize:11,color:'var(--ink3)'}}>{b.sold} sold</div>
                </div>
                <div style={{fontSize:13,fontWeight:600,color:'var(--gold)',flexShrink:0}}>{fmt(b.revenue)}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-header"><span className="card-title">⚠️ Low Stock Alert</span></div>
          <div className="card-body" style={{padding:'12px 16px'}}>
            {lowStock.length === 0 && <div className="empty-state" style={{padding:24}}><p>All books well stocked ✓</p></div>}
            {lowStock.map((b,i) => (
              <div className="top-item" key={i}>
                <div style={{width:8,height:8,borderRadius:'50%',background:b.stock===0?'var(--red)':b.stock<3?'var(--amber)':'var(--gold)',flexShrink:0,marginTop:2}}/>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{fontSize:13,fontWeight:500,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{b.title}</div>
                  <div style={{fontSize:11,color:'var(--ink3)'}}>Min: {b.min_stock}</div>
                </div>
                <span className={`badge ${b.stock===0?'badge-red':b.stock<5?'badge-amber':'badge-gold'}`}>{b.stock} left</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card" style={{marginTop:16}}>
        <div className="card-header"><span className="card-title">📦 Recent Orders</span></div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>#</th><th>Customer</th><th>Status</th><th>Total</th><th>Date</th></tr></thead>
            <tbody>
              {recentOrders.map(o => (
                <tr key={o.id}>
                  <td className="mono">#{String(o.id).padStart(4,'0')}</td>
                  <td>{o.customer_name}</td>
                  <td><span className={`badge ${STATUS_BADGE[o.status]||'badge-sky'}`}>{o.status}</span></td>
                  <td style={{fontWeight:600,color:'var(--gold)'}}>{fmt(o.total)}</td>
                  <td style={{color:'var(--ink3)'}}>{o.created_at?.slice(0,10)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

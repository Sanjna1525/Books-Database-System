import { useDBContext } from '../context/DBContext'
import { fmt, fmtN, CHART_COLORS } from '../utils/helpers'

export default function Reports() {
  const { store } = useDBContext()

  const books      = store.getAll('books')
  const orders     = store.getAll('orders')
  const orderItems = store.getAll('order_items')
  const customers  = store.getAll('customers')

  const shipped    = orders.filter(o=>['delivered','shipped'].includes(o.status))
  const totalRevenue = shipped.reduce((s,o)=>s+o.total,0)
  const totalCost  = orderItems.reduce((s,i)=>{ const b=books.find(x=>x.id===i.book_id); return s+(b?i.quantity*b.cost_price:0) },0)
  const grossProfit = totalRevenue - totalCost
  const totalOrders = orders.length
  const deliveredCount = orders.filter(o=>o.status==='delivered').length
  const repeatCustomers = Object.values(orders.reduce((m,o)=>{m[o.customer_id]=(m[o.customer_id]||0)+1;return m},{})).filter(c=>c>1).length
  const totalStock  = books.reduce((s,b)=>s+b.stock,0)
  const stockValue  = books.reduce((s,b)=>s+b.stock*b.cost_price,0)
  const lowStock    = books.filter(b=>b.stock<=b.min_stock)

  // Top book
  const bookSales={}
  orderItems.forEach(i=>{bookSales[i.book_id]=(bookSales[i.book_id]||{title:i.book_title,sold:0});bookSales[i.book_id].sold+=i.quantity})
  const topBook=Object.values(bookSales).sort((a,b)=>b.sold-a.sold)[0]

  // Genre breakdown
  const genreMap={}
  books.forEach(b=>{if(!genreMap[b.genre])genreMap[b.genre]={books:0,stock:0,sold:0};genreMap[b.genre].books++;genreMap[b.genre].stock+=b.stock})
  orderItems.forEach(i=>{const b=books.find(x=>x.id===i.book_id);if(b&&genreMap[b.genre])genreMap[b.genre].sold+=i.quantity})
  const genreBreakdown=Object.entries(genreMap).sort((a,b)=>b[1].sold-a[1].sold)

  // City revenue
  const cityMap={}
  orders.forEach(o=>{const c=customers.find(x=>x.id===o.customer_id);if(c?.city){if(!cityMap[c.city])cityMap[c.city]={revenue:0,count:0};cityMap[c.city].revenue+=o.total;cityMap[c.city].count++}})
  const cityRevenue=Object.entries(cityMap).sort((a,b)=>b[1].revenue-a[1].revenue).slice(0,6)

  const pct=(a,b)=>b>0?(a/b*100).toFixed(1):0

  return (
    <div>
      <div className="report-box">
        <h3>Executive Summary Report</h3>
        <p>Comprehensive overview of BookVault operations</p>
        <div className="report-grid">
          <div className="report-stat"><label>Total Revenue</label><span>{fmt(totalRevenue)}</span></div>
          <div className="report-stat"><label>Gross Profit</label><span>{fmt(grossProfit)}</span></div>
          <div className="report-stat"><label>Profit Margin</label><span>{pct(grossProfit,totalRevenue)}%</span></div>
          <div className="report-stat"><label>Total Orders</label><span>{totalOrders}</span></div>
          <div className="report-stat"><label>Delivered</label><span>{deliveredCount}</span></div>
          <div className="report-stat"><label>Delivery Rate</label><span>{pct(deliveredCount,totalOrders)}%</span></div>
        </div>
      </div>

      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:16,marginBottom:16}}>
        <div className="insight-card">
          <h4>👥 Customer Health</h4>
          <div style={{fontSize:24,fontWeight:700,fontFamily:'Playfair Display,serif',margin:'8px 0'}}>{customers.length}</div>
          <p>Total registered customers. <strong style={{color:'var(--sage)'}}>{repeatCustomers}</strong> are repeat buyers ({pct(repeatCustomers,customers.length)}% retention).</p>
        </div>
        <div className="insight-card">
          <h4>📦 Inventory Value</h4>
          <div style={{fontSize:24,fontWeight:700,fontFamily:'Playfair Display,serif',margin:'8px 0'}}>{fmt(stockValue)}</div>
          <p>Tied up in {fmtN(totalStock)} books. {lowStock.length} titles need reorder.</p>
        </div>
        <div className="insight-card">
          <h4>🏆 Top Performer</h4>
          <div style={{fontSize:14,fontWeight:600,margin:'8px 0',color:'var(--gold)'}}>{topBook?.title||'—'}</div>
          <p>Best selling book with {topBook?.sold||0} copies sold.</p>
        </div>
      </div>

      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16,marginBottom:16}}>
        <div className="card">
          <div className="card-header"><span className="card-title">📚 Genre Breakdown</span></div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Genre</th><th>Books</th><th>Stock</th><th>Units Sold</th></tr></thead>
              <tbody>
                {genreBreakdown.map(([g,d],i)=>(
                  <tr key={i}><td><span className="tag">{g}</span></td><td>{d.books}</td><td>{d.stock}</td><td style={{fontWeight:600,color:'var(--sage)'}}>{d.sold}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="card-header"><span className="card-title">🗺 Revenue by City</span></div>
          <div className="card-body" style={{padding:'12px 16px'}}>
            {cityRevenue.map(([city,data],i)=>{
              const max=cityRevenue[0]?.[1].revenue||1
              return (
                <div key={i} style={{marginBottom:12}}>
                  <div style={{display:'flex',justifyContent:'space-between',fontSize:13,marginBottom:4}}>
                    <span style={{fontWeight:500}}>🏙 {city}</span><span style={{color:'var(--gold)',fontWeight:600}}>{fmt(data.revenue)}</span>
                  </div>
                  <div className="progress-bar"><div className="progress-fill" style={{width:`${(data.revenue/max*100).toFixed(1)}%`,background:CHART_COLORS[i%CHART_COLORS.length]}}/></div>
                  <div style={{fontSize:11,color:'var(--ink3)',marginTop:2}}>{data.count} order(s)</div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {lowStock.length>0&&(
        <div className="card">
          <div className="card-header"><span className="card-title">⚠️ Reorder Required ({lowStock.length} books)</span></div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Book</th><th>Author</th><th>Genre</th><th>Stock</th><th>Min</th><th>Shortfall</th></tr></thead>
              <tbody>
                {lowStock.map(b=>(
                  <tr key={b.id}>
                    <td style={{fontWeight:500}}>{b.title}</td>
                    <td style={{color:'var(--ink3)'}}>{b.author}</td>
                    <td><span className="tag">{b.genre}</span></td>
                    <td><span className={`badge ${b.stock===0?'badge-red':'badge-amber'}`}>{b.stock}</span></td>
                    <td>{b.min_stock}</td>
                    <td style={{fontWeight:600,color:'var(--rust)'}}>{Math.max(0,b.min_stock-b.stock)} needed</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

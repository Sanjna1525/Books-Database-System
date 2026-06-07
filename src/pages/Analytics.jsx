import { useEffect, useRef } from 'react'
import { Chart } from 'chart.js/auto'
import { useDBContext } from '../context/DBContext'
import { fmt, CHART_COLORS } from '../utils/helpers'

export default function Analytics() {
  const { store } = useDBContext()
  const r1=useRef(),r2=useRef(),r3=useRef(),r4=useRef()
  const ci=useRef({})

  const books      = store.getAll('books')
  const orders     = store.getAll('orders')
  const orderItems = store.getAll('order_items')
  const customers  = store.getAll('customers')

  // Revenue by genre
  const genreRev = {}
  orderItems.forEach(i => {
    const b = books.find(x=>x.id===i.book_id)
    if (!b) return
    if (!genreRev[b.genre]) genreRev[b.genre] = { revenue:0, units:0 }
    genreRev[b.genre].revenue += i.subtotal
    genreRev[b.genre].units   += i.quantity
  })
  const revByGenre = Object.entries(genreRev).sort((a,b)=>b[1].revenue-a[1].revenue)

  // Status counts
  const statusCount = {}
  orders.forEach(o => { statusCount[o.status]=(statusCount[o.status]||0)+1 })

  // Top customers
  const custSpend = {}
  orders.forEach(o => {
    if (!custSpend[o.customer_id]) custSpend[o.customer_id]={name:o.customer_name,spend:0,count:0}
    custSpend[o.customer_id].spend+=o.total
    custSpend[o.customer_id].count++
  })
  const topCustomers = Object.values(custSpend).sort((a,b)=>b.spend-a.spend).slice(0,6)

  // Profit by book
  const bookProfit = {}
  orderItems.forEach(i => {
    const b = books.find(x=>x.id===i.book_id)
    if (!b) return
    if (!bookProfit[b.id]) bookProfit[b.id]={title:b.title,revenue:0,cost:0,sold:0}
    bookProfit[b.id].revenue+=i.subtotal
    bookProfit[b.id].cost+=i.quantity*b.cost_price
    bookProfit[b.id].sold+=i.quantity
  })
  const profitByBook = Object.values(bookProfit).sort((a,b)=>b.revenue-a.revenue).slice(0,8)

  const delivered   = orders.filter(o=>o.status!=='pending')
  const avgOrderVal = delivered.length ? delivered.reduce((s,o)=>s+o.total,0)/delivered.length : 0
  const convRate    = orders.length ? (orders.filter(o=>o.status==='delivered').length/orders.length*100).toFixed(1) : 0

  const mk = (ref,key,type,data,opts={}) => {
    ci.current[key]?.destroy()
    if (!ref.current) return
    ci.current[key] = new Chart(ref.current,{type,data,options:{responsive:true,...opts}})
  }

  useEffect(()=>{
    mk(r1,'g','bar',{labels:revByGenre.map(g=>g[0]),datasets:[{label:'Revenue',data:revByGenre.map(g=>g[1].revenue),backgroundColor:CHART_COLORS,borderRadius:4}]},{plugins:{legend:{display:false}},scales:{y:{ticks:{callback:v=>'₹'+v.toLocaleString('en-IN')}}}})
    mk(r2,'s','pie',{labels:Object.keys(statusCount),datasets:[{data:Object.values(statusCount),backgroundColor:['#3d6b4f','#1e4a7a','#c8901a','#e8b04a'],borderWidth:2,borderColor:'#faf7f2'}]},{plugins:{legend:{position:'bottom',labels:{font:{size:11}}}}})
    mk(r3,'c','bar',{labels:topCustomers.map(c=>c.name),datasets:[{label:'Spend',data:topCustomers.map(c=>c.spend),backgroundColor:'rgba(61,107,79,0.7)',borderRadius:4}]},{indexAxis:'y',plugins:{legend:{display:false}},scales:{x:{ticks:{callback:v=>'₹'+v.toLocaleString('en-IN')}}}})
    mk(r4,'p','bar',{labels:profitByBook.map(b=>b.title.length>16?b.title.slice(0,16)+'…':b.title),datasets:[{label:'Revenue',data:profitByBook.map(b=>b.revenue),backgroundColor:'rgba(200,144,26,0.7)',borderRadius:4},{label:'Cost',data:profitByBook.map(b=>b.cost),backgroundColor:'rgba(139,58,42,0.5)',borderRadius:4}]},{plugins:{legend:{position:'top'}},scales:{y:{ticks:{callback:v=>'₹'+v.toLocaleString('en-IN')}}}})
    return ()=>Object.values(ci.current).forEach(c=>c.destroy())
  },[])

  return (
    <div>
      <div className="stats-grid" style={{marginBottom:24}}>
        <div className="stat-card gold"><div className="stat-label">Avg Order Value</div><div className="stat-value">{fmt(avgOrderVal)}</div></div>
        <div className="stat-card sage"><div className="stat-label">Delivery Rate</div><div className="stat-value">{convRate}%</div><div className="stat-sub">Orders delivered</div></div>
        <div className="stat-card sky"><div className="stat-label">Top Genre</div><div className="stat-value" style={{fontSize:18,marginTop:4}}>{revByGenre[0]?.[0]||'—'}</div><div className="stat-sub">{fmt(revByGenre[0]?.[1].revenue)}</div></div>
        <div className="stat-card rust"><div className="stat-label">Best Customer</div><div className="stat-value" style={{fontSize:16,marginTop:4}}>{topCustomers[0]?.name||'—'}</div><div className="stat-sub">{fmt(topCustomers[0]?.spend)}</div></div>
      </div>

      <div className="charts-grid">
        <div className="chart-card"><div className="chart-title">💰 Revenue by Genre</div><canvas ref={r1}/></div>
        <div className="chart-card"><div className="chart-title">🎯 Order Status</div><canvas ref={r2}/></div>
        <div className="chart-card"><div className="chart-title">👑 Top Customers</div><canvas ref={r3}/></div>
        <div className="chart-card"><div className="chart-title">📈 Revenue vs Cost</div><canvas ref={r4}/></div>
      </div>

      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
        <div className="card">
          <div className="card-header"><span className="card-title">📊 Genre Performance</span></div>
          <div className="card-body" style={{padding:'12px 16px'}}>
            {revByGenre.map(([genre,data],i)=>{
              const max=revByGenre[0]?.[1].revenue||1
              return (
                <div key={genre} style={{marginBottom:12}}>
                  <div style={{display:'flex',justifyContent:'space-between',fontSize:13,marginBottom:4}}>
                    <span style={{fontWeight:500}}>{genre}</span><span style={{color:'var(--gold)',fontWeight:600}}>{fmt(data.revenue)}</span>
                  </div>
                  <div className="progress-bar"><div className="progress-fill" style={{width:`${(data.revenue/max*100).toFixed(1)}%`,background:CHART_COLORS[i%CHART_COLORS.length]}}/></div>
                  <div style={{fontSize:11,color:'var(--ink3)',marginTop:2}}>{data.units} units sold</div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="card">
          <div className="card-header"><span className="card-title">🔥 Profit Analysis</span></div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Book</th><th>Revenue</th><th>Cost</th><th>Profit</th></tr></thead>
              <tbody>
                {profitByBook.map((b,i)=>{
                  const profit=b.revenue-b.cost
                  const margin=b.revenue>0?(profit/b.revenue*100).toFixed(0):0
                  return <tr key={i}>
                    <td style={{maxWidth:130}}><div style={{overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap',fontSize:12}}>{b.title}</div></td>
                    <td style={{fontSize:12}}>{fmt(b.revenue)}</td>
                    <td style={{fontSize:12}}>{fmt(b.cost)}</td>
                    <td><span className={`badge ${profit>500?'badge-green':profit>100?'badge-amber':'badge-red'}`}>{fmt(profit)} ({margin}%)</span></td>
                  </tr>
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}

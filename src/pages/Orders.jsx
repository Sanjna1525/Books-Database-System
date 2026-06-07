import { useState } from 'react'
import { useDBContext } from '../context/DBContext'
import { useToast } from '../context/ToastContext'
import { fmt, STATUS_BADGE, ORDER_STATUSES } from '../utils/helpers'

export default function Orders() {
  const { store, commit } = useDBContext()
  const toast = useToast()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [modal, setModal] = useState(null)
  const [detail, setDetail] = useState(null)
  const [form, setForm] = useState({ customer_id:'', notes:'', discount:0 })
  const [cart, setCart] = useState([{ book_id:'', qty:1 }])

  let orders = store.getAll('orders')
  if (search)       orders = orders.filter(o => o.customer_name.toLowerCase().includes(search.toLowerCase()))
  if (statusFilter) orders = orders.filter(o => o.status === statusFilter)
  orders = orders.sort((a,b) => b.id - a.id)

  const customers = store.getAll('customers').sort((a,b)=>a.name.localeCompare(b.name))
  const books     = store.getAll('books').sort((a,b)=>a.title.localeCompare(b.title))

  const openDetail = o => {
    const items = store.getAll('order_items', i => i.order_id === o.id)
    setDetail({ ...o, items })
  }

  const getTotal = () => {
    const sub = cart.reduce((s,i) => {
      if (!i.book_id) return s
      const b = books.find(x => x.id == i.book_id)
      return s + (b ? b.sell_price * i.qty : 0)
    }, 0)
    return Math.max(0, sub - (+form.discount || 0))
  }

  const saveOrder = () => {
    const valid = cart.filter(i => i.book_id && i.qty > 0)
    if (!form.customer_id) { toast('Select a customer','error'); return }
    if (!valid.length)     { toast('Add at least one book','error'); return }
    const cust = customers.find(c => c.id == form.customer_id)
    const total = getTotal()
    const orderId = store.insert('orders', { customer_id:+form.customer_id, customer_name:cust?.name||'', status:'pending', total, discount:+form.discount||0, notes:form.notes||'' })
    valid.forEach(item => {
      const b = books.find(x => x.id == item.book_id)
      if (!b) return
      store.insert('order_items', { order_id:orderId, book_id:b.id, book_title:b.title, quantity:item.qty, unit_price:b.sell_price, subtotal:b.sell_price*item.qty })
      store.update('books', r => r.id === b.id, { stock: Math.max(0, b.stock - item.qty) })
    })
    toast('Order created! ✓'); setModal(null); commit()
  }

  const updateStatus = (id, status) => {
    store.update('orders', r => r.id === id, { status })
    if (detail?.id === id) setDetail(d => ({ ...d, status }))
    toast('Status updated'); commit()
  }

  const delOrder = id => {
    if (!confirm('Delete this order?')) return
    store.delete('order_items', i => i.order_id === id)
    store.delete('orders', o => o.id === id)
    setDetail(null); toast('Order deleted','error'); commit()
  }

  return (
    <div>
      <div className="section-gap">
        <div className="search-input"><span>🔍</span><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search orders..."/></div>
        <select className="select-styled" value={statusFilter} onChange={e=>setStatusFilter(e.target.value)}>
          <option value="">All Status</option>
          {ORDER_STATUSES.map(s=><option key={s} value={s}>{s.charAt(0).toUpperCase()+s.slice(1)}</option>)}
        </select>
        <button className="btn btn-primary" onClick={()=>{setForm({customer_id:'',notes:'',discount:0});setCart([{book_id:'',qty:1}]);setModal('add')}}>+ New Order</button>
      </div>

      <div style={{display:'grid',gridTemplateColumns:detail?'1fr 360px':'1fr',gap:16}}>
        <div className="card">
          <div className="table-wrap">
            <table>
              <thead><tr><th>Order #</th><th>Customer</th><th>Status</th><th>Items</th><th>Total</th><th>Date</th><th>Update</th></tr></thead>
              <tbody>
                {orders.length===0&&<tr><td colSpan={7}><div className="empty-state"><p>No orders found</p></div></td></tr>}
                {orders.map(o => {
                  const itemCount = store.getAll('order_items', i => i.order_id === o.id).length
                  return (
                    <tr key={o.id} onClick={()=>openDetail(o)} style={{cursor:'pointer'}}>
                      <td className="mono" style={{fontWeight:600}}>#{String(o.id).padStart(4,'0')}</td>
                      <td>{o.customer_name}</td>
                      <td><span className={`badge ${STATUS_BADGE[o.status]||'badge-sky'}`}>{o.status}</span></td>
                      <td style={{color:'var(--ink3)'}}>{itemCount}</td>
                      <td style={{fontWeight:600,color:'var(--gold)'}}>{fmt(o.total)}</td>
                      <td style={{color:'var(--ink3)'}}>{o.created_at?.slice(0,10)}</td>
                      <td onClick={e=>e.stopPropagation()}>
                        <select className="select-styled" style={{fontSize:11,padding:'3px 6px'}} value={o.status} onChange={e=>updateStatus(o.id,e.target.value)}>
                          {ORDER_STATUSES.map(s=><option key={s} value={s}>{s}</option>)}
                        </select>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>

        {detail && (
          <div className="card" style={{position:'sticky',top:76,alignSelf:'start'}}>
            <div className="card-header"><span className="card-title">#{String(detail.id).padStart(4,'0')} Details</span><button className="close-btn" onClick={()=>setDetail(null)}>✕</button></div>
            <div className="card-body">
              <div style={{marginBottom:12}}>
                <div style={{fontSize:15,fontWeight:600,marginBottom:4}}>{detail.customer_name}</div>
                <span className={`badge ${STATUS_BADGE[detail.status]||'badge-sky'}`}>{detail.status}</span>
              </div>
              <div className="divider"/>
              <div style={{fontSize:13,fontWeight:600,marginBottom:8,color:'var(--ink3)'}}>ITEMS</div>
              {(detail.items||[]).map((item,i)=>(
                <div key={i} style={{display:'flex',justifyContent:'space-between',marginBottom:8,fontSize:13}}>
                  <div><div style={{fontWeight:500}}>{item.book_title}</div><div style={{color:'var(--ink3)',fontSize:11}}>x{item.quantity} × {fmt(item.unit_price)}</div></div>
                  <div style={{fontWeight:600}}>{fmt(item.subtotal)}</div>
                </div>
              ))}
              <div className="divider"/>
              {detail.discount>0&&<div style={{display:'flex',justifyContent:'space-between',fontSize:13,marginBottom:6,color:'var(--sage)'}}><span>Discount</span><span>-{fmt(detail.discount)}</span></div>}
              <div style={{display:'flex',justifyContent:'space-between',fontWeight:700,fontSize:16}}>
                <span>Total</span><span style={{color:'var(--gold)'}}>{fmt(detail.total)}</span>
              </div>
              {detail.notes&&<div style={{marginTop:12,fontSize:12,color:'var(--ink3)',fontStyle:'italic'}}>"{detail.notes}"</div>}
              <div className="divider"/>
              <button className="btn btn-danger" style={{width:'100%'}} onClick={()=>delOrder(detail.id)}>🗑 Delete Order</button>
            </div>
          </div>
        )}
      </div>

      {modal==='add'&&(
        <div className="modal-overlay">
          <div className="modal" style={{maxWidth:680}}>
            <div className="modal-header"><h2>New Order</h2><button className="close-btn" onClick={()=>setModal(null)}>✕</button></div>
            <div className="modal-body">
              <div className="form-grid">
                <div className="form-group full">
                  <label>Customer *</label>
                  <select value={form.customer_id} onChange={e=>setForm(p=>({...p,customer_id:e.target.value}))}>
                    <option value="">— Select Customer —</option>
                    {customers.map(c=><option key={c.id} value={c.id}>{c.name} — {c.city||'Unknown'}</option>)}
                  </select>
                </div>
                <div className="form-group"><label>Discount (₹)</label><input type="number" value={form.discount} onChange={e=>setForm(p=>({...p,discount:e.target.value}))}/></div>
                <div className="form-group"><label>Notes</label><input value={form.notes} onChange={e=>setForm(p=>({...p,notes:e.target.value}))} placeholder="Special instructions..."/></div>
              </div>
              <div className="divider"/>
              <div style={{fontSize:13,fontWeight:600,marginBottom:12,color:'var(--ink3)'}}>BOOKS</div>
              {cart.map((item,i)=>(
                <div key={i} style={{display:'flex',gap:8,marginBottom:8,alignItems:'center'}}>
                  <select style={{flex:1,padding:'8px 10px',border:'1px solid var(--cream3)',borderRadius:8,fontSize:13}} value={item.book_id} onChange={e=>setCart(c=>c.map((r,idx)=>idx===i?{...r,book_id:e.target.value}:r))}>
                    <option value="">— Select Book —</option>
                    {books.map(b=><option key={b.id} value={b.id}>{b.title} — {fmt(b.sell_price)} (stock:{b.stock})</option>)}
                  </select>
                  <input type="number" min="1" value={item.qty} onChange={e=>setCart(c=>c.map((r,idx)=>idx===i?{...r,qty:+e.target.value||1}:r))} style={{width:64,padding:'8px',border:'1px solid var(--cream3)',borderRadius:8,fontSize:13}}/>
                  <button className="btn btn-danger btn-sm" onClick={()=>setCart(c=>c.filter((_,idx)=>idx!==i))}>✕</button>
                </div>
              ))}
              <button className="btn btn-secondary btn-sm" onClick={()=>setCart(c=>[...c,{book_id:'',qty:1}])}>+ Add Book</button>
              <div className="divider"/>
              <div style={{textAlign:'right',fontSize:18,fontWeight:700,color:'var(--gold)'}}>Total: {fmt(getTotal())}</div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={()=>setModal(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={saveOrder}>Place Order</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

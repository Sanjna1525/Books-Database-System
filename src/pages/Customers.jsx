import { useState } from 'react'
import { useDBContext } from '../context/DBContext'
import { useToast } from '../context/ToastContext'
import { fmt, initials, getAvatarStyle, customerTier, tierBadgeClass, STATUS_BADGE } from '../utils/helpers'

const empty = () => ({ name:'',email:'',phone:'',address:'',city:'',notes:'' })

export default function Customers() {
  const { store, commit } = useDBContext()
  const toast = useToast()
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState(empty())

  const f = field => ({ value: form[field]??'', onChange: e => setForm(p=>({...p,[field]:e.target.value})) })

  const orders = store.getAll('orders')
  let customers = store.getAll('customers').map(c => {
    const co = orders.filter(o => o.customer_id === c.id)
    return { ...c, order_count: co.length, total_spend: co.reduce((s,o)=>s+o.total,0) }
  })
  if (search) customers = customers.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    (c.email||'').toLowerCase().includes(search.toLowerCase()) ||
    (c.city||'').toLowerCase().includes(search.toLowerCase())
  )
  customers.sort((a,b) => b.total_spend - a.total_spend)

  const save = () => {
    if (!form.name) { toast('Name is required','error'); return }
    const data = { name:form.name, email:form.email||'', phone:form.phone||'', address:form.address||'', city:form.city||'', notes:form.notes||'' }
    if (modal==='add') { store.insert('customers',data); toast('Customer added') }
    else { store.update('customers',r=>r.id===modal.id,data); toast('Customer updated') }
    setModal(null); setSelected(null); commit()
  }

  const del = id => {
    if (!confirm('Delete this customer?')) return
    store.delete('customers',r=>r.id===id)
    setSelected(null); toast('Customer deleted','error'); commit()
  }

  const selectCustomer = c => {
    if (selected?.id===c.id) { setSelected(null); return }
    const custOrders = orders.filter(o=>o.customer_id===c.id).sort((a,b)=>b.id-a.id)
    setSelected({...c, orders:custOrders})
  }

  return (
    <div>
      <div className="section-gap">
        <div className="search-input"><span>🔍</span><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search customers..."/></div>
        <button className="btn btn-primary" onClick={()=>{setForm(empty());setModal('add')}}>+ Add Customer</button>
        <span style={{marginLeft:'auto',color:'var(--ink3)',fontSize:13}}>{customers.length} customers</span>
      </div>

      <div style={{display:'grid',gridTemplateColumns:selected?'1fr 340px':'1fr',gap:16}}>
        <div className="card">
          <div className="table-wrap">
            <table>
              <thead><tr><th>Customer</th><th>City</th><th>Orders</th><th>Total Spend</th><th>Tier</th><th></th></tr></thead>
              <tbody>
                {customers.length===0&&<tr><td colSpan={6}><div className="empty-state"><p>No customers found</p></div></td></tr>}
                {customers.map(c => {
                  const tier = customerTier(c.total_spend)
                  return (
                    <tr key={c.id} onClick={()=>selectCustomer(c)} style={{cursor:'pointer',background:selected?.id===c.id?'var(--cream2)':''}}>
                      <td>
                        <div style={{display:'flex',alignItems:'center',gap:10}}>
                          <div className="customer-avatar" style={getAvatarStyle(c.name)}>{initials(c.name)}</div>
                          <div><div style={{fontWeight:500,fontSize:14}}>{c.name}</div><div style={{fontSize:11,color:'var(--ink3)'}}>{c.email}</div></div>
                        </div>
                      </td>
                      <td style={{color:'var(--ink3)'}}>{c.city||'—'}</td>
                      <td>{c.order_count}</td>
                      <td style={{fontWeight:600,color:'var(--gold)'}}>{fmt(c.total_spend)}</td>
                      <td><span className={`badge ${tierBadgeClass(tier)}`}>{tier}</span></td>
                      <td onClick={e=>e.stopPropagation()}>
                        <div style={{display:'flex',gap:4}}>
                          <button className="btn btn-secondary btn-sm" onClick={()=>{setForm({...c});setModal(c)}}>✏️</button>
                          <button className="btn btn-danger btn-sm" onClick={()=>del(c.id)}>🗑</button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>

        {selected&&(
          <div className="card" style={{alignSelf:'start',position:'sticky',top:76}}>
            <div className="card-header"><span className="card-title">Customer Profile</span><button className="close-btn" onClick={()=>setSelected(null)}>✕</button></div>
            <div className="card-body">
              <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:16}}>
                <div className="customer-avatar" style={{...getAvatarStyle(selected.name),width:48,height:48,fontSize:18,borderRadius:'50%'}}>{initials(selected.name)}</div>
                <div>
                  <div style={{fontWeight:600,fontSize:16}}>{selected.name}</div>
                  <span className={`badge ${tierBadgeClass(customerTier(selected.total_spend))}`}>{customerTier(selected.total_spend)}</span>
                </div>
              </div>
              {[['📧',selected.email],['📱',selected.phone],['🏙',selected.city],['📍',selected.address]].filter(([,v])=>v).map(([icon,val],i)=>(
                <div key={i} style={{display:'flex',gap:8,marginBottom:6,fontSize:13}}><span>{icon}</span><span style={{color:'var(--ink2)'}}>{val}</span></div>
              ))}
              {selected.notes&&<div style={{marginTop:8,fontSize:12,color:'var(--ink3)',fontStyle:'italic',borderTop:'1px solid var(--cream3)',paddingTop:8}}>"{selected.notes}"</div>}
              <div className="divider"/>
              <div style={{display:'flex',gap:16,marginBottom:12}}>
                <div><div style={{fontSize:11,color:'var(--ink3)'}}>Orders</div><div style={{fontWeight:700,fontSize:20}}>{selected.order_count}</div></div>
                <div><div style={{fontSize:11,color:'var(--ink3)'}}>Total Spend</div><div style={{fontWeight:700,fontSize:16,color:'var(--gold)'}}>{fmt(selected.total_spend)}</div></div>
                <div><div style={{fontSize:11,color:'var(--ink3)'}}>Avg Order</div><div style={{fontWeight:700,fontSize:14}}>{selected.order_count>0?fmt(selected.total_spend/selected.order_count):'—'}</div></div>
              </div>
              <div style={{fontSize:12,fontWeight:600,color:'var(--ink3)',marginBottom:8}}>RECENT ORDERS</div>
              {(selected.orders||[]).slice(0,5).map(o=>(
                <div key={o.id} style={{display:'flex',justifyContent:'space-between',fontSize:12,marginBottom:6,padding:'6px 0',borderBottom:'1px solid var(--cream3)'}}>
                  <span className="mono">#{String(o.id).padStart(4,'0')}</span>
                  <span style={{color:'var(--ink3)'}}>{o.created_at?.slice(0,10)}</span>
                  <span className={`badge ${STATUS_BADGE[o.status]||'badge-sky'}`}>{o.status}</span>
                  <span style={{fontWeight:600,color:'var(--gold)'}}>{fmt(o.total)}</span>
                </div>
              ))}
              {!selected.orders?.length&&<div style={{fontSize:12,color:'var(--ink3)',textAlign:'center',padding:12}}>No orders yet</div>}
            </div>
          </div>
        )}
      </div>

      {modal&&(
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header"><h2>{modal==='add'?'Add Customer':'Edit Customer'}</h2><button className="close-btn" onClick={()=>setModal(null)}>✕</button></div>
            <div className="modal-body">
              <div className="form-grid">
                <div className="form-group full"><label>Name *</label><input {...f('name')} placeholder="Full name"/></div>
                <div className="form-group"><label>Email</label><input type="email" {...f('email')} placeholder="email@example.com"/></div>
                <div className="form-group"><label>Phone</label><input {...f('phone')} placeholder="9876543210"/></div>
                <div className="form-group"><label>City</label><input {...f('city')} placeholder="Delhi"/></div>
                <div className="form-group"><label>Address</label><input {...f('address')} placeholder="Street address"/></div>
                <div className="form-group full"><label>Notes</label><textarea {...f('notes')} placeholder="Preferences, notes..."/></div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={()=>setModal(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={save}>Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

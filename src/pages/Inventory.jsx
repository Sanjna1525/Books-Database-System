import { useState } from 'react'
import { useDBContext } from '../context/DBContext'
import { useToast } from '../context/ToastContext'
import { fmt, GENRES } from '../utils/helpers'

const empty = () => ({ title:'',author:'',isbn:'',genre:'Fiction',publisher:'',year:'',cost_price:'',sell_price:'',stock:'',min_stock:'5',description:'' })

export default function Inventory() {
  const { store, commit } = useDBContext()
  const toast = useToast()
  const [search, setSearch] = useState('')
  const [genreFilter, setGenreFilter] = useState('')
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState(empty())

  const f = field => ({ value: form[field] ?? '', onChange: e => setForm(p => ({ ...p, [field]: e.target.value })) })

  let books = store.getAll('books')
  if (search)      books = books.filter(b => b.title.toLowerCase().includes(search.toLowerCase()) || b.author.toLowerCase().includes(search.toLowerCase()) || (b.isbn||'').includes(search))
  if (genreFilter) books = books.filter(b => b.genre === genreFilter)
  books = books.sort((a,b) => a.title.localeCompare(b.title))

  const save = () => {
    if (!form.title || !form.author) { toast('Title & author required', 'error'); return }
    const data = { title:form.title, author:form.author, isbn:form.isbn||'', genre:form.genre, publisher:form.publisher||'', year:form.year?+form.year:null, cost_price:+form.cost_price||0, sell_price:+form.sell_price||0, stock:+form.stock||0, min_stock:+form.min_stock||5, description:form.description||'' }
    if (modal === 'add') { store.insert('books', data); toast('Book added') }
    else { store.update('books', r => r.id === modal.id, data); toast('Book updated') }
    setModal(null); commit()
  }

  const del = id => { if (!confirm('Delete this book?')) return; store.delete('books', r => r.id === id); toast('Deleted','error'); commit() }

  const stockBadge = b => b.stock === 0 ? <span className="badge badge-red">Out of Stock</span>
    : b.stock <= b.min_stock ? <span className="badge badge-amber">Low: {b.stock}</span>
    : <span className="badge badge-green">{b.stock}</span>

  return (
    <div>
      <div className="section-gap">
        <div className="search-input"><span>🔍</span><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search books..."/></div>
        <select className="select-styled" value={genreFilter} onChange={e=>setGenreFilter(e.target.value)}>
          <option value="">All Genres</option>
          {GENRES.map(g=><option key={g} value={g}>{g}</option>)}
        </select>
        <button className="btn btn-primary" onClick={()=>{setForm(empty());setModal('add')}}>+ Add Book</button>
        <span style={{marginLeft:'auto',color:'var(--ink3)',fontSize:13}}>{books.length} books</span>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead><tr><th>Title</th><th>Author</th><th>Genre</th><th>ISBN</th><th>Cost</th><th>Price</th><th>Stock</th><th>Margin</th><th></th></tr></thead>
            <tbody>
              {books.length===0 && <tr><td colSpan={9}><div className="empty-state"><p>No books found</p></div></td></tr>}
              {books.map(b => {
                const margin = b.sell_price>0?((b.sell_price-b.cost_price)/b.sell_price*100).toFixed(1):0
                return (
                  <tr key={b.id}>
                    <td style={{fontWeight:500,maxWidth:180}}><div style={{overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{b.title}</div></td>
                    <td style={{color:'var(--ink3)'}}>{b.author}</td>
                    <td><span className="tag">{b.genre}</span></td>
                    <td className="mono" style={{color:'var(--ink3)'}}>{b.isbn||'—'}</td>
                    <td>{fmt(b.cost_price)}</td>
                    <td style={{fontWeight:600}}>{fmt(b.sell_price)}</td>
                    <td>{stockBadge(b)}</td>
                    <td><span className={`badge ${margin>30?'badge-green':margin>15?'badge-amber':'badge-red'}`}>{margin}%</span></td>
                    <td>
                      <div style={{display:'flex',gap:4}}>
                        <button className="btn btn-secondary btn-sm" onClick={()=>{setForm({...b});setModal(b)}}>✏️</button>
                        <button className="btn btn-danger btn-sm" onClick={()=>del(b.id)}>🗑</button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {modal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header"><h2>{modal==='add'?'Add New Book':'Edit Book'}</h2><button className="close-btn" onClick={()=>setModal(null)}>✕</button></div>
            <div className="modal-body">
              <div className="form-grid">
                <div className="form-group full"><label>Title *</label><input {...f('title')} placeholder="Book title"/></div>
                <div className="form-group"><label>Author *</label><input {...f('author')} placeholder="Author name"/></div>
                <div className="form-group"><label>ISBN</label><input {...f('isbn')} placeholder="978-..."/></div>
                <div className="form-group"><label>Genre</label><select {...f('genre')}>{GENRES.map(g=><option key={g}>{g}</option>)}</select></div>
                <div className="form-group"><label>Publisher</label><input {...f('publisher')} placeholder="Publisher"/></div>
                <div className="form-group"><label>Year</label><input type="number" {...f('year')} placeholder="2024"/></div>
                <div className="form-group"><label>Cost Price (₹)</label><input type="number" {...f('cost_price')} placeholder="0"/></div>
                <div className="form-group"><label>Sell Price (₹)</label><input type="number" {...f('sell_price')} placeholder="0"/></div>
                <div className="form-group"><label>Stock Qty</label><input type="number" {...f('stock')} placeholder="0"/></div>
                <div className="form-group"><label>Min Stock</label><input type="number" {...f('min_stock')} placeholder="5"/></div>
                <div className="form-group full"><label>Description</label><textarea {...f('description')} placeholder="Optional notes..."/></div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={()=>setModal(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={save}>Save Book</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

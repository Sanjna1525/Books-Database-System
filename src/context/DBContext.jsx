import { createContext, useContext, useState, useRef } from 'react'

export const DBContext = createContext(null)

// ─── Seed Data ────────────────────────────────────────────────────────────────
const SEED_BOOKS = [
  { id:1,  title:'The Alchemist',           author:'Paulo Coelho',       isbn:'978-0062315007', genre:'Fiction',      publisher:'HarperCollins',   year:1988, cost_price:120, sell_price:299, stock:45, min_stock:10, description:'' },
  { id:2,  title:'Atomic Habits',           author:'James Clear',        isbn:'978-0735211292', genre:'Self-Help',    publisher:'Avery',           year:2018, cost_price:180, sell_price:499, stock:32, min_stock:8,  description:'' },
  { id:3,  title:'Sapiens',                 author:'Yuval Noah Harari',  isbn:'978-0062316110', genre:'History',      publisher:'Harper Perennial',year:2015, cost_price:220, sell_price:599, stock:18, min_stock:5,  description:'' },
  { id:4,  title:'The Psychology of Money', author:'Morgan Housel',      isbn:'978-0857197689', genre:'Finance',      publisher:'Harriman House',  year:2020, cost_price:190, sell_price:450, stock:27, min_stock:10, description:'' },
  { id:5,  title:'Ikigai',                  author:'Francesc Miralles',  isbn:'978-0143130727', genre:'Self-Help',    publisher:'Penguin',         year:2017, cost_price:130, sell_price:299, stock:55, min_stock:15, description:'' },
  { id:6,  title:'Rich Dad Poor Dad',       author:'Robert Kiyosaki',    isbn:'978-1612680194', genre:'Finance',      publisher:'Plata Publishing',year:1997, cost_price:150, sell_price:350, stock:12, min_stock:8,  description:'' },
  { id:7,  title:'Deep Work',               author:'Cal Newport',        isbn:'978-1455586691', genre:'Productivity', publisher:'Grand Central',   year:2016, cost_price:170, sell_price:399, stock:8,  min_stock:5,  description:'' },
  { id:8,  title:'The Subtle Art',          author:'Mark Manson',        isbn:'978-0062457714', genre:'Self-Help',    publisher:'HarperOne',       year:2016, cost_price:160, sell_price:349, stock:3,  min_stock:10, description:'' },
  { id:9,  title:'Thinking Fast and Slow',  author:'Daniel Kahneman',    isbn:'978-0374533557', genre:'Psychology',   publisher:'FSG',             year:2011, cost_price:250, sell_price:699, stock:22, min_stock:5,  description:'' },
  { id:10, title:'1984',                    author:'George Orwell',      isbn:'978-0451524935', genre:'Fiction',      publisher:'Signet Classic',  year:1949, cost_price:90,  sell_price:199, stock:60, min_stock:20, description:'' },
]

const SEED_CUSTOMERS = [
  { id:1, name:'Arjun Sharma', email:'arjun.s@email.com',  phone:'9876543210', city:'Delhi',     address:'', notes:'Regular customer, prefers fiction', created_at:'2024-01-15' },
  { id:2, name:'Priya Mehta',  email:'priya.m@email.com',  phone:'9988776655', city:'Mumbai',    address:'', notes:'Book club organizer',               created_at:'2024-01-20' },
  { id:3, name:'Ravi Patel',   email:'ravi.p@email.com',   phone:'9871234560', city:'Ahmedabad', address:'', notes:'Bulk buyer',                         created_at:'2024-02-05' },
  { id:4, name:'Sneha Reddy',  email:'sneha.r@email.com',  phone:'9000112233', city:'Hyderabad', address:'', notes:'Gift orders',                        created_at:'2024-02-10' },
  { id:5, name:'Vikram Singh', email:'vikram.s@email.com', phone:'9765432180', city:'Pune',      address:'', notes:'Self-help enthusiast',               created_at:'2024-03-01' },
  { id:6, name:'Anita Joshi',  email:'anita.j@email.com',  phone:'9812345670', city:'Bangalore', address:'', notes:'History & psychology',               created_at:'2024-03-15' },
]

const SEED_ORDERS = [
  { id:1,  customer_id:1, customer_name:'Arjun Sharma', status:'delivered',  total:897,  discount:0,   notes:'', created_at:'2024-05-10' },
  { id:2,  customer_id:2, customer_name:'Priya Mehta',  status:'delivered',  total:2996, discount:150, notes:'', created_at:'2024-05-12' },
  { id:3,  customer_id:3, customer_name:'Ravi Patel',   status:'shipped',    total:1499, discount:0,   notes:'', created_at:'2024-05-15' },
  { id:4,  customer_id:4, customer_name:'Sneha Reddy',  status:'delivered',  total:648,  discount:50,  notes:'', created_at:'2024-05-18' },
  { id:5,  customer_id:5, customer_name:'Vikram Singh', status:'processing', total:798,  discount:0,   notes:'', created_at:'2024-05-20' },
  { id:6,  customer_id:1, customer_name:'Arjun Sharma', status:'delivered',  total:599,  discount:0,   notes:'', created_at:'2024-05-22' },
  { id:7,  customer_id:6, customer_name:'Anita Joshi',  status:'delivered',  total:1248, discount:0,   notes:'', created_at:'2024-05-25' },
  { id:8,  customer_id:2, customer_name:'Priya Mehta',  status:'shipped',    total:1496, discount:100, notes:'', created_at:'2024-05-28' },
  { id:9,  customer_id:3, customer_name:'Ravi Patel',   status:'delivered',  total:2100, discount:200, notes:'', created_at:'2024-05-30' },
  { id:10, customer_id:5, customer_name:'Vikram Singh', status:'delivered',  total:849,  discount:0,   notes:'', created_at:'2024-06-01' },
  { id:11, customer_id:4, customer_name:'Sneha Reddy',  status:'pending',    total:399,  discount:0,   notes:'', created_at:'2024-06-02' },
  { id:12, customer_id:6, customer_name:'Anita Joshi',  status:'processing', total:1398, discount:0,   notes:'', created_at:'2024-06-03' },
]

const SEED_ORDER_ITEMS = [
  { id:1,  order_id:1,  book_id:1,  book_title:'The Alchemist',          quantity:1, unit_price:299, subtotal:299  },
  { id:2,  order_id:1,  book_id:2,  book_title:'Atomic Habits',          quantity:1, unit_price:499, subtotal:499  },
  { id:3,  order_id:1,  book_id:10, book_title:'1984',                   quantity:1, unit_price:199, subtotal:199  },
  { id:4,  order_id:2,  book_id:3,  book_title:'Sapiens',                quantity:2, unit_price:599, subtotal:1198 },
  { id:5,  order_id:2,  book_id:5,  book_title:'Ikigai',                 quantity:3, unit_price:299, subtotal:897  },
  { id:6,  order_id:2,  book_id:9,  book_title:'Thinking Fast and Slow', quantity:1, unit_price:699, subtotal:699  },
  { id:7,  order_id:3,  book_id:4,  book_title:'The Psychology of Money',quantity:1, unit_price:450, subtotal:450  },
  { id:8,  order_id:3,  book_id:6,  book_title:'Rich Dad Poor Dad',      quantity:1, unit_price:350, subtotal:350  },
  { id:9,  order_id:3,  book_id:2,  book_title:'Atomic Habits',          quantity:1, unit_price:499, subtotal:499  },
  { id:10, order_id:4,  book_id:1,  book_title:'The Alchemist',          quantity:1, unit_price:299, subtotal:299  },
  { id:11, order_id:4,  book_id:5,  book_title:'Ikigai',                 quantity:1, unit_price:299, subtotal:299  },
  { id:12, order_id:4,  book_id:10, book_title:'1984',                   quantity:1, unit_price:199, subtotal:199  },
  { id:13, order_id:5,  book_id:2,  book_title:'Atomic Habits',          quantity:1, unit_price:499, subtotal:499  },
  { id:14, order_id:5,  book_id:7,  book_title:'Deep Work',              quantity:1, unit_price:399, subtotal:399  },
  { id:15, order_id:6,  book_id:3,  book_title:'Sapiens',                quantity:1, unit_price:599, subtotal:599  },
  { id:16, order_id:7,  book_id:9,  book_title:'Thinking Fast and Slow', quantity:1, unit_price:699, subtotal:699  },
  { id:17, order_id:7,  book_id:4,  book_title:'The Psychology of Money',quantity:1, unit_price:450, subtotal:450  },
  { id:18, order_id:7,  book_id:10, book_title:'1984',                   quantity:1, unit_price:199, subtotal:199  },
  { id:19, order_id:8,  book_id:2,  book_title:'Atomic Habits',          quantity:2, unit_price:499, subtotal:998  },
  { id:20, order_id:8,  book_id:5,  book_title:'Ikigai',                 quantity:1, unit_price:299, subtotal:299  },
  { id:21, order_id:8,  book_id:7,  book_title:'Deep Work',              quantity:1, unit_price:399, subtotal:399  },
  { id:22, order_id:9,  book_id:6,  book_title:'Rich Dad Poor Dad',      quantity:2, unit_price:350, subtotal:700  },
  { id:23, order_id:9,  book_id:4,  book_title:'The Psychology of Money',quantity:2, unit_price:450, subtotal:900  },
  { id:24, order_id:9,  book_id:1,  book_title:'The Alchemist',          quantity:1, unit_price:299, subtotal:299  },
  { id:25, order_id:10, book_id:8,  book_title:'The Subtle Art',         quantity:1, unit_price:349, subtotal:349  },
  { id:26, order_id:10, book_id:2,  book_title:'Atomic Habits',          quantity:1, unit_price:499, subtotal:499  },
  { id:27, order_id:10, book_id:7,  book_title:'Deep Work',              quantity:1, unit_price:399, subtotal:399  },
  { id:28, order_id:11, book_id:5,  book_title:'Ikigai',                 quantity:1, unit_price:399, subtotal:399  },
  { id:29, order_id:12, book_id:9,  book_title:'Thinking Fast and Slow', quantity:1, unit_price:699, subtotal:699  },
  { id:30, order_id:12, book_id:5,  book_title:'Ikigai',                 quantity:1, unit_price:299, subtotal:299  },
  { id:31, order_id:12, book_id:7,  book_title:'Deep Work',              quantity:1, unit_price:399, subtotal:399  },
]

// ─── Pure JS In-Memory Store ──────────────────────────────────────────────────
function createStore() {
  let tables = {
    books:       SEED_BOOKS.map(r => ({ ...r })),
    customers:   SEED_CUSTOMERS.map(r => ({ ...r })),
    orders:      SEED_ORDERS.map(r => ({ ...r })),
    order_items: SEED_ORDER_ITEMS.map(r => ({ ...r })),
  }
  let nextId = {
    books: 11, customers: 7, orders: 13, order_items: 32,
  }

  return {
    // Get all rows from a table, with optional filter function
    getAll(table, filterFn) {
      const rows = tables[table] || []
      return filterFn ? rows.filter(filterFn) : rows.map(r => ({ ...r }))
    },
    // Get first matching row
    getOne(table, filterFn) {
      return (tables[table] || []).find(filterFn) || null
    },
    // Insert a row, returns new id
    insert(table, data) {
      const id = nextId[table]++
      const row = { id, created_at: new Date().toISOString().slice(0,10), ...data }
      tables[table].push(row)
      return id
    },
    // Update matching rows
    update(table, filterFn, data) {
      tables[table] = (tables[table] || []).map(row =>
        filterFn(row) ? { ...row, ...data } : row
      )
    },
    // Delete matching rows
    delete(table, filterFn) {
      tables[table] = (tables[table] || []).filter(row => !filterFn(row))
    },
    // Max id in table
    maxId(table) {
      const rows = tables[table] || []
      return rows.length ? Math.max(...rows.map(r => r.id)) : 0
    },
  }
}

// ─── Hook ─────────────────────────────────────────────────────────────────────
export function useDB() {
  const store = useRef(createStore())
  const [tick, setTick] = useState(0)

  // Force re-render after writes
  const commit = () => setTick(t => t + 1)

  return { store: store.current, commit, tick, ready: true }
}

export function useDBContext() {
  return useContext(DBContext)
}

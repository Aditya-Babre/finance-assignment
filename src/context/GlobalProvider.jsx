import React, { createContext, useContext, useReducer, useEffect } from 'react'

const CATEGORY_MAP = {
  Salary: '💼', Freelance: '💻', Investments: '📈', Gifts: '🎁',
  Food: '🍔', Transport: '🚗', Rent: '🏠', Entertainment: '🎬', Utilities: '⚡'
}
const CATEGORIES = Object.keys(CATEGORY_MAP)

const initialData = [
  { id: 't1', title: 'Tech Corp Salary', category: 'Salary', amount: 4800, date: '2024-03-01', flow: 'in' },
  { id: 't2', title: 'Downtown Apartment', category: 'Rent', amount: 1600, date: '2024-03-02', flow: 'out' },
  { id: 't3', title: 'Website Design Gig', category: 'Freelance', amount: 1200, date: '2024-03-10', flow: 'in' },
  { id: 't4', title: 'Whole Foods Market', category: 'Food', amount: 310, date: '2024-03-12', flow: 'out' },
  { id: 't5', title: 'Electric & Water', category: 'Utilities', amount: 145, date: '2024-03-15', flow: 'out' },
]

const defaultContext = {
  activeUser: null,
  registered: [{ username: 'admin', name: 'Admin', email: 'admin@app.com', pass: 'admin' }],
  transactions: initialData,
  currentRoute: 'dashboard',
}

const restoreSession = () => {
  try {
    const cached = localStorage.getItem('finance_app_cache')
    if (cached) return { ...defaultContext, ...JSON.parse(cached), activeUser: null, currentRoute: 'dashboard' }
  } catch (e) {}
  return defaultContext
}

const reducerFn = (state, action) => {
  switch (action.type) {
    case 'LOGIN': {
      const match = state.registered.find(u => u.username === action.user && u.pass === action.pwd)
      return match ? { ...state, activeUser: match } : state
    }
    case 'REGISTER': 
      return { ...state, registered: [...state.registered, action.payload] }
    case 'LOGOUT': return { ...state, activeUser: null, currentRoute: 'dashboard' }
    case 'ROUTE': return { ...state, currentRoute: action.path }
    case 'ADD_TX': return { ...state, transactions: [action.payload, ...state.transactions] }
    case 'REMOVE_TX': return { ...state, transactions: state.transactions.filter(t => t.id !== action.id) }
    default: return state
  }
}

const GlobalCtx = createContext(null)

export const GlobalProvider = ({ children }) => {
  const [store, dispatch] = useReducer(reducerFn, undefined, restoreSession)

  useEffect(() => {
    const { activeUser, ...saveable } = store
    localStorage.setItem('finance_app_cache', JSON.stringify(saveable))
  }, [store])

  return (
    <GlobalCtx.Provider value={{ store, dispatch, CATEGORIES, CATEGORY_MAP }}>
      {children}
    </GlobalCtx.Provider>
  )
}

export const useStore = () => useContext(GlobalCtx)
export const formatCurrency = (num) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(num)
export const parseDate = (d) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
export const genId = () => Math.random().toString(36).substring(2, 10)
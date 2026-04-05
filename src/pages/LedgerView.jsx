import React, { useState } from 'react'
import { useStore, formatCurrency, parseDate, genId } from '../context/GlobalProvider'

export default function LedgerView() {
  const { store, dispatch, CATEGORIES, CATEGORY_MAP } = useStore()
  const { transactions } = store

  const [form, setForm] = useState({ title: '', category: CATEGORIES[0], amount: '', date: new Date().toISOString().slice(0,10), flow: 'out' })

  const update = (key) => (e) => setForm(f => ({ ...f, [key]: e.target.value }))

  const handlePost = (e) => {
    e.preventDefault()
    if (!form.title || !form.amount) return
    
    dispatch({ 
      type: 'ADD_TX', 
      payload: { id: genId(), title: form.title, category: form.category, amount: Number(form.amount), date: form.date, flow: form.flow } 
    })
    setForm({ ...form, title: '', amount: '' })
  }

  return (
    <div>
      <div className="view-header">
        <h1>Ledger</h1>
        <p>Manage all incoming and outgoing cash flows.</p>
      </div>

      <div className="tx-layout">
        <div className="tx-main">
          {transactions.length === 0 ? (
            <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-sub)' }}>No transactions yet.</div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Amount</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map(tx => (
                  <tr key={tx.id}>
                    <td style={{ color: 'var(--text-sub)' }}>{parseDate(tx.date)}</td>
                    <td style={{ fontWeight: 500 }}>{tx.title}</td>
                    <td>{CATEGORY_MAP[tx.category]} {tx.category}</td>
                    <td>
                      <span className={`pill ${tx.flow}`}>
                        {tx.flow === 'in' ? '+' : '-'}{formatCurrency(tx.amount)}
                      </span>
                    </td>
                    <td>
                      <button style={{ color: 'var(--danger)', background: 'none', cursor: 'pointer', fontSize: 12 }} 
                              onClick={() => dispatch({ type: 'REMOVE_TX', id: tx.id })}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <aside className="tx-sidebar">
          <div className="panel-title">Post New Entry</div>
          <form onSubmit={handlePost}>
            <div className="input-group">
              <label>Type</label>
              <select value={form.flow} onChange={update('flow')}>
                <option value="in">Income (+)</option>
                <option value="out">Expense (-)</option>
              </select>
            </div>
            <div className="input-group">
              <label>Title</label>
              <input value={form.title} onChange={update('title')} placeholder="What was this for?" required />
            </div>
            <div className="input-group">
              <label>Category</label>
              <select value={form.category} onChange={update('category')}>
                {CATEGORIES.map(c => <option key={c} value={c}>{CATEGORY_MAP[c]} {c}</option>)}
              </select>
            </div>
            <div className="input-group">
              <label>Amount</label>
              <input type="number" min="0" step="0.01" value={form.amount} onChange={update('amount')} placeholder="0.00" required />
            </div>
            <div className="input-group">
              <label>Date</label>
              <input type="date" value={form.date} onChange={update('date')} required />
            </div>
            <button type="submit" className="btn-submit">Save Record</button>
          </form>
        </aside>
      </div>
    </div>
  )
}
import React, { useMemo } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts'
import { useStore, formatCurrency } from '../context/GlobalProvider'

const CHART_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4', '#ef4444']
const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

export default function Dashboard() {
  const { store } = useStore()
  const { transactions } = store

  const calc = useMemo(() => {
    let income = 0, expense = 0
    transactions.forEach(t => {
      if (t.flow === 'in') income += t.amount
      else expense += t.amount
    })
    return { income, expense, balance: income - expense }
  }, [transactions])

  const trendData = useMemo(() => {
    if (transactions.length === 0) return []
    
    const latestTime = Math.max(...transactions.map(t => new Date(t.date).getTime()))
    const refDate = new Date(latestTime)
    const span = []
    
    for (let i = 5; i >= 0; i--) {
      const d = new Date(refDate.getFullYear(), refDate.getMonth() - i, 1)
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
      span.push({ key, label: MONTHS[d.getMonth()] })
    }

    return span.map(({ key, label }) => {
      let inflow = 0, outflow = 0
      transactions.filter(t => t.date.startsWith(key)).forEach(t => {
        if (t.flow === 'in') inflow += t.amount
        else outflow += t.amount
      })
      return { label, Inflow: inflow, Outflow: outflow, Net: inflow - outflow }
    })
  }, [transactions])

  const pieData = useMemo(() => {
    const groups = {}
    transactions.filter(t => t.flow === 'out').forEach(t => {
      groups[t.category] = (groups[t.category] || 0) + t.amount
    })
    return Object.entries(groups).map(([name, value]) => ({ name, value }))
  }, [transactions])

  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null
    return (
      <div style={{ background: 'var(--surface)', border: '1px solid var(--divider)', borderRadius: 8, padding: '12px 16px', boxShadow: 'var(--shadow-md)' }}>
        <div style={{ color: 'var(--text-sub)', marginBottom: 8, fontSize: 13, fontWeight: 600 }}>{label}</div>
        {payload.map(p => (
          <div key={p.name} style={{ color: p.color, marginBottom: 4, fontSize: 13 }}>
            {p.name}: <span style={{ fontWeight: 600 }}>{formatCurrency(p.value)}</span>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div>
      <div className="view-header">
        <h1>Dashboard</h1>
        <p>Your macro financial overview.</p>
      </div>

      <div className="metrics-grid">
        <div className="metric-panel">
          <div className="metric-title">Available Cash</div>
          <div className="metric-amount" style={{ color: calc.balance < 0 ? 'var(--danger)' : 'var(--text-main)' }}>
            {formatCurrency(calc.balance)}
          </div>
        </div>
        <div className="metric-panel">
          <div className="metric-title">Total Inflows</div>
          <div className="metric-amount" style={{ color: 'var(--success)' }}>
            {formatCurrency(calc.income)}
          </div>
        </div>
        <div className="metric-panel">
          <div className="metric-title">Total Outflows</div>
          <div className="metric-amount" style={{ color: 'var(--danger)' }}>
            {formatCurrency(calc.expense)}
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: 24 }}>
        
        <div className="metric-panel">
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 24, color: 'var(--text-main)' }}>Cash Flow Trends</h3>
          {trendData.every(d => d.Inflow === 0 && d.Outflow === 0) ? (
            <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-sub)' }}>No data to display.</div>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={trendData} margin={{ top: 5, right: 10, bottom: 0, left: 0 }}>
                <CartesianGrid stroke="var(--divider)" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="label" tick={{ fill: 'var(--text-sub)', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'var(--text-sub)', fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={v => `$${(v/1000).toFixed(0)}k`} />
                <RechartsTooltip content={<CustomTooltip />} />
                <Line type="monotone" dataKey="Inflow" stroke="var(--success)" strokeWidth={3} dot={{ r: 4, fill: 'var(--success)' }} />
                <Line type="monotone" dataKey="Outflow" stroke="var(--danger)" strokeWidth={3} dot={{ r: 4, fill: 'var(--danger)' }} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="metric-panel">
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 24, color: 'var(--text-main)' }}>Spending Breakdown</h3>
          {pieData.length === 0 ? (
            <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-sub)' }}>No expenses recorded.</div>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={4} dataKey="value">
                  {pieData.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                </Pie>
                <RechartsTooltip formatter={(v) => formatCurrency(v)} contentStyle={{ borderRadius: 8, border: '1px solid var(--divider)', boxShadow: 'var(--shadow-sm)' }} />
                <Legend iconType="circle" iconSize={10} wrapperStyle={{ fontSize: 13, paddingTop: 20 }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

      </div>
    </div>
  )
}
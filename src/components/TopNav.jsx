import React from 'react'
import { useStore } from '../context/GlobalProvider'

export default function TopNav() {
  const { store, dispatch } = useStore()
  const { currentRoute, activeUser } = store

  const links = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'ledger', label: 'Transactions' }
  ]

  return (
    <header className="top-navbar">
      <div className="brand">ClearBase</div>
      
      <nav className="nav-links">
        {links.map(link => (
          <button 
            key={link.id}
            className={`nav-btn ${currentRoute === link.id ? 'active' : ''}`}
            onClick={() => dispatch({ type: 'ROUTE', path: link.id })}
          >
            {link.label}
          </button>
        ))}
      </nav>

      <div className="user-profile">
        <div className="avatar">{activeUser?.name?.charAt(0).toUpperCase() || 'U'}</div>
        <button className="logout-btn" onClick={() => dispatch({ type: 'LOGOUT' })}>Sign Out</button>
      </div>
    </header>
  )
}
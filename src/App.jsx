import React from 'react'
import { GlobalProvider, useStore } from './context/GlobalProvider'
import TopNav from './components/TopNav'
import Dashboard from './pages/Dashboard'
import LedgerView from './pages/LedgerView'
import LoginScreen from './pages/LoginScreen' 

const LayoutRouter = () => {
  const { store } = useStore()
  const { activeUser, currentRoute } = store

  if (!activeUser) return <LoginScreen /> 

  return (
    <div className="layout-wrapper">
      <TopNav />
      <main className="content-container">
        {currentRoute === 'dashboard' && <Dashboard />}
        {currentRoute === 'ledger' && <LedgerView />}
      </main>
    </div>
  )
}

export default function App() {
  return (
    <GlobalProvider>
      <LayoutRouter />
    </GlobalProvider>
  )
}
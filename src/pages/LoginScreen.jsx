import React, { useState } from 'react'
import { useStore } from '../context/GlobalProvider'

export default function LoginScreen() {
  const { store, dispatch } = useStore()
  
  const [activeTab, setActiveTab] = useState('login')
  const [formData, setFormData] = useState({ username: '', fullName: '', email: '', pass: '', confirm: '' })
  const [statusMsg, setStatusMsg] = useState({ text: '', type: '' })

  const updateField = (field) => (e) => {
    setFormData(prev => ({ ...prev, [field]: e.target.value }))
    setStatusMsg({ text: '', type: '' }) 
  }

  const handleLogin = (e) => {
    e.preventDefault()
    
    const userExists = store.registered.find(u => u.username === formData.username && u.pass === formData.pass)
    
    if (userExists) {
      dispatch({ type: 'LOGIN', user: formData.username, pwd: formData.pass })
    } else {
      setStatusMsg({ text: 'Invalid username or password.', type: 'error' })
    }
  }

  const handleRegister = (e) => {
    e.preventDefault()
    
    if (formData.pass !== formData.confirm) {
      setStatusMsg({ text: 'Passwords do not match.', type: 'error' })
      return
    }
    
    if (store.registered.some(u => u.username === formData.username)) {
      setStatusMsg({ text: 'Username already in use.', type: 'error' })
      return
    }

    dispatch({
      type: 'REGISTER',
      payload: { username: formData.username, name: formData.fullName, email: formData.email, pass: formData.pass }
    })
    
    setActiveTab('login')
    setFormData({ username: formData.username, fullName: '', email: '', pass: '', confirm: '' })
    setStatusMsg({ text: 'Account created! You can now log in.', type: 'success' })
  }

  const switchTab = (tab) => {
    setActiveTab(tab)
    setStatusMsg({ text: '', type: '' })
  }

  return (
    <div className="auth-root">
      <div className="auth-card">
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div className="brand" style={{ fontSize: 28 }}>ClearBase</div>
          <p style={{ color: 'var(--text-sub)', marginTop: 8, fontSize: 14 }}>
            {activeTab === 'login' ? 'Sign in to access your ledger.' : 'Set up your financial workspace.'}
          </p>
        </div>

        {statusMsg.text && (
          <div style={{ 
            padding: '12px 16px', 
            borderRadius: 'var(--radius-md)', 
            marginBottom: 20, 
            fontSize: 14,
            background: statusMsg.type === 'error' ? 'var(--danger-bg)' : 'var(--success-bg)',
            color: statusMsg.type === 'error' ? 'var(--danger)' : 'var(--success)'
          }}>
            {statusMsg.text}
          </div>
        )}

        {activeTab === 'login' ? (
          <form onSubmit={handleLogin}>
            <div className="input-group">
              <label>Username</label>
              <input value={formData.username} onChange={updateField('username')} required autoFocus />
            </div>
            <div className="input-group">
              <label>Password</label>
              <input type="password" value={formData.pass} onChange={updateField('pass')} required />
            </div>
            <button type="submit" className="btn-submit" style={{ marginTop: 8 }}>Access Account</button>
          </form>
        ) : (
          <form onSubmit={handleRegister}>
            <div className="input-group">
              <label>Username</label>
              <input value={formData.username} onChange={updateField('username')} required />
            </div>
            <div className="input-group">
              <label>Full Name</label>
              <input value={formData.fullName} onChange={updateField('fullName')} required />
            </div>
            <div className="input-group">
              <label>Email</label>
              <input type="email" value={formData.email} onChange={updateField('email')} required />
            </div>
            <div className="input-group">
              <label>Password</label>
              <input type="password" value={formData.pass} onChange={updateField('pass')} required />
            </div>
            <div className="input-group">
              <label>Confirm Password</label>
              <input type="password" value={formData.confirm} onChange={updateField('confirm')} required />
            </div>
            <button type="submit" className="btn-submit" style={{ marginTop: 8 }}>Create Account</button>
          </form>
        )}

        <div style={{ marginTop: 24, textAlign: 'center', fontSize: 14, color: 'var(--text-sub)' }}>
          {activeTab === 'login' ? (
            <>No account yet? <span style={{ color: 'var(--primary)', cursor: 'pointer', fontWeight: 600 }} onClick={() => switchTab('register')}>Register here</span></>
          ) : (
            <>Already set up? <span style={{ color: 'var(--primary)', cursor: 'pointer', fontWeight: 600 }} onClick={() => switchTab('login')}>Sign in</span></>
          )}
        </div>
      </div>
    </div>
  )
}
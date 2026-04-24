import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { loginUser } from '../api'

export default function Login() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async () => {
    if (!form.email || !form.password) {
      setError('Please fill in all fields')
      return
    }
    setLoading(true)
    setError('')
    try {
      const res = await loginUser(form)
      localStorage.setItem('token', res.data.access_token)
      localStorage.setItem('user', JSON.stringify(res.data.user))
      navigate('/search')
    } catch (err) {
      setError(err.response?.data?.detail || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  const inputStyle = {
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(64,169,255,0.25)',
    borderRadius: '10px',
    color: '#fff',
    padding: '12px 16px',
    fontSize: '0.95em',
    outline: 'none',
    width: '100%',
    marginBottom: '16px'
  }

  return (
    <div style={{
      minHeight: '80vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '32px'
    }}>
      <div style={{
        background: 'rgba(255,255,255,0.04)',
        border: '1px solid rgba(64,169,255,0.2)',
        borderRadius: '18px',
        padding: '40px',
        width: '100%',
        maxWidth: '420px'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{ fontSize: '2.5em', marginBottom: '8px' }}>🧬</div>
          <h2 style={{ fontSize: '1.5em', fontWeight: 700 }}>Welcome back</h2>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.88em', marginTop: '6px' }}>
            Sign in to LandDNA AI
          </p>
        </div>

        <div>
          <label style={{ fontSize: '0.82em', color: 'rgba(255,255,255,0.5)', marginBottom: '6px', display: 'block' }}>
            Email Address
          </label>
          <input
            style={inputStyle}
            type="email"
            placeholder="you@example.com"
            value={form.email}
            onChange={e => setForm({ ...form, email: e.target.value })}
          />

          <label style={{ fontSize: '0.82em', color: 'rgba(255,255,255,0.5)', marginBottom: '6px', display: 'block' }}>
            Password
          </label>
          <input
            style={{ ...inputStyle, marginBottom: '24px' }}
            type="password"
            placeholder="Enter password"
            value={form.password}
            onChange={e => setForm({ ...form, password: e.target.value })}
            onKeyDown={e => e.key === 'Enter' && handleSubmit()}
          />

          {error && (
            <div style={{
              color: '#ff453a',
              fontSize: '0.88em',
              background: 'rgba(255,69,58,0.08)',
              border: '1px solid rgba(255,69,58,0.2)',
              padding: '8px 14px',
              borderRadius: '8px',
              marginBottom: '16px'
            }}>
              {error}
            </div>
          )}

          <button
            onClick={handleSubmit}
            disabled={loading}
            style={{
              width: '100%',
              background: 'linear-gradient(135deg,#1a6ed8,#0f52b4)',
              color: '#fff',
              border: 'none',
              padding: '13px',
              borderRadius: '10px',
              fontSize: '0.95em',
              fontWeight: 600,
              opacity: loading ? 0.7 : 1
            }}
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </div>

        <p style={{ textAlign: 'center', marginTop: '20px', color: 'rgba(255,255,255,0.45)', fontSize: '0.88em' }}>
          Don't have an account?{' '}
          <Link to="/register" style={{ color: '#40a9ff', fontWeight: 600 }}>Register</Link>
        </p>
      </div>
    </div>
  )
}

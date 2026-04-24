import { Link, useNavigate } from 'react-router-dom'
import { useState } from 'react'

export default function Navbar() {
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem('user') || 'null')

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/')
  }

  return (
    <nav style={{
      background: 'rgba(15,36,71,0.95)',
      borderBottom: '1px solid rgba(64,169,255,0.2)',
      padding: '0 32px',
      height: '64px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      position: 'sticky',
      top: 0,
      zIndex: 100,
      backdropFilter: 'blur(10px)'
    }}>
      <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <span style={{ fontSize: '1.5em' }}>🧬</span>
        <span style={{
          fontSize: '1.2em',
          fontWeight: 700,
          color: '#fff'
        }}>
          Land<span style={{ color: '#40a9ff' }}>DNA</span> AI
        </span>
      </Link>

      <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
        <Link to="/search" style={{
          color: 'rgba(255,255,255,0.7)',
          fontSize: '0.9em',
          fontWeight: 500,
          transition: 'color 0.2s'
        }}>
          Search
        </Link>

        {user ? (
          <>
            <Link to="/dashboard" style={{
              color: 'rgba(255,255,255,0.7)',
              fontSize: '0.9em',
              fontWeight: 500
            }}>
              Dashboard
            </Link>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px'
            }}>
              <span style={{
                color: 'rgba(255,255,255,0.5)',
                fontSize: '0.85em'
              }}>
                {user.name}
              </span>
              <button onClick={logout} style={{
                background: 'rgba(255,69,58,0.12)',
                border: '1px solid rgba(255,69,58,0.3)',
                color: '#ff453a',
                padding: '6px 16px',
                borderRadius: '8px',
                fontSize: '0.85em',
                fontWeight: 600
              }}>
                Logout
              </button>
            </div>
          </>
        ) : (
          <div style={{ display: 'flex', gap: '12px' }}>
            <Link to="/login" style={{
              color: 'rgba(255,255,255,0.7)',
              fontSize: '0.9em',
              fontWeight: 500,
              padding: '6px 16px',
              border: '1px solid rgba(255,255,255,0.15)',
              borderRadius: '8px'
            }}>
              Login
            </Link>
            <Link to="/register" style={{
              background: 'linear-gradient(135deg,#1a6ed8,#0f52b4)',
              color: '#fff',
              fontSize: '0.9em',
              fontWeight: 600,
              padding: '6px 16px',
              borderRadius: '8px'
            }}>
              Register
            </Link>
          </div>
        )}
      </div>
    </nav>
  )
}

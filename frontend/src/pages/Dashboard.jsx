import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getHistory } from '../api'

export default function Dashboard() {
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem('user') || 'null')
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) {
      navigate('/login')
      return
    }
    fetchHistory()
  }, [])

  const fetchHistory = async () => {
    try {
      const res = await getHistory(user.email)
      setHistory(res.data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const getRiskColor = (score) =>
    score < 30 ? '#34c759' : score < 60 ? '#ff9f0a' : '#ff453a'

  const getRiskLabel = (score) =>
    score < 30 ? 'Low Risk' : score < 60 ? 'Moderate' : 'High Risk'

  if (!user) return null

  return (
    <div style={{ padding: '32px', maxWidth: '900px', margin: '0 auto' }}>

      {/* Profile Card */}
      <div style={{
        background: 'linear-gradient(135deg,#0f2447,#1a3a6e)',
        border: '1px solid rgba(64,169,255,0.25)',
        borderRadius: '18px',
        padding: '32px',
        marginBottom: '28px',
        display: 'flex',
        alignItems: 'center',
        gap: '24px'
      }}>
        <div style={{
          width: '64px',
          height: '64px',
          borderRadius: '50%',
          background: 'rgba(64,169,255,0.2)',
          border: '2px solid rgba(64,169,255,0.4)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '1.8em',
          fontWeight: 700,
          color: '#40a9ff'
        }}>
          {user.name?.charAt(0).toUpperCase()}
        </div>
        <div>
          <div style={{ fontSize: '1.3em', fontWeight: 700 }}>{user.name}</div>
          <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.88em', marginTop: '2px' }}>
            {user.email}
          </div>
        </div>
        <div style={{ marginLeft: 'auto' }}>
          <button
            onClick={() => navigate('/search')}
            style={{
              background: 'linear-gradient(135deg,#1a6ed8,#0f52b4)',
              color: '#fff',
              border: 'none',
              padding: '10px 24px',
              borderRadius: '10px',
              fontSize: '0.9em',
              fontWeight: 600
            }}
          >
            New Search →
          </button>
        </div>
      </div>

      {/* Stats */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3,1fr)',
        gap: '16px',
        marginBottom: '28px'
      }}>
        {[
          { label: 'Total Searches', value: history.length },
          { label: 'High Risk Found', value: history.filter(h => h.risk_score >= 60).length, color: '#ff453a' },
          { label: 'Safe Parcels', value: history.filter(h => h.risk_score < 30).length, color: '#34c759' },
        ].map((s, i) => (
          <div key={i} style={{
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(255,255,255,0.07)',
            borderRadius: '13px',
            padding: '20px',
            textAlign: 'center'
          }}>
            <div style={{
              fontSize: '2em',
              fontWeight: 700,
              color: s.color || '#40a9ff',
              fontFamily: 'JetBrains Mono,monospace'
            }}>
              {s.value}
            </div>
            <div style={{ fontSize: '0.78em', color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', letterSpacing: '1px', marginTop: '4px' }}>
              {s.label}
            </div>
          </div>
        ))}
      </div>

      {/* Search History */}
      <div style={{
        background: 'rgba(255,255,255,0.02)',
        border: '1px solid rgba(255,255,255,0.05)',
        borderRadius: '14px',
        overflow: 'hidden'
      }}>
        <div style={{
          padding: '18px 24px',
          borderBottom: '1px solid rgba(255,255,255,0.05)',
          fontSize: '0.95em',
          fontWeight: 600
        }}>
          Recent Searches
        </div>

        {loading ? (
          <div style={{ padding: '32px', textAlign: 'center', color: 'rgba(255,255,255,0.4)' }}>
            Loading...
          </div>
        ) : history.length === 0 ? (
          <div style={{ padding: '32px', textAlign: 'center', color: 'rgba(255,255,255,0.4)' }}>
            No searches yet. Start by analyzing a land parcel!
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88em' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                {['Village', 'Survey No', 'Risk Score', 'Status', 'Date'].map(h => (
                  <th key={h} style={{ padding: '10px 20px', textAlign: 'left', color: 'rgba(255,255,255,0.4)', fontSize: '0.78em', textTransform: 'uppercase', letterSpacing: '1px' }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {history.map((h, i) => (
                <tr
                  key={i}
                  style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', cursor: 'pointer' }}
                  onClick={() => navigate(`/search?village=${h.village}&survey=${h.survey_no}`)}
                >
                  <td style={{ padding: '12px 20px', color: '#fff' }}>{h.village}</td>
                  <td style={{ padding: '12px 20px', fontFamily: 'JetBrains Mono,monospace', color: '#40a9ff' }}>{h.survey_no}</td>
                  <td style={{ padding: '12px 20px', fontFamily: 'JetBrains Mono,monospace', color: getRiskColor(h.risk_score), fontWeight: 700 }}>
                    {h.risk_score}
                  </td>
                  <td style={{ padding: '12px 20px' }}>
                    <span style={{
                      background: h.risk_score < 30 ? 'rgba(52,199,89,0.12)' : h.risk_score < 60 ? 'rgba(255,159,10,0.12)' : 'rgba(255,69,58,0.12)',
                      color: getRiskColor(h.risk_score),
                      padding: '3px 10px',
                      borderRadius: '20px',
                      fontSize: '0.82em',
                      fontWeight: 600
                    }}>
                      {getRiskLabel(h.risk_score)}
                    </span>
                  </td>
                  <td style={{ padding: '12px 20px', color: 'rgba(255,255,255,0.4)', fontSize: '0.85em' }}>
                    {new Date(h.searched_at).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

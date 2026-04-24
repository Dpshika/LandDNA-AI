import { useNavigate } from 'react-router-dom'

export default function Home() {
  const navigate = useNavigate()

  const features = [
    { icon: '🧬', title: 'Digital Legal DNA', desc: 'Complete legal identity for every land parcel' },
    { icon: '🤖', title: 'ML Risk Prediction', desc: 'Random Forest model predicts future legal risk' },
    { icon: '🚨', title: 'Fraud Detection', desc: 'Detects suspicious ownership patterns automatically' },
    { icon: '🔍', title: 'Anomaly Detection', desc: 'Flags unusual patterns before disputes arise' },
    { icon: '📍', title: 'Neighbourhood Risk', desc: 'Check risk of surrounding land parcels' },
    { icon: '🗺️', title: 'Interactive Map', desc: 'Visual risk mapping with colour coded markers' },
  ]

  const stats = [
    { value: '1,460+', label: 'Land Records' },
    { value: '38', label: 'TN Districts' },
    { value: '1,627+', label: 'Case Records' },
    { value: '99%', label: 'ML Accuracy' },
  ]

  return (
    <div>
      {/* Hero */}
      <div style={{
        background: 'linear-gradient(135deg,#0f2447 0%,#1a3a6e 50%,#0f3460 100%)',
        border: '1px solid rgba(64,169,255,0.2)',
        borderRadius: '20px',
        margin: '32px',
        padding: '80px 40px',
        textAlign: 'center'
      }}>
        <div style={{
          display: 'inline-block',
          background: 'rgba(64,169,255,0.12)',
          border: '1px solid rgba(64,169,255,0.35)',
          color: '#40a9ff',
          padding: '4px 16px',
          borderRadius: '20px',
          fontSize: '0.75em',
          fontFamily: 'JetBrains Mono,monospace',
          letterSpacing: '1px',
          marginBottom: '24px'
        }}>
          AI · ML PREDICTION · FRAUD DETECTION · GEO-MAPPING
        </div>

        <h1 style={{
          fontSize: '3.5em',
          fontWeight: 700,
          color: '#fff',
          marginBottom: '16px',
          letterSpacing: '-1px'
        }}>
          🧬 Land<span style={{ color: '#40a9ff' }}>DNA</span> AI
        </h1>

        <p style={{
          fontSize: '1.15em',
          color: 'rgba(255,255,255,0.6)',
          maxWidth: '600px',
          margin: '0 auto 40px',
          lineHeight: 1.7
        }}>
          Predictive Legal Intelligence for Land Parcels.<br />
          Enter any village name and survey number to instantly get<br />
          ownership history, court cases, and AI risk prediction.
        </p>

        <div style={{ display: 'flex', gap: '16px', justifyContent: 'center' }}>
          <button
            onClick={() => navigate('/search')}
            style={{
              background: 'linear-gradient(135deg,#1a6ed8,#0f52b4)',
              color: '#fff',
              border: 'none',
              padding: '14px 36px',
              borderRadius: '12px',
              fontSize: '1em',
              fontWeight: 600,
              letterSpacing: '0.5px'
            }}
          >
            Analyze Land →
          </button>
          <button
            onClick={() => navigate('/register')}
            style={{
              background: 'rgba(255,255,255,0.06)',
              color: '#fff',
              border: '1px solid rgba(255,255,255,0.15)',
              padding: '14px 36px',
              borderRadius: '12px',
              fontSize: '1em',
              fontWeight: 500
            }}
          >
            Get Started Free
          </button>
        </div>
      </div>

      {/* Stats */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4,1fr)',
        gap: '16px',
        margin: '0 32px 32px'
      }}>
        {stats.map((s, i) => (
          <div key={i} style={{
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(255,255,255,0.07)',
            borderRadius: '14px',
            padding: '24px',
            textAlign: 'center'
          }}>
            <div style={{
              fontSize: '2em',
              fontWeight: 700,
              color: '#40a9ff',
              fontFamily: 'JetBrains Mono,monospace'
            }}>
              {s.value}
            </div>
            <div style={{
              fontSize: '0.8em',
              color: 'rgba(255,255,255,0.45)',
              textTransform: 'uppercase',
              letterSpacing: '1px',
              marginTop: '4px'
            }}>
              {s.label}
            </div>
          </div>
        ))}
      </div>

      {/* Features */}
      <div style={{ margin: '0 32px 32px' }}>
        <h2 style={{
          fontSize: '1.6em',
          fontWeight: 600,
          marginBottom: '24px',
          color: '#fff'
        }}>
          Why LandDNA AI?
        </h2>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3,1fr)',
          gap: '16px'
        }}>
          {features.map((f, i) => (
            <div key={i} style={{
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.07)',
              borderRadius: '14px',
              padding: '24px',
              transition: 'all 0.2s'
            }}>
              <div style={{ fontSize: '2em', marginBottom: '12px' }}>{f.icon}</div>
              <div style={{
                fontSize: '1em',
                fontWeight: 600,
                color: '#fff',
                marginBottom: '8px'
              }}>
                {f.title}
              </div>
              <div style={{
                fontSize: '0.85em',
                color: 'rgba(255,255,255,0.5)',
                lineHeight: 1.6
              }}>
                {f.desc}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

import { useState } from 'react'
import { searchLand, saveHistory } from '../api'
import RiskMeter from '../components/RiskMeter'
import DNAReport from '../components/DNAReport'
import FraudAlert from '../components/FraudAlert'
import MapView from '../components/MapView'
import ReportDownload from '../components/ReportDownload'

export default function Search() {
  const [village, setVillage] = useState('')
  const [surveyNo, setSurveyNo] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [activeTab, setActiveTab] = useState('overview')

  const user = JSON.parse(localStorage.getItem('user') || 'null')

  const handleSearch = async () => {
    if (!village.trim() || !surveyNo.trim()) {
      setError('Please enter both village name and survey number')
      return
    }
    setError('')
    setLoading(true)
    setResult(null)

    try {
      const res = await searchLand(village, parseInt(surveyNo))
      setResult(res.data)
      setActiveTab('overview')

      if (user) {
        await saveHistory({
          user_email: user.email,
          village,
          survey_no: parseInt(surveyNo),
          risk_score: res.data.risk_score
        })
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'Land record not found. Please check village name and survey number.')
    } finally {
      setLoading(false)
    }
  }

  const tabs = ['overview', 'records', 'fraud', 'map', 'report']
  const tabLabels = {
    overview: '📊 Overview',
    records: '📜 Legal Records',
    fraud: '🚨 Fraud & Anomaly',
    map: '🗺️ Map View',
    report: '📄 Report'
  }

  const inputStyle = {
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(64,169,255,0.25)',
    borderRadius: '10px',
    color: '#fff',
    padding: '12px 16px',
    fontSize: '0.95em',
    outline: 'none',
    width: '100%'
  }

  return (
    <div style={{ padding: '32px', maxWidth: '1100px', margin: '0 auto' }}>

      {/* Search Card */}
      <div style={{
        background: 'rgba(255,255,255,0.04)',
        border: '1px solid rgba(64,169,255,0.2)',
        borderRadius: '16px',
        padding: '28px 32px',
        marginBottom: '28px'
      }}>
        <h2 style={{ fontSize: '1.4em', fontWeight: 600, marginBottom: '20px' }}>
          🔍 Search Land Record
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: '16px', alignItems: 'end' }}>
          <div>
            <label style={{ fontSize: '0.82em', color: 'rgba(255,255,255,0.5)', marginBottom: '6px', display: 'block' }}>
              Village Name
            </label>
            <input
              style={inputStyle}
              placeholder="e.g. Velachery"
              value={village}
              onChange={e => setVillage(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSearch()}
            />
          </div>
          <div>
            <label style={{ fontSize: '0.82em', color: 'rgba(255,255,255,0.5)', marginBottom: '6px', display: 'block' }}>
              Survey Number
            </label>
            <input
              style={inputStyle}
              placeholder="e.g. 1004"
              value={surveyNo}
              onChange={e => setSurveyNo(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSearch()}
            />
          </div>
          <button
            onClick={handleSearch}
            disabled={loading}
            style={{
              background: 'linear-gradient(135deg,#1a6ed8,#0f52b4)',
              color: '#fff',
              border: 'none',
              padding: '12px 32px',
              borderRadius: '10px',
              fontSize: '0.95em',
              fontWeight: 600,
              opacity: loading ? 0.7 : 1
            }}
          >
            {loading ? 'Analyzing...' : 'Analyze →'}
          </button>
        </div>
        {error && (
          <div style={{
            marginTop: '12px',
            color: '#ff453a',
            fontSize: '0.88em',
            background: 'rgba(255,69,58,0.08)',
            border: '1px solid rgba(255,69,58,0.2)',
            padding: '8px 14px',
            borderRadius: '8px'
          }}>
            {error}
          </div>
        )}
      </div>

      {/* Results */}
      {result && (
        <div>
          {/* Stat Cards */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4,1fr)',
            gap: '14px',
            marginBottom: '24px'
          }}>
            {[
              { label: 'Risk Score', value: result.risk_score, color: result.risk_score < 30 ? '#34c759' : result.risk_score < 60 ? '#ff9f0a' : '#ff453a' },
              { label: 'Total Cases', value: result.cases?.length || 0, color: '#40a9ff' },
              { label: 'Active Cases', value: result.cases?.filter(c => c.status === 'Active').length || 0, color: '#ff453a' },
              { label: 'Ownership Changes', value: result.ownership_changes, color: '#40a9ff' },
            ].map((s, i) => (
              <div key={i} style={{
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.07)',
                borderRadius: '13px',
                padding: '18px',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '2em', fontWeight: 700, color: s.color, fontFamily: 'JetBrains Mono,monospace' }}>
                  {s.value}
                </div>
                <div style={{ fontSize: '0.75em', color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', letterSpacing: '1px', marginTop: '4px' }}>
                  {s.label}
                </div>
              </div>
            ))}
          </div>

          {/* ML Prediction Badge */}
          <div style={{
            background: 'rgba(127,119,221,0.08)',
            border: '1px solid rgba(127,119,221,0.35)',
            borderLeft: '4px solid #7f77dd',
            borderRadius: '10px',
            padding: '14px 20px',
            marginBottom: '24px',
            display: 'flex',
            alignItems: 'center',
            gap: '16px'
          }}>
            <span style={{ fontSize: '1.5em' }}>🤖</span>
            <div>
              <div style={{ color: '#afa9ec', fontWeight: 700, fontSize: '0.9em' }}>
                ML Predictive Risk Assessment
              </div>
              <div style={{ color: 'rgba(255,255,255,0.65)', fontSize: '0.85em', marginTop: '2px' }}>
                Random Forest prediction: <b style={{ color: '#afa9ec' }}>{result.ml_prediction}</b> &nbsp;·&nbsp;
                Confidence: <b style={{ color: '#40a9ff' }}>{result.ml_confidence}%</b>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div style={{
            display: 'flex',
            gap: '4px',
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.05)',
            borderRadius: '12px',
            padding: '4px',
            marginBottom: '24px'
          }}>
            {tabs.map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                style={{
                  flex: 1,
                  padding: '8px 16px',
                  borderRadius: '8px',
                  border: 'none',
                  background: activeTab === tab ? 'rgba(64,169,255,0.15)' : 'transparent',
                  color: activeTab === tab ? '#40a9ff' : 'rgba(255,255,255,0.45)',
                  fontWeight: activeTab === tab ? 600 : 400,
                  fontSize: '0.85em',
                  transition: 'all 0.2s'
                }}
              >
                {tabLabels[tab]}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div style={{
            background: 'rgba(255,255,255,0.02)',
            border: '1px solid rgba(255,255,255,0.05)',
            borderRadius: '14px',
            padding: '24px'
          }}>
            {activeTab === 'overview' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                <DNAReport data={result} />
                <RiskMeter score={result.risk_score} label={result.risk_label} />
              </div>
            )}

            {activeTab === 'records' && (
              <div>
                <h3 style={{ marginBottom: '16px', fontSize: '1em', color: 'rgba(255,255,255,0.7)' }}>
                  Court Case Records
                </h3>
                {result.cases?.length > 0 ? (
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88em' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
                        {['Case ID', 'Case Type', 'Status', 'Severity'].map(h => (
                          <th key={h} style={{ padding: '10px 14px', textAlign: 'left', color: 'rgba(255,255,255,0.45)', fontSize: '0.78em', textTransform: 'uppercase', letterSpacing: '1px' }}>
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {result.cases.map((c, i) => (
                        <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                          <td style={{ padding: '10px 14px', fontFamily: 'JetBrains Mono,monospace', color: '#40a9ff' }}>{c.case_id}</td>
                          <td style={{ padding: '10px 14px', color: 'rgba(255,255,255,0.7)' }}>{c.case_type || 'N/A'}</td>
                          <td style={{ padding: '10px 14px' }}>
                            <span style={{
                              background: c.status === 'Active' ? 'rgba(255,69,58,0.12)' : 'rgba(52,199,89,0.12)',
                              color: c.status === 'Active' ? '#ff453a' : '#34c759',
                              padding: '3px 10px',
                              borderRadius: '20px',
                              fontSize: '0.82em',
                              fontWeight: 600
                            }}>
                              {c.status}
                            </span>
                          </td>
                          <td style={{ padding: '10px 14px' }}>
                            <span style={{
                              color: c.severity === 'High' ? '#ff453a' : c.severity === 'Medium' ? '#ff9f0a' : '#34c759',
                              fontWeight: 600
                            }}>
                              {c.severity}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.9em' }}>
                    No court cases found for this survey number.
                  </div>
                )}
              </div>
            )}

            {activeTab === 'fraud' && (
              <FraudAlert
                fraudFlags={result.fraud_flags}
                anomalies={result.anomalies}
                reasons={result.reasons}
              />
            )}

            {activeTab === 'map' && (
              <MapView data={result} />
            )}

            {activeTab === 'report' && (
              <ReportDownload data={result} />
            )}
          </div>
        </div>
      )}
    </div>
  )
}

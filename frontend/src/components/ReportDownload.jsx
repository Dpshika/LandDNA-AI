import { useState, useCallback } from 'react'
import { downloadReport } from '../api'

export default function ReportDownload({ data }) {
  const [status, setStatus] = useState('idle') // idle | loading | success | error

  const handleDownload = useCallback(async () => {
    if (status === 'loading') return
    setStatus('loading')

    try {
      const response = await downloadReport(data.village, data.survey_no)

      // Create blob URL and trigger download
      const blob = new Blob([response.data], { type: 'application/pdf' })
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `LandDNA_Report_${data.survey_no}.pdf`
      document.body.appendChild(link)
      link.click()

      // Cleanup
      setTimeout(() => {
        window.URL.revokeObjectURL(url)
        document.body.removeChild(link)
      }, 100)

      setStatus('success')

      // Reset after 3 seconds
      setTimeout(() => setStatus('idle'), 3000)

    } catch (err) {
      console.error('Download failed:', err)
      setStatus('error')
      setTimeout(() => setStatus('idle'), 3000)
    }
  }, [data.village, data.survey_no, status])

  const riskColor = data.risk_score < 30
    ? '#34c759'
    : data.risk_score < 60
    ? '#ff9f0a'
    : '#ff453a'

  return (
    <div>
      {/* Report Summary Card */}
      <div style={{
        background: 'rgba(255,255,255,0.03)',
        border: '1px solid rgba(255,255,255,0.06)',
        borderRadius: '14px',
        padding: '24px',
        marginBottom: '24px'
      }}>
        <div style={{
          fontSize: '0.75em',
          color: 'rgba(255,255,255,0.38)',
          textTransform: 'uppercase',
          letterSpacing: '1px',
          marginBottom: '18px'
        }}>
          📄 Report Summary
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '12px'
        }}>
          {[
            { icon: '📍', label: 'Village', value: data.village },
            { icon: '🔢', label: 'Survey Number', value: data.survey_no },
            { icon: '👤', label: 'Owner', value: data.owner },
            { icon: '⚖️', label: 'Risk Score', value: `${data.risk_score} / 100`, color: riskColor },
            { icon: '🤖', label: 'ML Prediction', value: `${data.ml_prediction} (${data.ml_confidence}%)` },
            { icon: '🧬', label: 'Legal Stability', value: `${data.legal_stability}%`, color: '#34c759' },
            { icon: '🏘️', label: 'District', value: data.district || 'N/A' },
            { icon: '🔴', label: 'Classification', value: data.risk_label, color: riskColor },
          ].map((item, i) => (
            <div key={i} style={{
              background: 'rgba(255,255,255,0.025)',
              border: '1px solid rgba(255,255,255,0.04)',
              borderRadius: '9px',
              padding: '12px 14px'
            }}>
              <div style={{
                fontSize: '0.72em',
                color: 'rgba(255,255,255,0.35)',
                marginBottom: '4px'
              }}>
                {item.icon} {item.label}
              </div>
              <div style={{
                fontSize: '0.95em',
                fontWeight: 600,
                color: item.color || '#fff'
              }}>
                {item.value}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Download Button */}
      <button
        onClick={handleDownload}
        disabled={status === 'loading'}
        style={{
          width: '100%',
          padding: '14px',
          borderRadius: '11px',
          border: status === 'success'
            ? '1px solid rgba(52,199,89,0.5)'
            : status === 'error'
            ? '1px solid rgba(255,69,58,0.5)'
            : '1px solid rgba(52,199,89,0.4)',
          background: status === 'success'
            ? 'rgba(52,199,89,0.15)'
            : status === 'error'
            ? 'rgba(255,69,58,0.1)'
            : status === 'loading'
            ? 'rgba(52,199,89,0.05)'
            : 'rgba(52,199,89,0.1)',
          color: status === 'error' ? '#ff453a' : '#34c759',
          fontSize: '0.95em',
          fontWeight: 600,
          cursor: status === 'loading' ? 'not-allowed' : 'pointer',
          transition: 'background 0.3s, border 0.3s',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '10px'
        }}
      >
        {status === 'idle' && '⬇️  Download Land Risk Report (PDF)'}
        {status === 'loading' && (
          <>
            <span style={{
              display: 'inline-block',
              width: '16px',
              height: '16px',
              border: '2px solid rgba(52,199,89,0.3)',
              borderTop: '2px solid #34c759',
              borderRadius: '50%',
              animation: 'spin 0.8s linear infinite'
            }} />
            Generating PDF...
          </>
        )}
        {status === 'success' && '✅  Report Downloaded Successfully!'}
        {status === 'error' && '❌  Download Failed — Try Again'}
      </button>

      <div style={{
        marginTop: '10px',
        fontSize: '0.76em',
        color: 'rgba(255,255,255,0.28)',
        textAlign: 'center'
      }}>
        For reference only. Consult a legal expert before any land transaction.
      </div>

      {/* Spinner animation */}
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  )
}

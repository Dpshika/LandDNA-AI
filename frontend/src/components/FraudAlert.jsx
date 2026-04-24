export default function FraudAlert({ fraudFlags, anomalies, reasons }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

      {/* Fraud Detection */}
      <div>
        <div style={{
          fontSize: '0.78em',
          color: 'rgba(255,255,255,0.4)',
          textTransform: 'uppercase',
          letterSpacing: '1px',
          marginBottom: '8px'
        }}>
          Fraud Pattern Detection
        </div>
        {fraudFlags.length > 0 ? (
          <div style={{
            background: 'rgba(255,69,58,0.07)',
            border: '1px solid rgba(255,69,58,0.3)',
            borderLeft: '4px solid #ff453a',
            borderRadius: '10px',
            padding: '14px 18px'
          }}>
            <div style={{
              color: '#ff453a',
              fontWeight: 700,
              fontSize: '0.9em',
              marginBottom: '8px'
            }}>
              🔴 POTENTIAL FRAUD RISK DETECTED
            </div>
            {fraudFlags.map((f, i) => (
              <div key={i} style={{
                color: 'rgba(255,255,255,0.7)',
                fontSize: '0.85em',
                margin: '4px 0'
              }}>
                ⚠ {f}
              </div>
            ))}
          </div>
        ) : (
          <div style={{
            background: 'rgba(52,199,89,0.07)',
            border: '1px solid rgba(52,199,89,0.3)',
            borderLeft: '4px solid #34c759',
            borderRadius: '10px',
            padding: '12px 18px',
            color: '#34c759',
            fontWeight: 600,
            fontSize: '0.9em'
          }}>
            ✅ No fraud patterns detected
          </div>
        )}
      </div>

      {/* Anomaly Detection */}
      <div>
        <div style={{
          fontSize: '0.78em',
          color: 'rgba(255,255,255,0.4)',
          textTransform: 'uppercase',
          letterSpacing: '1px',
          marginBottom: '8px'
        }}>
          AI Anomaly Detection
        </div>
        {anomalies.length > 0 ? (
          <div style={{
            background: 'rgba(255,159,10,0.07)',
            border: '1px solid rgba(255,159,10,0.3)',
            borderLeft: '4px solid #ff9f0a',
            borderRadius: '10px',
            padding: '14px 18px'
          }}>
            <div style={{
              color: '#ff9f0a',
              fontWeight: 700,
              fontSize: '0.9em',
              marginBottom: '8px'
            }}>
              ⚡ ANOMALOUS PATTERNS DETECTED
            </div>
            {anomalies.map((a, i) => (
              <div key={i} style={{
                color: 'rgba(255,255,255,0.7)',
                fontSize: '0.85em',
                margin: '4px 0'
              }}>
                → {a}
              </div>
            ))}
          </div>
        ) : (
          <div style={{
            background: 'rgba(52,199,89,0.07)',
            border: '1px solid rgba(52,199,89,0.3)',
            borderLeft: '4px solid #34c759',
            borderRadius: '10px',
            padding: '12px 18px',
            color: '#34c759',
            fontWeight: 600,
            fontSize: '0.9em'
          }}>
            ✅ No anomalies detected
          </div>
        )}
      </div>

      {/* AI Explanation */}
      {reasons.length > 0 && (
        <div>
          <div style={{
            fontSize: '0.78em',
            color: 'rgba(255,255,255,0.4)',
            textTransform: 'uppercase',
            letterSpacing: '1px',
            marginBottom: '8px'
          }}>
            AI Risk Explanation
          </div>
          {reasons.map((r, i) => (
            <div key={i} style={{
              background: 'rgba(255,255,255,0.025)',
              border: '1px solid rgba(255,255,255,0.05)',
              borderRadius: '8px',
              padding: '8px 14px',
              marginBottom: '6px',
              color: 'rgba(255,255,255,0.65)',
              fontSize: '0.88em'
            }}>
              → {r}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

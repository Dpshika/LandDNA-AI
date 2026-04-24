export default function RiskMeter({ score, label }) {
  const color = score < 30 ? '#34c759' : score < 60 ? '#ff9f0a' : '#ff453a'
  const bgColor = score < 30
    ? 'rgba(52,199,89,0.12)'
    : score < 60
    ? 'rgba(255,159,10,0.12)'
    : 'rgba(255,69,58,0.12)'
  const border = score < 30
    ? 'rgba(52,199,89,0.4)'
    : score < 60
    ? 'rgba(255,159,10,0.4)'
    : 'rgba(255,69,58,0.4)'

  return (
    <div>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        marginBottom: '8px'
      }}>
        <span style={{
          fontSize: '0.8em',
          color: 'rgba(255,255,255,0.45)',
          textTransform: 'uppercase',
          letterSpacing: '1px'
        }}>
          Legal Risk Score
        </span>
        <span style={{
          fontFamily: 'JetBrains Mono, monospace',
          fontWeight: 700,
          color,
          fontSize: '1.1em'
        }}>
          {score}/100
        </span>
      </div>

      <div style={{
        height: '8px',
        background: 'rgba(255,255,255,0.07)',
        borderRadius: '10px',
        overflow: 'hidden',
        marginBottom: '12px'
      }}>
        <div style={{
          height: '100%',
          width: `${score}%`,
          background: `linear-gradient(90deg, ${color}88, ${color})`,
          borderRadius: '10px',
          transition: 'width 0.8s ease'
        }} />
      </div>

      <div style={{
        display: 'inline-block',
        background: bgColor,
        border: `1px solid ${border}`,
        color,
        padding: '8px 20px',
        borderRadius: '50px',
        fontSize: '0.9em',
        fontWeight: 600
      }}>
        {score < 30 ? '✅' : score < 60 ? '⚠️' : '🚫'} {label}
      </div>
    </div>
  )
}

export default function DNAReport({ data }) {
  const items = [
    { key: 'Owner', value: data.owner },
    { key: 'Village', value: data.village },
    { key: 'District', value: data.district || 'N/A' },
    { key: 'Survey No', value: data.survey_no },
    { key: 'Ownership Changes', value: data.ownership_changes },
    { key: 'Total Cases', value: data.cases?.length || 0 },
    { key: 'Active Cases', value: data.cases?.filter(c => c.status === 'Active').length || 0, color: '#ff453a' },
    { key: 'Legal Stability', value: `${data.legal_stability}%`, color: '#34c759' },
  ]

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: '10px'
    }}>
      {items.map((item, i) => (
        <div key={i} style={{
          background: 'rgba(255,255,255,0.03)',
          border: '1px solid rgba(255,255,255,0.06)',
          borderRadius: '10px',
          padding: '12px 16px'
        }}>
          <div style={{
            fontSize: '0.7em',
            color: 'rgba(255,255,255,0.38)',
            textTransform: 'uppercase',
            letterSpacing: '1px',
            marginBottom: '4px'
          }}>
            {item.key}
          </div>
          <div style={{
            fontSize: '1.1em',
            fontWeight: 600,
            color: item.color || '#40a9ff',
            fontFamily: typeof item.value === 'number'
              ? 'JetBrains Mono, monospace'
              : 'Sora, sans-serif'
          }}>
            {item.value}
          </div>
        </div>
      ))}
    </div>
  )
}

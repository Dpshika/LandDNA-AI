import { MapContainer, TileLayer, Marker, Popup, Circle, CircleMarker } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

// Fix leaflet marker icons
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
})

export default function MapView({ data }) {
  const { latitude, longitude, survey_no, village, owner, risk_score, risk_label, neighbours } = data

  const riskColor = risk_score < 30 ? '#34c759' : risk_score < 60 ? '#ff9f0a' : '#ff453a'

  return (
    <div style={{ borderRadius: '12px', overflow: 'hidden', height: '450px' }}>
      <MapContainer
        center={[latitude, longitude]}
        zoom={15}
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; OpenStreetMap contributors'
        />

        {/* Main marker */}
        <Marker position={[latitude, longitude]}>
          <Popup>
            <div style={{ fontFamily: 'sans-serif', minWidth: '180px' }}>
              <div style={{
                fontWeight: 700,
                fontSize: '14px',
                marginBottom: '8px',
                color: '#0f2447'
              }}>
                Survey No. {survey_no}
              </div>
              <div style={{ fontSize: '12px', color: '#555', lineHeight: '1.8' }}>
                <div><b>Village:</b> {village}</div>
                <div><b>Owner:</b> {owner}</div>
                <div><b>Risk Score:</b> <span style={{ color: riskColor, fontWeight: 700 }}>{risk_score}/100</span></div>
                <div><b>Status:</b> {risk_label}</div>
              </div>
            </div>
          </Popup>
        </Marker>

        {/* Risk circle */}
        <Circle
          center={[latitude, longitude]}
          radius={100}
          color={riskColor}
          fillColor={riskColor}
          fillOpacity={0.12}
          weight={2}
        />

        {/* Neighbour markers */}
        {neighbours && neighbours.map((n, i) => {
          const nColor = n.risk_score < 30 ? '#34c759' : n.risk_score < 60 ? '#ff9f0a' : '#ff453a'
          return (
            <CircleMarker
              key={i}
              center={[latitude + (Math.random() - 0.5) * 0.002, longitude + (Math.random() - 0.5) * 0.002]}
              radius={10}
              color={nColor}
              fillColor={nColor}
              fillOpacity={0.8}
            >
              <Popup>
                <div style={{ fontSize: '12px' }}>
                  <b>Survey {n.survey_no}</b><br />
                  Owner: {n.owner}<br />
                  Risk: <span style={{ color: nColor, fontWeight: 700 }}>{n.risk_score}</span>
                </div>
              </Popup>
            </CircleMarker>
          )
        })}
      </MapContainer>
    </div>
  )
}

// Stitch SVG artwork for screens 10–14 (Home, Choose Your Sport, venue details).
// Source viewBoxes, colours, opacities and dash patterns are kept as designed so
// the pieces can move to react-native-svg unchanged.
import { NotchedPerforation, useSvgId } from '../brand'

const LIME = '#C5FF41'
const OLIVE = '#6A7F36'
const FOREST = '#0F2417'

type Sport = 'football' | 'padel' | 'badminton'

// 10 · hero photo: lime corner brackets, top-left and top-right.
export const HeroBrackets = () => (
  <>
    <svg className="art-bracket tl" width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <path d="M2 20V2H20" stroke={LIME} strokeWidth="1.5" />
    </svg>
    <svg className="art-bracket tr" width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <path d="M8 2H26V20" stroke={LIME} strokeWidth="1.5" />
    </svg>
  </>
)

// 10 · court-arc watermark in the hero card.
export const HeroWatermark = () => (
  <svg className="hero-watermark" width="140" height="140" viewBox="0 0 140 140" fill="none" aria-hidden="true">
    <circle cx="70" cy="70" r="54" stroke={LIME} strokeWidth="1.2" />
    <path d="M16 70H124" stroke={LIME} strokeWidth="1.2" />
    <circle cx="70" cy="70" r="8" stroke={LIME} strokeWidth="1.2" />
  </svg>
)

// 10 · ticket perforation: side notches and a dashed rule.
export const TicketPerforation = () => <NotchedPerforation />

// 11 · decorative mark on each sport card.
export function TileArt({ sport }: { sport: Sport }) {
  if (sport === 'football')
    return (
      <svg className="tile-art football" width="110" height="110" viewBox="0 0 110 110" fill="none" aria-hidden="true">
        <circle cx="55" cy="55" r="40" stroke={LIME} strokeWidth="1" />
        <path d="M15 55H95" stroke={LIME} strokeWidth=".9" />
      </svg>
    )
  if (sport === 'padel')
    return (
      <svg className="tile-art padel" width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M2 8V22H16" stroke={LIME} strokeWidth="1.2" />
      </svg>
    )
  return (
    <svg className="tile-art badminton" width="120" height="120" viewBox="0 0 120 120" fill="none" aria-hidden="true">
      <circle cx="60" cy="60" r="46" stroke={LIME} strokeWidth="1" strokeDasharray="4 4" />
    </svg>
  )
}

// 12–14 · detail hero: lime brackets above the gallery bar.
export const DetailBrackets = () => (
  <>
    <svg className="art-bracket dl" width="22" height="22" viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <path d="M2 8V26H20" stroke={LIME} strokeWidth="1.5" />
    </svg>
    <svg className="art-bracket dr" width="22" height="22" viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <path d="M8 26H26V8" stroke={LIME} strokeWidth="1.5" />
    </svg>
  </>
)

// 12 · football playing formats (full pitch, 7-a-side half, 5-a-side quarter).
export function FootballFormat({ zone }: { zone: string }) {
  const full = zone === 'full'
  return (
    <svg width="64" height="84" viewBox="0 0 64 84" fill="none" aria-hidden="true">
      <rect
        x="2"
        y="2"
        width="60"
        height="80"
        rx="4"
        fill={FOREST}
        stroke={full ? LIME : '#2F3132'}
        strokeWidth={full ? 1.5 : 1.2}
      />
      {full ? (
        <>
          <rect x="2" y="2" width="60" height="16" fill="#173A2A" opacity=".45" />
          <rect x="2" y="34" width="60" height="16" fill="#173A2A" opacity=".45" />
          <rect x="2" y="66" width="60" height="16" fill="#173A2A" opacity=".45" />
          {/* Recessed goal cages */}
          <rect x="23" y="0.6" width="18" height="2" rx=".6" stroke={OLIVE} strokeWidth=".8" />
          <rect x="23" y="81.4" width="18" height="2" rx=".6" stroke={OLIVE} strokeWidth=".8" />
          {/* Corner arcs */}
          <path
            d="M2 6A4 4 0 0 0 6 2M58 2A4 4 0 0 0 62 6M2 78A4 4 0 0 1 6 82M58 82A4 4 0 0 1 62 78"
            stroke={OLIVE}
            strokeWidth=".8"
          />
          <line x1="2" y1="42" x2="62" y2="42" stroke={OLIVE} />
          <circle cx="32" cy="42" r="9" stroke={OLIVE} />
          <circle cx="32" cy="42" r="1.2" fill={OLIVE} />
          <rect x="15" y="2" width="34" height="13" stroke={OLIVE} />
          <rect x="23" y="2" width="18" height="5.5" stroke={OLIVE} strokeOpacity=".75" />
          <path d="M25 15A9 9 0 0 0 39 15" stroke={OLIVE} strokeWidth=".8" />
          <circle cx="32" cy="10.5" r=".9" fill={OLIVE} />
          <rect x="15" y="69" width="34" height="13" stroke={OLIVE} />
          <rect x="23" y="76.5" width="18" height="5.5" stroke={OLIVE} strokeOpacity=".75" />
          <path d="M25 69A9 9 0 0 1 39 69" stroke={OLIVE} strokeWidth=".8" />
          <circle cx="32" cy="73.5" r=".9" fill={OLIVE} />
        </>
      ) : (
        <>
          <rect x="2" y="34" width="60" height="16" fill="#173A2A" opacity=".4" />
          <rect x="2" y="66" width="60" height="16" fill="#173A2A" opacity=".4" />
          {zone === 'half' ? (
            <>
              <rect
                x="4"
                y="4"
                width="56"
                height="36"
                rx="2"
                fill="#253500"
                fillOpacity=".78"
                stroke={LIME}
                strokeWidth="1.5"
              />
              {/* Rotated cross-pitch 7v7 markings inside North half */}
              <line x1="32" y1="4" x2="32" y2="40" stroke={LIME} strokeOpacity=".55" strokeWidth=".9" />
              <circle cx="32" cy="22" r="5.5" stroke={LIME} strokeOpacity=".55" strokeWidth=".85" />
              <rect x="4" y="13" width="7" height="18" stroke={LIME} strokeOpacity=".6" strokeWidth=".8" />
              <rect x="53" y="13" width="7" height="18" stroke={LIME} strokeOpacity=".6" strokeWidth=".8" />
              <line x1="2.5" y1="18" x2="2.5" y2="26" stroke={LIME} strokeWidth="1.4" />
              <line x1="61.5" y1="18" x2="61.5" y2="26" stroke={LIME} strokeWidth="1.4" />
              <line x1="2" y1="42" x2="62" y2="42" stroke={OLIVE} />
              <circle cx="32" cy="42" r="9" stroke={OLIVE} opacity=".45" />
              <rect x="16" y="70" width="32" height="12" stroke={OLIVE} opacity=".4" />
            </>
          ) : (
            <>
              <rect
                x="4"
                y="4"
                width="27"
                height="36"
                rx="2"
                fill="#253500"
                fillOpacity=".78"
                stroke={LIME}
                strokeWidth="1.5"
              />
              {/* Rotated 5v5 mini-pitch markings inside Quarter zone */}
              <line x1="4" y1="22" x2="31" y2="22" stroke={LIME} strokeOpacity=".55" strokeWidth=".85" />
              <circle cx="17.5" cy="22" r="4" stroke={LIME} strokeOpacity=".55" strokeWidth=".8" />
              <rect x="11.5" y="4" width="12" height="5" stroke={LIME} strokeOpacity=".6" strokeWidth=".8" />
              <rect x="11.5" y="35" width="12" height="5" stroke={LIME} strokeOpacity=".6" strokeWidth=".8" />
              <line x1="32" y1="2" x2="32" y2="82" stroke={OLIVE} strokeDasharray="3 3" opacity=".5" />
              <line x1="2" y1="42" x2="62" y2="42" stroke={OLIVE} opacity=".5" />
            </>
          )}
        </>
      )}
    </svg>
  )
}

// 13 · padel glass court. Court 01 = Panoramic seamless rear glass; Court 02 = Championship run-off & mesh bays.
export function PadelCourt({ selected, court = 0 }: { selected?: boolean; court?: number }) {
  const id = useSvgId()
  const champ = court === 1
  const inset = champ ? 9 : 4
  const w = champ ? 78 : 88
  const h = champ ? 122 : 132
  const inner = inset + 3
  return (
    <svg width="96" height="140" viewBox="0 0 96 140" fill="none" aria-hidden="true">
      <defs>
        <pattern id={'pd-turf-' + id} width="6" height="6" patternUnits="userSpaceOnUse">
          <circle
            cx="1.5"
            cy="1.5"
            r={selected ? '.6' : '.45'}
            fill={selected ? LIME : '#92B87A'}
            opacity={selected ? '.16' : '.08'}
          />
        </pattern>
        <pattern id={'pd-mesh-' + id} width="4" height="4" patternUnits="userSpaceOnUse">
          <path d="M0 4L4 0" stroke={OLIVE} strokeWidth=".45" strokeOpacity=".45" />
        </pattern>
        <radialGradient id={'pd-glow-' + id} cx="50%" cy="50%" r="60%">
          <stop offset="0%" stopColor={LIME} stopOpacity=".14" />
          <stop offset="100%" stopColor={FOREST} stopOpacity="0" />
        </radialGradient>
      </defs>
      {champ && (
        <rect
          x="2"
          y="2"
          width="92"
          height="136"
          rx="5"
          fill="#0B1610"
          stroke="#26382B"
          strokeWidth=".8"
          strokeDasharray="2 3"
        />
      )}
      <rect
        x={inset}
        y={inset}
        width={w}
        height={h}
        rx="4"
        fill={FOREST}
        stroke={selected ? LIME : OLIVE}
        strokeWidth={selected ? 1.5 : 1.2}
      />
      <rect x={inset + 2} y={inset + 2} width={w - 4} height={h - 4} rx="3" fill={`url(#pd-turf-${id})`} />
      {selected && (
        <rect x={inset + 2} y={inset + 2} width={w - 4} height={h - 4} rx="3" fill={`url(#pd-glow-${id})`} />
      )}
      <rect
        x={inner}
        y={inner}
        width={w - 6}
        height={h - 6}
        rx="2"
        stroke="#E3F2D3"
        strokeOpacity={selected ? 0.22 : 0.1}
        strokeWidth=".75"
      />
      {/* Glass corner sheen (stronger on Panoramic) vs Championship structural pillars & metallic side mesh */}
      {!champ ? (
        <>
          <path
            d="M9 17L17 9M79 9L87 17M9 123L17 131M79 131L87 123"
            stroke="#E3F2D3"
            strokeOpacity={selected ? 0.26 : 0.14}
            strokeWidth=".9"
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          <rect
            x={inset - 1}
            y="38"
            width="2.5"
            height="24"
            fill={`url(#pd-mesh-${id})`}
            stroke={OLIVE}
            strokeWidth=".5"
          />
          <rect
            x={inset + w - 1.5}
            y="38"
            width="2.5"
            height="24"
            fill={`url(#pd-mesh-${id})`}
            stroke={OLIVE}
            strokeWidth=".5"
          />
          <rect
            x={inset - 1}
            y="78"
            width="2.5"
            height="24"
            fill={`url(#pd-mesh-${id})`}
            stroke={OLIVE}
            strokeWidth=".5"
          />
          <rect
            x={inset + w - 1.5}
            y="78"
            width="2.5"
            height="24"
            fill={`url(#pd-mesh-${id})`}
            stroke={OLIVE}
            strokeWidth=".5"
          />
          {[28, 48, 68].map(px => (
            <g key={px}>
              <circle cx={px} cy={inset} r="1.1" fill={selected ? LIME : OLIVE} />
              <circle cx={px} cy={inset + h} r="1.1" fill={selected ? LIME : OLIVE} />
            </g>
          ))}
        </>
      )}
      {/* Side doors & net posts + shadow */}
      <line x1={inset} y1="62" x2={inset} y2="78" stroke="#0B0D0E" strokeWidth="3.2" />
      <line x1={inset + w} y1="62" x2={inset + w} y2="78" stroke="#0B0D0E" strokeWidth="3.2" />
      <circle cx={inset - 1.5} cy="70" r="1.5" fill={selected ? LIME : OLIVE} />
      <circle cx={inset + w + 1.5} cy="70" r="1.5" fill={selected ? LIME : OLIVE} />
      <line x1={inset} y1="71.5" x2={inset + w} y2="71.5" stroke="#060B08" strokeOpacity=".55" strokeWidth="2.5" />
      <line
        x1={inset - 1}
        y1="70"
        x2={inset + w + 1}
        y2="70"
        stroke="#F5F5F5"
        strokeWidth="1.5"
        strokeDasharray="3 2"
      />
      <line x1={inset} y1={inset + 24} x2={inset + w} y2={inset + 24} stroke={OLIVE} />
      <line x1={inset} y1={inset + h - 24} x2={inset + w} y2={inset + h - 24} stroke={OLIVE} />
      <line x1="48" y1={inset + 24} x2="48" y2={inset + h - 24} stroke={OLIVE} />
    </svg>
  )
}

// 14 · badminton court; `closed` renders styled maintenance barrier tape across the net.
export function BadmintonCourt({
  selected,
  closed,
  court = 0,
}: {
  selected?: boolean
  closed?: boolean
  court?: number
}) {
  const id = useSvgId()
  if (closed)
    return (
      <svg width="68" height="114" viewBox="0 0 72 120" fill="none" opacity=".78" aria-hidden="true">
        <defs>
          <pattern id={'bd-haz-' + id} width="8" height="8" patternTransform="rotate(45)" patternUnits="userSpaceOnUse">
            <rect width="4" height="8" fill="#FBBF24" fillOpacity=".18" />
          </pattern>
        </defs>
        <rect
          x="4"
          y="4"
          width="64"
          height="112"
          rx="2"
          fill="#16191B"
          stroke="#3B3E40"
          strokeWidth="1.2"
          strokeDasharray="3 3"
        />
        <line x1="11" y1="4" x2="11" y2="116" stroke="#2F3132" strokeWidth=".9" />
        <line x1="61" y1="4" x2="61" y2="116" stroke="#2F3132" strokeWidth=".9" />
        <line x1="4" y1="44" x2="68" y2="44" stroke="#2F3132" strokeWidth=".9" />
        <line x1="4" y1="76" x2="68" y2="76" stroke="#2F3132" strokeWidth=".9" />
        <rect
          x="4"
          y="53"
          width="64"
          height="14"
          fill={`url(#bd-haz-${id})`}
          stroke="#FBBF24"
          strokeOpacity=".4"
          strokeWidth=".7"
        />
        <line x1="2" y1="60" x2="70" y2="60" stroke="#92989E" strokeWidth="1.2" strokeDasharray="3 2" />
      </svg>
    )
  const line = { stroke: OLIVE, strokeWidth: 0.85 }
  return (
    <svg width="68" height="114" viewBox="0 0 72 120" fill="none" aria-hidden="true">
      <defs>
        <pattern id={'bd-floor-' + id} width="12" height="12" patternUnits="userSpaceOnUse">
          <line x1="0" y1="6" x2="12" y2="6" stroke="#58B368" strokeOpacity=".1" strokeWidth=".6" />
          <line x1="6" y1="0" x2="6" y2="12" stroke="#58B368" strokeOpacity=".04" strokeWidth=".5" />
        </pattern>
      </defs>
      <rect
        x="4"
        y="4"
        width="64"
        height="112"
        rx="2"
        fill={FOREST}
        stroke={selected ? LIME : OLIVE}
        strokeWidth={selected ? 1.5 : 1.25}
      />
      <rect x="4" y="4" width="64" height="112" rx="2" fill={`url(#bd-floor-${id})`} />
      <line x1="11" y1="4" x2="11" y2="116" {...line} />
      <line x1="61" y1="4" x2="61" y2="116" {...line} />
      <line x1="4" y1="14" x2="68" y2="14" {...line} />
      <line x1="4" y1="106" x2="68" y2="106" {...line} />
      <line x1="4" y1="44" x2="68" y2="44" {...line} />
      <line x1="4" y1="76" x2="68" y2="76" {...line} />
      <line x1="36" y1="4" x2="36" y2="44" {...line} />
      <line x1="36" y1="76" x2="36" y2="116" {...line} />
      <text
        x="36"
        y="96"
        textAnchor="middle"
        fill={selected ? LIME : '#E3F2D3'}
        fillOpacity={selected ? 0.28 : 0.16}
        fontFamily="Sofia Sans Condensed Variable, sans-serif"
        fontSize="13"
        fontWeight="800"
      >
        {String(court + 1).padStart(2, '0')}
      </text>
      <circle cx="2.5" cy="60" r="1.4" fill={selected ? LIME : OLIVE} />
      <circle cx="69.5" cy="60" r="1.4" fill={selected ? LIME : OLIVE} />
      <line x1="4" y1="61.5" x2="68" y2="61.5" stroke="#060B08" strokeOpacity=".5" strokeWidth="2.2" />
      <line x1="2" y1="60" x2="70" y2="60" stroke="#F5F5F5" strokeWidth="1.5" strokeDasharray="3 2" />
    </svg>
  )
}

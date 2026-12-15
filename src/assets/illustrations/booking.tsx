// Stitch SVG artwork for screens 15–22 (availability maps, pitch map, weekly series).
// Source viewBoxes, colours, opacities and dash patterns are kept as designed.
import type { Sport } from '../../domain'
import { MARK_PATH, useSvgId } from '../brand'

const LIME = '#C5FF41'
const OLIVE = '#6A7F36'
const FOREST = '#0F2417'

// 15 · padel glass court, 104×144. Court 01 = Panoramic seamless glass; Court 02 = Championship run-off & mesh.
export function PadelMapCourt({ selected, court = 0 }: { selected?: boolean; court?: number }) {
  const id = useSvgId()
  const champ = court === 1
  const inset = champ ? 9 : 4
  const w = champ ? 86 : 96
  const h = champ ? 126 : 136
  const inner = inset + 3
  return (
    <svg className="map-art" width="104" height="144" viewBox="0 0 104 144" fill="none" aria-hidden="true">
      <defs>
        <pattern id={'pm-turf-' + id} width="6" height="6" patternUnits="userSpaceOnUse">
          <circle
            cx="1.5"
            cy="1.5"
            r={selected ? '.55' : '.42'}
            fill={selected ? LIME : '#92B87A'}
            opacity={selected ? '.16' : '.08'}
          />
        </pattern>
        <pattern id={'pm-mesh-' + id} width="4" height="4" patternUnits="userSpaceOnUse">
          <path d="M0 4L4 0" stroke={OLIVE} strokeWidth=".45" strokeOpacity=".45" />
        </pattern>
        <radialGradient id={'pm-glow-' + id} cx="50%" cy="50%" r="60%">
          <stop offset="0%" stopColor={LIME} stopOpacity=".14" />
          <stop offset="100%" stopColor={FOREST} stopOpacity="0" />
        </radialGradient>
      </defs>
      {champ && (
        <rect
          x="2"
          y="2"
          width="100"
          height="140"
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
      <rect x={inset + 2} y={inset + 2} width={w - 4} height={h - 4} rx="3" fill={`url(#pm-turf-${id})`} />
      {selected && (
        <rect x={inset + 2} y={inset + 2} width={w - 4} height={h - 4} rx="3" fill={`url(#pm-glow-${id})`} />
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
      {!champ ? (
        <>
          <path
            d="M9 17L18 9M86 9L95 17M9 127L18 135M86 135L95 127"
            stroke="#E3F2D3"
            strokeOpacity={selected ? 0.25 : 0.12}
            strokeWidth=".9"
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          <rect
            x={inset - 1}
            y="40"
            width="2.5"
            height="24"
            fill={`url(#pm-mesh-${id})`}
            stroke={OLIVE}
            strokeWidth=".5"
          />
          <rect
            x={inset + w - 1.5}
            y="40"
            width="2.5"
            height="24"
            fill={`url(#pm-mesh-${id})`}
            stroke={OLIVE}
            strokeWidth=".5"
          />
          <rect
            x={inset - 1}
            y="80"
            width="2.5"
            height="24"
            fill={`url(#pm-mesh-${id})`}
            stroke={OLIVE}
            strokeWidth=".5"
          />
          <rect
            x={inset + w - 1.5}
            y="80"
            width="2.5"
            height="24"
            fill={`url(#pm-mesh-${id})`}
            stroke={OLIVE}
            strokeWidth=".5"
          />
          {[30, 52, 74].map(px => (
            <g key={px}>
              <circle cx={px} cy={inset} r="1.1" fill={selected ? LIME : OLIVE} />
              <circle cx={px} cy={inset + h} r="1.1" fill={selected ? LIME : OLIVE} />
            </g>
          ))}
        </>
      )}
      <line x1={inset} y1="64" x2={inset} y2="80" stroke={selected ? '#253500' : '#16191B'} strokeWidth="3.2" />
      <line x1={inset + w} y1="64" x2={inset + w} y2="80" stroke={selected ? '#253500' : '#16191B'} strokeWidth="3.2" />
      <circle cx={inset - 1.5} cy="72" r="1.5" fill={selected ? LIME : OLIVE} />
      <circle cx={inset + w + 1.5} cy="72" r="1.5" fill={selected ? LIME : OLIVE} />
      <line x1={inset} y1="73.5" x2={inset + w} y2="73.5" stroke="#060B08" strokeOpacity=".5" strokeWidth="2.4" />
      <line
        x1={inset - 1}
        y1="72"
        x2={inset + w + 1}
        y2="72"
        stroke={selected ? '#F5F5F5' : '#92989E'}
        strokeWidth="1.5"
        strokeDasharray="3 2"
      />
      <g opacity={selected ? 1 : 0.7}>
        <line x1={inset} y1={inset + 26} x2={inset + w} y2={inset + 26} stroke={OLIVE} />
        <line x1={inset} y1={inset + h - 26} x2={inset + w} y2={inset + h - 26} stroke={OLIVE} />
        <line x1="52" y1={inset + 26} x2="52" y2={inset + h - 26} stroke={OLIVE} />
      </g>
    </svg>
  )
}

// 19 · badminton court, 68×114. `closed` renders styled maintenance barrier tape across the net.
export function BadmintonMapCourt({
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
      <svg className="map-art" width="68" height="114" viewBox="0 0 68 114" fill="none" aria-hidden="true">
        <defs>
          <pattern id={'bm-haz-' + id} width="8" height="8" patternTransform="rotate(45)" patternUnits="userSpaceOnUse">
            <rect width="4" height="8" fill="#FBBF24" fillOpacity=".18" />
          </pattern>
        </defs>
        <rect
          x="3"
          y="3"
          width="62"
          height="108"
          rx="2"
          fill="#16191B"
          stroke="#3B3E40"
          strokeWidth="1.2"
          strokeDasharray="3 3"
        />
        <line x1="9" y1="3" x2="9" y2="111" stroke="#2F3132" strokeWidth=".9" />
        <line x1="59" y1="3" x2="59" y2="111" stroke="#2F3132" strokeWidth=".9" />
        <line x1="3" y1="42" x2="65" y2="42" stroke="#2F3132" strokeWidth=".9" />
        <line x1="3" y1="72" x2="65" y2="72" stroke="#2F3132" strokeWidth=".9" />
        <rect
          x="3"
          y="50"
          width="62"
          height="14"
          fill={`url(#bm-haz-${id})`}
          stroke="#FBBF24"
          strokeOpacity=".4"
          strokeWidth=".7"
        />
        <line x1="1" y1="57" x2="67" y2="57" stroke="#92989E" strokeWidth="1.2" strokeDasharray="3 2" />
      </svg>
    )
  const line = { stroke: OLIVE, strokeWidth: 0.85 }
  return (
    <svg className="map-art" width="68" height="114" viewBox="0 0 68 114" fill="none" aria-hidden="true">
      <defs>
        <pattern id={'bm-floor-' + id} width="12" height="12" patternUnits="userSpaceOnUse">
          <line x1="0" y1="6" x2="12" y2="6" stroke="#58B368" strokeOpacity=".1" strokeWidth=".6" />
          <line x1="6" y1="0" x2="6" y2="12" stroke="#58B368" strokeOpacity=".04" strokeWidth=".5" />
        </pattern>
      </defs>
      <rect
        x="3"
        y="3"
        width="62"
        height="108"
        rx="2"
        fill={FOREST}
        stroke={selected ? LIME : OLIVE}
        strokeWidth={selected ? 1.5 : 1.25}
      />
      <rect x="3" y="3" width="62" height="108" rx="2" fill={`url(#bm-floor-${id})`} />
      <line x1="9" y1="3" x2="9" y2="111" {...line} />
      <line x1="59" y1="3" x2="59" y2="111" {...line} />
      <line x1="3" y1="12" x2="65" y2="12" {...line} />
      <line x1="3" y1="102" x2="65" y2="102" {...line} />
      <line x1="3" y1="42" x2="65" y2="42" {...line} />
      <line x1="3" y1="72" x2="65" y2="72" {...line} />
      <line x1="34" y1="3" x2="34" y2="42" {...line} />
      <line x1="34" y1="72" x2="34" y2="111" {...line} />
      <text
        x="34"
        y="92"
        textAnchor="middle"
        fill={selected ? LIME : '#E3F2D3'}
        fillOpacity={selected ? 0.28 : 0.16}
        fontFamily="Sofia Sans Condensed Variable, sans-serif"
        fontSize="13"
        fontWeight="800"
      >
        {String(court + 1).padStart(2, '0')}
      </text>
      <circle cx="1.8" cy="57" r="1.3" fill={selected ? LIME : OLIVE} />
      <circle cx="66.2" cy="57" r="1.3" fill={selected ? LIME : OLIVE} />
      <line x1="3" y1="58.5" x2="65" y2="58.5" stroke="#060B08" strokeOpacity=".5" strokeWidth="2.2" />
      <line
        x1="1"
        y1="57"
        x2="67"
        y2="57"
        stroke={selected ? '#F5F5F5' : '#92989E'}
        strokeWidth="1.5"
        strokeDasharray="3 2"
      />
    </svg>
  )
}

// 15 / 19 · faint concentric arcs behind the court board.
export const MapWatermark = ({ sport }: { sport: 'padel' | 'badminton' }) =>
  sport === 'padel' ? (
    <svg className="map-watermark right" width="140" height="140" viewBox="0 0 140 140" fill="none" aria-hidden="true">
      <circle cx="70" cy="70" r="46" stroke={LIME} />
      <circle cx="70" cy="70" r="64" stroke="#E3F2D3" strokeWidth=".75" strokeDasharray="3 4" />
    </svg>
  ) : (
    <svg className="map-watermark left" width="140" height="140" viewBox="0 0 140 140" fill="none" aria-hidden="true">
      <circle cx="70" cy="70" r="50" stroke={LIME} strokeDasharray="4 4" />
    </svg>
  )

// 20 · football pitch surface: turf stripes, touchline, corner arcs, penalty spots, D-arcs, goal cages, dugouts.
export const PitchSurface = () => (
  <svg className="pitch-surface" preserveAspectRatio="none" viewBox="0 0 320 300" fill="none" aria-hidden="true">
    {[0, 60, 120, 180, 240].map(y => (
      <rect key={y} x="0" y={y} width="320" height="30" fill="#173A2A" opacity=".45" />
    ))}
    <rect x="8" y="8" width="304" height="284" stroke={OLIVE} strokeWidth="1.3" />
    {/* Corner arcs */}
    <path
      d="M8 18A10 10 0 0 0 18 8M302 8A10 10 0 0 0 312 18M8 282A10 10 0 0 1 18 292M302 292A10 10 0 0 1 312 282"
      stroke={OLIVE}
      strokeWidth="1.1"
    />
    {/* Recessed goal cages */}
    <rect x="136" y="2" width="48" height="6" rx="1" stroke={OLIVE} strokeWidth="1.1" strokeOpacity=".8" />
    <rect x="136" y="292" width="48" height="6" rx="1" stroke={OLIVE} strokeWidth="1.1" strokeOpacity=".8" />
    {/* Halfway line & centre circle */}
    <line x1="8" y1="150" x2="312" y2="150" stroke={OLIVE} strokeWidth="1.3" />
    <circle cx="160" cy="150" r="34" stroke={OLIVE} strokeWidth="1.3" />
    <circle cx="160" cy="150" r="3" fill={OLIVE} />
    {/* Penalty areas, 6-yard boxes, penalty spots, and D-arcs */}
    <rect x="86" y="8" width="148" height="44" stroke={OLIVE} strokeWidth="1.3" />
    <rect x="122" y="8" width="76" height="18" stroke={OLIVE} strokeWidth="1.3" />
    <path d="M134 52A30 30 0 0 0 186 52" stroke={OLIVE} strokeWidth="1.1" />
    <circle cx="160" cy="36" r="2.2" fill={OLIVE} />
    <rect x="86" y="248" width="148" height="44" stroke={OLIVE} strokeWidth="1.3" />
    <rect x="122" y="274" width="76" height="18" stroke={OLIVE} strokeWidth="1.3" />
    <path d="M134 248A30 30 0 0 1 186 248" stroke={OLIVE} strokeWidth="1.1" />
    <circle cx="160" cy="264" r="2.2" fill={OLIVE} />
    {/* Team dugouts along sideline */}
    <rect x="2" y="106" width="4" height="28" rx="1" fill={OLIVE} fillOpacity=".5" />
    <rect x="2" y="166" width="4" height="28" rx="1" fill={OLIVE} fillOpacity=".5" />
  </svg>
)

// 20 · hatch for the overlap-blocked zone.
export const OverlapHatch = () => (
  <svg className="zone-hatch" aria-hidden="true">
    <defs>
      <pattern id="hatch" width="8" height="8" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
        <line x1="0" y1="0" x2="0" y2="8" stroke="#92989E" strokeWidth="1.5" />
      </pattern>
    </defs>
    <rect width="100%" height="100%" fill="url(#hatch)" />
  </svg>
)

// 21 · offset calendars on an orbit, with the lime focal date.
export const RecurrenceArt = () => (
  <svg className="series-art" width="68" height="60" viewBox="0 0 68 60" fill="none" aria-hidden="true">
    <circle cx="34" cy="30" r="26" stroke={OLIVE} strokeOpacity=".35" strokeDasharray="3 4" />
    <path d="M10 34C12 18 24 8 40 9" stroke={LIME} strokeOpacity=".45" strokeWidth="1.2" strokeLinecap="round" />
    <rect x="14" y="14" width="26" height="24" rx="4" fill="#16191B" stroke="#2F3132" strokeWidth="1.2" />
    <rect x="24" y="20" width="28" height="26" rx="4" fill={FOREST} stroke={OLIVE} strokeWidth="1.3" />
    <line x1="24" y1="27" x2="52" y2="27" stroke={OLIVE} strokeOpacity=".6" />
    <circle cx="31" cy="34" r="1.5" fill="#92989E" />
    <circle cx="38" cy="34" r="1.5" fill="#92989E" />
    <circle cx="45" cy="34" r="3" fill={LIME} />
  </svg>
)

// 21 · cropped padel markings in the selected-slot preview.
export const SeriesCourtMarks = () => (
  <svg className="series-court-marks" width="132" height="110" viewBox="0 0 132 110" fill="none" aria-hidden="true">
    <rect x="8" y="8" width="116" height="94" rx="4" stroke={LIME} strokeWidth="1.2" />
    <line x1="8" y1="55" x2="124" y2="55" stroke="#E3F2D3" strokeWidth="1.2" strokeDasharray="3 3" />
    <line x1="66" y1="26" x2="66" y2="84" stroke={OLIVE} />
    <line x1="8" y1="26" x2="124" y2="26" stroke={OLIVE} />
  </svg>
)

// 22 · credential card: dotted matte, oversized cropped symbol and orbit rings.
export const SeriesCredentialArt = () => (
  <svg
    className="credential-art"
    viewBox="0 0 350 154"
    fill="none"
    preserveAspectRatio="xMaxYMid slice"
    aria-hidden="true"
  >
    <defs>
      <pattern id="rec-matte" width="8" height="8" patternUnits="userSpaceOnUse">
        <circle cx="2" cy="2" r=".5" fill={LIME} opacity=".06" />
      </pattern>
    </defs>
    <rect width="350" height="154" fill="url(#rec-matte)" />
    <g transform="translate(226, 8) scale(4.8)">
      <path d={MARK_PATH} fill="#173A2A" fillOpacity=".7" stroke={OLIVE} strokeOpacity=".28" strokeWidth=".25" />
    </g>
    <circle cx="308" cy="77" r="54" stroke={OLIVE} strokeOpacity=".45" />
    <circle cx="308" cy="77" r="72" stroke={LIME} strokeOpacity=".16" strokeWidth=".8" strokeDasharray="3 5" />
  </svg>
)

// 22 · calendar-with-alert icon on a conflicting date.
export const ConflictIcon = () => (
  <svg className="conflict-icon" width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <rect x="2.5" y="3.5" width="15" height="14" rx="3" stroke="#FBBF24" strokeWidth="1.4" />
    <line x1="2.5" y1="7.5" x2="17.5" y2="7.5" stroke="#FBBF24" strokeWidth="1.2" />
    <path d="M10 10.5V13.2" stroke="#FBBF24" strokeWidth="1.5" strokeLinecap="round" />
    <circle cx="10" cy="15.2" r=".8" fill="#FBBF24" />
  </svg>
)

// 34 · vertical reschedule court schematics (badminton & padel).
export function CourtDrawing({ sport, zone = '' }: { sport: Sport; zone?: string }) {
  const football = sport === 'football'
  return (
    <svg className="court-drawing" viewBox="0 0 62 84" fill="none" aria-hidden="true">
      <rect x="8" y="5" width="46" height="74" rx="3" fill="#10281e" stroke="currentColor" />
      {football ? (
        <>
          <path d="M8 42H54M18 5v14h26V5M18 79V65h26v14M24 5v6h14V5M24 79v-6h14v6" stroke="currentColor" />
          <circle cx="31" cy="42" r="8" stroke="currentColor" />
          {zone === 'full' && (
            <rect x="8" y="5" width="46" height="74" rx="3" fill="#c5ff41" fillOpacity=".12" stroke="#c5ff41" />
          )}
          {zone === 'half' && (
            <rect x="8" y="5" width="46" height="37" rx="2" fill="#c5ff41" fillOpacity=".24" stroke="#c5ff41" />
          )}
          {zone === 'quarter' && (
            <rect x="8" y="5" width="23" height="37" rx="2" fill="#c5ff41" fillOpacity=".24" stroke="#c5ff41" />
          )}
        </>
      ) : (
        <>
          <path d="M8 42H54" stroke="#d7e5d9" strokeDasharray="2 2" />
          {sport === 'badminton' ? (
            <path d="M14 5V79M48 5V79M8 20H54M8 31H54M8 53H54M8 64H54M31 5V31M31 53V79" stroke="currentColor" />
          ) : (
            <path d="M8 23H54M8 61H54M31 23V61" stroke="currentColor" />
          )}
        </>
      )}
    </svg>
  )
}

export function PadelCourtArt({ selected, index }: { selected: boolean; index: number }) {
  const id = 'games-floor-' + index
  return (
    <svg className="games-court-art" viewBox="0 0 104 136" fill="none" aria-hidden="true">
      {selected && (
        <defs>
          <pattern id={id} width="6" height="6" patternUnits="userSpaceOnUse">
            <circle cx="1.5" cy="1.5" r=".45" fill="#C5FF41" opacity=".08" />
          </pattern>
        </defs>
      )}
      <rect
        x="4"
        y="4"
        width="96"
        height="128"
        rx="4"
        fill={selected ? '#0F2417' : '#111416'}
        stroke={selected ? '#C5FF41' : '#6A7F36'}
        strokeOpacity={selected ? 1 : 0.75}
        strokeWidth={selected ? 1.5 : 1.2}
      />
      {selected && <rect x="4" y="4" width="96" height="128" rx="4" fill={`url(#${id})`} />}
      <line
        x1="4"
        y1="68"
        x2="100"
        y2="68"
        stroke={selected ? '#F5F5F5' : '#92989E'}
        strokeWidth="1.4"
        strokeDasharray="3 2"
      />
      {selected && <path d="M4 65h96M4 71h96" stroke="#6A7F36" strokeOpacity=".45" strokeWidth=".6" />}
      <path d="M4 28h96M4 108h96M52 28v80" stroke="#6A7F36" strokeOpacity={selected ? 1 : 0.55} />
      {selected && <path d="M9 14V9H14M90 9H95V14M9 122V127H14M90 127H95V122" stroke="#C5FF41" strokeOpacity=".7" />}
    </svg>
  )
}

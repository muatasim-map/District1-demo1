// Stitch SVG artwork for screens 15–22 (availability maps, pitch map, weekly series).
// Source viewBoxes, colours, opacities and dash patterns are kept as designed.
import { MARK_PATH } from '../brand'

const LIME = '#C5FF41'
const OLIVE = '#6A7F36'
const FOREST = '#0F2417'

// 15 · padel glass court, 104×144. `selected` brightens the glass and adds the dotted turf.
export function PadelMapCourt({ selected }: { selected?: boolean }) {
  return <svg className="map-art" width="104" height="144" viewBox="0 0 104 144" fill="none" aria-hidden="true">
    {selected && <defs><pattern id="padel-grain" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r=".5" fill={LIME} opacity=".14"/></pattern></defs>}
    <rect x="4" y="4" width="96" height="136" rx="4" fill={FOREST} stroke={selected ? LIME : OLIVE} strokeWidth={selected ? 1.5 : 1.2}/>
    {selected && <rect x="6" y="6" width="92" height="132" rx="3" fill="url(#padel-grain)"/>}
    <rect x="7" y="7" width="90" height="130" rx="2" stroke="#E3F2D3" strokeOpacity={selected ? .18 : .1} strokeWidth=".75"/>
    <line x1="4" y1="64" x2="4" y2="80" stroke={selected ? '#253500' : '#16191B'} strokeWidth="3"/><line x1="100" y1="64" x2="100" y2="80" stroke={selected ? '#253500' : '#16191B'} strokeWidth="3"/>
    <line x1="4" y1="72" x2="100" y2="72" stroke={selected ? '#F5F5F5' : '#92989E'} strokeWidth="1.5" strokeDasharray="3 2"/>
    <g opacity={selected ? 1 : .7}><line x1="4" y1="30" x2="100" y2="30" stroke={OLIVE}/><line x1="4" y1="114" x2="100" y2="114" stroke={OLIVE}/><line x1="52" y1="30" x2="52" y2="114" stroke={OLIVE}/></g>
  </svg>
}

// 19 · badminton court, 68×114. `closed` is the dashed court under maintenance.
export function BadmintonMapCourt({ selected, closed }: { selected?: boolean; closed?: boolean }) {
  if (closed) return <svg className="map-art" width="68" height="114" viewBox="0 0 68 114" fill="none" aria-hidden="true">
    <rect x="3" y="3" width="62" height="108" rx="2" fill="#16191B" stroke="#2F3132" strokeWidth="1.2" strokeDasharray="3 3"/>
    <line x1="9" y1="3" x2="9" y2="111" stroke="#2F3132" strokeWidth=".9"/><line x1="59" y1="3" x2="59" y2="111" stroke="#2F3132" strokeWidth=".9"/>
    <line x1="3" y1="42" x2="65" y2="42" stroke="#2F3132" strokeWidth=".9"/><line x1="3" y1="72" x2="65" y2="72" stroke="#2F3132" strokeWidth=".9"/>
    <line x1="1" y1="57" x2="67" y2="57" stroke="#92989E" strokeWidth="1.2" strokeDasharray="3 2"/>
  </svg>
  const line = { stroke: OLIVE, strokeWidth: .9 }
  return <svg className="map-art" width="68" height="114" viewBox="0 0 68 114" fill="none" aria-hidden="true">
    <defs><pattern id="badm-floor" width="12" height="12" patternUnits="userSpaceOnUse"><line x1="0" y1="6" x2="12" y2="6" stroke="#58B368" strokeOpacity=".09" strokeWidth=".6"/></pattern></defs>
    <rect x="3" y="3" width="62" height="108" rx="2" fill={FOREST} stroke={selected ? LIME : OLIVE} strokeWidth={selected ? 1.5 : 1.2}/>
    <rect x="3" y="3" width="62" height="108" rx="2" fill="url(#badm-floor)"/>
    <line x1="9" y1="3" x2="9" y2="111" {...line}/><line x1="59" y1="3" x2="59" y2="111" {...line}/>
    <line x1="3" y1="12" x2="65" y2="12" {...line}/><line x1="3" y1="102" x2="65" y2="102" {...line}/>
    <line x1="3" y1="42" x2="65" y2="42" {...line}/><line x1="3" y1="72" x2="65" y2="72" {...line}/>
    <line x1="34" y1="3" x2="34" y2="42" {...line}/><line x1="34" y1="72" x2="34" y2="111" {...line}/>
    <line x1="1" y1="57" x2="67" y2="57" stroke={selected ? '#F5F5F5' : '#92989E'} strokeWidth="1.5" strokeDasharray="3 2"/>
  </svg>
}

// 15 / 19 · faint concentric arcs behind the court board.
export const MapWatermark = ({ sport }: { sport: 'padel' | 'badminton' }) => sport === 'padel'
  ? <svg className="map-watermark right" width="140" height="140" viewBox="0 0 140 140" fill="none" aria-hidden="true"><circle cx="70" cy="70" r="46" stroke={LIME}/><circle cx="70" cy="70" r="64" stroke="#E3F2D3" strokeWidth=".75" strokeDasharray="3 4"/></svg>
  : <svg className="map-watermark left" width="140" height="140" viewBox="0 0 140 140" fill="none" aria-hidden="true"><circle cx="70" cy="70" r="50" stroke={LIME} strokeDasharray="4 4"/></svg>

// 20 · football pitch surface: turf stripes, touchline, centre circle and both boxes.
export const PitchSurface = () => <svg className="pitch-surface" preserveAspectRatio="none" viewBox="0 0 320 300" fill="none" aria-hidden="true">
  {[0, 60, 120, 180, 240].map(y => <rect key={y} x="0" y={y} width="320" height="30" fill="#173A2A" opacity=".45"/>)}
  <rect x="8" y="8" width="304" height="284" stroke={OLIVE} strokeWidth="1.3"/>
  <line x1="8" y1="150" x2="312" y2="150" stroke={OLIVE} strokeWidth="1.3"/>
  <circle cx="160" cy="150" r="34" stroke={OLIVE} strokeWidth="1.3"/><circle cx="160" cy="150" r="3" fill={OLIVE}/>
  <rect x="86" y="8" width="148" height="44" stroke={OLIVE} strokeWidth="1.3"/><rect x="122" y="8" width="76" height="18" stroke={OLIVE} strokeWidth="1.3"/>
  <rect x="86" y="248" width="148" height="44" stroke={OLIVE} strokeWidth="1.3"/><rect x="122" y="274" width="76" height="18" stroke={OLIVE} strokeWidth="1.3"/>
</svg>

// 20 · hatch for the overlap-blocked zone.
export const OverlapHatch = () => <svg className="zone-hatch" aria-hidden="true">
  <defs><pattern id="hatch" width="8" height="8" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse"><line x1="0" y1="0" x2="0" y2="8" stroke="#92989E" strokeWidth="1.5"/></pattern></defs>
  <rect width="100%" height="100%" fill="url(#hatch)"/>
</svg>

// 21 · offset calendars on an orbit, with the lime focal date.
export const RecurrenceArt = () => <svg className="series-art" width="68" height="60" viewBox="0 0 68 60" fill="none" aria-hidden="true">
  <circle cx="34" cy="30" r="26" stroke={OLIVE} strokeOpacity=".35" strokeDasharray="3 4"/>
  <path d="M10 34C12 18 24 8 40 9" stroke={LIME} strokeOpacity=".45" strokeWidth="1.2" strokeLinecap="round"/>
  <rect x="14" y="14" width="26" height="24" rx="4" fill="#16191B" stroke="#2F3132" strokeWidth="1.2"/>
  <rect x="24" y="20" width="28" height="26" rx="4" fill={FOREST} stroke={OLIVE} strokeWidth="1.3"/>
  <line x1="24" y1="27" x2="52" y2="27" stroke={OLIVE} strokeOpacity=".6"/>
  <circle cx="31" cy="34" r="1.5" fill="#92989E"/><circle cx="38" cy="34" r="1.5" fill="#92989E"/><circle cx="45" cy="34" r="3" fill={LIME}/>
</svg>

// 21 · cropped padel markings in the selected-slot preview.
export const SeriesCourtMarks = () => <svg className="series-court-marks" width="132" height="110" viewBox="0 0 132 110" fill="none" aria-hidden="true">
  <rect x="8" y="8" width="116" height="94" rx="4" stroke={LIME} strokeWidth="1.2"/>
  <line x1="8" y1="55" x2="124" y2="55" stroke="#E3F2D3" strokeWidth="1.2" strokeDasharray="3 3"/>
  <line x1="66" y1="26" x2="66" y2="84" stroke={OLIVE}/><line x1="8" y1="26" x2="124" y2="26" stroke={OLIVE}/>
</svg>

// 22 · credential card: dotted matte, oversized cropped symbol and orbit rings.
export const SeriesCredentialArt = () => <svg className="credential-art" viewBox="0 0 350 154" fill="none" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
  <defs><pattern id="rec-matte" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".5" fill={LIME} opacity=".06"/></pattern></defs>
  <rect width="350" height="154" fill="url(#rec-matte)"/>
  <g transform="translate(226, 8) scale(4.8)"><path d={MARK_PATH} fill="#173A2A" fillOpacity=".7" stroke={OLIVE} strokeOpacity=".28" strokeWidth=".25"/></g>
  <circle cx="308" cy="77" r="54" stroke={OLIVE} strokeOpacity=".45"/>
  <circle cx="308" cy="77" r="72" stroke={LIME} strokeOpacity=".16" strokeWidth=".8" strokeDasharray="3 5"/>
</svg>

// 22 · calendar-with-alert icon on a conflicting date.
export const ConflictIcon = () => <svg className="conflict-icon" width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
  <rect x="2.5" y="3.5" width="15" height="14" rx="3" stroke="#FBBF24" strokeWidth="1.4"/><line x1="2.5" y1="7.5" x2="17.5" y2="7.5" stroke="#FBBF24" strokeWidth="1.2"/>
  <path d="M10 10.5V13.2" stroke="#FBBF24" strokeWidth="1.5" strokeLinecap="round"/><circle cx="10" cy="15.2" r=".8" fill="#FBBF24"/>
</svg>

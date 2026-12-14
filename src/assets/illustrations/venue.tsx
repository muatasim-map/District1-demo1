// Stitch SVG artwork for screens 10–14 (Home, Choose Your Sport, venue details).
// Source viewBoxes, colours, opacities and dash patterns are kept as designed so
// the pieces can move to react-native-svg unchanged.
const LIME = '#C5FF41'
const OLIVE = '#6A7F36'
const FOREST = '#0F2417'

type Sport = 'football' | 'padel' | 'badminton'

// 10 · hero photo: lime corner brackets, top-left and top-right.
export const HeroBrackets = () => <>
  <svg className="art-bracket tl" width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true"><path d="M2 20V2H20" stroke={LIME} strokeWidth="1.5"/></svg>
  <svg className="art-bracket tr" width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true"><path d="M8 2H26V20" stroke={LIME} strokeWidth="1.5"/></svg>
</>

// 10 · court-arc watermark in the hero card.
export const HeroWatermark = () => <svg className="hero-watermark" width="140" height="140" viewBox="0 0 140 140" fill="none" aria-hidden="true">
  <circle cx="70" cy="70" r="54" stroke={LIME} strokeWidth="1.2"/><path d="M16 70H124" stroke={LIME} strokeWidth="1.2"/><circle cx="70" cy="70" r="8" stroke={LIME} strokeWidth="1.2"/>
</svg>

// 10 · ticket perforation: side notches and a dashed rule.
export const TicketPerforation = () => <div className="ticket-perforation" aria-hidden="true">
  <i className="notch left"/>
  <svg preserveAspectRatio="none" viewBox="0 0 320 4" fill="none"><line x1="0" y1="2" x2="320" y2="2" stroke="#2A381D" strokeWidth="1.5" strokeDasharray="5 5"/></svg>
  <i className="notch right"/>
</div>

// 11 · decorative mark on each sport card.
export function TileArt({ sport }: { sport: Sport }) {
  if (sport === 'football') return <svg className="tile-art football" width="110" height="110" viewBox="0 0 110 110" fill="none" aria-hidden="true"><circle cx="55" cy="55" r="40" stroke={LIME} strokeWidth="1"/><path d="M15 55H95" stroke={LIME} strokeWidth=".9"/></svg>
  if (sport === 'padel') return <svg className="tile-art padel" width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M2 8V22H16" stroke={LIME} strokeWidth="1.2"/></svg>
  return <svg className="tile-art badminton" width="120" height="120" viewBox="0 0 120 120" fill="none" aria-hidden="true"><circle cx="60" cy="60" r="46" stroke={LIME} strokeWidth="1" strokeDasharray="4 4"/></svg>
}

// 12–14 · detail hero: lime brackets above the gallery bar.
export const DetailBrackets = () => <>
  <svg className="art-bracket dl" width="22" height="22" viewBox="0 0 28 28" fill="none" aria-hidden="true"><path d="M2 8V26H20" stroke={LIME} strokeWidth="1.5"/></svg>
  <svg className="art-bracket dr" width="22" height="22" viewBox="0 0 28 28" fill="none" aria-hidden="true"><path d="M8 26H26V8" stroke={LIME} strokeWidth="1.5"/></svg>
</>

// 12 · football playing formats (full pitch, 7-a-side half, 5-a-side quarter).
export function FootballFormat({ zone }: { zone: string }) {
  const full = zone === 'full'
  return <svg width="64" height="84" viewBox="0 0 64 84" fill="none" aria-hidden="true">
    <rect x="2" y="2" width="60" height="80" rx="4" fill={FOREST} stroke={full ? LIME : '#2F3132'} strokeWidth={full ? 1.5 : 1.2}/>
    {full ? <>
      <rect x="2" y="2" width="60" height="16" fill="#173A2A" opacity=".45"/><rect x="2" y="34" width="60" height="16" fill="#173A2A" opacity=".45"/><rect x="2" y="66" width="60" height="16" fill="#173A2A" opacity=".45"/>
      <line x1="2" y1="42" x2="62" y2="42" stroke={OLIVE}/><circle cx="32" cy="42" r="9" stroke={OLIVE}/>
      <rect x="16" y="2" width="32" height="12" stroke={OLIVE}/><rect x="16" y="70" width="32" height="12" stroke={OLIVE}/>
    </> : <>
      <rect x="2" y="34" width="60" height="16" fill="#173A2A" opacity=".4"/><rect x="2" y="66" width="60" height="16" fill="#173A2A" opacity=".4"/>
      {zone === 'half'
        ? <><rect x="4" y="4" width="56" height="36" rx="2" fill="#253500" fillOpacity=".75" stroke={LIME} strokeWidth="1.5"/><line x1="2" y1="42" x2="62" y2="42" stroke={OLIVE}/><circle cx="32" cy="42" r="9" stroke={OLIVE} opacity=".5"/><rect x="16" y="70" width="32" height="12" stroke={OLIVE} opacity=".4"/></>
        : <><rect x="4" y="4" width="27" height="36" rx="2" fill="#253500" fillOpacity=".75" stroke={LIME} strokeWidth="1.5"/><line x1="32" y1="2" x2="32" y2="82" stroke={OLIVE} strokeDasharray="3 3" opacity=".5"/><line x1="2" y1="42" x2="62" y2="42" stroke={OLIVE} opacity=".5"/></>}
    </>}
  </svg>
}

// 13 · padel glass court. `selected` adds the dotted turf and bright glass edge.
export function PadelCourt({ selected }: { selected?: boolean }) {
  return <svg width="96" height="140" viewBox="0 0 96 140" fill="none" aria-hidden="true">
    {selected && <defs><pattern id="padel-dot-1" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r=".55" fill={LIME} opacity=".14"/></pattern></defs>}
    <rect x="4" y="4" width="88" height="132" rx="4" fill={FOREST} stroke={selected ? LIME : OLIVE} strokeWidth={selected ? 1.5 : 1.2}/>
    {selected && <rect x="6" y="6" width="84" height="128" rx="3" fill="url(#padel-dot-1)"/>}
    <rect x="7" y="7" width="82" height="126" rx="2" stroke="#E3F2D3" strokeOpacity={selected ? .18 : .1} strokeWidth=".75"/>
    <line x1="4" y1="62" x2="4" y2="78" stroke="#0B0D0E" strokeWidth="3"/><line x1="92" y1="62" x2="92" y2="78" stroke="#0B0D0E" strokeWidth="3"/>
    <line x1="4" y1="70" x2="92" y2="70" stroke="#F5F5F5" strokeWidth="1.5" strokeDasharray="3 2"/>
    <line x1="4" y1="28" x2="92" y2="28" stroke={OLIVE}/><line x1="4" y1="112" x2="92" y2="112" stroke={OLIVE}/><line x1="48" y1="28" x2="48" y2="112" stroke={OLIVE}/>
  </svg>
}

// 14 · badminton court; `closed` is the dashed, greyed court under maintenance.
export function BadmintonCourt({ selected, closed }: { selected?: boolean; closed?: boolean }) {
  if (closed) return <svg width="68" height="114" viewBox="0 0 72 120" fill="none" opacity=".65" aria-hidden="true">
    <rect x="4" y="4" width="64" height="112" rx="2" fill="#16191B" stroke="#2F3132" strokeWidth="1.2" strokeDasharray="3 3"/>
    <line x1="11" y1="4" x2="11" y2="116" stroke="#2F3132" strokeWidth=".9"/><line x1="61" y1="4" x2="61" y2="116" stroke="#2F3132" strokeWidth=".9"/>
    <line x1="4" y1="44" x2="68" y2="44" stroke="#2F3132" strokeWidth=".9"/><line x1="4" y1="76" x2="68" y2="76" stroke="#2F3132" strokeWidth=".9"/>
    <line x1="2" y1="60" x2="70" y2="60" stroke="#92989E" strokeWidth="1.2" strokeDasharray="3 2"/>
  </svg>
  const line = { stroke: OLIVE, strokeWidth: .9 }
  return <svg width="68" height="114" viewBox="0 0 72 120" fill="none" aria-hidden="true">
    <defs><pattern id="badm-floor-1" width="12" height="12" patternUnits="userSpaceOnUse"><line x1="0" y1="6" x2="12" y2="6" stroke="#58B368" strokeOpacity=".08" strokeWidth=".6"/></pattern></defs>
    <rect x="4" y="4" width="64" height="112" rx="2" fill={FOREST} stroke={selected ? LIME : OLIVE} strokeWidth={selected ? 1.5 : 1.2}/>
    <rect x="4" y="4" width="64" height="112" rx="2" fill="url(#badm-floor-1)"/>
    <line x1="11" y1="4" x2="11" y2="116" {...line}/><line x1="61" y1="4" x2="61" y2="116" {...line}/>
    <line x1="4" y1="14" x2="68" y2="14" {...line}/><line x1="4" y1="106" x2="68" y2="106" {...line}/>
    <line x1="4" y1="44" x2="68" y2="44" {...line}/><line x1="4" y1="76" x2="68" y2="76" {...line}/>
    <line x1="36" y1="4" x2="36" y2="44" {...line}/><line x1="36" y1="76" x2="36" y2="116" {...line}/>
    <line x1="2" y1="60" x2="70" y2="60" stroke="#F5F5F5" strokeWidth="1.5" strokeDasharray="3 2"/>
  </svg>
}

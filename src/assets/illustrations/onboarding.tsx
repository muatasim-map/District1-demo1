// Stitch SVG artwork for screens 01–09, ported from the design markup.
// Each piece keeps the source viewBox, colours, opacities and dash patterns so
// it can move to react-native-svg unchanged (see docs/svg-inventory.md).
import { MARK_DOT, MARK_PATH } from '../brand'

const LIME = '#C5FF41'
const OLIVE = '#6A7F36'
const FOREST = '#0F2417'

// Symbol placed at (x, y) and scaled, as Stitch draws its cropped watermarks.
function SymbolAt({
  x,
  y,
  scale,
  fill = FOREST,
  fillOpacity,
  stroke,
  strokeOpacity,
  strokeWidth,
  dot,
}: {
  x: number
  y: number
  scale: number
  fill?: string
  fillOpacity?: number
  stroke?: string
  strokeOpacity?: number
  strokeWidth?: number
  dot?: string
}) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <path
        d={MARK_PATH}
        fill={fill}
        fillOpacity={fillOpacity}
        stroke={stroke}
        strokeOpacity={strokeOpacity}
        strokeWidth={strokeWidth}
      />
      {dot && <ellipse {...MARK_DOT} fill={dot} />}
    </g>
  )
}

const Grain = ({ id, color = '#F5F5F5', opacity = 0.025 }: { id: string; color?: string; opacity?: number }) => (
  <pattern id={id} width="8" height="8" patternUnits="userSpaceOnUse">
    <circle cx="2" cy="2" r="0.45" fill={color} opacity={opacity} />
  </pattern>
)

/* 01 · Splash: ambient light, grain, oversized symbol, concentric rings, sweeping arcs and registration ticks. */
export function SplashArt() {
  return (
    <svg className="ob-art" viewBox="0 0 390 844" fill="none" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <radialGradient id="ob-splash-ambient" cx="50%" cy="46%" r="55%">
          <stop offset="0%" stopColor="#173A2A" stopOpacity="0.72" />
          <stop offset="48%" stopColor={FOREST} stopOpacity="0.3" />
          <stop offset="100%" stopColor="#0B0D0E" stopOpacity="0" />
        </radialGradient>
        <Grain id="ob-splash-grain" />
      </defs>
      <rect width="390" height="844" fill="url(#ob-splash-ambient)" />
      <rect width="390" height="844" fill="url(#ob-splash-grain)" />
      <SymbolAt x={150} y={480} scale={11} fillOpacity={0.48} stroke={OLIVE} strokeOpacity={0.12} strokeWidth={0.12} />
      <circle cx="195" cy="390" r="148" stroke={OLIVE} strokeOpacity="0.14" strokeWidth="0.8" />
      <circle cx="195" cy="390" r="112" stroke={OLIVE} strokeOpacity="0.2" strokeWidth="0.8" strokeDasharray="3 6" />
      <circle cx="195" cy="390" r="78" stroke={LIME} strokeOpacity="0.14" strokeWidth="0.9" />
      <path
        className="ob-arc-reveal"
        d="M48 312A164 164 0 0 1 324 274"
        stroke={OLIVE}
        strokeOpacity="0.28"
        strokeWidth="1"
      />
      <path
        className="ob-arc-reveal"
        d="M342 468A164 164 0 0 1 66 506"
        stroke={OLIVE}
        strokeOpacity="0.22"
        strokeWidth="1"
      />
      <g stroke={OLIVE} strokeOpacity="0.45" strokeWidth="0.9">
        <line x1="195" y1="226" x2="195" y2="236" />
        <line x1="195" y1="544" x2="195" y2="554" />
        <line x1="31" y1="390" x2="41" y2="390" />
        <line x1="349" y1="390" x2="359" y2="390" />
      </g>
    </svg>
  )
}

/* 01 · Optically centred symbol: forest fill, lime hairline and lime head. */
export function SplashSymbol() {
  return (
    <svg className="ob-splash-symbol" width="96" height="96" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path d={MARK_PATH} fill="#367040" stroke={LIME} strokeOpacity="0.4" strokeWidth="0.35" />
      <ellipse {...MARK_DOT} fill={LIME} />
    </svg>
  )
}

/* 02 · Language: ambient corner light, large circle, dashed sweep and cropped symbol. */
export function LanguageArt() {
  return (
    <svg className="ob-art" viewBox="0 0 390 844" fill="none" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <radialGradient id="ob-lang-ambient" cx="85%" cy="14%" r="60%">
          <stop offset="0%" stopColor="#173A2A" stopOpacity="0.72" />
          <stop offset="100%" stopColor="#0B0D0E" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="390" height="844" fill="url(#ob-lang-ambient)" />
      <circle cx="340" cy="96" r="140" stroke={OLIVE} strokeOpacity="0.16" strokeWidth="1" />
      <path
        d="M-20 260C110 220 240 160 410 72"
        stroke={OLIVE}
        strokeOpacity="0.14"
        strokeWidth="1"
        strokeDasharray="3 5"
      />
      <SymbolAt x={185} y={-36} scale={7.5} fillOpacity={0.75} stroke={OLIVE} strokeOpacity={0.25} strokeWidth={0.25} />
    </svg>
  )
}

/* 02 · 56px brand tile with the lime symbol. */
export function BrandTile() {
  return (
    <span className="ob-brand-tile" aria-hidden="true">
      <svg width="34" height="34" viewBox="0 0 32 32" fill="none">
        <path d={MARK_PATH} fill={LIME} />
        <ellipse {...MARK_DOT} fill="#CEEE8B" />
      </svg>
    </span>
  )
}

/* 03 · Arena photo overlay: oversized outlined symbol, circle, dashed sweep and corner brackets. */
export function ArenaArt() {
  return (
    <svg
      className="ob-photo-art"
      viewBox="0 0 390 530"
      fill="none"
      preserveAspectRatio="xMidYMin slice"
      aria-hidden="true"
    >
      <SymbolAt x={175} y={110} scale={9} fillOpacity={0.32} stroke={LIME} strokeOpacity={0.32} strokeWidth={0.14} />
      <circle cx="310" cy="140" r="108" stroke={OLIVE} strokeOpacity="0.35" strokeWidth="0.9" />
      <path
        d="M-20 420C105 385 235 320 410 210"
        stroke={LIME}
        strokeOpacity="0.28"
        strokeWidth="1"
        strokeDasharray="3 5"
      />
      <path d="M20 74V56H38" stroke={LIME} strokeOpacity="0.7" strokeWidth="1.3" />
      <path d="M352 56H370V74" stroke={LIME} strokeOpacity="0.7" strokeWidth="1.3" />
    </svg>
  )
}

/* 04 · Padel card overlay: court outline, net line and the lime ball trajectory. */
export function PadelArt() {
  return (
    <svg className="ob-photo-art" viewBox="0 0 350 430" fill="none" preserveAspectRatio="none" aria-hidden="true">
      <rect
        x="24"
        y="24"
        width="302"
        height="382"
        rx="4"
        stroke={OLIVE}
        strokeOpacity="0.28"
        strokeWidth="0.9"
        vectorEffect="non-scaling-stroke"
      />
      <line
        x1="24"
        y1="215"
        x2="326"
        y2="215"
        stroke={OLIVE}
        strokeOpacity="0.24"
        strokeWidth="0.9"
        strokeDasharray="3 3"
        vectorEffect="non-scaling-stroke"
      />
      <path
        d="M46 312C112 204 188 122 288 86"
        stroke={LIME}
        strokeOpacity="0.85"
        strokeWidth="1.5"
        strokeDasharray="4 4"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}
// The ball keeps its round shape however the card stretches, so it sits in its own layer.
export function PadelBall() {
  return (
    <svg className="ob-padel-ball" width="30" height="30" viewBox="0 0 30 30" fill="none" aria-hidden="true">
      <circle cx="15" cy="15" r="5" fill={LIME} />
      <circle cx="15" cy="15" r="14" stroke={LIME} strokeOpacity="0.45" strokeWidth="1" />
    </svg>
  )
}

/* 05 · Team photo overlay: two rings and the cropped symbol silhouette. */
export function TeamArt() {
  return (
    <svg
      className="ob-photo-art"
      viewBox="0 0 390 460"
      fill="none"
      preserveAspectRatio="xMidYMin slice"
      aria-hidden="true"
    >
      <circle cx="195" cy="210" r="142" stroke={OLIVE} strokeOpacity="0.32" strokeWidth="1" />
      <circle cx="195" cy="210" r="176" stroke={LIME} strokeOpacity="0.18" strokeWidth="0.9" strokeDasharray="3 5" />
      <SymbolAt x={210} y={180} scale={7.2} fillOpacity={0.4} stroke={LIME} strokeOpacity={0.3} strokeWidth={0.18} />
    </svg>
  )
}

/* 06 · Sign-in header: glow, court rectangle with dashed midline, sweep and outlined symbol. */
export function LoginArt() {
  return (
    <svg className="ob-art" viewBox="0 0 390 220" fill="none" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
      <defs>
        <radialGradient id="ob-login-ambient" cx="80%" cy="20%" r="75%">
          <stop offset="0%" stopColor="#367040" stopOpacity="0.5" />
          <stop offset="100%" stopColor={FOREST} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="390" height="220" fill="url(#ob-login-ambient)" />
      <rect x="230" y="16" width="144" height="188" rx="4" stroke={OLIVE} strokeOpacity="0.28" strokeWidth="0.9" />
      <line
        x1="230"
        y1="110"
        x2="374"
        y2="110"
        stroke={LIME}
        strokeOpacity="0.18"
        strokeWidth="0.9"
        strokeDasharray="3 3"
      />
      <path d="M-20 185C95 162 210 120 380 42" stroke={OLIVE} strokeOpacity="0.32" strokeWidth="1" />
      <SymbolAt
        x={260}
        y={54}
        scale={4.2}
        fill="#0B0D0E"
        fillOpacity={0.36}
        stroke={OLIVE}
        strokeOpacity={0.35}
        strokeWidth={0.3}
      />
    </svg>
  )
}

/* 07 · Verification: phone outline with a message bubble, orbit arc and glow. */
export function OtpArt() {
  return (
    <svg className="ob-otp-art" viewBox="0 0 144 112" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="ob-otp-ambient" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#173A2A" stopOpacity="0.75" />
          <stop offset="100%" stopColor="#0B0D0E" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="72" cy="56" r="52" fill="url(#ob-otp-ambient)" />
      <circle cx="72" cy="56" r="44" stroke="#2A381D" strokeWidth="1" strokeDasharray="2 4" />
      <path d="M30 42A44 44 0 0 1 106 24" stroke={OLIVE} strokeOpacity="0.7" strokeWidth="1.1" strokeLinecap="round" />
      <circle cx="106" cy="24" r="2.2" fill={LIME} />
      <rect x="54" y="24" width="36" height="64" rx="6" fill="#16191B" stroke="#92989E" strokeWidth="1.3" />
      <line x1="66" y1="30" x2="78" y2="30" stroke="#2F3132" strokeWidth="1.2" strokeLinecap="round" />
      <rect x="61" y="42" width="22" height="16" rx="3" fill={FOREST} stroke={LIME} strokeWidth="1.2" />
      <circle cx="67" cy="50" r="1.2" fill={LIME} />
      <circle cx="72" cy="50" r="1.2" fill={LIME} />
      <circle cx="77" cy="50" r="1.2" fill={LIME} />
    </svg>
  )
}

/* 08 · Cropped symbol tucked into the profile card corner. */
export function ProfileCardMark() {
  return (
    <svg className="ob-profile-mark" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path d={MARK_PATH} fill="#0B0D0E" fillOpacity="0.35" stroke={OLIVE} strokeOpacity="0.3" strokeWidth="0.35" />
    </svg>
  )
}

/* 09 · Welcome background: lime grain and two wide orbital rings. */
export function WelcomeArt() {
  return (
    <svg className="ob-art" viewBox="0 0 390 844" fill="none" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <Grain id="ob-welcome-grain" color={LIME} opacity={0.03} />
      </defs>
      <rect width="390" height="844" fill="url(#ob-welcome-grain)" />
      <circle cx="195" cy="280" r="210" stroke={OLIVE} strokeOpacity="0.12" strokeWidth="0.9" />
      <circle cx="195" cy="280" r="256" stroke={OLIVE} strokeOpacity="0.08" strokeWidth="0.9" strokeDasharray="4 6" />
    </svg>
  )
}

/* 09 · Layered movement symbol with rings, sweeping arcs, radial ticks and the confirmation check. */
export function WelcomeEmblem() {
  return (
    <svg className="ob-welcome-emblem" viewBox="0 0 240 208" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="ob-welcome-ambient" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#173A2A" stopOpacity="0.95" />
          <stop offset="58%" stopColor={FOREST} stopOpacity="0.38" />
          <stop offset="100%" stopColor="#0B0D0E" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="120" cy="104" r="96" fill="url(#ob-welcome-ambient)" />
      <circle cx="120" cy="104" r="82" stroke="#2A381D" strokeWidth="1" />
      <circle cx="120" cy="104" r="64" stroke={OLIVE} strokeOpacity="0.45" strokeWidth="1" strokeDasharray="2 4" />
      <path d="M28 74A94 94 0 0 1 186 36" stroke={LIME} strokeOpacity="0.7" strokeWidth="1.3" strokeDasharray="3 4" />
      <circle cx="186" cy="36" r="2.8" fill={LIME} />
      <path
        d="M212 134A94 94 0 0 1 54 172"
        stroke={OLIVE}
        strokeOpacity="0.65"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <line x1="120" y1="12" x2="120" y2="20" stroke={LIME} strokeOpacity="0.6" strokeWidth="1.1" />
      <g stroke={OLIVE} strokeOpacity="0.6" strokeWidth="1.1">
        <line x1="120" y1="188" x2="120" y2="196" />
        <line x1="28" y1="104" x2="36" y2="104" />
        <line x1="204" y1="104" x2="212" y2="104" />
      </g>
      <SymbolAt x={68} y={50} scale={3.25} fill={LIME} dot="#CEEE8B" />
      <circle cx="166" cy="144" r="15" fill={FOREST} stroke={LIME} strokeWidth="1.6" />
      <path
        d="M159.5 144L164 148.5L172.5 140"
        stroke={LIME}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

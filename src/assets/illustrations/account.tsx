// Stitch illustrations for screens 48–57, ported 1:1 (viewBox, paths, strokes, opacities).
// Gradient and pattern ids carry a per-instance suffix from useId. React Native notes:
// see docs/svg-inventory.md (patterns need react-native-svg <Pattern>, <text> needs loaded fonts).
import { MARK_DOT, MARK_PATH, useSvgId } from '../brand'

// 48 · Profile hero: matte grain, radial lighting and architectural court arcs.
export function ProfileHeroArt() {
  const id = useSvgId()
  return (
    <svg className="ac-cover" viewBox="0 0 390 230" fill="none" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
      <defs>
        <pattern id={'grain' + id} width="8" height="8" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="0.5" fill="#C5FF41" opacity="0.055" />
        </pattern>
        <radialGradient id={'glow' + id} cx="22%" cy="38%" r="72%">
          <stop offset="0%" stopColor="#367040" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#0F2417" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="390" height="230" fill={`url(#grain${id})`} />
      <rect width="390" height="230" fill={`url(#glow${id})`} />
      <path d="M-20 190C110 155 245 105 410 18" stroke="#6A7F36" strokeOpacity="0.28" strokeWidth="0.9" />
      <path d="M235 -20V250" stroke="#6A7F36" strokeOpacity="0.16" strokeWidth="0.8" strokeDasharray="3 4" />
    </svg>
  )
}

// 48 · Interrupted orbital rings around the portrait.
export function PortraitRings() {
  return (
    <svg className="ac-cover" viewBox="0 0 96 96" fill="none" aria-hidden="true">
      <circle
        cx="48"
        cy="48"
        r="46"
        stroke="#6A7F36"
        strokeOpacity="0.45"
        strokeWidth="0.9"
        strokeDasharray="56 14 28 12"
      />
      <circle cx="48" cy="48" r="41" stroke="#C5FF41" strokeOpacity="0.35" strokeWidth="0.8" strokeDasharray="2 4" />
      <circle cx="80" cy="16" r="2.2" fill="#C5FF41" />
    </svg>
  )
}

// 48 · Compact Arena Pro credential brushed emerald sheen & foil linework.
export function MemberMiniArt({ expired = false }: { expired?: boolean }) {
  const id = useSvgId()
  return (
    <svg className="ac-cover" viewBox="0 0 350 140" fill="none" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id={'msheen' + id} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={expired ? '#475052' : '#367040'} stopOpacity="0.34" />
          <stop offset="48%" stopColor={expired ? '#92989E' : '#C5FF41'} stopOpacity="0.09" />
          <stop offset="100%" stopColor="#0F2417" stopOpacity="0" />
        </linearGradient>
        <pattern id={'mgrid' + id} width="12" height="12" patternUnits="userSpaceOnUse">
          <path d="M12 0L0 0 0 12" stroke={expired ? '#92989E' : '#C5FF41'} strokeOpacity="0.045" strokeWidth="0.6" />
        </pattern>
      </defs>
      <rect width="350" height="140" fill={`url(#mgrid${id})`} />
      <rect width="350" height="140" fill={`url(#msheen${id})`} />
      <path
        d="M-10 120C95 100 205 70 360 12"
        stroke={expired ? '#5D6668' : '#6A7F36'}
        strokeOpacity="0.35"
        strokeWidth="0.9"
      />
      <path
        d="M-10 132C105 112 215 82 360 28"
        stroke={expired ? '#5D6668' : '#C5FF41'}
        strokeOpacity="0.16"
        strokeWidth="0.8"
        strokeDasharray="3 4"
      />
      <circle cx="315" cy="24" r="54" stroke={expired ? '#5D6668' : '#6A7F36'} strokeOpacity="0.28" strokeWidth="0.8" />
    </svg>
  )
}

// 49 · Photograph panel arcs and portrait ring.
export function EditPhotoArt() {
  return (
    <svg className="ac-cover" viewBox="0 0 350 180" fill="none" aria-hidden="true">
      <path d="M-20 140C95 115 215 70 365 18" stroke="#6A7F36" strokeOpacity="0.22" strokeWidth="0.9" />
      <circle cx="175" cy="76" r="64" stroke="#2F3132" strokeWidth="0.8" strokeDasharray="4 4" />
    </svg>
  )
}
export function EditPortraitRing() {
  return (
    <svg className="ac-cover" viewBox="0 0 112 112" fill="none" aria-hidden="true">
      <circle cx="56" cy="56" r="54" stroke="#6A7F36" strokeOpacity="0.45" strokeWidth="1" strokeDasharray="70 16" />
    </svg>
  )
}

// 50 · Old device to new device with signal arcs.
export function TwoDeviceArt() {
  const id = useSvgId()
  return (
    <svg width="240" height="120" viewBox="0 0 240 120" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id={'glow' + id} cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor="#367040" stopOpacity="0.38" />
          <stop offset="100%" stopColor="#0B0D0E" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="240" height="120" fill={`url(#glow${id})`} />
      <rect x="44" y="34" width="40" height="64" rx="7" stroke="#6A7F36" strokeOpacity="0.55" strokeWidth="1.3" />
      <line
        x1="58"
        y1="42"
        x2="70"
        y2="42"
        stroke="#6A7F36"
        strokeOpacity="0.5"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <rect
        x="156"
        y="22"
        width="44"
        height="72"
        rx="8"
        fill="#16191B"
        stroke="#C5FF41"
        strokeOpacity="0.7"
        strokeWidth="1.4"
      />
      <line
        x1="171"
        y1="30"
        x2="185"
        y2="30"
        stroke="#C5FF41"
        strokeOpacity="0.6"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path d="M88 64C110 42 132 42 152 56" stroke="#C5FF41" strokeWidth="1.5" strokeDasharray="3 3" />
      <path
        d="M108 32C116 26 126 26 134 32"
        stroke="#6A7F36"
        strokeOpacity="0.65"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M102 25C114 16 128 16 140 25"
        stroke="#6A7F36"
        strokeOpacity="0.4"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
      <circle cx="88" cy="64" r="3" fill="#6A7F36" />
      <circle cx="152" cy="56" r="3.5" fill="#C5FF41" />
      <circle cx="178" cy="60" r="6" fill="#0F2417" stroke="#C5FF41" strokeWidth="1.2" />
      <path
        d="M175.5 60L177.2 61.7L180.8 58.2"
        stroke="#C5FF41"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

// 51 · Technical court linework over the featured game photo.
export function CourtLinesArt() {
  return (
    <svg className="ac-cover" viewBox="0 0 350 112" fill="none" aria-hidden="true">
      <path d="M220 0V112M120 48H350" stroke="#C5FF41" strokeOpacity="0.22" strokeWidth="0.9" />
    </svg>
  )
}

// 54 · Globe wireframe with overlapping Latin and Arabic type surfaces.
export function GlobeTypeArt() {
  return (
    <svg width="240" height="112" viewBox="0 0 240 112" fill="none" aria-hidden="true">
      <circle cx="120" cy="56" r="42" stroke="#6A7F36" strokeOpacity="0.35" strokeWidth="1" />
      <ellipse cx="120" cy="56" rx="20" ry="42" stroke="#6A7F36" strokeOpacity="0.28" strokeWidth="0.9" />
      <line x1="78" y1="56" x2="162" y2="56" stroke="#6A7F36" strokeOpacity="0.28" strokeWidth="0.9" />
      <path d="M84 36H156M84 76H156" stroke="#6A7F36" strokeOpacity="0.22" strokeWidth="0.8" />
      <rect x="64" y="28" width="52" height="44" rx="8" fill="#16191B" stroke="#2F3132" strokeWidth="1.2" />
      <text
        x="90"
        y="56"
        textAnchor="middle"
        fill="#F5F5F5"
        fontFamily="Inter Variable, Inter, sans-serif"
        fontSize="16"
        fontWeight="700"
        direction="ltr"
      >
        Aa
      </text>
      <rect
        x="124"
        y="40"
        width="52"
        height="44"
        rx="8"
        fill="#0F2417"
        stroke="#C5FF41"
        strokeOpacity="0.7"
        strokeWidth="1.2"
      />
      <text
        x="150"
        y="68"
        textAnchor="middle"
        fill="#C5FF41"
        fontFamily="IBM Plex Sans Arabic, sans-serif"
        fontSize="18"
        fontWeight="700"
      >
        ع
      </text>
      <path
        d="M116 40C124 30 138 30 146 38"
        stroke="#C5FF41"
        strokeOpacity="0.7"
        strokeWidth="1.2"
        strokeDasharray="2.5 2.5"
      />
      <circle cx="176" cy="40" r="2.5" fill="#C5FF41" />
    </svg>
  )
}

// 55 · Precision architectural shield.
export function ShieldArt() {
  return (
    <svg className="ac-shrink-0" width="76" height="76" viewBox="0 0 76 76" fill="none" aria-hidden="true">
      <circle cx="38" cy="38" r="34" stroke="#6A7F36" strokeOpacity="0.35" strokeWidth="0.9" strokeDasharray="40 10" />
      <circle cx="38" cy="38" r="27" stroke="#6A7F36" strokeOpacity="0.25" strokeWidth="0.8" strokeDasharray="2 3" />
      <path
        d="M38 15L54 22V36C54 46.8 47.1 55.6 38 59C28.9 55.6 22 46.8 22 36V22L38 15Z"
        fill="#0B0D0E"
        fillOpacity="0.6"
        stroke="#C5FF41"
        strokeOpacity="0.75"
        strokeWidth="1.35"
      />
      <path
        d="M32.5 38L36.2 41.7L43.8 34.1"
        stroke="#C5FF41"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

// 56 · Architectural geometry over the About hero photo.
export function AboutHeroArt() {
  return (
    <svg className="ac-cover" viewBox="0 0 390 380" fill="none" aria-hidden="true">
      <circle cx="315" cy="115" r="96" stroke="#C5FF41" strokeOpacity="0.18" strokeWidth="0.9" />
      <path
        d="M-20 265C110 230 250 165 410 75"
        stroke="#6A7F36"
        strokeOpacity="0.35"
        strokeWidth="1"
        strokeDasharray="3 4"
      />
    </svg>
  )
}

// 56 · Brand pillar icons.
export function PillarArt({ kind }: { kind: 'play' | 'connect' | 'gather' | 'belong' }) {
  return (
    <svg width="44" height="44" viewBox="0 0 44 44" fill="none" aria-hidden="true">
      {kind === 'play' && (
        <>
          <circle cx="22" cy="22" r="19" stroke="#2F3132" strokeWidth="1" />
          <path d="M8 30C16 24 24 18 36 12" stroke="#C5FF41" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="31" cy="14.5" r="2.5" fill="#C5FF41" />
        </>
      )}
      {kind === 'connect' && (
        <>
          <path d="M10 14C18 14 26 30 34 30" stroke="#6A7F36" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M10 30C18 30 26 14 34 14" stroke="#C5FF41" strokeWidth="1.4" strokeLinecap="round" />
          <circle cx="22" cy="22" r="3" fill="#0F2417" stroke="#C5FF41" strokeWidth="1.3" />
        </>
      )}
      {kind === 'gather' && (
        <>
          <circle cx="18" cy="20" r="8" stroke="#6A7F36" strokeWidth="1.3" />
          <circle cx="26" cy="20" r="8" stroke="#6A7F36" strokeWidth="1.3" />
          <circle cx="22" cy="26" r="8" stroke="#C5FF41" strokeWidth="1.3" />
        </>
      )}
      {kind === 'belong' && (
        <>
          <rect x="6" y="6" width="32" height="32" rx="10" stroke="#6A7F36" strokeWidth="1.1" />
          {/* Stitch nests a 24px <svg>; the same placement as a transform keeps react-native-svg simple. */}
          <g transform="translate(10 10) scale(0.75)">
            <path d={MARK_PATH} fill="#C5FF41" />
            <ellipse {...MARK_DOT} fill="#CEEE8B" />
          </g>
        </>
      )}
    </svg>
  )
}

// 56 · Architectural map preview with arterial roads and the District 1 pin.
export function MapPreviewArt() {
  const id = useSvgId()
  return (
    <svg className="ac-cover" viewBox="0 0 350 144" fill="none" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <radialGradient id={'map' + id} cx="50%" cy="50%" r="45%">
          <stop offset="0%" stopColor="#367040" stopOpacity="0.38" />
          <stop offset="100%" stopColor="#111416" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="350" height="144" fill={`url(#map${id})`} />
      <path d="M0 32H350M0 72H350M0 112H350M70 0V144M175 0V144M280 0V144" stroke="#282C30" strokeWidth="0.9" />
      <path d="M-10 128C90 105 190 78 360 22" stroke="#6A7F36" strokeOpacity="0.5" strokeWidth="2" />
      <path d="M125 0C140 50 155 95 215 144" stroke="#2F3132" strokeWidth="1.5" />
      <circle cx="175" cy="70" r="34" stroke="#6A7F36" strokeOpacity="0.3" strokeWidth="0.9" strokeDasharray="3 3" />
      <circle cx="175" cy="70" r="18" fill="#0F2417" fillOpacity="0.85" stroke="#C5FF41" strokeWidth="1.4" />
      <circle cx="175" cy="70" r="5" fill="#C5FF41" />
    </svg>
  )
}

// 57 · Connected conversation bubbles.
export function ConciergeArt() {
  return (
    <svg className="ac-shrink-0" width="76" height="64" viewBox="0 0 76 64" fill="none" aria-hidden="true">
      <rect
        x="6"
        y="10"
        width="38"
        height="26"
        rx="8"
        fill="#0B0D0E"
        fillOpacity="0.55"
        stroke="#6A7F36"
        strokeWidth="1.2"
      />
      <rect
        x="30"
        y="26"
        width="40"
        height="28"
        rx="8"
        fill="#0F2417"
        stroke="#C5FF41"
        strokeOpacity="0.8"
        strokeWidth="1.3"
      />
      <circle cx="44" cy="40" r="1.8" fill="#C5FF41" />
      <circle cx="50" cy="40" r="1.8" fill="#C5FF41" />
      <circle cx="56" cy="40" r="1.8" fill="#C5FF41" />
    </svg>
  )
}

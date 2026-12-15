// Stitch SVG artwork for screens 32–38 (My Games, Booking Details, Reschedule, Cancellation).
import type { Booking } from '../../domain'
import { MARK_PATH } from '../brand'

export function Brackets({ muted = false }: { muted?: boolean }) {
  return (
    <span className={'games-brackets' + (muted ? ' muted' : '')} aria-hidden="true">
      <svg viewBox="0 0 18 18">
        <path d="M1 12V1H12" />
      </svg>
      <svg viewBox="0 0 18 18">
        <path d="M6 1H17V12" />
      </svg>
    </span>
  )
}

export function Symbol({ className = '', tone = 'tonal' }: { className?: string; tone?: 'tonal' | 'embossed' }) {
  return (
    <svg className={'games-symbol ' + tone + ' ' + className} viewBox="0 0 32 32" aria-hidden="true">
      <path d={MARK_PATH} />
      <ellipse cx="14.6" cy="9.4" rx="2.6" ry="1.7" transform="rotate(-38 14.6 9.4)" />
    </svg>
  )
}

export function CourtBackdrop({ variant = 'padel' }: { variant?: string }) {
  return (
    <svg className="games-backdrop" viewBox="0 0 350 180" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
      <defs>
        <pattern id={'games-grain-' + variant} width="8" height="8" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r=".5" fill="#C5FF41" opacity=".06" />
        </pattern>
      </defs>
      <rect width="350" height="180" fill={`url(#games-grain-${variant})`} />
      <rect
        x="190"
        y="16"
        width="150"
        height="148"
        rx="3"
        stroke="#6A7F36"
        strokeOpacity=".28"
        strokeWidth=".9"
        fill="none"
      />
      <line x1="190" y1="90" x2="340" y2="90" stroke="#C5FF41" strokeOpacity=".16" strokeDasharray="3 3" />
      <line x1="238" y1="16" x2="238" y2="164" stroke="#6A7F36" strokeOpacity=".22" strokeWidth=".8" />
    </svg>
  )
}

export function ItemBackdrop({ sport }: { sport: Booking['sport'] }) {
  return (
    <svg
      className="games-item-art"
      viewBox="0 0 160 96"
      preserveAspectRatio="xMaxYMid slice"
      aria-hidden="true"
      fill="none"
    >
      {sport === 'football' ? (
        <>
          <line x1="98" y1="0" x2="98" y2="96" stroke="#6A7F36" strokeOpacity=".22" />
          <circle cx="98" cy="48" r="28" stroke="#6A7F36" strokeOpacity=".24" />
          <circle cx="98" cy="48" r="3.5" stroke="#C5FF41" strokeOpacity=".24" />
          <path d="M54 78C76 58 106 38 144 26" stroke="#C5FF41" strokeOpacity=".16" strokeDasharray="3 3" />
          <rect x="128" y="20" width="32" height="56" stroke="#6A7F36" strokeOpacity=".18" strokeWidth=".9" />
        </>
      ) : sport === 'badminton' ? (
        <>
          <rect x="52" y="10" width="100" height="76" stroke="#6A7F36" strokeOpacity=".22" />
          <line x1="52" y1="22" x2="152" y2="22" stroke="#6A7F36" strokeOpacity=".18" />
          <line x1="52" y1="74" x2="152" y2="74" stroke="#6A7F36" strokeOpacity=".18" />
          <line x1="102" y1="10" x2="102" y2="86" stroke="#C5FF41" strokeOpacity=".22" strokeDasharray="2 3" />
          <path d="M44 66C74 20 112 18 144 54" stroke="#C5FF41" strokeOpacity=".18" strokeDasharray="3 3" />
        </>
      ) : (
        <>
          <rect x="40" y="-8" width="112" height="112" rx="3" stroke="#6A7F36" strokeOpacity=".22" />
          <line x1="40" y1="48" x2="152" y2="48" stroke="#C5FF41" strokeOpacity=".2" strokeDasharray="3 3" />
          <line x1="96" y1="14" x2="96" y2="82" stroke="#6A7F36" strokeOpacity=".22" />
          <line x1="40" y1="14" x2="152" y2="14" stroke="#6A7F36" strokeOpacity=".18" />
          <line x1="40" y1="82" x2="152" y2="82" stroke="#6A7F36" strokeOpacity=".18" />
        </>
      )}
    </svg>
  )
}

export function SportGlyph({ sport }: { sport: Booking['sport'] }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#C5FF41" aria-hidden="true">
      {sport === 'football' ? (
        <>
          <circle cx="12" cy="12" r="9" strokeWidth="1.5" />
          <path d="M12 7.5L15.8 10.3L14.3 14.8H9.7L8.2 10.3L12 7.5Z" strokeWidth="1.3" strokeLinejoin="round" />
          <path
            d="M12 3V7.5M20.5 9.2L15.8 10.3M17.3 19.3L14.3 14.8M6.7 19.3L9.7 14.8M3.5 9.2L8.2 10.3"
            strokeOpacity=".7"
            strokeWidth="1.2"
          />
        </>
      ) : sport === 'badminton' ? (
        <>
          <path d="M6 18L14.5 9.5" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="5.5" cy="18.5" r="2.2" strokeWidth="1.5" />
          <path d="M10.5 11.5L17 4L20 7L12.5 13.5" strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M13 8.5L18.5 5.5" strokeOpacity=".7" strokeWidth="1.2" />
        </>
      ) : (
        <>
          <ellipse cx="10" cy="9" rx="5.6" ry="6.4" strokeWidth="1.5" />
          <path d="M13.6 13.6L19.5 20" strokeWidth="2" strokeLinecap="round" />
          <circle cx="18.5" cy="6" r="1.8" strokeWidth="1.3" />
          <path
            d="M7.5 6.5h.01M10 6.5h.01M12.5 6.5h.01M7.5 9h.01M10 9h.01M12.5 9h.01M8.5 11.5h.01M11.5 11.5h.01"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </>
      )}
    </svg>
  )
}

export function EmptyArt() {
  return (
    <svg className="games-empty-art" viewBox="0 0 160 112" fill="none" aria-hidden="true">
      <rect x="16" y="14" width="128" height="84" rx="4" stroke="#6A7F36" strokeOpacity=".55" strokeWidth="1.2" />
      <line x1="80" y1="14" x2="80" y2="98" stroke="#6A7F36" strokeOpacity=".45" strokeDasharray="3 3" />
      <circle cx="80" cy="56" r="18" stroke="#6A7F36" strokeOpacity=".4" />
      <path d="M10 24V8H26" stroke="#C5FF41" strokeOpacity=".5" strokeWidth="1.2" />
      <path d="M134 104H150V88" stroke="#C5FF41" strokeOpacity=".5" strokeWidth="1.2" />
    </svg>
  )
}

export function ConfirmArt({ kind }: { kind: 'reschedule' | 'cancel' }) {
  const lime = kind === 'reschedule'
  return (
    <svg className="games-confirm-art" viewBox="0 0 176 144" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id={'games-ambient-' + kind} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#173A2A" stopOpacity=".85" />
          <stop offset="60%" stopColor="#0F2417" stopOpacity=".32" />
          <stop offset="100%" stopColor="#0B0D0E" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="88" cy="72" r="68" fill={`url(#games-ambient-${kind})`} />
      <circle cx="88" cy="72" r="56" stroke="#2A381D" />
      <path d="M24 50A66 66 0 0 1 136 26" stroke="#6A7F36" strokeOpacity=".5" strokeDasharray="3 4" />
      {!lime && <circle cx="136" cy="26" r="2.4" fill="#34D399" />}
      <path d="M152 94A66 66 0 0 1 40 118" stroke="#6A7F36" strokeOpacity=".45" strokeDasharray="3 4" />
      <path d="M88 10v5M88 129v5M26 72h5M145 72h5" stroke="#6A7F36" strokeOpacity=".6" />
      <g transform="translate(60 22) scale(1.95)">
        <path d={MARK_PATH} fill="#173A2A" fillOpacity=".9" stroke="#6A7F36" strokeOpacity=".55" strokeWidth=".38" />
        <ellipse
          cx="14.6"
          cy="9.4"
          rx="2.6"
          ry="1.7"
          transform="rotate(-38 14.6 9.4)"
          fill={lime ? '#C5FF41' : '#34D399'}
          fillOpacity=".5"
        />
      </g>
      {lime ? (
        <>
          <rect
            x="38"
            y="52"
            width="40"
            height="38"
            rx="6"
            fill="#111416"
            stroke="#6A7F36"
            strokeOpacity=".7"
            strokeWidth="1.2"
          />
          <path d="M38 63h40" stroke="#6A7F36" strokeOpacity=".45" />
          <path d="M48 48v7M68 48v7" stroke="#6A7F36" strokeOpacity=".7" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M49 74h18" stroke="#92989E" strokeOpacity=".45" strokeWidth="1.4" strokeLinecap="round" />
          <path
            d="M58 42C74 24 102 24 118 42"
            stroke="#C5FF41"
            strokeOpacity=".9"
            strokeWidth="1.3"
            strokeDasharray="3 3"
          />
          <path
            d="M114 42L119 43L118 38"
            stroke="#C5FF41"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect x="84" y="54" width="48" height="46" rx="7" fill="#0F2417" stroke="#C5FF41" strokeWidth="1.6" />
          <path d="M84 67h48" stroke="#6A7F36" />
          <path d="M97 49v8M119 49v8" stroke="#C5FF41" strokeWidth="1.5" strokeLinecap="round" />
          <path
            className="games-check-draw"
            d="M99 83L105 89L118 76"
            stroke="#C5FF41"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      ) : (
        <>
          <rect
            x="62"
            y="48"
            width="52"
            height="48"
            rx="7"
            fill="#111416"
            stroke="#34D399"
            strokeOpacity=".85"
            strokeWidth="1.5"
          />
          <path d="M62 61h52" stroke="#2F3132" strokeWidth="1.2" />
          <path d="M75 43v8M101 43v8" stroke="#92989E" strokeWidth="1.5" strokeLinecap="round" />
          <path
            d="M78 78L84.5 84.5L98 71"
            stroke="#34D399"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )}
    </svg>
  )
}

export const CompletedCardCorner = () => (
  <svg className="games-card-corner" viewBox="0 0 112 112" fill="none" aria-hidden="true">
    <rect x="28" y="-8" width="92" height="84" stroke="#6A7F36" strokeOpacity=".16" />
    <line x1="28" y1="34" x2="120" y2="34" stroke="#6A7F36" strokeOpacity=".16" strokeDasharray="3 3" />
  </svg>
)

export const CurrentSessionBackdrop = () => (
  <svg
    className="games-current-art"
    viewBox="0 0 128 64"
    preserveAspectRatio="xMaxYMid slice"
    fill="none"
    aria-hidden="true"
  >
    <rect x="44" y="-8" width="88" height="80" stroke="#6A7F36" strokeOpacity=".28" strokeWidth=".9" />
    <line x1="44" y1="32" x2="132" y2="32" stroke="#C5FF41" strokeOpacity=".16" strokeDasharray="3 3" />
  </svg>
)

export const TransitionArrow = () => (
  <svg className="games-transition" viewBox="0 0 160 40" fill="none" aria-hidden="true">
    <path d="M24 2C54 20 72 20 80 20C88 20 106 20 136 38" stroke="#6A7F36" strokeOpacity=".35" strokeDasharray="3 3" />
    <line x1="80" y1="0" x2="80" y2="40" stroke="#6A7F36" strokeOpacity=".55" strokeWidth="1.2" />
    <circle cx="80" cy="20" r="12" fill="#0F2417" stroke="#C5FF41" strokeWidth="1.3" />
    <path
      d="M80 15V25M80 25L76.5 21.5M80 25L83.5 21.5"
      stroke="#C5FF41"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

export const TimelineSpinner = () => (
  <svg className="games-spin" viewBox="0 0 16 16" fill="none">
    <circle cx="8" cy="8" r="6" stroke="#2F3132" strokeWidth="1.5" />
    <path d="M8 2A6 6 0 0 1 14 8" stroke="#FBBF24" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
)

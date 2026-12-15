// Stitch SVG artwork for screens 39–47 (Arena Pro discovery, plan, checkout, card, usage, renew, expired).
import type { ReactNode } from 'react'
import { MARK_DOT, MARK_PATH, useSvgId } from '../brand'

export function Brackets() {
  return (
    <>
      <svg className="ms-bracket left" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path d="M1 11V1H11" stroke="#C5FF41" strokeWidth="1.4" />
      </svg>
      <svg className="ms-bracket right" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path d="M5 1H15V11" stroke="#C5FF41" strokeWidth="1.4" />
      </svg>
    </>
  )
}

// Brushed emerald-metallic sheen + matte grain + glow + orbital linework used across the credential cards.
export function CardArt({
  w = 350,
  h = 200,
  glow = ['15%', '10%', '75%', 0.45],
  children,
  aspect = 'xMaxYMid slice',
}: {
  w?: number
  h?: number
  glow?: [string, string, string, number] | null
  children?: ReactNode
  aspect?: string
}) {
  const id = useSvgId()
  return (
    <svg className="ms-card-art" viewBox={`0 0 ${w} ${h}`} fill="none" preserveAspectRatio={aspect} aria-hidden="true">
      <defs>
        <pattern id={'matte' + id} width="8" height="8" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="0.5" fill="#C5FF41" opacity="0.06" />
        </pattern>
        <linearGradient id={'sheen' + id} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#367040" stopOpacity="0.28" />
          <stop offset="45%" stopColor="#C5FF41" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#0F2417" stopOpacity="0" />
        </linearGradient>
        {glow && (
          <radialGradient id={'glow' + id} cx={glow[0]} cy={glow[1]} r={glow[2]}>
            <stop offset="0%" stopColor="#367040" stopOpacity={glow[3]} />
            <stop offset="100%" stopColor="#0F2417" stopOpacity="0" />
          </radialGradient>
        )}
      </defs>
      <rect width={w} height={h} fill={`url(#matte${id})`} />
      <rect width={w} height={h} fill={`url(#sheen${id})`} />
      {glow && <rect width={w} height={h} fill={`url(#glow${id})`} />}
      {children}
    </svg>
  )
}

export const benefitArt: Record<'pricing' | 'sports' | 'card' | 'tracking', ReactNode> = {
  pricing: (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <circle cx="14" cy="14" r="11" stroke="#6A7F36" strokeWidth="1.2" />
      <path d="M9 19L19 9" stroke="#C5FF41" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="10" cy="10" r="1.8" stroke="#C5FF41" strokeWidth="1.3" />
      <circle cx="18" cy="18" r="1.8" stroke="#C5FF41" strokeWidth="1.3" />
    </svg>
  ),
  sports: (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <rect x="4" y="6" width="20" height="16" rx="2.5" stroke="#6A7F36" strokeWidth="1.2" />
      <line x1="14" y1="6" x2="14" y2="22" stroke="#C5FF41" strokeWidth="1.3" strokeDasharray="2 2" />
      <circle cx="14" cy="14" r="3.5" stroke="#C5FF41" strokeWidth="1.3" />
    </svg>
  ),
  card: (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <rect x="5" y="4" width="18" height="20" rx="3" stroke="#6A7F36" strokeWidth="1.2" />
      <rect x="9" y="9" width="10" height="10" rx="1" stroke="#C5FF41" strokeWidth="1.4" />
      <circle cx="14" cy="14" r="1.5" fill="#C5FF41" />
    </svg>
  ),
  tracking: (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <circle cx="14" cy="14" r="10" stroke="#6A7F36" strokeWidth="1.2" strokeDasharray="3 2" />
      <path d="M14 8V14L18 16" stroke="#C5FF41" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  ),
}

export const sportArt: Record<'football' | 'padel' | 'badminton', ReactNode> = {
  football: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="2" y="4" width="20" height="16" rx="2" stroke="#6A7F36" strokeWidth="1.2" />
      <line x1="12" y1="4" x2="12" y2="20" stroke="#6A7F36" strokeWidth="1" />
      <circle cx="12" cy="12" r="3.5" stroke="#C5FF41" strokeWidth="1.4" />
    </svg>
  ),
  padel: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="2" stroke="#6A7F36" strokeWidth="1.2" />
      <line x1="3" y1="12" x2="21" y2="12" stroke="#C5FF41" strokeWidth="1.3" strokeDasharray="2 2" />
      <line x1="12" y1="6" x2="12" y2="18" stroke="#6A7F36" strokeWidth="1.1" />
    </svg>
  ),
  badminton: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="4" width="18" height="16" rx="1.5" stroke="#6A7F36" strokeWidth="1.2" />
      <line x1="3" y1="7" x2="21" y2="7" stroke="#6A7F36" strokeWidth="0.9" />
      <line x1="3" y1="17" x2="21" y2="17" stroke="#6A7F36" strokeWidth="0.9" />
      <line x1="12" y1="4" x2="12" y2="20" stroke="#C5FF41" strokeWidth="1.3" strokeDasharray="2 2" />
    </svg>
  ),
}

export const usageArt: Record<'padel' | 'football' | 'badminton', ReactNode> = {
  padel: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="2" stroke="#6A7F36" strokeWidth="1.3" />
      <line x1="3" y1="12" x2="21" y2="12" stroke="#C5FF41" strokeWidth="1.3" strokeDasharray="2 2" />
    </svg>
  ),
  football: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="2" y="4" width="20" height="16" rx="2" stroke="#6A7F36" strokeWidth="1.3" />
      <circle cx="12" cy="12" r="3.5" stroke="#C5FF41" strokeWidth="1.3" />
    </svg>
  ),
  badminton: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="4" width="18" height="16" rx="1.5" stroke="#6A7F36" strokeWidth="1.3" />
      <line x1="12" y1="4" x2="12" y2="20" stroke="#C5FF41" strokeWidth="1.3" strokeDasharray="2 2" />
    </svg>
  ),
}

export const ActivatedArt = () => (
  <svg className="ms-activate-art" viewBox="0 0 192 160" fill="none" aria-hidden="true">
    <defs>
      <radialGradient id="ms-act-ambient" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#173A2A" stopOpacity="0.95" />
        <stop offset="58%" stopColor="#0F2417" stopOpacity="0.38" />
        <stop offset="100%" stopColor="#0B0D0E" stopOpacity="0" />
      </radialGradient>
    </defs>
    <circle cx="96" cy="80" r="76" fill="url(#ms-act-ambient)" />
    <circle cx="96" cy="80" r="62" stroke="#2A381D" strokeWidth="1" />
    <circle cx="96" cy="80" r="48" stroke="#6A7F36" strokeOpacity="0.45" strokeWidth="1" strokeDasharray="2 4" />
    <path d="M26 56A72 72 0 0 1 146 28" stroke="#C5FF41" strokeOpacity="0.65" strokeWidth="1.3" strokeDasharray="3 4" />
    <circle cx="146" cy="28" r="2.6" fill="#C5FF41" />
    <path
      d="M166 104A72 72 0 0 1 46 132"
      stroke="#6A7F36"
      strokeOpacity="0.65"
      strokeWidth="1.2"
      strokeLinecap="round"
    />
    <line x1="96" y1="10" x2="96" y2="16" stroke="#C5FF41" strokeOpacity="0.6" strokeWidth="1.1" />
    <line x1="96" y1="144" x2="96" y2="150" stroke="#6A7F36" strokeOpacity="0.6" strokeWidth="1.1" />
    <line x1="26" y1="80" x2="32" y2="80" stroke="#6A7F36" strokeOpacity="0.6" strokeWidth="1.1" />
    <line x1="160" y1="80" x2="166" y2="80" stroke="#6A7F36" strokeOpacity="0.6" strokeWidth="1.1" />
    <g transform="translate(56, 36) scale(2.5)">
      <path d={MARK_PATH} fill="#C5FF41" />
      <ellipse {...MARK_DOT} fill="#CEEE8B" />
    </g>
    <circle cx="132" cy="112" r="14" fill="#0F2417" stroke="#C5FF41" strokeWidth="1.5" />
    <path
      d="M126 112L130 116L138 108"
      stroke="#C5FF41"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

export const ExpiredArt = () => (
  <svg className="ms-expired-art" viewBox="0 0 160 128" fill="none" aria-hidden="true">
    <circle cx="80" cy="64" r="52" stroke="#2F3132" strokeWidth="1" strokeDasharray="3 4" />
    <path d="M34 44A48 48 0 0 1 112 28" stroke="#6A7F36" strokeOpacity="0.45" strokeWidth="1.2" strokeLinecap="round" />
    <path d="M126 84A48 48 0 0 1 48 100" stroke="#6A7F36" strokeOpacity="0.3" strokeWidth="1" strokeDasharray="3 3" />
    <g transform="translate(56, 20) scale(1.65)">
      <path d={MARK_PATH} fill="#1E2225" stroke="#6A7F36" strokeOpacity="0.35" strokeWidth="0.4" />
      <ellipse {...MARK_DOT} fill="#6A7F36" fillOpacity="0.35" />
    </g>
    <rect
      x="56"
      y="44"
      width="48"
      height="44"
      rx="6"
      fill="#16191B"
      stroke="#92989E"
      strokeOpacity="0.7"
      strokeWidth="1.3"
    />
    <line x1="56" y1="56" x2="104" y2="56" stroke="#2F3132" strokeWidth="1.2" />
    <line
      x1="68"
      y1="39"
      x2="68"
      y2="47"
      stroke="#92989E"
      strokeOpacity="0.7"
      strokeWidth="1.3"
      strokeLinecap="round"
    />
    <line
      x1="92"
      y1="39"
      x2="92"
      y2="47"
      stroke="#92989E"
      strokeOpacity="0.7"
      strokeWidth="1.3"
      strokeLinecap="round"
    />
    <path d="M74 68L86 80M86 68L74 80" stroke="#92989E" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
)

export const RenewArrowArt = () => (
  <svg className="ms-arrow" viewBox="0 0 128 32" fill="none" aria-hidden="true">
    <line x1="64" y1="0" x2="64" y2="32" stroke="#6A7F36" strokeOpacity="0.6" strokeWidth="1.2" />
    <circle cx="64" cy="16" r="10" fill="#0F2417" stroke="#C5FF41" strokeWidth="1.2" />
    <path
      d="M64 12V20M64 20L61 17M64 20L67 17"
      stroke="#C5FF41"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

export const CurrentPlanMark = () => (
  <svg className="ms-current-mark" viewBox="0 0 32 32" fill="none" aria-hidden="true">
    <path d={MARK_PATH} fill="#6A7F36" fillOpacity="0.18" />
  </svg>
)

export function MemberCardQrBackdrop({ expired }: { expired: boolean }) {
  return (
    <svg
      className="ms-card-art"
      viewBox="0 0 350 240"
      fill="none"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <pattern id="ms-qr-net" width="12" height="12" patternUnits="userSpaceOnUse">
          <path d="M12 0L0 0 0 12" stroke={expired ? '#92989E' : '#C5FF41'} strokeOpacity="0.05" strokeWidth="0.6" />
        </pattern>
        <linearGradient id="ms-qr-sheen" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={expired ? '#475052' : '#367040'} stopOpacity="0.34" />
          <stop offset="46%" stopColor={expired ? '#92989E' : '#C5FF41'} stopOpacity="0.1" />
          <stop offset="100%" stopColor="#0F2417" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="ms-qr-glow" cx="85%" cy="18%" r="70%">
          <stop offset="0%" stopColor={expired ? '#5D6668' : '#367040'} stopOpacity="0.48" />
          <stop offset="100%" stopColor="#0F2417" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="350" height="240" fill="url(#ms-qr-net)" />
      <rect width="350" height="240" fill="url(#ms-qr-sheen)" />
      <rect width="350" height="240" fill="url(#ms-qr-glow)" />
      <circle cx="306" cy="34" r="74" stroke="#6A7F36" strokeOpacity="0.45" strokeWidth="1" />
      <circle cx="306" cy="34" r="106" stroke="#6A7F36" strokeOpacity="0.32" strokeWidth="0.9" strokeDasharray="3 5" />
      <circle cx="306" cy="34" r="138" stroke="#C5FF41" strokeOpacity="0.14" strokeWidth="0.8" strokeDasharray="2 6" />
      <path d="M-14 210C76 184 176 146 364 56" stroke="#6A7F36" strokeOpacity="0.4" strokeWidth="1.1" />
      <path
        d="M-14 226C86 202 192 162 364 82"
        stroke="#C5FF41"
        strokeOpacity="0.18"
        strokeWidth="0.9"
        strokeDasharray="4 4"
      />
      <path d="M14 24V14H28" stroke="#C5FF41" strokeOpacity="0.6" strokeWidth="1.1" />
    </svg>
  )
}

// Official District 1 symbol: the human-movement mark from the Stitch design system.
// One geometry for every logo, embossed watermark and illustration in the app.
import { useId } from 'react'
import type { SVGProps } from 'react'

export const useSvgId = (prefix = '') => prefix + useId().replace(/[^a-zA-Z0-9_-]/g, '')

export const MARK_PATH =
  'M18.8 4.8C11.1 4.1 4.8 10 5 17.6C5.2 24.1 10.6 28.6 17.1 28C22.2 27.5 26.4 23.5 27.3 18.3C25.7 22.1 22.1 24.8 17.8 24.8C13.5 24.8 10.6 21.9 11.9 17.8C13 14.7 17.3 12.3 24.3 8.8C18.7 11.1 13.7 12.9 10.8 12.9C9 12.9 8.3 11.5 9.2 9.7C10.8 6.8 14.4 5.1 18.8 4.8Z'
export const MARK_DOT = { cx: '14.6', cy: '9.4', rx: '2.6', ry: '1.7', transform: 'rotate(-38 14.6 9.4)' } as const

// Lime symbol with its secondary dot (Stitch: #C5FF41 + #CEEE8B).
export function BrandSymbol({ size = 24, ...props }: { size?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true" {...props}>
      <path d={MARK_PATH} fill="#C5FF41" />
      <ellipse {...MARK_DOT} fill="#CEEE8B" />
    </svg>
  )
}

// Single-colour symbol that inherits currentColor; the dot stays lime.
export function Mark({ className = '' }: { className?: string }) {
  return (
    <svg className={'mark ' + className} viewBox="0 0 32 32" aria-hidden="true">
      <path d={MARK_PATH} fill="currentColor" />
      <ellipse {...MARK_DOT} fill="#C5FF41" />
    </svg>
  )
}

// Oversized, cropped watermark used on credentials and hero surfaces.
export function EmbossedMark({
  className = '',
  fill = '#0B0D0E',
  fillOpacity = 0.34,
  stroke = '#6A7F36',
  strokeOpacity = 0.32,
  strokeWidth = 0.32,
  dot = '#C5FF41' as string | null,
  dotOpacity = 0.2,
}: {
  className?: string
  fill?: string
  fillOpacity?: number
  stroke?: string
  strokeOpacity?: number
  strokeWidth?: number
  dot?: string | null
  dotOpacity?: number
}) {
  return (
    <svg className={className} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path
        d={MARK_PATH}
        fill={fill}
        fillOpacity={fillOpacity}
        stroke={stroke}
        strokeOpacity={strokeOpacity}
        strokeWidth={strokeWidth}
      />
      {dot && <ellipse {...MARK_DOT} fill={dot} fillOpacity={dotOpacity} />}
    </svg>
  )
}

export const NotchedPerforation = ({ className = 'ticket-perforation' }: { className?: string }) => (
  <div className={className} aria-hidden="true">
    <i className="notch left" />
    <svg preserveAspectRatio="none" viewBox="0 0 320 4" fill="none">
      <line x1="0" y1="2" x2="320" y2="2" stroke="#2A381D" strokeWidth="1.5" strokeDasharray="5 5" />
    </svg>
    <i className="notch right" />
  </div>
)

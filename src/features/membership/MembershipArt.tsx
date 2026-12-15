import type { ReactNode } from 'react'
import { ArrowLeft, ArrowRight, ChevronDown, X } from 'lucide-react'
import { t, ltr } from '../../i18n'
import { routesIn } from '../../navigation/routes'
import { BrandSymbol, EmbossedMark } from '../../assets/brand'
import { ApplePayMark, MastercardMark } from '../../assets/illustrations/checkout'
import { Brackets, CardArt, benefitArt, sportArt, usageArt } from '../../assets/illustrations/membership'
import { compactDate, formatDate } from '../../domain/format'
import type { Cycle, PaymentMethod } from '../../domain'
import { Button, MissingState } from '../../ui/kit'

export { Brackets, CardArt, benefitArt, sportArt, usageArt }

export const membershipRoutes = routesIn('membership')

export const payMethods: PaymentMethod[] = ['apple', 'mada', 'visa', 'mastercard']

export const fullYear = (date: string) => formatDate(date, { day: 'numeric', month: 'short', year: 'numeric' })
export const shortYear = (date: string) => formatDate(date, { day: 'numeric', month: 'short', year: '2-digit' })
export const range = (item: Pick<Cycle, 'start' | 'end'>) =>
  item.start.slice(0, 7) === item.end.slice(0, 7)
    ? `${ltr(Number(item.start.slice(8)))} – ${fullYear(item.end)}`
    : `${compactDate(item.start)} – ${fullYear(item.end)}`

export const Symbol = BrandSymbol

export function Emboss({
  className,
  ...props
}: {
  className: string
  fill?: string
  fillOpacity?: number
  stroke?: string
  strokeOpacity?: number
  strokeWidth?: number
  dot?: string | null
  dotOpacity?: number
}) {
  return (
    <EmbossedMark
      className={'ms-emboss ' + className}
      strokeWidth={0.35}
      dotOpacity={0.22}
      fillOpacity={0.35}
      {...props}
    />
  )
}

export function MethodLogo({ id }: { id: PaymentMethod }) {
  if (id === 'apple')
    return (
      <span className="ms-logo apple" dir="ltr">
        <ApplePayMark />
      </span>
    )
  if (id === 'mada')
    return (
      <span className="ms-logo">
        <span className="ms-logo-text">mada</span>
      </span>
    )
  if (id === 'visa')
    return (
      <span className="ms-logo">
        <span className="ms-logo-visa">VISA</span>
      </span>
    )
  if (id === 'mastercard') {
    return (
      <span className="ms-logo">
        <MastercardMark />
      </span>
    )
  }
  return (
    <span className="ms-logo">
      <span className="ms-logo-text">CARD</span>
    </span>
  )
}

export function Header({
  title,
  back,
  backLabel = t('action.back'),
  right,
  ruled = true,
  close = false,
}: {
  title: ReactNode
  back?: () => void
  backLabel?: string
  right?: ReactNode
  ruled?: boolean
  close?: boolean
}) {
  return (
    <header className={'ms-header' + (ruled ? ' ruled' : '')}>
      <div className="ms-header-title">
        {back && (
          <button type="button" className="ms-round" aria-label={backLabel} onClick={back}>
            {close ? <X size={19} /> : <ArrowLeft size={19} className="ds-dir" />}
          </button>
        )}
        <h1>{title}</h1>
      </div>
      {right}
    </header>
  )
}

function Dot({ tone = 'lime' }: { tone?: 'lime' | 'muted' }) {
  return <span className={'ms-dot ' + tone} aria-hidden="true" />
}

export function Pill({
  children,
  tone = 'lime',
  dot = true,
}: {
  children: ReactNode
  tone?: 'lime' | 'muted'
  dot?: boolean
}) {
  return (
    <span className={'ms-pill ' + tone}>
      {dot && <Dot tone={tone} />}
      {children}
    </span>
  )
}

export function Segments({
  left,
  total = 10,
  size = 'lg',
  label,
}: {
  left: number
  total?: number
  size?: 'sm' | 'lg'
  label: string
}) {
  return (
    <div className={'ms-segments ' + size} role="img" aria-label={label}>
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={i < left ? 'on' : ''} />
      ))}
    </div>
  )
}

export function Fold({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="ms-fold">
      <summary>
        <span>{title}</span>
        <ChevronDown className="ms-chevron" size={18} aria-hidden="true" />
      </summary>
      <div className="ms-fold-body">{children}</div>
    </details>
  )
}

export function Missing({
  go,
  title,
  detail,
  action = t('ms.missing.action'),
  to = 'membership',
}: {
  go: (name: string, replace?: boolean) => void
  title: string
  detail: string
  action?: string
  to?: string
}) {
  return (
    <section className="ms-page">
      <Header title={title} back={() => go(to)} />
      <div className="ms-main">
        <MissingState
          className="ms-empty"
          title={title}
          message={detail}
          messageClassName="muted"
          action={<Button onClick={() => go(to)}>{action}</Button>}
        />
      </div>
    </section>
  )
}

export const Arrow = ({ size = 16 }: { size?: number }) => <ArrowRight size={size} aria-hidden="true" />

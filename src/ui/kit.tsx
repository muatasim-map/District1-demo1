// District 1 UI kit: shared, token-driven building blocks for headers, lists, switches,
// segmented tabs, sheets and notices. Web implementation; each maps to a React Native
// counterpart (Pressable, Switch, Modal) without changing screen code.
import { useEffect, useRef } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'
import { ArrowLeft, ArrowRight, ChevronDown, ChevronRight, X } from 'lucide-react'
import { isRtl, t } from '../i18n'
import { haptic } from '../platform/haptics'
import { useSheetDrag } from './sheetDrag'
import './kit.css'

export function RoundButton({
  label,
  onClick,
  children,
  className = '',
}: {
  label: string
  onClick?: () => void
  children: ReactNode
  className?: string
}) {
  return (
    <button type="button" className={'ds-round ' + className} aria-label={label} onClick={onClick}>
      {children}
    </button>
  )
}

export function BackButton({
  onClick,
  label = t('action.back'),
  variant = 'round',
  close = false,
  iconSize = 19,
  className = '',
}: {
  onClick: () => void
  label?: string
  variant?: 'round' | 'icon'
  close?: boolean
  iconSize?: number
  className?: string
}) {
  const icon = close ? <X size={iconSize} /> : <ArrowLeft size={iconSize} className="ds-dir" />
  if (variant === 'icon') {
    return (
      <button type="button" className={('icon-button ' + className).trim()} aria-label={label} onClick={onClick}>
        {icon}
      </button>
    )
  }
  return (
    <RoundButton label={label} onClick={onClick} className={className}>
      {icon}
    </RoundButton>
  )
}

// Header with a round back control, a condensed uppercase title and an optional trailing slot.
export function ScreenHeader({
  title,
  back,
  backLabel,
  right,
  eyebrow,
  size = 'lg',
  balance = true,
}: {
  title?: ReactNode
  back?: () => void
  backLabel?: string
  right?: ReactNode
  eyebrow?: ReactNode
  size?: 'lg' | 'xl'
  balance?: boolean
}) {
  return (
    <header className="ds-header">
      {back ? <BackButton onClick={back} label={backLabel} /> : <span className="ds-spacer" />}
      {title ? (
        <h1 className={'ds-title ' + size}>{title}</h1>
      ) : eyebrow ? (
        <span className="ds-eyebrow quiet">{eyebrow}</span>
      ) : null}
      {right ?? (balance ? <span className="ds-spacer" aria-hidden="true" /> : null)}
    </header>
  )
}

export function Section({
  label,
  children,
  aside,
  className = '',
}: {
  label?: ReactNode
  children: ReactNode
  aside?: ReactNode
  className?: string
}) {
  return (
    <section className={'ds-section ' + className} aria-label={typeof label === 'string' ? label : undefined}>
      {label && (
        <div className="ds-section-head">
          <h2 className="ds-section-label">{label}</h2>
          {aside}
        </div>
      )}
      {children}
    </section>
  )
}

export const ListGroup = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <div className={'ds-list ' + className}>{children}</div>
)

export function ListRow({
  icon,
  label,
  detail,
  value,
  valueTone,
  onClick,
  chevron = true,
  trailing,
  badge,
  iconStyle = 'tile',
}: {
  icon?: ReactNode
  label: ReactNode
  detail?: ReactNode
  value?: ReactNode
  valueTone?: 'lime' | 'muted' | 'error'
  onClick?: () => void
  chevron?: boolean
  trailing?: ReactNode
  badge?: boolean
  iconStyle?: 'tile' | 'bare'
}) {
  const body = (
    <>
      {icon && <span className={'ds-row-icon ' + iconStyle}>{icon}</span>}
      <span className="ds-row-text">
        <span className="ds-row-label">{label}</span>
        {detail && <span className="ds-row-detail">{detail}</span>}
      </span>
      {badge && <span className="ds-dot" aria-label={t('status.unread')} />}
      {value && <span className={'ds-row-value ' + (valueTone || '')}>{value}</span>}
      {trailing}
      {onClick && chevron && <ChevronRight size={18} className="ds-chevron ds-dir" aria-hidden="true" />}
    </>
  )
  return onClick ? (
    <button type="button" className="ds-row" onClick={onClick}>
      {body}
    </button>
  ) : (
    <div className="ds-row">{body}</div>
  )
}

export function Switch({
  checked,
  onChange,
  label,
}: {
  checked: boolean
  onChange: (value: boolean) => void
  label: string
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className="ds-switch"
      onClick={() => {
        haptic('select')
        onChange(!checked)
      }}
    >
      <span className="ds-switch-thumb" />
    </button>
  )
}

// Roving keyboard focus for horizontal RTL-aware tablists.
export function useTablistKeys<T extends string>(values: readonly T[], value: T, onChange: (value: T) => void) {
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  const onKeyDown = (event: KeyboardEvent) => {
    const index = values.indexOf(value)
    const forward = isRtl() ? 'ArrowLeft' : 'ArrowRight',
      backward = isRtl() ? 'ArrowRight' : 'ArrowLeft'
    const next =
      event.key === forward
        ? index + 1
        : event.key === backward
          ? index - 1
          : event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? values.length - 1
              : null
    if (next === null) return
    event.preventDefault()
    const target = (next + values.length) % values.length
    onChange(values[target])
    refs.current[target]?.focus()
  }
  return { refs, onKeyDown }
}

// Tabs with roving focus. Arrow keys follow reading direction.
export function SegmentedTabs<T extends string>({
  items,
  value,
  onChange,
  label,
  className = '',
}: {
  items: { value: T; label: ReactNode }[]
  value: T
  onChange: (value: T) => void
  label: string
  className?: string
}) {
  const { refs, onKeyDown: onKey } = useTablistKeys(
    items.map(item => item.value),
    value,
    onChange
  )
  return (
    <div
      className={'ds-tabs ' + className}
      role="tablist"
      aria-label={label}
      onKeyDown={onKey}
      style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}
    >
      {items.map((item, i) => (
        <button
          key={item.value}
          ref={el => {
            refs.current[i] = el
          }}
          type="button"
          role="tab"
          aria-selected={item.value === value}
          tabIndex={item.value === value ? 0 : -1}
          onClick={() => {
            if (item.value !== value) haptic('tap')
            onChange(item.value)
          }}
        >
          {item.label}
        </button>
      ))}
    </div>
  )
}

// Bottom sheet built on <dialog>: focus trap, Escape and backdrop close come from the platform.
export function Sheet({
  open,
  onClose,
  title,
  eyebrow,
  children,
  labelledBy = 'ds-sheet-title',
}: {
  open: boolean
  onClose: () => void
  title: ReactNode
  eyebrow?: ReactNode
  children: ReactNode
  labelledBy?: string
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useSheetDrag(ref, open, onClose)
  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])
  return (
    <dialog
      ref={ref}
      className="ds-sheet"
      aria-labelledby={labelledBy}
      onCancel={event => {
        event.preventDefault()
        onClose()
      }}
      onClick={event => {
        if (event.target === ref.current) onClose()
      }}
    >
      <div className="ds-sheet-body">
        <span className="ds-sheet-handle" aria-hidden="true" />
        <div className="ds-sheet-head">
          <div>
            {eyebrow && <span className="ds-mono lime">{eyebrow}</span>}
            <h3 id={labelledBy} className="ds-sheet-title">
              {title}
            </h3>
          </div>
          <RoundButton label={t('action.close')} onClick={onClose} className="sm">
            <X size={17} />
          </RoundButton>
        </div>
        {children}
      </div>
    </dialog>
  )
}

export const Notice = ({ children, tone = 'success' }: { children: ReactNode; tone?: 'success' | 'info' | 'error' }) =>
  children ? (
    <p className={'ds-notice ' + tone} role="status">
      {children}
    </p>
  ) : null

export function Accordion({
  title,
  children,
  open = false,
}: {
  title: ReactNode
  children: ReactNode
  open?: boolean
}) {
  return (
    <details className="ds-accordion" open={open}>
      <summary>
        <span>{title}</span>
        <ChevronDown size={18} className="ds-accordion-chevron" aria-hidden="true" />
      </summary>
      <div className="ds-accordion-body">{children}</div>
    </details>
  )
}

export function Dock({ children }: { children: ReactNode }) {
  return <StickyBar className="ds-dock">{children}</StickyBar>
}

export function StickyBar({
  className = 'ds-dock',
  summary,
  children,
}: {
  className?: string
  summary?: ReactNode
  children: ReactNode
}) {
  return (
    <footer className={className}>
      {summary}
      {children}
    </footer>
  )
}

export function PageHeader({
  title,
  subtitle,
  back,
  backLabel = t('action.back'),
  close = false,
  right,
  className = '',
  subtitleClassName = '',
  backClassName = '',
  iconSize = 18,
}: {
  title: ReactNode
  subtitle?: ReactNode
  back?: () => void
  backLabel?: string
  close?: boolean
  right?: ReactNode
  className?: string
  subtitleClassName?: string
  backClassName?: string
  iconSize?: number
}) {
  return (
    <header className={className}>
      {back && (
        <BackButton
          variant="icon"
          close={close}
          iconSize={iconSize}
          className={backClassName}
          label={backLabel}
          onClick={back}
        />
      )}
      <div>
        <h1>{title}</h1>
        {subtitle && <p className={subtitleClassName}>{subtitle}</p>}
      </div>
      {right}
    </header>
  )
}

export function MissingState({
  header,
  title,
  message,
  messageClassName,
  action,
  className = 'ds-empty',
}: {
  header?: ReactNode
  title?: ReactNode
  message: ReactNode
  messageClassName?: string
  action?: ReactNode
  className?: string
}) {
  return (
    <div className={className}>
      {header}
      {title && <h2>{title}</h2>}
      <p className={messageClassName}>{message}</p>
      {action}
    </div>
  )
}

export function Button({
  children,
  variant,
  secondary = false,
  ds = false,
  tone,
  arrow = false,
  className = '',
  type = 'button',
  onClick,
  disabled,
  form,
  ...rest
}: {
  children: ReactNode
  variant?: 'primary' | 'secondary' | 'ghost' | 'plain'
  secondary?: boolean
  ds?: boolean
  tone?: 'danger' | 'error'
  arrow?: boolean
  className?: string
  type?: 'button' | 'submit'
  onClick?: () => void
  disabled?: boolean
  form?: string
  'aria-label'?: string
}) {
  const resolvedVariant = variant === 'plain' ? '' : (variant ?? (secondary ? 'secondary' : 'primary'))
  const baseClass = ds ? 'ds-btn' : 'button'
  const classes = [baseClass, resolvedVariant, tone, className].filter(Boolean).join(' ')
  return (
    <button
      type={type}
      form={form}
      disabled={disabled}
      className={classes}
      onClick={() => {
        if (!disabled) haptic('tap')
        onClick?.()
      }}
      {...rest}
    >
      {children}
      {arrow && <ArrowRight size={16} aria-hidden="true" />}
    </button>
  )
}

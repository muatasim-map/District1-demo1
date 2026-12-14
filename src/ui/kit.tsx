// District 1 UI kit: shared, token-driven building blocks for headers, lists, switches,
// segmented tabs, sheets and notices. Web implementation; each maps to a React Native
// counterpart (Pressable, Switch, Modal) without changing screen code.
import { useEffect, useRef } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'
import { ArrowLeft, ChevronRight, X } from 'lucide-react'
import { isRtl, t } from '../i18n'
import { haptic } from '../platform/haptics'
import { useSheetDrag } from './sheetDrag'
import './kit.css'

export function RoundButton({ label, onClick, children, className = '' }: { label: string; onClick?: () => void; children: ReactNode; className?: string }) {
  return <button type="button" className={'ds-round ' + className} aria-label={label} onClick={onClick}>{children}</button>
}

export function BackButton({ onClick, label = t('action.back') }: { onClick: () => void; label?: string }) {
  return <RoundButton label={label} onClick={onClick}><ArrowLeft size={19} className="ds-dir"/></RoundButton>
}

// Header with a round back control, a condensed uppercase title and an optional trailing slot.
export function ScreenHeader({ title, back, backLabel, right, eyebrow, size = 'lg', balance = true }: {
  title?: ReactNode; back?: () => void; backLabel?: string; right?: ReactNode; eyebrow?: ReactNode; size?: 'lg' | 'xl'; balance?: boolean
}) {
  return <header className="ds-header">
    {back ? <BackButton onClick={back} label={backLabel}/> : <span className="ds-spacer"/>}
    {title ? <h1 className={'ds-title ' + size}>{title}</h1> : eyebrow ? <span className="ds-eyebrow quiet">{eyebrow}</span> : null}
    {right ?? (balance ? <span className="ds-spacer" aria-hidden="true"/> : null)}
  </header>
}

export function Section({ label, children, aside, className = '' }: { label?: ReactNode; children: ReactNode; aside?: ReactNode; className?: string }) {
  return <section className={'ds-section ' + className} aria-label={typeof label === 'string' ? label : undefined}>
    {label && <div className="ds-section-head"><h2 className="ds-section-label">{label}</h2>{aside}</div>}
    {children}
  </section>
}

export const ListGroup = ({ children, className = '' }: { children: ReactNode; className?: string }) => <div className={'ds-list ' + className}>{children}</div>

export function ListRow({ icon, label, detail, value, valueTone, onClick, chevron = true, trailing, badge, iconStyle = 'tile' }: {
  icon?: ReactNode; label: ReactNode; detail?: ReactNode; value?: ReactNode; valueTone?: 'lime' | 'muted' | 'error'
  onClick?: () => void; chevron?: boolean; trailing?: ReactNode; badge?: boolean; iconStyle?: 'tile' | 'bare'
}) {
  const body = <>
    {icon && <span className={'ds-row-icon ' + iconStyle}>{icon}</span>}
    <span className="ds-row-text"><span className="ds-row-label">{label}</span>{detail && <span className="ds-row-detail">{detail}</span>}</span>
    {badge && <span className="ds-dot" aria-label={t('status.unread')}/>}
    {value && <span className={'ds-row-value ' + (valueTone || '')}>{value}</span>}
    {trailing}
    {onClick && chevron && <ChevronRight size={18} className="ds-chevron ds-dir" aria-hidden="true"/>}
  </>
  return onClick ? <button type="button" className="ds-row" onClick={onClick}>{body}</button> : <div className="ds-row">{body}</div>
}

export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (value: boolean) => void; label: string }) {
  return <button type="button" role="switch" aria-checked={checked} aria-label={label} className="ds-switch" onClick={() => { haptic('select'); onChange(!checked) }}><span className="ds-switch-thumb"/></button>
}

// Tabs with roving focus. Arrow keys follow reading direction.
export function SegmentedTabs<T extends string>({ items, value, onChange, label, className = '' }: {
  items: { value: T; label: ReactNode }[]; value: T; onChange: (value: T) => void; label: string; className?: string
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  const onKey = (event: KeyboardEvent) => {
    const index = items.findIndex(item => item.value === value)
    const forward = isRtl() ? 'ArrowLeft' : 'ArrowRight', backward = isRtl() ? 'ArrowRight' : 'ArrowLeft'
    const next = event.key === forward ? index + 1 : event.key === backward ? index - 1 : event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1 : null
    if (next === null) return
    event.preventDefault()
    const target = (next + items.length) % items.length
    onChange(items[target].value); refs.current[target]?.focus()
  }
  return <div className={'ds-tabs ' + className} role="tablist" aria-label={label} onKeyDown={onKey} style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}>
    {items.map((item, i) => <button key={item.value} ref={el => { refs.current[i] = el }} type="button" role="tab" aria-selected={item.value === value} tabIndex={item.value === value ? 0 : -1} onClick={() => { if (item.value !== value) haptic('tap'); onChange(item.value) }}>{item.label}</button>)}
  </div>
}

// Bottom sheet built on <dialog>: focus trap, Escape and backdrop close come from the platform.
export function Sheet({ open, onClose, title, eyebrow, children, labelledBy = 'ds-sheet-title' }: {
  open: boolean; onClose: () => void; title: ReactNode; eyebrow?: ReactNode; children: ReactNode; labelledBy?: string
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useSheetDrag(ref, open, onClose)
  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])
  return <dialog ref={ref} className="ds-sheet" aria-labelledby={labelledBy} onCancel={event => { event.preventDefault(); onClose() }}
    onClick={event => { if (event.target === ref.current) onClose() }}>
    <div className="ds-sheet-body">
      <span className="ds-sheet-handle" aria-hidden="true"/>
      <div className="ds-sheet-head"><div>{eyebrow && <span className="ds-mono lime">{eyebrow}</span>}<h3 id={labelledBy} className="ds-sheet-title">{title}</h3></div>
        <RoundButton label={t('action.close')} onClick={onClose} className="sm"><X size={17}/></RoundButton></div>
      {children}
    </div>
  </dialog>
}

export const Notice = ({ children, tone = 'success' }: { children: ReactNode; tone?: 'success' | 'info' | 'error' }) =>
  children ? <p className={'ds-notice ' + tone} role="status">{children}</p> : null

export function Accordion({ title, children, open = false }: { title: ReactNode; children: ReactNode; open?: boolean }) {
  return <details className="ds-accordion" open={open}><summary><span>{title}</span><svg className="ds-accordion-chevron" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></summary><div className="ds-accordion-body">{children}</div></details>
}

export function Dock({ children }: { children: ReactNode }) {
  return <footer className="ds-dock">{children}</footer>
}

export function LimeButton({ children, onClick, disabled, type = 'button', className = '', form }: { children: ReactNode; onClick?: () => void; disabled?: boolean; type?: 'button' | 'submit'; className?: string; form?: string }) {
  return <button type={type} form={form} className={'ds-btn primary ' + className} onClick={onClick} disabled={disabled}>{children}</button>
}
export function GhostButton({ children, onClick, tone, className = '' }: { children: ReactNode; onClick?: () => void; tone?: 'danger' | 'error'; className?: string }) {
  return <button type="button" className={'ds-btn ghost ' + (tone || '') + ' ' + className} onClick={onClick}>{children}</button>
}

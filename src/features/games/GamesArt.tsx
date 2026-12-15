import type { Dispatch, ReactNode, SetStateAction } from 'react'
import type { Booking, Session, Store } from '../../domain'
import { t } from '../../i18n'
import { Button, PageHeader } from '../../ui/kit'
import { gameTitle, spaceLine } from '../../ui/labels'
import {
  Brackets,
  ConfirmArt,
  CourtBackdrop,
  EmptyArt,
  ItemBackdrop,
  SportGlyph,
  Symbol,
} from '../../assets/illustrations/games'

export { Brackets, ConfirmArt, CourtBackdrop, ItemBackdrop, SportGlyph, Symbol }

export type SelectBooking = (ref: string, index: number, next: string) => void

export interface GamesProps {
  store: Store
  setStore: Dispatch<SetStateAction<Store>>
  booking: Booking
  index: number
  go: (name: string, replace?: boolean) => void
  openDoc: (ref: string, index: number, route: string) => void
  select: SelectBooking
}

export const gameName = (booking: Booking, session: Session) => gameTitle(booking.sport, session)
export const line = (booking: Booking, session: Session) => spaceLine(session, booking.sport)

export function Perforation({ tone = 'olive' }: { tone?: 'olive' | 'charcoal' }) {
  return (
    <div className={'games-perforation ' + tone} aria-hidden="true">
      <span />
      <i />
      <span />
    </div>
  )
}

export function Pill({
  tone = 'lime',
  dot = true,
  children,
}: {
  tone?: 'lime' | 'success' | 'warning' | 'muted'
  dot?: boolean
  children: ReactNode
}) {
  return (
    <span className={'games-pill ' + tone}>
      {dot && <i aria-hidden="true" />}
      {children}
    </span>
  )
}

export function Header({
  title,
  detail,
  back,
  backLabel = t('action.back'),
  right,
  ruled = true,
}: {
  title: ReactNode
  detail?: ReactNode
  back?: () => void
  backLabel?: string
  right?: ReactNode
  ruled?: boolean
}) {
  return (
    <PageHeader
      className={'games-header' + (ruled ? ' ruled' : '')}
      title={title}
      subtitle={detail}
      subtitleClassName="games-mono"
      back={back}
      backLabel={backLabel}
      backClassName="games-back"
      iconSize={19}
      right={right}
    />
  )
}

export function Empty({
  title,
  detail,
  action,
  onAction,
}: {
  title: string
  detail: string
  action?: string
  onAction?: () => void
}) {
  return (
    <section className="games-empty" aria-label={title}>
      <EmptyArt />
      <div>
        <h2>{title}</h2>
        <p className="muted">{detail}</p>
      </div>
      {action && onAction && <Button onClick={onAction}>{action}</Button>}
    </section>
  )
}

export function Missing({
  go,
  screen = t('details.title'),
  title = t('games.missing.title'),
  detail = t('games.missing.detail'),
  back = 'my-games',
  action = t('games.missing.action'),
}: {
  go: (name: string, replace?: boolean) => void
  screen?: string
  title?: string
  detail?: string
  back?: string
  action?: string
}) {
  return (
    <section className="games-page">
      <Header title={screen} back={() => go(back)} backLabel={action} />
      <div className="games-main">
        <Empty title={title} detail={detail} action={action} onAction={() => go(back)} />
      </div>
    </section>
  )
}

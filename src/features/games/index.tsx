import type { Dispatch, SetStateAction } from 'react'
import { t } from '../../i18n'
import { routesIn } from '../../navigation/routes'
import { DEMO_TODAY, find } from '../../domain'
import type { Store } from '../../domain'
import { Missing } from './GamesArt'
import { MyGames } from './GamesListScreen'
import { BookingDetails } from './BookingDetailsScreen'
import { Reschedule, Rescheduled, ReviewChanges } from './RescheduleScreens'
import { Cancelled, ReviewCancellation } from './CancelScreens'
import '../../games.css'

export const gamesRoutes = routesIn('games')

export function GamesScreens({
  route,
  go,
  store,
  setStore,
  onOpen,
  openDoc,
  unread = 0,
}: {
  route: string
  go: (name: string, replace?: boolean) => void
  store: Store
  setStore: Dispatch<SetStateAction<Store>>
  onOpen: (name: string) => void
  openDoc: (ref: string, index: number, route: string) => void
  unread?: number
}) {
  const select = (ref: string, index: number, next: string) => {
    setStore(old => ({
      ...old,
      selected: { ref, index, back: old.selected?.ref === ref ? old.selected.back : undefined },
    }))
    go(next)
  }
  const fresh = (ref: string, index: number, next: string) => {
    setStore(old => ({ ...old, selected: { ref, index } }))
    go(next)
  }
  if (route === 'my-games') return <MyGames {...{ store, setStore, go, onOpen, openDoc, unread }} select={fresh} />
  if (route === 'booking-rescheduled') return <Rescheduled {...{ store, go, openDoc, select }} />
  const booking = store.selected ? find(store, store.selected.ref) : null
  if (!booking) return <Missing go={go} screen={t('title.' + route)} />
  const index = Math.min(Math.max(0, store.selected!.index || 0), booking.sessions.length - 1)
  const session = booking.sessions[index]
  const props = { store, setStore, booking, index, go, openDoc, select }
  if (route === 'booking-details') return <BookingDetails {...props} />
  if (route === 'booking-cancelled') return <Cancelled {...props} />
  if (route === 'review-cancellation') return <ReviewCancellation {...props} />
  if (session.status === 'cancelled' || session.date < DEMO_TODAY) {
    return (
      <Missing
        go={go}
        back="booking-details"
        action={t('resched.back')}
        screen={t('resched.title')}
        title={t('resched.unavailable')}
        detail={t('resched.onlyUpcoming')}
      />
    )
  }
  if (route === 'reschedule-booking') return <Reschedule {...props} />
  return <ReviewChanges {...props} />
}

// Route registry: one list of every screen, its Stitch number, area, bottom-nav tab, and back-navigation rules.
// Hash URLs (#padel-day) are the web adapter; a native app maps the same names to
// stack screens (see docs/native-migration.md).

export type Area = 'onboarding' | 'discover' | 'booking' | 'checkout' | 'games' | 'membership' | 'account'
export type Tab = 'home' | 'my-games' | 'sports' | 'membership' | 'my-profile'
export interface RouteInfo {
  name: string
  screen: number | null
  area: Area
  tab?: Tab
  auth?: boolean
  parent?: string
  allowedFrom?: string[]
}

const r = (name: string, screen: number | null, area: Area, extra: Partial<RouteInfo> = {}): RouteInfo => ({
  name,
  screen,
  area,
  ...extra,
})

const DOC_FROM = [
  'home',
  'booking-details',
  'my-games',
  'booking-rescheduled',
  'booking-cancelled',
  'payments',
  'notifications',
  'help',
]
const SPORT_FROM = ['home', 'sports']
const MEMBERSHIP_NAMES = [
  'membership',
  'membership-discover',
  'membership-plan',
  'membership-checkout',
  'membership-activated',
  'membership-card',
  'membership-usage',
  'membership-renew',
]

export const ROUTES: RouteInfo[] = [
  r('splash', 1, 'onboarding'),
  r('language', 2, 'onboarding', { parent: 'splash' }),
  r('your-arena', 3, 'onboarding', { parent: 'language' }),
  r('book-play-repeat', 4, 'onboarding', { parent: 'your-arena' }),
  r('every-game-connects', 5, 'onboarding', { parent: 'book-play-repeat' }),
  r('sign-in', 6, 'onboarding', { parent: 'every-game-connects' }),
  r('verification', 7, 'onboarding', { parent: 'sign-in' }),
  r('profile', 8, 'onboarding', { parent: 'verification' }),
  r('welcome', 9, 'onboarding'),
  r('home', 10, 'discover', { tab: 'home' }),
  r('sports', 11, 'discover', { tab: 'sports' }),
  r('football', 12, 'discover', { parent: 'sports', allowedFrom: SPORT_FROM }),
  r('padel', 13, 'discover', { parent: 'sports', allowedFrom: SPORT_FROM }),
  r('badminton', 14, 'discover', { parent: 'sports', allowedFrom: SPORT_FROM }),
  r('padel-day', 15, 'booking', { parent: 'padel' }),
  r('padel-week', 16, 'booking', { parent: 'padel' }),
  r('padel-list', 17, 'booking', { parent: 'padel' }),
  r('booking-calendar', 18, 'booking', { parent: 'padel-day' }),
  r('badminton-day', 19, 'booking', { parent: 'badminton' }),
  r('football-pitch', 20, 'booking', { parent: 'football' }),
  r('repeat-weekly', 21, 'booking', { parent: 'padel-day' }),
  r('review-weekly', 22, 'booking', { parent: 'repeat-weekly' }),
  r('booking-review', 23, 'checkout', { parent: 'padel-day' }),
  r('guest-details', 24, 'checkout', { parent: 'booking-review' }),
  r('payment-method', 25, 'checkout', { parent: 'booking-review' }),
  r('payment-processing', 26, 'checkout'),
  r('payment-failed', 27, 'checkout', { parent: 'booking-review' }),
  r('reservation-expired', 28, 'checkout', { parent: 'booking-review' }),
  r('booking-confirmed', 29, 'checkout', { parent: 'my-games', allowedFrom: DOC_FROM }),
  r('entry-pass', 30, 'checkout', { parent: 'my-games', allowedFrom: DOC_FROM }),
  r('invoice', 31, 'checkout', { parent: 'my-games', allowedFrom: DOC_FROM }),
  r('my-games', 32, 'games', { tab: 'my-games' }),
  r('booking-details', 33, 'games', {
    parent: 'my-games',
    allowedFrom: ['home', 'notifications', 'help', 'payments', 'membership-usage'],
  }),
  r('reschedule-booking', 34, 'games', { parent: 'my-games' }),
  r('review-changes', 35, 'games', { parent: 'my-games' }),
  r('booking-rescheduled', 36, 'games', { parent: 'my-games' }),
  r('review-cancellation', 37, 'games', { parent: 'my-games' }),
  r('booking-cancelled', 38, 'games', { parent: 'my-games' }),
  r('membership', 43, 'membership', { tab: 'membership' }),
  r('membership-discover', 39, 'membership', { tab: 'membership' }),
  r('membership-plan', 40, 'membership', {
    parent: 'membership',
    allowedFrom: ['membership', 'membership-discover', 'my-profile'],
  }),
  r('membership-checkout', 41, 'membership', { auth: true, parent: 'membership' }),
  r('membership-activated', 42, 'membership', { auth: true, parent: 'membership' }),
  r('membership-card', 44, 'membership', { auth: true, parent: 'membership' }),
  r('membership-usage', 45, 'membership', { auth: true, parent: 'membership' }),
  r('membership-renew', 46, 'membership', { auth: true, parent: 'membership' }),
  r('membership-invoice', null, 'membership', {
    auth: true,
    parent: 'membership',
    allowedFrom: [...MEMBERSHIP_NAMES, 'payments', 'notifications'],
  }),
  r('my-profile', 48, 'account', { tab: 'my-profile' }),
  r('edit-profile', 49, 'account', { auth: true, parent: 'my-profile' }),
  r('change-number', 50, 'account', { auth: true, parent: 'my-profile' }),
  r('notifications', 51, 'account', { parent: 'my-profile' }),
  r('notification-settings', 52, 'account', { auth: true, parent: 'my-profile' }),
  r('payments', 53, 'account', { parent: 'my-profile' }),
  r('language-settings', 54, 'account', { parent: 'my-profile' }),
  r('privacy', 55, 'account', { parent: 'my-profile' }),
  r('about', 56, 'account', { parent: 'my-profile' }),
  r('help', 57, 'account', { parent: 'my-profile' }),
]

export const ROUTE_NAMES = ROUTES.map(item => item.name)
export const TAB_ROUTES = new Set(ROUTES.filter(item => item.tab).map(item => item.name))
export const DOCUMENT_ROUTES = ['booking-confirmed', 'entry-pass', 'invoice'] as const
export const routeInfo = (name: string) => ROUTES.find(item => item.name === name)
export const isRoute = (name: string) => ROUTE_NAMES.includes(name)
export const routesIn = (area: Area) => ROUTES.filter(item => item.area === area).map(item => item.name)
// Document title key for a route, e.g. title.padel-day.
export const titleKey = (name: string) => 'title.' + name

export function backTarget(
  route: string,
  fallback: string,
  from = (history.state as { from?: string } | null)?.from
): string {
  const info = routeInfo(route)
  if (from && info?.allowedFrom?.includes(from)) return from
  return info?.parent || fallback
}

export function swipeParent(route: string, bookingOrigin: string): string | null {
  const info = routeInfo(route)
  if (!info || info.area === 'onboarding' || TAB_ROUTES.has(route) || route === 'payment-processing') return null
  if (route === 'booking-review') return bookingOrigin
  return info.parent || null
}

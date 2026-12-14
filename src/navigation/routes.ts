// Route registry: one list of every screen, its Stitch number, area and bottom-nav tab.
// Hash URLs (#padel-day) are the web adapter; a native app maps the same names to
// stack screens (see docs/native-migration.md).

export type Area = 'onboarding' | 'discover' | 'booking' | 'checkout' | 'games' | 'membership' | 'account'
export type Tab = 'home' | 'my-games' | 'sports' | 'membership' | 'my-profile'
export interface RouteInfo { name: string; screen: number | null; area: Area; tab?: Tab; auth?: boolean }

const r = (name: string, screen: number | null, area: Area, extra: Partial<RouteInfo> = {}): RouteInfo => ({ name, screen, area, ...extra })

export const ROUTES: RouteInfo[] = [
  r('splash', 1, 'onboarding'), r('language', 2, 'onboarding'), r('your-arena', 3, 'onboarding'), r('book-play-repeat', 4, 'onboarding'),
  r('every-game-connects', 5, 'onboarding'), r('sign-in', 6, 'onboarding'), r('verification', 7, 'onboarding'), r('profile', 8, 'onboarding'), r('welcome', 9, 'onboarding'),
  r('home', 10, 'discover', { tab: 'home' }), r('sports', 11, 'discover', { tab: 'sports' }), r('football', 12, 'discover'), r('padel', 13, 'discover'), r('badminton', 14, 'discover'),
  r('padel-day', 15, 'booking'), r('padel-week', 16, 'booking'), r('padel-list', 17, 'booking'), r('booking-calendar', 18, 'booking'), r('badminton-day', 19, 'booking'),
  r('football-pitch', 20, 'booking'), r('repeat-weekly', 21, 'booking'), r('review-weekly', 22, 'booking'),
  r('booking-review', 23, 'checkout'), r('guest-details', 24, 'checkout'), r('payment-method', 25, 'checkout'), r('payment-processing', 26, 'checkout'), r('payment-failed', 27, 'checkout'),
  r('reservation-expired', 28, 'checkout'), r('booking-confirmed', 29, 'checkout'), r('entry-pass', 30, 'checkout'), r('invoice', 31, 'checkout'),
  r('my-games', 32, 'games', { tab: 'my-games' }), r('booking-details', 33, 'games'), r('reschedule-booking', 34, 'games'), r('review-changes', 35, 'games'),
  r('booking-rescheduled', 36, 'games'), r('review-cancellation', 37, 'games'), r('booking-cancelled', 38, 'games'),
  r('membership', 43, 'membership', { tab: 'membership' }), r('membership-discover', 39, 'membership', { tab: 'membership' }), r('membership-plan', 40, 'membership'),
  r('membership-checkout', 41, 'membership', { auth: true }), r('membership-activated', 42, 'membership', { auth: true }), r('membership-card', 44, 'membership', { auth: true }),
  r('membership-usage', 45, 'membership', { auth: true }), r('membership-renew', 46, 'membership', { auth: true }), r('membership-invoice', null, 'membership', { auth: true }),
  r('my-profile', 48, 'account', { tab: 'my-profile' }), r('edit-profile', 49, 'account', { auth: true }), r('change-number', 50, 'account', { auth: true }),
  r('notifications', 51, 'account'), r('notification-settings', 52, 'account', { auth: true }), r('payments', 53, 'account'), r('language-settings', 54, 'account'),
  r('privacy', 55, 'account'), r('about', 56, 'account'), r('help', 57, 'account'),
]

export const ROUTE_NAMES = ROUTES.map(item => item.name)
export const routeInfo = (name: string) => ROUTES.find(item => item.name === name)
export const isRoute = (name: string) => ROUTE_NAMES.includes(name)
export const routesIn = (area: Area) => ROUTES.filter(item => item.area === area).map(item => item.name)
// Document title key for a route, e.g. title.padel-day.
export const titleKey = (name: string) => 'title.' + name

import type { ReactNode } from 'react'
import type { Account } from '../../domain/account'
import type { Store } from '../../domain/types'
import type { Lang } from '../../i18n'

export const accountRoutes = [
  'my-profile',
  'edit-profile',
  'change-number',
  'notifications',
  'notification-settings',
  'payments',
  'language-settings',
  'privacy',
  'about',
  'help',
] as const
export type AccountRoute = (typeof accountRoutes)[number]

// Everything the account screens need from the app shell. Navigation, persistence and
// sign-in live in the shell; screens only render and call these intents.
export interface AccountContext {
  go: (route: string, replace?: boolean) => void
  back: (fallback: string) => void
  store: Store
  setStore: (update: (store: Store) => Store) => void
  account: Account
  updateAccount: (patch: Partial<Account>) => void
  signedIn: boolean
  portrait: string | null
  setPortrait: (url: string | null) => void
  setLanguage: (lang: Lang) => void
  onSignIn: () => void
  onSignOut: () => void
  onChangeNumber: (digits: string) => void
  openBooking: (ref: string, index: number, route: string) => void
  openDoc: (ref: string, index: number, route: string) => void
  openMemberInvoice: (cycleId: string) => void
  onPopup: (key: string) => void
  installApp?: () => void
  flash: string
  clearFlash: () => void
  nav: (page: string) => ReactNode
}

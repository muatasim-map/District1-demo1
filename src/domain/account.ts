// Demo account profile and preferences. Saved for the current session only (see README).
import { storage } from '../platform'

export interface NotificationPrefs {
  push: boolean
  sms: boolean
  whatsapp: boolean
  email: boolean
  confirmations: boolean
  reminders: boolean
  changes: boolean
  cancellations: boolean
  payments: boolean
  invoices: boolean
  membership: boolean
  balance: boolean
  promotions: boolean
  news: boolean
}
export interface Account {
  signedIn: boolean
  name: string
  email: string
  location: string
  phone: string // Nine national digits, e.g. 552144812.
  consent: boolean
  updates: boolean
  memberSince: number
  prefs: NotificationPrefs
}

// Defaults follow the Stitch notification settings: email and promotions start off.
export const defaultPrefs = (): NotificationPrefs => ({
  push: true,
  sms: true,
  whatsapp: true,
  email: false,
  confirmations: true,
  reminders: true,
  changes: true,
  cancellations: true,
  payments: true,
  invoices: true,
  membership: true,
  balance: true,
  promotions: false,
  news: true,
})
export const emptyAccount = (): Account => ({
  signedIn: false,
  name: '',
  email: '',
  location: 'Jubail, Saudi Arabia',
  phone: '',
  consent: false,
  updates: false,
  memberSince: 2025,
  prefs: defaultPrefs(),
})

const KEY = 'district1.account'
export const restoreAccount = (): Account => {
  const saved = storage.read<Partial<Account> | null>(KEY, null)
  return saved ? { ...emptyAccount(), ...saved, prefs: { ...defaultPrefs(), ...saved.prefs } } : emptyAccount()
}
export const saveAccount = (account: Account) => storage.write(KEY, account)
export const clearAccount = () => storage.remove(KEY)

export const isValidMobile = (digits: string) => /^5\d{8}$/.test(digits)
export const isValidEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
export const firstName = (name: string) => name.trim().split(/\s+/)[0] || ''
export const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(part => part[0])
    .join('')
    .toUpperCase()

// Language is a device preference, so it survives new sessions.
const LANG_KEY = 'district1.lang'
export const restoreLanguage = (): 'en' | 'ar' =>
  storage.read<'en' | 'ar'>(LANG_KEY, 'en', 'local') === 'ar' ? 'ar' : 'en'
export const saveLanguage = (lang: 'en' | 'ar') => storage.write(LANG_KEY, lang, 'local')

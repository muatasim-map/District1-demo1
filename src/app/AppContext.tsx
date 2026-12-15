// App shell store & navigation context: session, routing, scroll memory, auth, bookings, and PWA state.
import { createContext, useContext, useEffect, useRef, useState } from 'react'
import type { ChangeEvent, ReactNode, RefObject } from 'react'
import { I18nContext, setLang, t } from '../i18n'
import type { Lang } from '../i18n'
import { applyDirection } from '../design/web/applyTokens'
import { DOCUMENT_ROUTES, TAB_ROUTES, isRoute, routesIn, swipeParent, titleKey } from '../navigation/routes'
import { demoParam, readPhoto, releasePhoto, storage } from '../platform'
import { haptic } from '../platform/haptics'
import { usePwa } from '../pwa/usePwa'
import type { PwaState } from '../pwa/usePwa'
import { useEdgeSwipeBack } from '../pwa/useEdgeSwipeBack'
import {
  addPaidBooking,
  applyMemberRates,
  clearStore,
  cycleBalance,
  cycleOn,
  demoMembershipKind,
  emptyStore,
  hours,
  memberSummary,
  nextReference,
  restoreStore,
  saveStore,
  shortDate,
  unreadCount,
  upcomingEntries,
  withMemberSamples,
} from '../domain'
import type { CheckoutDraft, PaymentMethod, Receipt, Sport, Store } from '../domain'
import {
  clearAccount,
  emptyAccount,
  restoreAccount,
  restoreLanguage,
  saveAccount,
  saveLanguage,
} from '../domain/account'
import { PLAN } from '../domain/membership'
import type { Account } from '../domain/account'
import { spaceShort, sportName } from '../ui/labels'

export const DEMO_CODE = '482901'
export const availabilityRoute: Record<Sport, string> = {
  padel: 'padel-day',
  badminton: 'badminton-day',
  football: 'football-pitch',
}

export const onboardingRoutes = routesIn('onboarding')
export const discoverRoutes = routesIn('discover')
export const bookingRoutes = routesIn('booking')
export const checkoutRoutes = routesIn('checkout')
export const gamesRoutes = routesIn('games')
export const membershipRoutes = routesIn('membership')
export const accountRoutes = routesIn('account')
export const docRoutes = DOCUMENT_ROUTES
const popupRoutes: Record<string, string> = {
  notifications: 'notifications',
  account: 'my-profile',
  membership: 'membership',
}
export const tabRoutes = TAB_ROUTES

export type NavMotion = 'none' | 'tab' | 'forward' | 'back'
export interface ProfileDraft {
  name: string
  email: string
  consent: boolean
  updates: boolean
}

interface RestoredCheckout {
  booking: CheckoutDraft & { reference: string }
  completed: Omit<Receipt, 'reference'> | null
}

const routeFromHash = () => {
  const name = location.hash.slice(1)
  return isRoute(name) ? name : 'splash'
}

const restoreCheckout = (): RestoredCheckout | null => storage.read<RestoredCheckout | null>('district1.checkout', null)

function initialStore(restored: RestoredCheckout | null): Store {
  const store = restoreStore()
  if (
    restored?.completed &&
    restored.booking &&
    !store.bookings.some(item => item.reference === restored.booking.reference)
  ) {
    return addPaidBooking(
      store,
      restored.booking,
      { ...restored.completed, reference: restored.booking.reference },
      store.owner !== 'member'
    )
  }
  return store
}

export interface NavigationState {
  lang: Lang
  setLanguage: (next: Lang) => void
  route: string
  motion: NavMotion
  go: (name: string, replace?: boolean) => void
  back: (fallback: string) => void
  navigate: (name: string, replace?: boolean, nextMotion?: NavMotion | null) => void
  sportBack: () => void
  contentRef: RefObject<HTMLElement | null>
  swipeProgress: number
  hasNav: boolean
}

export interface SessionState {
  account: Account
  updateAccount: (patch: Partial<Account>) => void
  signedIn: boolean
  guest: boolean
  name: string
  contactAccount: { name: string; phone: string; email: string }
  phone: string
  setPhone: (value: string) => void
  code: string
  setCode: (value: string) => void
  otp: { error: string; notice: string; seconds: number }
  profile: ProfileDraft
  updateProfile: (key: keyof ProfileDraft, value: string | boolean) => void
  portrait: string | null
  setPortrait: (url: string | null) => void
  portraitError: string
  choosePortrait: (event: ChangeEvent<HTMLInputElement>) => void
  pendingPhone: string
  requestCode: (resend?: boolean) => void
  changeNumber: (digits: string) => void
  verify: () => void
  createAccount: () => void
  enterGuest: () => void
  enterMember: (target: string) => void
  signOut: () => void
}

export interface BookingsState {
  store: Store
  setStore: React.Dispatch<React.SetStateAction<Store>>
  bookingStart: { sport: Sport; court: number } | null
  bookingOrigin: string
  checkout: (CheckoutDraft & { reference: string }) | null
  completed: (Omit<Receipt, 'reference'> & { method: PaymentMethod; paidAt: string }) | null
  checkoutAttempt: number
  recovery: { time: string } | null
  setRecovery: (value: { time: string } | null) => void
  resumeCheckout: boolean
  setResumeCheckout: (value: boolean) => void
  resumeMembership: boolean
  setResumeMembership: (value: boolean) => void
  startBooking: (sport: Sport, court: number) => void
  startCheckout: (selection: CheckoutDraft) => void
  selectPaymentOutcome: () => 'success' | 'failed' | 'expired'
  onPaid: (receipt: Omit<Receipt, 'reference'> & { method: PaymentMethod; paidAt: string }) => void
  openDoc: (ref: string, index: number, target: string) => void
  openBooking: (ref: string, index: number, target: string, backTo?: string) => void
  openMemberInvoice: (cycle: string) => void
  memberTeaser: { status: 'active' | 'none' | 'expired'; left: number; total: number; queued: boolean }
  memberNote: { title: string; detail: string } | null
  memberCovers: (date: string) => boolean
  upcoming:
    { reference: string; status: string; title: string; when: string; open: (target: string) => void } | undefined
  unread: number
  toMyGames: () => void
  refundStatus: (ref: string) => void
}

export interface UiShellState {
  popup: string
  setPopup: (key: string) => void
  openPopup: (key: string) => void
  flash: string
  clearFlash: () => void
  pwa: PwaState
}

const NavigationContext = createContext<NavigationState | null>(null)
const SessionContext = createContext<SessionState | null>(null)
const BookingsContext = createContext<BookingsState | null>(null)
const UiShellContext = createContext<UiShellState | null>(null)

function useSlice<T>(ctx: React.Context<T | null>, name: string): T {
  const value = useContext(ctx)
  if (!value) throw new Error(`${name} must be used inside AppProvider`)
  return value
}

export const useNavigation = () => useSlice(NavigationContext, 'useNavigation')
export const useSession = () => useSlice(SessionContext, 'useSession')
export const useBookings = () => useSlice(BookingsContext, 'useBookings')
export const useUiShell = () => useSlice(UiShellContext, 'useUiShell')

export function AppProvider({ children }: { children: ReactNode }) {
  const [lang, setLanguageState] = useState<Lang>(restoreLanguage)
  setLang(lang)
  const [restored] = useState(restoreCheckout)
  const [route, setRoute] = useState(routeFromHash)
  const [account, setAccount] = useState(restoreAccount)
  const [phone, setPhone] = useState(account.phone)
  const [verified, setVerified] = useState(false)
  const [created, setCreated] = useState(account.signedIn)
  const [profile, setProfile] = useState<ProfileDraft>({ name: '', email: '', consent: false, updates: false })
  const [portrait, setPortrait] = useState<string | null>(null)
  const [portraitError, setPortraitError] = useState('')
  const [code, setCodeState] = useState('')
  const [otpError, setOtpError] = useState('')
  const [otpNotice, setOtpNotice] = useState('')
  const [resendAt, setResendAt] = useState(0)
  const [seconds, setSeconds] = useState(0)
  const [pendingPhone, setPendingPhone] = useState('')
  const [flash, setFlash] = useState('')
  const [popup, setPopup] = useState('')
  const [bookingStart, setBookingStart] = useState<{ sport: Sport; court: number } | null>(() =>
    restored?.booking ? { sport: restored.booking.sport, court: restored.booking.sessions[0].court } : null
  )
  const [checkout, setCheckout] = useState<(CheckoutDraft & { reference: string }) | null>(restored?.booking ?? null)
  const [completed, setCompleted] = useState<
    (Omit<Receipt, 'reference'> & { method: PaymentMethod; paidAt: string }) | null
  >(restored?.completed ?? null)
  const [resumeCheckout, setResumeCheckout] = useState(false)
  const [resumeMembership, setResumeMembership] = useState(false)
  const attemptedOutcomes = useRef(new Set<string>())
  const [recovery, setRecovery] = useState<{ time: string } | null>(null)
  const [checkoutAttempt, setCheckoutAttempt] = useState(0)
  const [bookingOrigin, setBookingOrigin] = useState(
    restored?.booking ? availabilityRoute[restored.booking.sport] : 'padel-day'
  )
  const [store, setStore] = useState(() => initialStore(restored))
  const [motion, setMotion] = useState<NavMotion>('none')

  const contentRef = useRef<HTMLElement | null>(null)
  const routeRef = useRef(route)
  const scrollPositions = useRef(new Map<string, number>())
  const pendingScroll = useRef<number | null>(null)
  const navDriven = useRef(false)
  const pwa = usePwa()

  const signedIn = account.signedIn
  const guest = !signedIn

  useEffect(() => {
    routeRef.current = route
  }, [route])

  useEffect(() => {
    saveStore(store)
  }, [store])
  useEffect(() => {
    if (account.signedIn) saveAccount(account)
  }, [account])
  useEffect(() => {
    if (checkout) storage.write('district1.checkout', { booking: checkout, completed })
    else storage.remove('district1.checkout')
  }, [checkout, completed])
  useEffect(() => {
    applyDirection(lang)
    saveLanguage(lang)
  }, [lang])

  useEffect(() => {
    const read = () => {
      const next = routeFromHash()
      const safe =
        next === 'verification' && !phone && !pendingPhone
          ? 'sign-in'
          : next === 'profile' && !verified
            ? 'sign-in'
            : next === 'welcome' && !created
              ? 'sign-in'
              : next
      if (safe !== next) history.replaceState(null, '', '#' + safe)
      const prev = routeRef.current
      if (safe !== prev) {
        if (!navDriven.current) {
          scrollPositions.current.set(prev, window.scrollY)
          setMotion(tabRoutes.has(prev) && tabRoutes.has(safe) ? 'tab' : 'back')
          pendingScroll.current = scrollPositions.current.get(safe) ?? 0
        }
        navDriven.current = false
        setRoute(safe)
      }
    }
    read()
    addEventListener('hashchange', read)
    return () => removeEventListener('hashchange', read)
  }, [phone, verified, created, pendingPhone])

  useEffect(() => {
    document.title = route === 'splash' ? t('app.place') : t('app.titleSuffix', { title: t(titleKey(route)) })
    const targetY = pendingScroll.current ?? 0
    pendingScroll.current = null
    if (targetY === 0) scrollTo(0, 0)
    else requestAnimationFrame(() => scrollTo(0, targetY))
    contentRef.current?.focus({ preventScroll: true })
  }, [route, lang])

  useEffect(() => {
    if (!resendAt || route !== 'verification') return
    const tick = () => setSeconds(Math.max(0, Math.ceil((resendAt - Date.now()) / 1000)))
    tick()
    const timer = setInterval(tick, 250)
    return () => clearInterval(timer)
  }, [resendAt, route])

  useEffect(() => () => releasePhoto(portrait), [portrait])

  const navigate = (name: string, replace = false, nextMotion: NavMotion | null = null) => {
    if (!isRoute(name) || name === route) return
    scrollPositions.current.set(route, window.scrollY)
    const isTabSwitch = tabRoutes.has(route) && tabRoutes.has(name)
    navDriven.current = true
    setMotion(nextMotion ?? (isTabSwitch ? 'tab' : 'forward'))
    pendingScroll.current = nextMotion === 'back' || tabRoutes.has(name) ? (scrollPositions.current.get(name) ?? 0) : 0
    if (replace) history.replaceState(null, '', '#' + name)
    else if (location.hash !== '#' + name) history.pushState({ from: route }, '', '#' + name)
    routeRef.current = name
    setRoute(name)
  }

  const go = (name: string, replace = false) => navigate(name, replace)

  const back = (fallback: string) => {
    const from = (history.state as { from?: string } | null)?.from
    if (from && isRoute(from) && from !== route) {
      scrollPositions.current.set(route, window.scrollY)
      navDriven.current = true
      setMotion(tabRoutes.has(route) && tabRoutes.has(from) ? 'tab' : 'back')
      pendingScroll.current = scrollPositions.current.get(from) ?? 0
      history.back()
    } else {
      navigate(fallback, true, 'back')
    }
  }

  const setLanguage = (next: Lang) => setLanguageState(next)
  const updateAccount = (patch: Partial<Account>) => setAccount(old => ({ ...old, ...patch }))
  const updateProfile = (key: keyof ProfileDraft, value: string | boolean) =>
    setProfile(old => ({ ...old, [key]: value }))
  const setCode = (value: string) => {
    setCodeState(value)
    setOtpError('')
  }

  const choosePortrait = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    const result = readPhoto(file)
    if ('error' in result) {
      setPortraitError(t('edit.photoError'))
      return
    }
    setPortraitError('')
    releasePhoto(portrait)
    setPortrait(result.url)
  }

  const resetSession = () => {
    setPortrait(null)
    setPortraitError('')
    setStore(emptyStore())
    clearStore()
    clearAccount()
    setAccount(emptyAccount())
    setResumeMembership(false)
    setBookingStart(null)
    setCheckout(null)
    setCompleted(null)
    setResumeCheckout(false)
    attemptedOutcomes.current.clear()
    setPhone('')
    setVerified(false)
    setCreated(false)
    setCodeState('')
    setOtpError('')
    setOtpNotice('')
    setResendAt(0)
    setPendingPhone('')
    setProfile({ name: '', email: '', consent: false, updates: false })
    setPopup('')
  }

  const signOut = () => {
    resetSession()
    go('sign-in', true)
  }

  const startBooking = (sport: Sport, court: number) => {
    setRecovery(null)
    setBookingStart({ sport, court })
    go(availabilityRoute[sport])
  }

  const startCheckout = (selection: CheckoutDraft) => {
    setBookingOrigin(route)
    setCheckout({
      ...selection,
      sessions: applyMemberRates(store, selection.sessions),
      reference: nextReference(store.bookings, selection.sessions.length > 1),
    })
    setCompleted(null)
    setResumeCheckout(false)
    setCheckoutAttempt(value => value + 1)
    go('booking-review')
  }

  const selectPaymentOutcome = () => {
    const outcome = demoParam('demoPayment')
    if (outcome !== 'failed' && outcome !== 'expired') return 'success'
    if (attemptedOutcomes.current.has(outcome)) return 'success'
    attemptedOutcomes.current.add(outcome)
    haptic('error')
    return outcome
  }

  const enterGuest = () => {
    updateAccount({ signedIn: false })
    go('home')
  }

  const enterMember = (target: string) => {
    const nextStore = withMemberSamples(store, resumeMembership ? 'none' : demoMembershipKind())
    setAccount(old => ({
      ...old,
      signedIn: true,
      name: profile.name.trim().replace(/\s+/g, ' '),
      email: profile.email.trim(),
      phone,
      consent: profile.consent,
      updates: profile.updates,
    }))
    setStore(nextStore)
    if (checkout && !completed)
      setCheckout(old => (old ? { ...old, sessions: applyMemberRates(nextStore, old.sessions) } : null))
    if (resumeMembership) {
      setResumeMembership(false)
      go('membership-checkout')
    } else go(target)
  }

  const requestCode = (resend = false) => {
    setCodeState('')
    setOtpError('')
    setOtpNotice(resend ? t('verify.refreshed') : '')
    setSeconds(30)
    setResendAt(Date.now() + 30_000)
    if (!resend) {
      if (!pendingPhone) {
        setVerified(false)
        setCreated(false)
      }
      go('verification')
    }
  }

  const changeNumber = (digits: string) => {
    setPendingPhone(digits)
    setCodeState('')
    setOtpError('')
    setOtpNotice('')
    setSeconds(30)
    setResendAt(Date.now() + 30_000)
    go('verification')
  }

  const verify = () => {
    if (code !== DEMO_CODE) {
      haptic('error')
      setOtpError(t('verify.mismatch', { code: DEMO_CODE }))
      return
    }
    haptic('success')
    if (pendingPhone) {
      updateAccount({ phone: pendingPhone })
      setPhone(pendingPhone)
      setPendingPhone('')
      setFlash(t('changeNumber.updated'))
      go('edit-profile', true)
      return
    }
    setVerified(true)
    go('profile')
  }

  const createAccount = () => {
    setCreated(true)
    go('welcome')
  }
  const openPopup = (key: string) => (popupRoutes[key] ? go(popupRoutes[key]) : setPopup(key))

  const member = memberSummary(store)
  const memberCovers = (date: string) => {
    const covering = signedIn ? cycleOn(member.membership, date) : null
    return Boolean(covering) && cycleBalance(store.bookings, covering).left > 0
  }
  const memberTeaser = {
    status: signedIn ? member.status : ('none' as const),
    left: member.balance.left,
    total: member.balance.total || PLAN.credits,
    queued: Boolean(member.queued),
  }
  const memberSessions = checkout ? checkout.sessions.filter(item => item.memberCycle).length : 0
  const memberNote = !signedIn
    ? null
    : memberSessions
      ? {
          title: t('checkout.member.applied'),
          detail: t(
            memberSessions < (checkout?.sessions.length ?? 0) ? 'checkout.member.partial' : 'checkout.member.all',
            {
              count: memberSessions,
            }
          ),
        }
      : member.status === 'active'
        ? { title: t('checkout.member.standard'), detail: t('checkout.member.noCredits') }
        : member.status === 'expired'
          ? { title: t('checkout.member.ended'), detail: t('checkout.member.endedDetail') }
          : null

  const openDoc = (ref: string, index: number, target: string) => {
    setStore(old => ({ ...old, doc: { ref, index } }))
    go(target)
  }
  const openBooking = (ref: string, index: number, target: string, backTo?: string) => {
    setStore(old => ({ ...old, selected: { ref, index, back: backTo } }))
    go(target)
  }
  const openMemberInvoice = (cycle: string) => {
    setStore(old => ({ ...old, memberDoc: cycle }))
    go('membership-invoice')
  }

  const onPaid = (receipt: Omit<Receipt, 'reference'> & { method: PaymentMethod; paidAt: string }) => {
    haptic('success')
    setCompleted(receipt)
    if (checkout) setStore(old => addPaidBooking(old, checkout, { ...receipt, reference: checkout.reference }, guest))
  }

  const next = upcomingEntries(store.bookings)[0]
  const upcoming = next && {
    reference: next.booking.reference,
    status: next.booking.changes.length ? t('home.statusRescheduled') : t('status.confirmed'),
    title:
      sportName(next.booking.sport) +
      ' · ' +
      spaceShort(next.session, next.booking.sport) +
      (next.booking.sessions.length > 1 ? ' · ' + t('home.weekly') : ''),
    when: shortDate(next.session.date) + ' · ' + hours(next.session),
    open: (target: string) =>
      target === 'entry-pass'
        ? openDoc(next.booking.reference, next.index, target)
        : openBooking(next.booking.reference, next.index, target),
  }

  const sportBack = () => back('sports')

  const swipeTarget = swipeParent(route, bookingOrigin)
  const swipeProgress = useEdgeSwipeBack({
    enabled: swipeTarget !== null,
    rtl: lang === 'ar',
    containerRef: contentRef,
    onBack: () => {
      if (swipeTarget) back(swipeTarget)
    },
  })
  const hasNav = TAB_ROUTES.has(route)
  const unread = unreadCount(store)
  const name = account.name || profile.name.trim()
  const contactAccount = { name: name || t('checkout.guestPlayer'), phone: account.phone, email: account.email }
  const toMyGames = () => {
    setStore(old => ({ ...old, tab: 'upcoming' }))
    go('my-games')
  }
  const refundStatus = (ref: string) => {
    const item = store.bookings.find(entry => entry.reference === ref)
    openBooking(
      ref,
      Math.max(0, item?.sessions.findIndex(session => session.status === 'cancelled') ?? 0),
      'booking-cancelled'
    )
  }

  const navigationValue: NavigationState = {
    lang,
    setLanguage,
    route,
    motion,
    go,
    back,
    navigate,
    sportBack,
    contentRef,
    swipeProgress,
    hasNav,
  }
  const sessionValue: SessionState = {
    account,
    updateAccount,
    signedIn,
    guest,
    name,
    contactAccount,
    phone,
    setPhone,
    code,
    setCode,
    otp: { error: otpError, notice: otpNotice, seconds },
    profile,
    updateProfile,
    portrait,
    setPortrait,
    portraitError,
    choosePortrait,
    pendingPhone,
    requestCode,
    changeNumber,
    verify,
    createAccount,
    enterGuest,
    enterMember,
    signOut,
  }
  const bookingsValue: BookingsState = {
    store,
    setStore,
    bookingStart,
    bookingOrigin,
    checkout,
    completed,
    checkoutAttempt,
    recovery,
    setRecovery,
    resumeCheckout,
    setResumeCheckout,
    resumeMembership,
    setResumeMembership,
    startBooking,
    startCheckout,
    selectPaymentOutcome,
    onPaid,
    openDoc,
    openBooking,
    openMemberInvoice,
    memberTeaser,
    memberNote,
    memberCovers,
    upcoming,
    unread,
    toMyGames,
    refundStatus,
  }
  const uiShellValue: UiShellState = {
    popup,
    setPopup,
    openPopup,
    flash,
    clearFlash: () => setFlash(''),
    pwa,
  }

  return (
    <NavigationContext.Provider value={navigationValue}>
      <SessionContext.Provider value={sessionValue}>
        <BookingsContext.Provider value={bookingsValue}>
          <UiShellContext.Provider value={uiShellValue}>
            <I18nContext.Provider value={{ lang, dir: lang === 'ar' ? 'rtl' : 'ltr', t, setLanguage }}>
              {children}
            </I18nContext.Provider>
          </UiShellContext.Provider>
        </BookingsContext.Provider>
      </SessionContext.Provider>
    </NavigationContext.Provider>
  )
}

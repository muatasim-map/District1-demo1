// App shell: navigation, session persistence, language and the demo account.
// Screens live in feature modules and receive state and intents from here.
import { useEffect, useRef, useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { I18nContext, setLang, t } from '../i18n'
import { applyDirection } from '../design/web/applyTokens'
import { isRoute, titleKey } from '../navigation/routes'
import { readPhoto, releasePhoto, storage } from '../platform'
import { haptic } from '../platform/haptics'
import { usePwa } from '../pwa/usePwa'
import { PwaChrome } from '../pwa/PwaChrome'
import { useEdgeSwipeBack } from '../pwa/useEdgeSwipeBack'
import {
  addPaidBooking, applyMemberRates, cycleBalance, cycleOn, demoMembershipKind, emptyStore, memberSummary, nextReference, restoreStore, saveStore,
  upcomingEntries, withMemberSamples, clearStore, unreadCount, shortDate, hours,
} from '../domain'
import { clearAccount, emptyAccount, restoreAccount, restoreLanguage, saveAccount, saveLanguage } from '../domain/account'
import { spaceShort, sportName } from '../ui/labels'
import { OnboardingScreens, Button, DEMO_CODE } from '../features/onboarding/OnboardingScreens'
import { AccountScreens, accountRoutes } from '../features/account'
import { ArenaNav, SportsScreens } from '../sports.jsx'
import { BookingScreens, availabilityRoute, bookingRoutes } from '../booking.jsx'
import { CheckoutScreens, checkoutRoutes } from '../checkout.jsx'
import { GamesScreens, gamesRoutes } from '../games.jsx'
import { MembershipScreens, membershipRoutes } from '../membership.jsx'

const onboardingRoutes = ['splash', 'language', 'your-arena', 'book-play-repeat', 'every-game-connects', 'sign-in', 'verification', 'profile', 'welcome']
const discoverRoutes = ['home', 'sports', 'football', 'padel', 'badminton']
const docRoutes = ['booking-confirmed', 'entry-pass', 'invoice']
const popupRoutes = { notifications: 'notifications', account: 'my-profile', membership: 'membership' }
const tabRoutes = new Set(['home', 'my-games', 'sports', 'membership', 'membership-discover', 'my-profile'])

function Popup({ title, children, onClose, action }) {
  const ref = useRef(null)
  useEffect(() => { ref.current.showModal() }, [])
  return <dialog ref={ref} onCancel={onClose} aria-labelledby="dialog-title">
    <h2 id="dialog-title">{title}</h2><div className="muted">{children}</div>
    {action && <Button arrow onClick={action[1]}>{action[0]}</Button>}
    <Button secondary onClick={onClose}>{t('action.close')}</Button>
  </dialog>
}

const routeFromHash = () => { const name = location.hash.slice(1); return isRoute(name) ? name : 'splash' }
const restoreCheckout = () => storage.read('district1.checkout', null)
function initialStore(restored) {
  const store = restoreStore()
  // A receipt saved before My Games existed still becomes a booking after refresh.
  if (restored?.completed && restored.booking && !store.bookings.some(item => item.reference === restored.completed.reference))
    return addPaidBooking(store, restored.booking, restored.completed, store.owner !== 'member')
  return store
}

export function App() {
  const [lang, setLanguageState] = useState(restoreLanguage)
  setLang(lang) // Module-level language for t() during this render.
  const [restored] = useState(restoreCheckout)
  const [route, setRoute] = useState(routeFromHash)
  const [account, setAccount] = useState(restoreAccount)
  const [phone, setPhone] = useState(account.phone)
  const [verified, setVerified] = useState(false)
  const [created, setCreated] = useState(account.signedIn)
  const [profile, setProfile] = useState({ name: '', email: '', consent: false, updates: false })
  const [portrait, setPortrait] = useState(null)
  const [portraitError, setPortraitError] = useState('')
  const [code, setCode] = useState('')
  const [otpError, setOtpError] = useState('')
  const [otpNotice, setOtpNotice] = useState('')
  const [resendAt, setResendAt] = useState(0)
  const [seconds, setSeconds] = useState(0)
  const [pendingPhone, setPendingPhone] = useState('')
  const [flash, setFlash] = useState('')
  const [popup, setPopup] = useState('')
  const [bookingStart, setBookingStart] = useState(() => restored?.booking ? { sport: restored.booking.sport, court: restored.booking.sessions[0].court } : null)
  const [checkout, setCheckout] = useState(restored?.booking ?? null)
  const [completed, setCompleted] = useState(restored?.completed ?? null)
  const [resumeCheckout, setResumeCheckout] = useState(false)
  const [resumeMembership, setResumeMembership] = useState(false)
  const attemptedOutcomes = useRef(new Set())
  const [recovery, setRecovery] = useState(null)
  const [checkoutAttempt, setCheckoutAttempt] = useState(0)
  const [bookingOrigin, setBookingOrigin] = useState(restored?.booking ? availabilityRoute[restored.booking.sport] : 'padel-day')
  const [store, setStore] = useState(() => initialStore(restored))
  const [motion, setMotion] = useState('none')
  const content = useRef(null)
  const routeRef = useRef(route)
  routeRef.current = route
  const scrollPositions = useRef(new Map())
  const pendingScroll = useRef(null)
  const navDriven = useRef(false)
  const pwa = usePwa()
  const signedIn = account.signedIn
  const guest = !signedIn

  useEffect(() => { saveStore(store) }, [store])
  useEffect(() => { if (account.signedIn) saveAccount(account) }, [account])
  useEffect(() => { checkout ? storage.write('district1.checkout', { booking: checkout, completed }) : storage.remove('district1.checkout') }, [checkout, completed])
  useEffect(() => { applyDirection(lang); saveLanguage(lang) }, [lang])

  // Onboarding steps need the previous step; deep links fall back to sign-in.
  useEffect(() => {
    const read = () => {
      const next = routeFromHash()
      const safe = next === 'verification' && !phone && !pendingPhone ? 'sign-in' : next === 'profile' && !verified ? 'sign-in' : next === 'welcome' && !created ? 'sign-in' : next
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
    content.current?.focus({ preventScroll: true })
  }, [route, lang])
  useEffect(() => {
    if (!resendAt || route !== 'verification') return
    const tick = () => setSeconds(Math.max(0, Math.ceil((resendAt - Date.now()) / 1000)))
    tick()
    const timer = setInterval(tick, 250)
    return () => clearInterval(timer)
  }, [resendAt, route])
  useEffect(() => () => releasePhoto(portrait), [portrait])

  const navigate = (name, replace = false, nextMotion = null) => {
    if (!isRoute(name) || name === route) return
    scrollPositions.current.set(route, window.scrollY)
    const isTabSwitch = tabRoutes.has(route) && tabRoutes.has(name)
    navDriven.current = true
    setMotion(nextMotion ?? (isTabSwitch ? 'tab' : 'forward'))
    pendingScroll.current = nextMotion === 'back' || tabRoutes.has(name) ? (scrollPositions.current.get(name) ?? 0) : 0
    if (replace) history.replaceState(null, '', '#' + name)
    else if (location.hash !== '#' + name) history.pushState({ from: route }, '', '#' + name)
    setRoute(name)
  }
  const go = (name, replace = false) => navigate(name, replace)
  // Return to where the user came from when that is known; otherwise to a sensible parent.
  const back = fallback => {
    const from = history.state?.from
    if (from && isRoute(from) && from !== route) {
      scrollPositions.current.set(route, window.scrollY)
      navDriven.current = true
      setMotion(tabRoutes.has(route) && tabRoutes.has(from) ? 'tab' : 'back')
      pendingScroll.current = scrollPositions.current.get(from) ?? 0
      history.back()
    } else navigate(fallback, true, 'back')
  }
  const setLanguage = next => setLanguageState(next)
  const updateAccount = patch => setAccount(old => ({ ...old, ...patch }))

  const choosePortrait = event => {
    const file = event.target.files?.[0]
    if (!file) return
    const result = readPhoto(file)
    if (result.error) { setPortraitError(t('edit.photoError')); return }
    setPortraitError(''); releasePhoto(portrait); setPortrait(result.url)
  }
  const resetSession = () => {
    setPortrait(null); setPortraitError('')
    setStore(emptyStore()); clearStore(); clearAccount(); setAccount(emptyAccount())
    setResumeMembership(false); setBookingStart(null); setCheckout(null); setCompleted(null); setResumeCheckout(false); attemptedOutcomes.current.clear()
    setPhone(''); setVerified(false); setCreated(false); setCode(''); setOtpError(''); setOtpNotice(''); setResendAt(0); setPendingPhone('')
    setProfile({ name: '', email: '', consent: false, updates: false }); setPopup('')
  }
  const signOut = () => { resetSession(); go('sign-in', true) }

  const startBooking = (sport, court) => { setRecovery(null); setBookingStart({ sport, court }); go(availabilityRoute[sport]) }
  const startCheckout = selection => {
    setBookingOrigin(route); setCheckout({ ...selection, sessions: applyMemberRates(store, selection.sessions), reference: nextReference(store.bookings, selection.sessions.length > 1) }); setCompleted(null); setResumeCheckout(false)
    setCheckoutAttempt(value => value + 1); go('booking-review')
  }
  const selectPaymentOutcome = () => {
    const outcome = new URLSearchParams(location.search).get('demoPayment')
    if (!['failed', 'expired'].includes(outcome) || attemptedOutcomes.current.has(outcome)) return 'success'
    attemptedOutcomes.current.add(outcome)
    haptic('error')
    return outcome
  }
  const enterGuest = () => { updateAccount({ signedIn: false }); go('home') }
  const enterMember = target => {
    // Signing in from the membership flow starts without a plan so Arena Pro can be bought.
    const nextStore = withMemberSamples(store, resumeMembership ? 'none' : demoMembershipKind())
    setAccount(old => ({ ...old, signedIn: true, name: profile.name.trim().replace(/\s+/g, ' '), email: profile.email.trim(), phone, consent: profile.consent, updates: profile.updates }))
    setStore(nextStore)
    if (checkout && !completed) setCheckout(old => ({ ...old, sessions: applyMemberRates(nextStore, old.sessions) }))
    if (resumeMembership) { setResumeMembership(false); go('membership-checkout') } else go(target)
  }
  const requestCode = (resend = false) => {
    setCode(''); setOtpError(''); setOtpNotice(resend ? t('verify.refreshed') : '')
    setSeconds(30); setResendAt(Date.now() + 30_000)
    if (!resend) { if (!pendingPhone) { setVerified(false); setCreated(false) } go('verification') }
  }
  const changeNumber = digits => {
    setPendingPhone(digits); setCode(''); setOtpError(''); setOtpNotice(''); setSeconds(30); setResendAt(Date.now() + 30_000); go('verification')
  }
  const verify = () => {
    if (code !== DEMO_CODE) { haptic('error'); setOtpError(t('verify.mismatch', { code: DEMO_CODE })); return }
    haptic('success')
    if (pendingPhone) { updateAccount({ phone: pendingPhone }); setPhone(pendingPhone); setPendingPhone(''); setFlash(t('changeNumber.updated')); go('edit-profile', true); return }
    setVerified(true); go('profile')
  }
  const createAccount = () => { setCreated(true); go('welcome') }

  const openPopup = key => popupRoutes[key] ? go(popupRoutes[key]) : setPopup(key)
  const member = memberSummary(store)
  const memberCovers = date => { const covering = signedIn && cycleOn(member.membership, date); return Boolean(covering) && cycleBalance(store.bookings, covering).left > 0 }
  const memberTeaser = { status: signedIn ? member.status : 'none', left: member.balance.left, total: member.balance.total || 10, queued: Boolean(member.queued) }
  const memberSessions = checkout ? checkout.sessions.filter(item => item.memberCycle).length : 0
  const memberNote = !signedIn ? null : memberSessions ? { title: t('checkout.member.applied'), detail: t(memberSessions < checkout.sessions.length ? 'checkout.member.partial' : 'checkout.member.all', { count: memberSessions }) }
    : member.status === 'active' ? { title: t('checkout.member.standard'), detail: t('checkout.member.noCredits') }
    : member.status === 'expired' ? { title: t('checkout.member.ended'), detail: t('checkout.member.endedDetail') } : null
  const openDoc = (ref, index, target) => { setStore(old => ({ ...old, doc: { ref, index } })); go(target) }
  const openBooking = (ref, index, target, backTo) => { setStore(old => ({ ...old, selected: { ref, index, back: backTo } })); go(target) }
  const onPaid = receipt => { haptic('success'); setCompleted(receipt); setStore(old => addPaidBooking(old, checkout, receipt, guest)) }
  const next = upcomingEntries(store.bookings)[0]
  const upcoming = next && {
    reference: next.booking.reference, status: next.booking.changes.length ? t('home.statusRescheduled') : t('status.confirmed'),
    title: sportName(next.booking.sport) + ' · ' + spaceShort(next.session, next.booking.sport) + (next.booking.sessions.length > 1 ? ' · ' + t('home.weekly') : ''),
    when: shortDate(next.session.date) + ' · ' + hours(next.session),
    open: target => target === 'entry-pass' ? openDoc(next.booking.reference, next.index, target) : openBooking(next.booking.reference, next.index, target),
  }
  const sportBack = () => { if (['home', 'sports'].includes(history.state?.from)) back('sports'); else navigate('sports', false, 'back') }
  const unread = unreadCount(store)
  const nav = page => <ArenaNav page={page} go={go}/>
  const name = account.name || profile.name.trim()
  const contactAccount = { name: name || t('checkout.guestPlayer'), phone: account.phone, email: account.email }

  const swipeBack = () => {
    if (['football', 'padel', 'badminton'].includes(route)) { sportBack(); return }
    if (['padel-day', 'padel-week', 'padel-list'].includes(route)) { back('padel'); return }
    if (route === 'badminton-day') { back('badminton'); return }
    if (route === 'football-pitch') { back('football'); return }
    if (['repeat-weekly', 'review-weekly'].includes(route)) { back('padel-day'); return }
    if (route === 'booking-review') { back(bookingOrigin); return }
    if (['guest-details', 'payment-method', 'payment-failed', 'reservation-expired'].includes(route)) { back('booking-review'); return }
    if (['booking-confirmed', 'entry-pass', 'invoice'].includes(route)) { back('my-games'); return }
    if (gamesRoutes.includes(route) && route !== 'my-games') { back('my-games'); return }
    if (membershipRoutes.includes(route) && !tabRoutes.has(route)) { back('membership'); return }
    if (accountRoutes.includes(route) && route !== 'my-profile') { back('my-profile'); return }
  }
  const canEdgeSwipe = !onboardingRoutes.includes(route) && !tabRoutes.has(route) && route !== 'payment-processing'
  const swipeProgress = useEdgeSwipeBack({ enabled: canEdgeSwipe, rtl: lang === 'ar', containerRef: content, onBack: swipeBack })
  const hasNav = tabRoutes.has(route)

  let view = null
  if (onboardingRoutes.includes(route)) view = <OnboardingScreens route={route} go={go} lang={lang} setLanguage={setLanguage}
    phone={phone} setPhone={setPhone} code={code} setCode={value => { setCode(value); setOtpError('') }} otp={{ error: otpError, notice: otpNotice, seconds }}
    profile={profile} update={(key, value) => setProfile(old => ({ ...old, [key]: value }))} portrait={portrait} portraitError={portraitError} choosePortrait={choosePortrait}
    changingNumber={pendingPhone} onRequestCode={requestCode} onVerify={verify} onCreate={createAccount} onGuest={enterGuest} onEnter={enterMember} onPopup={setPopup}/>
  if (discoverRoutes.includes(route)) view = <SportsScreens page={route} go={go} onBack={sportBack} onOpen={openPopup} member={memberTeaser} unread={unread}
    onAvailability={startBooking} resumeCheckout={resumeCheckout && checkout ? () => { setResumeCheckout(false); go('booking-review') } : null}
    upcoming={upcoming} guest={guest} name={name} portrait={portrait} pwa={pwa}/>

  const isCheckout = checkoutRoutes.includes(route)
  const isGames = gamesRoutes.includes(route)
  const isMembership = membershipRoutes.includes(route)
  const isAccount = accountRoutes.includes(route)
  const isDoc = docRoutes.includes(route)
  const isBooking = bookingRoutes.includes(route) || isCheckout
  const docBooking = store.doc ? store.bookings.find(item => item.reference === store.doc.ref) : null
  const shownCheckout = isDoc ? docBooking : checkout
  if (isBooking) view = <>
    {(checkout || !isCheckout) && <div hidden={isCheckout}><BookingScreens route={isCheckout ? bookingOrigin : route} go={go} start={bookingStart}
      member={memberCovers} onCheckout={startCheckout} recovery={recovery} seriesRef={nextReference(store.bookings, true)}/></div>}
    {isCheckout && !shownCheckout && <section className="page checkout-empty"><h1>{t('checkout.empty.title')}</h1><p className="muted">{isDoc ? t('checkout.empty.doc') : t('checkout.empty.detail')}</p>{isDoc && <Button arrow onClick={() => go('my-games')}>{t('checkout.empty.games')}</Button>}<Button secondary={isDoc} arrow={!isDoc} onClick={() => go('sports')}>{t('title.sports')}</Button></section>}
  </>
  if (isGames) view = <GamesScreens route={route} go={go} store={store} setStore={setStore} onOpen={openPopup} openDoc={openDoc} unread={unread}/>
  if (isMembership) view = <MembershipScreens route={route} go={go} store={store} setStore={setStore} signedIn={signedIn} name={name || t('profile.guestName')} phone={account.phone}
    onOpen={openPopup} onSignIn={() => { setResumeMembership(true); go('sign-in') }} unread={unread}
    openBooking={(ref, index, backTo) => openBooking(ref, index, 'booking-details', backTo)}/>
  if (isAccount) view = <AccountScreens route={route} ctx={{
    go, back, store, setStore, account, updateAccount, signedIn, portrait, setPortrait, setLanguage,
    onSignIn: () => go('sign-in'), onSignOut: signOut, onChangeNumber: changeNumber,
    openBooking: (ref, index, target) => openBooking(ref, index, target), openDoc,
    openMemberInvoice: cycle => { setStore(old => ({ ...old, memberDoc: cycle })); go('membership-invoice') },
    onPopup: setPopup, installApp: pwa.canInstall ? () => void pwa.promptInstall() : undefined, flash, clearFlash: () => setFlash(''), nav,
  }}/>

  const activeCheckout = isCheckout ? shownCheckout : null
  const toMyGames = () => { setStore(old => ({ ...old, tab: 'upcoming' })); go('my-games') }
  const refundStatus = ref => { const item = store.bookings.find(entry => entry.reference === ref); openBooking(ref, Math.max(0, item?.sessions.findIndex(session => session.status === 'cancelled') ?? 0), 'booking-cancelled') }
  const dialog = popup === 'share' ? [t('popup.share.title'), location.href] : popup ? [t(`popup.${popup}.title`), t(`popup.${popup}.body`)] : null

  return <I18nContext.Provider value={{ lang, dir: lang === 'ar' ? 'rtl' : 'ltr', t, setLanguage }}>
    <main className="app-shell" ref={content} tabIndex={-1} aria-label={t(titleKey(route))}>
      <div className={'screen motion-' + motion} key={isBooking ? 'booking' : route + lang} hidden={Boolean(activeCheckout)}>{view}</div>
      {checkout && <div hidden={!isCheckout || isDoc} className={'screen motion-' + motion}><CheckoutScreens key={checkoutAttempt} route={isDoc ? 'none' : route} go={go}
        booking={checkout} guest={guest} account={contactAccount}
        returnToAvailability={time => { if (typeof time === 'string') setRecovery({ time }); navigate(bookingOrigin, false, 'back') }}
        onTerms={setPopup} onSignIn={() => { setResumeCheckout(true); go('sign-in') }} onPaid={onPaid}
        selectPaymentOutcome={selectPaymentOutcome} receipt={completed} onMyGames={toMyGames} memberNote={memberNote}/></div>}
      {isDoc && docBooking && <div className={'screen motion-' + motion}><CheckoutScreens key={'doc-' + docBooking.reference + '-' + store.doc.index} route={route} go={go}
        booking={docBooking} guest={docBooking.guest} account={contactAccount}
        returnToAvailability={() => back('my-games')} onTerms={setPopup} onSignIn={() => go('sign-in')} onPaid={() => {}}
        selectPaymentOutcome={() => 'success'} receipt={{ method: docBooking.method, paidAt: docBooking.paidAt }} passStart={store.doc.index}
        onBookingStatus={refundStatus} onMyGames={toMyGames}/></div>}
      {swipeProgress > 0.08 && <span className="pwa-edge-indicator" aria-hidden="true" style={{ opacity: Math.min(1, swipeProgress * 1.2), transform: `translateY(-50%) scale(${0.75 + swipeProgress * 0.25})` }}><ArrowLeft size={17} className="ds-dir"/></span>}
      <PwaChrome pwa={pwa} hasNav={hasNav}/>
      {dialog && <Popup title={dialog[0]} onClose={() => setPopup('')} action={popup === 'multiVisit' || popup === 'corporate' ? [t('popup.exploreArenaPro'), () => { setPopup(''); go('membership-plan') }] : null}>{dialog[1]}</Popup>}
    </main>
  </I18nContext.Provider>
}

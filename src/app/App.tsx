// App shell: lazy feature loading, modal popups, edge-swipe indicator, and PWA chrome.
import { Suspense, lazy, useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { ArrowLeft } from 'lucide-react'
import { t } from '../i18n'
import { titleKey } from '../navigation/routes'
import { nextReference } from '../domain'
import { PwaChrome } from '../pwa/PwaChrome'
import { Button } from '../ui/kit'
import { ArenaNav } from '../ui/ArenaNav'
import type { AccountContext, AccountRoute } from '../features/account'
import {
  AppProvider,
  accountRoutes,
  bookingRoutes,
  checkoutRoutes,
  discoverRoutes,
  docRoutes,
  gamesRoutes,
  membershipRoutes,
  onboardingRoutes,
  useBookings,
  useNavigation,
  useSession,
  useUiShell,
} from './AppContext'

const OnboardingScreens = lazy(() =>
  import('../features/onboarding/OnboardingScreens').then(m => ({ default: m.OnboardingScreens }))
)
const SportsScreens = lazy(() => import('../features/sports').then(m => ({ default: m.SportsScreens })))
const BookingScreens = lazy(() => import('../features/booking').then(m => ({ default: m.BookingScreens })))
const CheckoutFlow = lazy(() => import('../features/checkout').then(m => ({ default: m.CheckoutFlow })))
const BookingDocuments = lazy(() => import('../features/checkout').then(m => ({ default: m.BookingDocuments })))
const GamesScreens = lazy(() => import('../features/games').then(m => ({ default: m.GamesScreens })))
const MembershipScreens = lazy(() => import('../features/membership').then(m => ({ default: m.MembershipScreens })))
const AccountScreens = lazy(() => import('../features/account').then(m => ({ default: m.AccountScreens })))

function Popup({
  title,
  children,
  onClose,
  action,
}: {
  title: string
  children: ReactNode
  onClose: () => void
  action: [string, () => void] | null
}) {
  const ref = useRef<HTMLDialogElement | null>(null)
  useEffect(() => {
    ref.current?.showModal()
  }, [])
  return (
    <dialog ref={ref} onCancel={onClose} aria-labelledby="dialog-title">
      <h2 id="dialog-title">{title}</h2>
      <div className="muted">{children}</div>
      {action && (
        <Button arrow onClick={action[1]}>
          {action[0]}
        </Button>
      )}
      <Button secondary onClick={onClose}>
        {t('action.close')}
      </Button>
    </dialog>
  )
}

function RouteFallback() {
  return <section className="page" aria-busy="true" />
}

function AppShell() {
  const navState = useNavigation()
  const session = useSession()
  const bookings = useBookings()
  const ui = useUiShell()

  const { lang, setLanguage, route, motion, go, back, navigate, sportBack, contentRef, swipeProgress, hasNav } =
    navState
  const { store, setStore, checkout, completed, bookingOrigin } = bookings
  const nav = (page: string) => <ArenaNav page={page} go={go} />

  const isCheckout = checkoutRoutes.includes(route)
  const isGames = gamesRoutes.includes(route)
  const isMembership = membershipRoutes.includes(route)
  const isAccount = accountRoutes.includes(route)
  const isDoc = (docRoutes as readonly string[]).includes(route)
  const isBooking = bookingRoutes.includes(route) || isCheckout
  const docBooking = store.doc ? (store.bookings.find(item => item.reference === store.doc!.ref) ?? null) : null
  const shownCheckout = isDoc ? docBooking || (completed ? checkout : null) : checkout
  const activeCheckout = isCheckout ? shownCheckout : null

  let view: ReactNode = null
  if (onboardingRoutes.includes(route)) {
    view = (
      <OnboardingScreens
        route={route}
        go={go}
        lang={lang}
        setLanguage={setLanguage}
        phone={session.phone}
        setPhone={session.setPhone}
        code={session.code}
        setCode={session.setCode}
        otp={session.otp}
        profile={session.profile}
        update={session.updateProfile}
        portrait={session.portrait}
        portraitError={session.portraitError}
        choosePortrait={session.choosePortrait}
        changingNumber={session.pendingPhone}
        onRequestCode={session.requestCode}
        onVerify={session.verify}
        onCreate={session.createAccount}
        onGuest={session.enterGuest}
        onEnter={session.enterMember}
        onPopup={ui.setPopup}
      />
    )
  }
  if (discoverRoutes.includes(route)) {
    view = (
      <SportsScreens
        page={route}
        go={go}
        onBack={sportBack}
        onOpen={ui.openPopup}
        member={bookings.memberTeaser}
        unread={bookings.unread}
        onAvailability={bookings.startBooking}
        resumeCheckout={
          bookings.resumeCheckout && checkout
            ? () => {
                bookings.setResumeCheckout(false)
                go('booking-review')
              }
            : null
        }
        upcoming={bookings.upcoming}
        guest={session.guest}
        name={session.name}
        portrait={session.portrait}
        pwa={ui.pwa}
      />
    )
  }
  if (isBooking) {
    view = (
      <>
        {(checkout || !isCheckout) && (
          <div hidden={isCheckout}>
            <BookingScreens
              route={isCheckout ? bookingOrigin : route}
              go={go}
              start={bookings.bookingStart}
              member={bookings.memberCovers}
              onCheckout={bookings.startCheckout}
              recovery={bookings.recovery}
              seriesRef={nextReference(store.bookings, true)}
            />
          </div>
        )}
        {isCheckout && !shownCheckout && (
          <section className="page checkout-empty">
            <h1>{t('checkout.empty.title')}</h1>
            <p className="muted">{isDoc ? t('checkout.empty.doc') : t('checkout.empty.detail')}</p>
            {isDoc && (
              <Button arrow onClick={() => go('my-games')}>
                {t('checkout.empty.games')}
              </Button>
            )}
            <Button secondary={isDoc} arrow={!isDoc} onClick={() => go('sports')}>
              {t('title.sports')}
            </Button>
          </section>
        )}
      </>
    )
  }
  if (isGames) {
    view = (
      <GamesScreens
        route={route}
        go={go}
        store={store}
        setStore={setStore}
        onOpen={ui.openPopup}
        openDoc={bookings.openDoc}
        unread={bookings.unread}
      />
    )
  }
  if (isMembership) {
    view = (
      <MembershipScreens
        route={route}
        go={go}
        store={store}
        setStore={setStore}
        signedIn={session.signedIn}
        name={session.name || t('profile.guestName')}
        phone={session.account.phone}
        onOpen={ui.openPopup}
        onSignIn={() => {
          bookings.setResumeMembership(true)
          go('sign-in')
        }}
        unread={bookings.unread}
        openBooking={(ref, index, backTo) => bookings.openBooking(ref, index, 'booking-details', backTo)}
      />
    )
  }
  if (isAccount) {
    const ctx: AccountContext = {
      go,
      back,
      store,
      setStore,
      account: session.account,
      updateAccount: session.updateAccount,
      signedIn: session.signedIn,
      portrait: session.portrait,
      setPortrait: session.setPortrait,
      setLanguage,
      onSignIn: () => go('sign-in'),
      onSignOut: session.signOut,
      onChangeNumber: session.changeNumber,
      openBooking: (ref, index, target) => bookings.openBooking(ref, index, target),
      openDoc: bookings.openDoc,
      openMemberInvoice: bookings.openMemberInvoice,
      onPopup: ui.setPopup,
      installApp: ui.pwa.canInstall ? () => void ui.pwa.promptInstall() : undefined,
      flash: ui.flash,
      clearFlash: ui.clearFlash,
      nav,
    }
    view = <AccountScreens route={route as AccountRoute} ctx={ctx} />
  }

  const dialog =
    ui.popup === 'share'
      ? [t('popup.share.title'), location.href]
      : ui.popup
        ? [t(`popup.${ui.popup}.title`), t(`popup.${ui.popup}.body`)]
        : null

  return (
    <main className="app-shell" ref={contentRef} tabIndex={-1} aria-label={t(titleKey(route))}>
      <div
        className={'screen motion-' + motion}
        key={isBooking ? 'booking' : route + lang}
        hidden={Boolean(activeCheckout)}
      >
        <Suspense fallback={<RouteFallback />}>{view}</Suspense>
      </div>
      {checkout && !isDoc && (
        <div hidden={!isCheckout} className={'screen motion-' + motion}>
          <Suspense fallback={<RouteFallback />}>
            <CheckoutFlow
              key={bookings.checkoutAttempt}
              route={route}
              go={go}
              booking={checkout}
              guest={session.guest}
              account={session.contactAccount}
              returnToAvailability={time => {
                if (typeof time === 'string') bookings.setRecovery({ time })
                navigate(bookingOrigin, false, 'back')
              }}
              onTerms={ui.setPopup}
              onSignIn={() => {
                bookings.setResumeCheckout(true)
                go('sign-in')
              }}
              onPaid={bookings.onPaid}
              selectPaymentOutcome={bookings.selectPaymentOutcome}
              receipt={completed}
              memberNote={bookings.memberNote}
            />
          </Suspense>
        </div>
      )}
      {isDoc && shownCheckout && (
        <div className={'screen motion-' + motion}>
          <Suspense fallback={<RouteFallback />}>
            <BookingDocuments
              key={'doc-' + (shownCheckout.reference || 'fresh') + '-' + (docBooking ? (store.doc?.index ?? 0) : 0)}
              route={route}
              go={go}
              booking={shownCheckout}
              guest={docBooking ? docBooking.guest : session.guest}
              account={session.contactAccount}
              passStart={docBooking ? (store.doc?.index ?? 0) : 0}
              onBookingStatus={bookings.refundStatus}
              onMyGames={bookings.toMyGames}
              receipt={docBooking ? { method: docBooking.method, paidAt: docBooking.paidAt } : completed}
            />
          </Suspense>
        </div>
      )}
      {swipeProgress > 0.08 && (
        <span
          className="pwa-edge-indicator"
          aria-hidden="true"
          style={{
            opacity: Math.min(1, swipeProgress * 1.2),
            transform: `translateY(-50%) scale(${0.75 + swipeProgress * 0.25})`,
          }}
        >
          <ArrowLeft size={17} className="ds-dir" />
        </span>
      )}
      <PwaChrome pwa={ui.pwa} hasNav={hasNav} />
      {dialog && (
        <Popup
          title={dialog[0]}
          onClose={() => ui.setPopup('')}
          action={
            ui.popup === 'multiVisit' || ui.popup === 'corporate'
              ? [
                  t('popup.exploreArenaPro'),
                  () => {
                    ui.setPopup('')
                    go('membership-plan')
                  },
                ]
              : null
          }
        >
          {dialog[1]}
        </Popup>
      )}
    </main>
  )
}

export function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  )
}

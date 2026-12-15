import type { Dispatch, SetStateAction } from 'react'
import { t } from '../../i18n'
import { backTarget } from '../../navigation/routes'
import { firstName } from '../../domain/account'
import { maskedPhone } from '../../domain/format'
import { memberSummary } from '../../domain/membership'
import type { Store } from '../../domain'
import { Missing, membershipRoutes } from './MembershipArt'
import { Discovery, PlanDetails } from './DiscoverPlanScreens'
import { Activated, Checkout, Expired, Renew } from './MembershipCheckoutScreens'
import { Invoice, MemberCard, MyMembership, Usage } from './MyMembershipScreens'
import '../../membership.css'

export { membershipRoutes }

/* ---------- Router ---------- */
export function MembershipScreens({
  route,
  go,
  store,
  setStore,
  signedIn,
  name,
  phone,
  onOpen,
  onSignIn,
  openBooking,
  unread = 0,
}: {
  route: string
  go: (name: string, replace?: boolean) => void
  store: Store
  setStore: Dispatch<SetStateAction<Store>>
  signedIn: boolean
  name: string
  phone: string
  onOpen: (name: string) => void
  onSignIn: () => void
  openBooking: (ref: string, index: number, back?: string) => void
  unread?: number
}) {
  const info = memberSummary(store)
  const fullName = (name || '').trim()
  const first = firstName(fullName) || fullName
  const openInvoice = (id: string) => {
    setStore(old => ({ ...old, memberDoc: id }))
    go('membership-invoice')
  }
  // Discovery leads to the plan; the plan's CTA signs guests in first and sends existing members to renewal.
  const getPlan = () => go('membership-plan')
  const planCta = () => (!signedIn ? onSignIn() : info.membership ? go('membership-renew') : go('membership-checkout'))
  const ctaLabel = signedIn && info.membership ? t('ms.plan.renew') : t('ms.plan.get')
  const planBack = () => go(backTarget('membership-plan', 'membership'))
  const masked = maskedPhone(phone)

  if (route === 'membership') {
    if (!signedIn || info.status === 'none') return <Discovery {...{ go, onOpen, getPlan }} />
    if (info.status === 'expired') return <Expired {...{ go, info }} name={first} />
    return <MyMembership {...{ go, onOpen, info, openInvoice, unread }} name={first} />
  }
  if (route === 'membership-discover') return <Discovery {...{ go, onOpen, getPlan }} />
  if (route === 'membership-plan') return <PlanDetails back={planBack} getPlan={planCta} ctaLabel={ctaLabel} />
  if (!signedIn)
    return (
      <Missing
        go={go}
        title={t('ms.arenaPro')}
        detail={t('ms.missing.signIn')}
        action={t('action.signIn')}
        to="sign-in"
      />
    )
  if (route === 'membership-checkout')
    return info.membership ? (
      <Renew {...{ go, setStore, info, openInvoice }} />
    ) : (
      <Checkout {...{ go, setStore }} name={first} />
    )
  if (route === 'membership-activated') return <Activated {...{ go, info, store, openInvoice }} name={first} />
  if (route === 'membership-card') return <MemberCard {...{ go, info }} name={first} />
  if (route === 'membership-usage')
    return <Usage {...{ go, info, store }} openBooking={(ref, index) => openBooking(ref, index, 'membership-usage')} />
  if (route === 'membership-renew') return <Renew {...{ go, setStore, info, openInvoice }} />
  return <Invoice {...{ go, info, store }} phone={masked} name={fullName} />
}

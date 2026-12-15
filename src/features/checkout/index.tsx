// Screens 23–31 router: delegates pre-pay flow to CheckoutFlow and post-pay receipts to BookingDocuments.
import type { Change, CheckoutDraft, Contact, PaymentMethod, Receipt, Refund } from '../../domain'
import { DOCUMENT_ROUTES, routesIn } from '../../navigation/routes'
import { CheckoutFlow } from './CheckoutFlow'
import { BookingDocuments } from './BookingDocuments'
import '../../checkout.css'

export { CheckoutFlow, BookingDocuments }

export const checkoutRoutes = routesIn('checkout')
export const documentRoutes = DOCUMENT_ROUTES

export type CheckoutBooking = CheckoutDraft & {
  reference?: string
  method?: PaymentMethod
  paidAt?: string
  refunds?: Refund[]
  changes?: Change[]
  contact?: Contact | null
  alternatives?: { time: string; rate: number }[]
}

export function CheckoutScreens({
  route,
  go,
  booking,
  guest,
  account,
  returnToAvailability,
  onTerms,
  onSignIn,
  onPaid,
  selectPaymentOutcome,
  receipt,
  passStart = 0,
  onBookingStatus,
  onMyGames,
  memberNote,
}: {
  route: string
  go: (name: string, replace?: boolean) => void
  booking: CheckoutBooking
  guest: boolean
  account: Contact
  returnToAvailability: (time?: string) => void
  onTerms: (key: string) => void
  onSignIn: () => void
  onPaid: (receipt: Omit<Receipt, 'reference'> & { method: PaymentMethod; paidAt: string }) => void
  selectPaymentOutcome: () => 'success' | 'failed' | 'expired'
  receipt?: (Partial<Receipt> & { method?: PaymentMethod; paidAt?: string }) | null
  passStart?: number
  onBookingStatus?: (ref: string) => void
  onMyGames: () => void
  memberNote?: { title: string; detail: string } | null
}) {
  if (!checkoutRoutes.includes(route)) return null
  if ((documentRoutes as readonly string[]).includes(route)) {
    return (
      <BookingDocuments
        route={route}
        go={go}
        booking={booking}
        guest={guest}
        account={account}
        passStart={passStart}
        onBookingStatus={onBookingStatus}
        onMyGames={onMyGames}
        receipt={receipt}
      />
    )
  }
  return (
    <CheckoutFlow
      route={route}
      go={go}
      booking={booking}
      guest={guest}
      account={account}
      returnToAvailability={returnToAvailability}
      onTerms={onTerms}
      onSignIn={onSignIn}
      onPaid={onPaid}
      selectPaymentOutcome={selectPaymentOutcome}
      receipt={receipt}
      memberNote={memberNote}
    />
  )
}

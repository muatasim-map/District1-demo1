// Screens 23–31: review, guest details, payment states, confirmation, entry pass and invoice.
export const checkout = {
  checkout: {
    guestPlayer: 'Guest player',
    empty: { title: 'Choose a booking', detail: 'Select a court and time to start checkout.', doc: 'Open a booking from My Games to view its pass or invoice.', games: 'Go to My Games' },
    methodDetail: { apple: 'Express checkout on this device', mada: '•••• 4918 · Exp 06/28', visa: '•••• 8821 · Exp 09/28', mastercard: '•••• 3044 · Exp 11/27', 'demo-card': 'Sample card · •••• 4242' },
    member: {
      applied: 'Arena Pro · Member rate applied', all: { one: '{count} member session used · 15% off this booking.', other: '{count} member sessions used · 15% off this booking.' },
      partial: { one: '{count} member session used · 15% off until credits run out.', other: '{count} member sessions used · 15% off until credits run out.' },
      standard: 'Arena Pro · Standard rate', noCredits: 'No member sessions left for these dates. Renew from My Membership.',
      ended: 'Arena Pro · Membership ended', endedDetail: 'Standard rate applies. Renew to get 15% off.',
    },
    card: { weekly: '{count} weekly sessions', duration: 'Duration', guestRate: 'Guest Rate' },
    money: { standard: 'Standard rate', member: 'Arena Pro · Member rate −15%', net: 'Court reservation (excl. VAT)', vat: 'VAT (15%)', total: 'Total' },
    review: {
      title: 'Booking Review', player: 'Player', addDetails: 'Guest · Add your details', breakdown: 'Price Breakdown',
      policy: 'Free cancellation up to 12 hours before', policySeries: 'Cancellation eligibility is checked for each session.', policySingle: 'Demo refund window closes 12 hours before the {date} session.',
      policyDetails: 'View policy details', policyBody: 'Cancellations within 12 hours or no-shows are non-refundable in this demo.',
      consent: 'I accept the District 1 {terms} and {waiver}.', terms: 'Booking Terms', waiver: 'Liability Waiver',
      toGuest: 'Continue to Guest Details', toPayment: 'Continue to Payment',
    },
    guest: {
      title: 'Guest Details', detail: 'No account required', name: 'Full name', namePlaceholder: 'Your name', nameError: 'Enter your full name.',
      mobile: 'Saudi mobile number', mobileHint: 'Enter a nine-digit Saudi mobile number starting with 5.', mobileError: 'Enter a valid nine-digit Saudi mobile number starting with 5.',
      mobileHelp: 'Used for your entry pass and gate updates.', email: 'Email address', emailError: 'Enter a valid email address.', emailHelp: 'For your booking confirmation and sample invoice.',
      member: 'Have an Arena Pro pass?', memberDetail: 'Sign in to continue with your account.', privacy: 'Guest details stay in this demo session. {notice}', notice: 'Privacy Notice', submit: 'Continue as Guest',
    },
    pay: {
      title: 'Payment', demo: 'Demo', guard: 'Review the booking and confirm the required details before paying.', backToReview: 'Return to Booking Review',
      sessions: '{count} sessions', breakdown: 'View price breakdown', select: 'Select Method', selectLabel: 'Select payment method', add: 'Add payment card', addDetail: 'Use a sample card in this demo', button: 'Pay {amount}',
    },
    processing: {
      keepOpen: 'Keep this screen open · Do not press back or refresh.',
      badge: 'Demo checkout', title: 'Processing your payment', detail: 'Confirming your payment of {amount} with {method}.',
      authorized: 'Payment method authorized', done: 'Done', allocation: 'Confirming court allocation', allocations: 'Confirming session allocations', active: 'Active',
      issuing: 'Issuing digital entry pass', next: 'Next', facility: 'Facility', series: 'Series', session: 'Session', method: 'Method', total: 'Total payable',
      refresh: 'Refresh Confirmation Status', back: 'Return to Payment',
    },
    failed: { title: "Payment couldn't be completed", detail: 'Please try again or choose another payment method.', method: 'Payment method', hold: 'Reservation hold', holdValue: 'Active · {time} left', total: 'Total payable', retry: 'Try Again', change: 'Change Payment Method' },
    expired: {
      header: 'Availability', title: 'Your reservation hold has expired', detail: 'Check availability to select another time.', previous: 'Previous Selection', badge: 'Expired',
      tonight: 'Available Tonight · {space}', option: '{range} · {minutes} · {price}', back: 'Return to Availability',
    },
    void: {
      status: 'Booking Status', pass: 'Digital Entry Pass', eyebrow: 'Pass voided', title: 'Booking cancelled', detail: '{title} · {ref} was cancelled, so this entry pass can no longer be used at the gate.',
      bookingStatus: 'Booking status', refundStatus: 'Refund status', processing: 'Processing', none: 'No refund due', refundAmount: 'Refund amount', viewRefund: 'View Refund Status', back: 'Back',
    },
    paidOnly: 'Complete the simulated payment to view the confirmation, pass and invoice.',
    confirmed: {
      eyebrow: 'Payment Confirmed', title: "You're booked.", detail: 'See you on the court, {name}.', ticketSub: 'Confirmed · District 1, Jubail', ref: 'Booking Ref',
      date: 'Date', time: 'Time', fromDate: '{count} sessions · From {date}', paidVia: 'Paid via {method}', paid: 'Paid {amount}',
      pass: 'View Entry Pass', calendar: 'Add to Calendar', share: 'Share Booking', directions: 'Get Directions', invoice: 'View Invoice', games: 'Go to My Games',
      shareTitle: 'Booking confirmation', entryShare: 'District 1 entry', copied: 'Booking details copied.',
    },
    pass: {
      valid: 'Valid for entry',
      title: 'Digital Entry Pass', close: 'Close entry pass', share: 'Share booking details', session: 'Session',
      voided: { one: '{count} cancelled session is voided and not shown.', other: '{count} cancelled sessions are voided and not shown.' },
      rescheduled: 'Rescheduled · Valid', demo: 'Demo entry pass', qr: 'Demo booking entry QR for {date}', scan: 'Show this demo pass at the venue check-in.',
      player: 'Player', entry: 'Entry', ref: 'Booking Ref', from: 'Demo entry from {time}', back: 'Back to Booking',
    },
    invoice: {
      title: 'Invoice & Receipt', cancelled: 'Cancelled · Refund', paid: 'Paid', venue: 'District 1 Sports Arena · Jubail, KSA', sample: 'Sample Tax Invoice',
      billed: 'Billed To', ref: 'Booking Ref', service: 'Reservation Service', single: '{date} · {range} · {minutes}', paidLine: '{method} · Paid {amount}',
      moved: 'Rescheduled {from} → {to}', additional: ' · Additional {amount} paid', differenceRefund: 'Price difference refund', cancelRefund: 'Cancellation refund',
      refundLine: '{kind} {ref} · −{amount} · {status}', processing: 'Processing', notDue: 'Not due', net: 'Net after refunds: {amount}',
      qrTitle: 'Electronic Invoice QR', qrDetail: 'Demo billing verification. Not valid for facility entry.', qr: 'Demo invoice QR',
      download: 'Download PDF', share: 'Share Invoice', back: 'Return to Booking', pdfError: 'The PDF could not be prepared. Try downloading again.',
      downloaded: 'Invoice downloaded as a PDF, ready to share.', shareError: 'Could not share the invoice. Use Download PDF to save a copy.',
      pdfNote: 'PDF invoices are issued in English.',
    },
    qrPreparing: 'Preparing QR code',
  },
}

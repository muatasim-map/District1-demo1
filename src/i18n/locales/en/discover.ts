// Screens 10–14: Home, Choose Your Sport and venue details.
export const discover = {
  home: {
    welcome: 'Welcome, {name}', welcomeGuest: 'Welcome to District 1', account: 'Account', profile: 'Profile', notifications: 'Notifications', unreadCount: '{count} unread',
    heroAlt: 'Aerial concept view of the District 1 arena at dusk', live: '6 courts open tonight · Floodlights on', title: 'Your arena. Your game.',
    book: 'Book Your Game', resume: 'Resume Booking', upcoming: 'Upcoming Pass', upcomingLabel: 'Upcoming booking', details: 'Booking Details', pass: 'Entry Pass',
    explore: 'Explore Sports', membership: 'Membership', memberEyebrow: 'District 1 · Arena Pro',
    teaser: { one: '{count} session left · 15% off', other: '{count} sessions left · 15% off' },
    teaserExpired: 'Membership ended · Renew', teaserNone: 'Explore Membership', teaserQueued: 'Renewed · Next cycle ready', progress: '{left} of {total} sessions remaining',
    statusRescheduled: 'Confirmed · Rescheduled', weekly: 'Weekly',
  },
  choose: { title: 'Choose Your Sport', detail: 'Find your next game.', plan: 'Arena Pro · −15%', rebook: 'Padel · Court 01 · 60 min', rebookDetail: 'Check live slots & rate', rebookCta: 'Book again' },
  tile: { details: 'Details', from: 'From {price}' },
  detail: {
    share: 'Share {title}', photos: 'Venue photos', durations: 'Durations', durationsValue: '60 min · 90 min', hours: 'Opening Hours', location: 'Location',
    amenities: 'Amenities', zonesNote: 'Zone layouts are illustrative and configurable.', startingFrom: 'Starting from', check: 'Check Availability', from: 'From {price} incl. VAT',
  },
  venue: {
    football: {
      short: 'Full 11s · 5v5 & 7v7 Zones', availability: '2 zones open', detailAvailability: '2 zones open tonight', alt: 'Floodlit outdoor football pitch',
      description: 'Floodlit outdoor artificial turf arena configurable for full-pitch matches or simultaneous 7-a-side and 5-a-side sessions.',
      layout: 'Playing Formats', layoutNote: 'Configurable zones', feature: 'Playing Surface', featureValue: 'Pro Turf · Floodlit',
      amenities: { 0: 'Changing Rooms', 1: 'Lockers', 2: 'Shaded Benches', 3: 'On-Site Parking' },
      notesTitle: 'Booking & Arrival Notes', notes: 'Artificial turf boots (AG/TF) are recommended. Metal studs are not permitted.',
      photos: { 0: 'Floodlit pitch', 1: 'Pitch detail', 2: 'Team huddle' },
    },
    padel: {
      short: '2 Panoramic Glass Courts', availability: '3 slots tonight', detailAvailability: 'Two glass courts', alt: 'Padel player on a panoramic glass court',
      description: 'Two panoramic tempered-glass doubles courts designed for consistent bounce and crisp evening rallies, with glare-free LED lighting.',
      layout: 'Pavilion Layout', layoutNote: '20 m × 10 m · Turnstile B', feature: 'Enclosure', featureValue: 'Panoramic Glass · Turf',
      amenities: { 0: 'Racket Rental', 1: 'Lounge Seating', 2: 'Changing Rooms' },
      notesTitle: 'Equipment & Entry Notes', notes: 'Bring your racket or ask reception about rentals. Have your booking details ready when you arrive.',
      photos: { 0: 'Padel rally action', 1: 'Racket detail' },
    },
    badminton: {
      short: '3 Climate-Controlled Courts', availability: 'Instant book', detailAvailability: 'Three indoor courts', alt: 'Athletes playing on an indoor badminton court',
      description: 'Three climate-controlled indoor courts with shock-absorbent flooring and anti-glare overhead lighting, designed for singles and doubles.',
      layout: 'Hall Layout', layoutNote: '13.4 m × 6.1 m · Doubles', feature: 'Environment', featureValue: 'Indoor · Climate AC',
      amenities: { 0: 'Cushioned Court Mat', 1: 'Racket & Shuttle Rental', 2: 'Lockers' },
      notesTitle: 'Court Etiquette & Footwear', notes: 'Clean, non-marking indoor shoes are required to protect the courts. Feather and nylon shuttlecocks are available at reception.',
      photos: { 0: 'Indoor court rally', 1: 'Net and court detail' },
    },
  },
}

// Screens 15–22: availability, calendar, football pitch and weekly series.
export const booking = {
  avail: {
    selectedState: 'Selected', memberRate: 'Member rate', standardRate: 'Standard rate', open: '{count} open', left: '{count} left',
    configurable: 'Configurable', arenaPro: 'Arena Pro', selectSlot: 'Select a slot', memberNote: 'Member −15% at checkout', view: 'Availability view',
    day: 'Day', week: 'Week', list: 'List', fullCalendar: 'Full Calendar', prevWeek: 'Previous week', nextWeek: 'Next week', selectDate: 'Select date', full: 'Full',
    selectTime: 'Select Time', footballTime: 'Football time', format: 'Playing Format', formatLabel: 'Playing format', filters: 'Filters', allCourts: 'All Courts',
    courtFilter: 'Court filter', timeFilter: 'Time filter', listMeta: '{court} · {duration}', slots: { one: '{count} slot', other: '{count} slots' }, noMatch: 'No slots match these filters.',
    timeOfDay: 'Time of day', selectCourt: 'Select court', duration: 'Duration', ratesVat: 'All rates incl. VAT', sessionDuration: 'Session duration',
    legendAvailable: 'Available', legendHeld: 'Held', legendBooked: 'Booked / Maint.', repeat: 'Repeat weekly', repeatDetail: 'Make your selected slot a recurring game.',
    courtSelector: 'Court selector', maintShort: '{court} · Maint.',
  },
  map: {
    padel: 'Court Map', badminton: 'Hall Map', padelNote: 'Turnstile B · Tap court', badmintonNote: '3 indoor courts', padelSmall: 'Glass Pavilion', badmintonSmall: 'Indoor AC Hall',
    selected: 'Selected', available: 'Available', current: 'Current', open: 'Open',
  },
  pitchMap: {
    map: 'Pitch Map', northArrow: 'North ↑', blocked: 'A booking in the south-west zone blocks overlapping formats.', chooseTime: 'Choose a time', reserved: '5-a-side reserved',
    legendSelected: 'Selected', legendBlocked: 'Overlap blocked', legendBooked: 'Booked', illustrative: 'Illustrative layout. Actual pitch zones are configurable.',
  },
  calendar: { close: 'Close calendar', prev: 'Previous month', next: 'Next month', dates: 'Booking dates', unavailable: '{date} unavailable', legend: 'Selected · Maint.', rates: 'Rates in SAR incl. VAT', confirm: 'Confirm {date}' },
  series: {
    weeklyBadge: 'Weekly', day: 'Day', time: 'Time', durationLabel: 'Duration',
    title: 'Repeat Weekly', heading: 'Make it a regular game.', detail: 'Reserve the same court and time each week.', weekly: 'Padel Pavilion · Weekly',
    start: 'Starting date', end: 'End date', count: 'Number of sessions', upTo: 'Up to 12 weeks', less: 'Decrease sessions', more: 'Increase sessions',
    weeks: '{count} weeks', custom: 'Custom', customLabel: 'Custom session count', weeksLabel: 'Number of weeks', schedule: 'Requested Schedule', sessions: { one: '{count} session', other: '{count} sessions' },
    check: 'Check Availability', empty: 'Select an available Padel time to set up a weekly booking.', chooseTime: 'Choose a time',
    review: 'Review Weekly Games', every: 'Every {day}', perSession: '{range} · {count} minutes per session', excluded: 'Skipped dates are excluded from your total.',
    availability: 'Session Availability', ofAvailable: '{count} of {total} available', skipped: 'Skipped', available: 'Available', unavailable: 'Unavailable',
    anotherTime: 'Choose another time', changeCourt: 'Change court', skip: 'Skip this date', undo: 'Undo skip',
    noTimes: 'There are no alternative times on this court for this date.', noCourt: 'No other court is available at this time.',
    finance: 'Financial Summary', vatIncluded: 'VAT included', included: 'Included sessions', skippedCount: 'Skipped sessions', breakdown: 'View detailed VAT breakdown',
    subtotal: 'Subtotal', vat: 'VAT (15%)', total: 'Total payable', resolve: 'Resolve or skip unavailable dates to continue.', pay: 'Continue to Payment · {price}',
  },
}

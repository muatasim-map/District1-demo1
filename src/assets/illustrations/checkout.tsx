// Stitch SVG artwork for screens 23–31 (review, guest, payment states, confirmation, pass, invoice).
// Source viewBoxes, colours, opacities and dash patterns are kept as designed.
const LIME = '#C5FF41'
const OLIVE = '#6A7F36'
const FOREST = '#0F2417'

const Matte = ({ id, w, h, opacity = .06 }: { id: string; w: number; h: number; opacity?: number }) => <>
  <defs><pattern id={id} width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".5" fill={LIME} opacity={opacity}/></pattern></defs>
  <rect width={w} height={h} fill={`url(#${id})`}/>
</>

// 23 · lime corner tick on the reservation photo.
export const PhotoTick = () => <svg className="photo-tick" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M1 11V1H11" stroke={LIME} strokeWidth="1.5"/></svg>

// 23 · member benefit card: matte grain and a cropped olive arc on the right edge.
export const MemberCardArt = () => <svg className="card-art" viewBox="0 0 350 76" fill="none" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
  <Matte id="review-matte" w={350} h={76}/>
  <circle cx="338" cy="38" r="42" stroke={OLIVE} strokeOpacity=".55"/>
  <circle cx="338" cy="38" r="56" stroke={OLIVE} strokeOpacity=".35" strokeWidth=".75" strokeDasharray="3 4"/>
</svg>

// 24 · single olive court ring under the guest reservation preview.
export const GuestRing = () => <svg className="guest-ring" width="96" height="96" viewBox="0 0 96 96" fill="none" aria-hidden="true"><circle cx="48" cy="48" r="36" stroke={OLIVE} strokeWidth=".9"/></svg>

// 25 · low-contrast ring in the payment summary corner.
export const SummaryRing = () => <svg className="summary-ring" width="112" height="112" viewBox="0 0 112 112" fill="none" aria-hidden="true"><circle cx="56" cy="56" r="44" stroke={OLIVE}/></svg>

const APPLE_SMALL = 'M6.8 3.2C7.2 2.7 7.5 2 7.4 1.3C6.8 1.3 6 1.7 5.6 2.2C5.2 2.7 4.9 3.4 5 4.1C5.7 4.1 6.4 3.7 6.8 3.2ZM7.4 4.3C6.4 4.2 5.6 4.9 5.1 4.9C4.6 4.9 3.9 4.3 3.1 4.3C2.1 4.3 1.2 4.9 0.7 5.8C-0.3 7.6 0.4 10.2 1.4 11.7C1.9 12.4 2.5 13.2 3.3 13.2C4.1 13.2 4.4 12.7 5.3 12.7C6.2 12.7 6.4 13.2 7.3 13.2C8.1 13.2 8.6 12.5 9.1 11.8C9.7 10.9 9.9 10.1 9.9 10C9.9 10 8.3 9.4 8.3 7.5C8.3 6 9.5 5.2 9.6 5.2C8.9 4.2 7.8 4.3 7.4 4.3Z'
const APPLE_LARGE = 'M12.3 9.6C12.3 7.5 14 6.5 14.1 6.4C13.1 5 11.6 4.8 11.1 4.7C9.8 4.6 8.6 5.5 7.9 5.5C7.2 5.5 6.2 4.7 5.1 4.8C3.7 4.8 2.4 5.6 1.7 6.9C0.2 9.4 1.3 13.1 2.7 15.1C3.4 16.1 4.2 17.2 5.3 17.2C6.4 17.1 6.8 16.5 8 16.5C9.3 16.5 9.6 17.2 10.7 17.1C11.9 17.1 12.6 16.1 13.3 15.1C14.1 13.9 14.4 12.8 14.4 12.7C14.4 12.7 12.3 11.9 12.3 9.6ZM10.2 3.3C10.8 2.6 11.2 1.6 11.1 0.6C10.2 0.6 9.1 1.2 8.5 1.9C8 2.5 7.5 3.5 7.6 4.5C8.6 4.6 9.6 4 10.2 3.3Z'

// 25 · method logos.
export const ApplePayMark = () => <svg width="34" height="14" viewBox="0 0 34 14" fill="none" aria-hidden="true"><path d={APPLE_SMALL} fill="currentColor"/><text x="12.5" y="11" fill="currentColor" fontFamily="Inter, sans-serif" fontSize="9.5" fontWeight="600">Pay</text></svg>
export const AppleLogo = () => <svg width="16" height="18" viewBox="0 0 16 18" fill="none" aria-hidden="true"><path d={APPLE_LARGE} fill="currentColor"/></svg>
export const MastercardMark = () => <svg width="24" height="14" viewBox="0 0 24 14" fill="none" aria-hidden="true"><circle cx="9" cy="7" r="5.5" fill="#FF5449" fillOpacity=".9"/><circle cx="15" cy="7" r="5.5" fill="#FBBF24" fillOpacity=".85"/></svg>

// 26 · processing loader: pulsing dashed ring, track, spinning lime arc, forest disc.
export const ProcessingEmblem = () => <svg className="emblem-svg" viewBox="0 0 144 144" fill="none" aria-hidden="true">
  <circle className="d1-pulse" cx="72" cy="72" r="66" stroke={OLIVE} strokeOpacity=".35" strokeDasharray="2 6"/>
  <circle cx="72" cy="72" r="52" stroke="#1E2225" strokeWidth="3"/>
  <circle className="d1-arc" cx="72" cy="72" r="52" stroke={LIME} strokeWidth="3" strokeLinecap="round" strokeDasharray="92 235"/>
  <circle cx="72" cy="72" r="37" fill={FOREST} stroke="#2A381D"/>
</svg>

// 27 · failure frame matching the processing emblem.
export const FailedEmblem = () => <svg className="emblem-svg" viewBox="0 0 112 112" fill="none" aria-hidden="true">
  <circle cx="56" cy="56" r="52" stroke="#2F3132" strokeDasharray="3 5"/>
  <circle cx="56" cy="56" r="41" stroke="#FF5449" strokeOpacity=".35" strokeWidth="1.25"/>
  <circle cx="56" cy="56" r="29" fill="#410002" stroke="#FF5449" strokeOpacity=".65" strokeWidth="1.5"/>
</svg>

// 28 · broken amber arc around the clock.
export const ExpiredEmblem = () => <svg className="emblem-svg" viewBox="0 0 96 96" fill="none" aria-hidden="true">
  <circle cx="48" cy="48" r="44" stroke="#2F3132" strokeDasharray="3 5"/>
  <circle cx="48" cy="48" r="36" stroke="#FBBF24" strokeOpacity=".7" strokeWidth="1.75" strokeLinecap="round" strokeDasharray="56 18 24 20"/>
  <circle cx="48" cy="48" r="27" fill="#16191B" stroke="#2F3132"/>
</svg>

// 28 · fine court-line detail on the previous selection.
export const ExpiredCourtMark = () => <svg className="expired-court" width="76" height="76" viewBox="0 0 76 76" fill="none" aria-hidden="true">
  <rect x="6" y="6" width="64" height="64" stroke={OLIVE} strokeWidth=".9"/><line x1="6" y1="38" x2="70" y2="38" stroke={OLIVE} strokeWidth=".9" strokeDasharray="3 3"/>
</svg>

// 29 · confirmation emblem with technical arcs and a drawn check.
export const ConfirmedEmblem = () => <svg className="emblem-svg" viewBox="0 0 96 96" fill="none" aria-hidden="true">
  <circle cx="48" cy="48" r="46" stroke="#2A381D" strokeDasharray="2 4"/>
  <circle cx="48" cy="48" r="39" stroke={LIME} strokeOpacity=".35"/>
  <path d="M16 30A36 36 0 0 1 66 16" stroke={LIME} strokeWidth="1.5" strokeLinecap="round"/>
  <path d="M80 66A36 36 0 0 1 30 80" stroke={OLIVE} strokeWidth="1.5" strokeLinecap="round"/>
  <circle cx="48" cy="48" r="30" fill={FOREST} stroke={LIME} strokeWidth="2.5"/>
  <path className="check-draw" d="M36 48.5L44.2 56.5L60.5 40.5" stroke={LIME} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
</svg>

// 29 · ticket header: matte grain with olive rings clear of the booking reference.
export const TicketHeaderArt = () => <svg className="card-art" viewBox="0 0 350 76" fill="none" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <Matte id="conf-matte" w={350} h={76}/>
  <circle cx="235" cy="18" r="42" stroke={OLIVE} strokeOpacity=".5"/>
  <circle cx="235" cy="18" r="58" stroke={OLIVE} strokeOpacity=".35" strokeWidth=".75" strokeDasharray="3 5"/>
</svg>

// 30 · entry pass band: matte, rings, dashed rule and a lime corner tick.
export const PassBandArt = () => <svg className="card-art" viewBox="0 0 350 180" fill="none" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <Matte id="ticket-matte" w={350} h={180} opacity={.07}/>
  <circle cx="310" cy="30" r="68" stroke={OLIVE} strokeOpacity=".55"/>
  <circle cx="310" cy="30" r="92" stroke={OLIVE} strokeOpacity=".38" strokeWidth=".85" strokeDasharray="3 5"/>
  <path d="M12 160H120" stroke={OLIVE} strokeOpacity=".45" strokeWidth=".8" strokeDasharray="4 4"/>
  <path d="M12 16V8H24" stroke={LIME} strokeOpacity=".55"/>
</svg>

// 31 · rings on the dark surface around the invoice paper.
export const InvoiceRings = () => <svg className="invoice-rings" width="180" height="180" viewBox="0 0 180 180" fill="none" aria-hidden="true">
  <circle cx="90" cy="90" r="68" stroke={OLIVE}/><circle cx="90" cy="90" r="84" stroke={OLIVE} strokeWidth=".75" strokeDasharray="3 5"/>
</svg>

// 29 / 30 · notched perforation between ticket band and body.
export const Perforation = ({ tone = 'olive' }: { tone?: 'olive' | 'lime' }) => <div className={`perforation ${tone}`} aria-hidden="true">
  <i className="notch left"/>
  <svg preserveAspectRatio="none" viewBox="0 0 320 4" fill="none"><line x1="0" y1="2" x2="320" y2="2" stroke="#2A381D" strokeWidth="1.5" strokeDasharray="5 5"/></svg>
  <i className="notch right"/>
</div>

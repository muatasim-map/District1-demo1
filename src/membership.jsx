// Screens 39–47 · Arena Pro membership: discovery, plan, checkout, activation, card, usage, renewal and expiry.
// Payments, renewals and member credits are simulated. Artwork follows the Stitch exports 1:1.
import { useEffect, useId, useState } from 'react'
import { ArrowLeft, ArrowRight, Bell, Building2, ChevronDown, ChevronRight, Download, History, House, IdCard, Info, LockKeyhole, Plus, QrCode, ReceiptText, RefreshCw, Share, Share2, SlidersHorizontal, Ticket, Volleyball, X } from 'lucide-react'
import { t, tNodes, ltr } from './i18n'
import { ArenaNav } from './sports.jsx'
import { QR } from './checkout.jsx'
import { MARK_DOT, MARK_PATH } from './assets/brand'
import { DEMO_TODAY, addDays } from './domain/bookings'
import { PLAN, creditUses, cycleBalance, cycleEnd, memberSummary, purchaseMembership } from './domain/membership'
import { compactDate, formatDate, hours, longDay, monthYear, sar } from './domain/format'
import { shareFile, shareText } from './platform'
import { methodName, spaceShort, sportName } from './ui/labels'
import './membership.css'

export const membershipRoutes = ['membership', 'membership-discover', 'membership-plan', 'membership-checkout', 'membership-activated', 'membership-card', 'membership-usage', 'membership-renew', 'membership-invoice']

const MARK = MARK_PATH
const ELLIPSE = MARK_DOT
const fullYear = date => formatDate(date, { day: 'numeric', month: 'short', year: 'numeric' })
const shortYear = date => formatDate(date, { day: 'numeric', month: 'short', year: '2-digit' })
const range = item => item.start.slice(0, 7) === item.end.slice(0, 7) ? `${ltr(Number(item.start.slice(8)))} – ${fullYear(item.end)}` : `${compactDate(item.start)} – ${fullYear(item.end)}`
const stampLabel = stamp => compactDate(stamp.slice(0, 10)) + ' · ' + ltr(stamp.slice(11, 16))
const payMethods = ['apple', 'mada', 'visa', 'mastercard']
const englishDay = date => new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(date + 'T12:00:00Z'))
const englishSar = value => 'SAR ' + Number(value).toFixed(2)
const englishMethod = { apple: 'Apple Pay', mada: 'mada', visa: 'Visa', mastercard: 'Mastercard' }

/* ---------- Shared artwork (paths, opacities and dashes follow the Stitch exports) ---------- */
function Symbol({ size = 24 }) {
  return <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d={MARK} fill="#C5FF41"/><ellipse {...ELLIPSE} fill="#CEEE8B"/></svg>
}
function Emboss({ className, fill = '#0B0D0E', fillOpacity = 0.35, stroke = '#6A7F36', strokeOpacity = 0.32, strokeWidth = 0.35, dot = '#C5FF41', dotOpacity = 0.22 }) {
  return <svg className={'ms-emboss ' + className} viewBox="0 0 32 32" fill="none" aria-hidden="true">
    <path d={MARK} fill={fill} fillOpacity={fillOpacity} stroke={stroke} strokeOpacity={strokeOpacity} strokeWidth={strokeWidth}/>
    {dot && <ellipse {...ELLIPSE} fill={dot} fillOpacity={dotOpacity}/>}
  </svg>
}
function Brackets() {
  return <>
    <svg className="ms-bracket left" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M1 11V1H11" stroke="#C5FF41" strokeWidth="1.4"/></svg>
    <svg className="ms-bracket right" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M5 1H15V11" stroke="#C5FF41" strokeWidth="1.4"/></svg>
  </>
}
// Matte grain + glow + orbital linework used across the credential cards.
function CardArt({ w = 350, h = 200, glow = ['15%', '10%', '75%', 0.45], children, aspect = 'xMaxYMid slice' }) {
  const id = useId().replace(/:/g, '')
  return <svg className="ms-card-art" viewBox={`0 0 ${w} ${h}`} fill="none" preserveAspectRatio={aspect} aria-hidden="true">
    <defs>
      <pattern id={'matte' + id} width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="0.5" fill="#C5FF41" opacity="0.06"/></pattern>
      {glow && <radialGradient id={'glow' + id} cx={glow[0]} cy={glow[1]} r={glow[2]}><stop offset="0%" stopColor="#367040" stopOpacity={glow[3]}/><stop offset="100%" stopColor="#0F2417" stopOpacity="0"/></radialGradient>}
    </defs>
    <rect width={w} height={h} fill={`url(#matte${id})`}/>{glow && <rect width={w} height={h} fill={`url(#glow${id})`}/>}
    {children}
  </svg>
}
function ApplePayMark() {
  return <span className="ms-logo apple" dir="ltr"><svg width="34" height="14" viewBox="0 0 34 14" fill="none" aria-hidden="true">
    <path d="M6.8 3.2C7.2 2.7 7.5 2 7.4 1.3C6.8 1.3 6 1.7 5.6 2.2C5.2 2.7 4.9 3.4 5 4.1C5.7 4.1 6.4 3.7 6.8 3.2ZM7.4 4.3C6.4 4.2 5.6 4.9 5.1 4.9C4.6 4.9 3.9 4.3 3.1 4.3C2.1 4.3 1.2 4.9 0.7 5.8C-0.3 7.6 0.4 10.2 1.4 11.7C1.9 12.4 2.5 13.2 3.3 13.2C4.1 13.2 4.4 12.7 5.3 12.7C6.2 12.7 6.4 13.2 7.3 13.2C8.1 13.2 8.6 12.5 9.1 11.8C9.7 10.9 9.9 10.1 9.9 10C9.9 10 8.3 9.4 8.3 7.5C8.3 6 9.5 5.2 9.6 5.2C8.9 4.2 7.8 4.3 7.4 4.3Z" fill="currentColor"/>
    <text x="12.5" y="11" fill="currentColor" fontFamily="Inter, sans-serif" fontSize="9.5" fontWeight="600">Pay</text></svg></span>
}
function MethodLogo({ id }) {
  if (id === 'apple') return <ApplePayMark/>
  if (id === 'mada') return <span className="ms-logo"><span className="ms-logo-text">mada</span></span>
  if (id === 'visa') return <span className="ms-logo"><span className="ms-logo-visa">VISA</span></span>
  if (id === 'mastercard') return <span className="ms-logo"><svg width="24" height="14" viewBox="0 0 24 14" fill="none" aria-hidden="true"><circle cx="9" cy="7" r="5.5" fill="#FF5449" fillOpacity="0.9"/><circle cx="15" cy="7" r="5.5" fill="#FBBF24" fillOpacity="0.85"/></svg></span>
  return <span className="ms-logo"><span className="ms-logo-text">CARD</span></span>
}
const benefitArt = {
  pricing: <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true"><circle cx="14" cy="14" r="11" stroke="#6A7F36" strokeWidth="1.2"/><path d="M9 19L19 9" stroke="#C5FF41" strokeWidth="1.6" strokeLinecap="round"/><circle cx="10" cy="10" r="1.8" stroke="#C5FF41" strokeWidth="1.3"/><circle cx="18" cy="18" r="1.8" stroke="#C5FF41" strokeWidth="1.3"/></svg>,
  sports: <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true"><rect x="4" y="6" width="20" height="16" rx="2.5" stroke="#6A7F36" strokeWidth="1.2"/><line x1="14" y1="6" x2="14" y2="22" stroke="#C5FF41" strokeWidth="1.3" strokeDasharray="2 2"/><circle cx="14" cy="14" r="3.5" stroke="#C5FF41" strokeWidth="1.3"/></svg>,
  card: <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true"><rect x="5" y="4" width="18" height="20" rx="3" stroke="#6A7F36" strokeWidth="1.2"/><rect x="9" y="9" width="10" height="10" rx="1" stroke="#C5FF41" strokeWidth="1.4"/><circle cx="14" cy="14" r="1.5" fill="#C5FF41"/></svg>,
  tracking: <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true"><circle cx="14" cy="14" r="10" stroke="#6A7F36" strokeWidth="1.2" strokeDasharray="3 2"/><path d="M14 8V14L18 16" stroke="#C5FF41" strokeWidth="1.5" strokeLinecap="round"/></svg>,
}
const sportArt = {
  football: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2" stroke="#6A7F36" strokeWidth="1.2"/><line x1="12" y1="4" x2="12" y2="20" stroke="#6A7F36" strokeWidth="1"/><circle cx="12" cy="12" r="3.5" stroke="#C5FF41" strokeWidth="1.4"/></svg>,
  padel: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2" stroke="#6A7F36" strokeWidth="1.2"/><line x1="3" y1="12" x2="21" y2="12" stroke="#C5FF41" strokeWidth="1.3" strokeDasharray="2 2"/><line x1="12" y1="6" x2="12" y2="18" stroke="#6A7F36" strokeWidth="1.1"/></svg>,
  badminton: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="1.5" stroke="#6A7F36" strokeWidth="1.2"/><line x1="3" y1="7" x2="21" y2="7" stroke="#6A7F36" strokeWidth="0.9"/><line x1="3" y1="17" x2="21" y2="17" stroke="#6A7F36" strokeWidth="0.9"/><line x1="12" y1="4" x2="12" y2="20" stroke="#C5FF41" strokeWidth="1.3" strokeDasharray="2 2"/></svg>,
}
const usageArt = {
  padel: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2" stroke="#6A7F36" strokeWidth="1.3"/><line x1="3" y1="12" x2="21" y2="12" stroke="#C5FF41" strokeWidth="1.3" strokeDasharray="2 2"/></svg>,
  football: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2" stroke="#6A7F36" strokeWidth="1.3"/><circle cx="12" cy="12" r="3.5" stroke="#C5FF41" strokeWidth="1.3"/></svg>,
  badminton: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="1.5" stroke="#6A7F36" strokeWidth="1.3"/><line x1="12" y1="4" x2="12" y2="20" stroke="#C5FF41" strokeWidth="1.3" strokeDasharray="2 2"/></svg>,
}

function Header({ title, back, backLabel = t('action.back'), right, ruled = true, close = false }) {
  return <header className={'ms-header' + (ruled ? ' ruled' : '')}>
    <div className="ms-header-title">{back && <button type="button" className="ms-round" aria-label={backLabel} onClick={back}>{close ? <X size={19}/> : <ArrowLeft size={19}/>}</button>}<h1>{title}</h1></div>{right}
  </header>
}
function Dot({ tone = 'lime' }) { return <span className={'ms-dot ' + tone} aria-hidden="true"/> }
function Pill({ children, tone = 'lime', dot = true }) { return <span className={'ms-pill ' + tone}>{dot && <Dot tone={tone}/>}{children}</span> }
function Segments({ left, total = 10, size = 'lg', label }) {
  return <div className={'ms-segments ' + size} role="img" aria-label={label}>{Array.from({ length: total }, (_, i) => <span key={i} className={i < left ? 'on' : ''}/>)}</div>
}
function Fold({ title, children }) {
  return <details className="ms-fold"><summary><span>{title}</span><ChevronDown className="ms-chevron" size={18} aria-hidden="true"/></summary><div className="ms-fold-body">{children}</div></details>
}
function Missing({ go, title, detail, action = t('ms.missing.action'), to = 'membership' }) {
  return <section className="ms-page"><Header title={title} back={() => go(to)}/><div className="ms-main"><div className="ms-empty"><h2>{title}</h2><p className="muted">{detail}</p><button className="button primary" onClick={() => go(to)}>{action}</button></div></div></section>
}
const Arrow = ({ size = 16 }) => <ArrowRight size={size} aria-hidden="true"/>

/* ---------- 39 · Membership Discovery ---------- */
function Discovery({ go, onOpen, getPlan }) {
  return <section className="ms-page with-nav">
    <header className="ms-header">
      <div className="ms-header-title"><span className="ms-tile" aria-hidden="true"><Symbol size={24}/></span><div><h1 className="xl">{t('ms.discover.title')}</h1><p className="muted ms-sub">{t('app.place')}</p></div></div>
      <button type="button" className="ms-round" aria-label={t('ms.discover.info')} onClick={() => go('membership-plan')}><Info size={19}/></button>
    </header>
    <div className="ms-main">
      <section aria-label={t('ms.discover.community')}><article className="ms-hero">
        <img src="/assets/team.webp" alt={t('ms.discover.heroAlt')}/><span className="ms-hero-shade" aria-hidden="true"/><Brackets/>
        <Emboss className="ms-hero-mark" fill="#C5FF41" fillOpacity={0.14} stroke="#C5FF41" strokeOpacity={0.28} strokeWidth={0.3} dotOpacity={0.24}/>
        <div className="ms-hero-copy"><Pill>{t('ms.discover.club')}</Pill><h2 className="xl">{t('ms.discover.heroTitle')}</h2><p>{t('ms.discover.heroDetail')}</p></div>
      </article></section>

      <section className="ms-block" aria-label={t('ms.discover.featuredLabel')}>
        <div className="ms-row baseline"><h2>{t('ms.discover.featured')}</h2><span className="ms-eyebrow">{t('ms.discover.monthlyAccess')}</span></div>
        <article className="ms-credential featured">
          <CardArt w={350} h={240} glow={['85%', '20%', '65%', 0.45]}>
            <circle cx="295" cy="48" r="78" stroke="#6A7F36" strokeOpacity="0.32" strokeWidth="0.9"/><circle cx="295" cy="48" r="108" stroke="#6A7F36" strokeOpacity="0.22" strokeWidth="0.85" strokeDasharray="3 5"/>
            <path d="M16 210C90 198 180 180 265 128" stroke="#C5FF41" strokeOpacity="0.16" strokeWidth="1" strokeDasharray="3 4"/>
          </CardArt>
          <Emboss className="ms-mark-52"/>
          <div className="ms-rel ms-row top"><div><span className="ms-eyebrow">{t('ms.discover.monthly')}</span><h3 className="ms-display-md">{t('ms.arenaPro')}</h3></div><span className="ms-off">{t('ms.off')}</span></div>
          <div className="ms-rel ms-split"><div><span className="ms-label">{t('ms.discover.sessions')}</span><strong className="ms-title">{t('ms.discover.sessionsValue')}</strong></div><div><span className="ms-label">{t('ms.discover.sports')}</span><span className="ms-body-sm on-green">{t('ms.discover.sportsValue')}</span></div></div>
          <div className="ms-rel ms-row ms-ruled"><div><span className="ms-display-md">{sar(PLAN.price)}</span><span className="ms-label">{t('ms.discover.perMonth')}</span></div>
            <button className="ms-cta" onClick={getPlan}>{t('ms.discover.explore')} <Arrow/></button></div>
        </article>
      </section>

      <section className="ms-block" aria-label={t('ms.discover.othersLabel')}><h2>{t('ms.discover.others')}</h2>
        <div className="ms-grid-2">
          <button className="ms-option" onClick={() => onOpen('multiVisit')}>
            <svg className="ms-option-art" viewBox="0 0 80 80" fill="none" aria-hidden="true"><rect x="20" y="20" width="48" height="48" rx="4" stroke="#6A7F36" strokeOpacity="0.28" strokeWidth="1"/><line x1="20" y1="44" x2="68" y2="44" stroke="#6A7F36" strokeOpacity="0.22" strokeWidth="1" strokeDasharray="3 3"/></svg>
            <span className="ms-icon-box"><Ticket size={17}/></span><span><strong className="ms-title">{t('ms.discover.multi')}</strong><span className="ms-body-sm muted">{t('ms.discover.multiDetail')}</span></span>
          </button>
          <button className="ms-option" onClick={() => onOpen('corporate')}>
            <svg className="ms-option-art" viewBox="0 0 80 80" fill="none" aria-hidden="true"><circle cx="48" cy="48" r="24" stroke="#6A7F36" strokeOpacity="0.28" strokeWidth="1"/><circle cx="48" cy="48" r="12" stroke="#6A7F36" strokeOpacity="0.22" strokeWidth="1" strokeDasharray="2 3"/></svg>
            <span className="ms-icon-box"><Building2 size={17}/></span><span><strong className="ms-title">{t('ms.discover.corporate')}</strong><span className="ms-body-sm muted">{t('ms.discover.corporateDetail')}</span></span>
          </button>
        </div>
      </section>

      <section className="ms-block" aria-label={t('ms.discover.benefitsLabel')}><h2>{t('ms.discover.why')}</h2>
        <div className="ms-grid-2">
          {['pricing', 'sports', 'card', 'tracking'].map(key =>
            <div key={key} className="ms-benefit">{benefitArt[key]}<div><h3 className="ms-title">{t(`ms.discover.benefit.${key}.title`)}</h3><p className="ms-body-sm muted">{t(`ms.discover.benefit.${key}.detail`)}</p></div></div>)}
        </div>
      </section>
    </div>
    <ArenaNav page="membership" go={go}/>
  </section>
}

/* ---------- 40 · Plan Details ---------- */
const conditions = ['times', 'usage', 'validity', 'restrictions', 'cancel', 'renewal']
function PlanDetails({ back, getPlan, ctaLabel }) {
  return <section className="ms-page">
    <Header title={t('ms.arenaPro')} back={back} backLabel={t('ms.plan.back')} right={<span className="ms-chip">{t('ms.plan.monthlyPlan')}</span>}/>
    <div className="ms-main with-bar">
      <section aria-label={t('ms.plan.cardLabel')}><article className="ms-credential plan">
        <CardArt w={350} h={212} glow={['20%', '15%', '75%', 0.42]}>
          <path d="M-20 176C72 150 185 110 370 34" stroke="#6A7F36" strokeOpacity="0.35" strokeWidth="1"/><path d="M-20 194C85 170 205 130 370 58" stroke="#C5FF41" strokeOpacity="0.16" strokeWidth="0.9" strokeDasharray="3 4"/>
          <circle cx="305" cy="40" r="64" stroke="#6A7F36" strokeOpacity="0.28" strokeWidth="0.9"/>
        </CardArt>
        <Emboss className="ms-mark-48" fillOpacity={0.38} strokeOpacity={0.38} dotOpacity={0.26}/>
        <div className="ms-rel ms-row top"><div className="ms-brand"><Symbol size={26}/><div><span className="ms-headline-md">{t('app.name')}</span><span className="ms-label">{t('ms.plan.jubailClub')}</span></div></div><span className="ms-mono lime">{t('ms.rate')}</span></div>
        <div className="ms-rel ms-row bottom"><div><span className="ms-eyebrow">{t('ms.plan.credential')}</span><h2 className="xl">{t('ms.arenaPro')}</h2></div><div className="ms-right"><span className="ms-label">{t('ms.plan.validity')}</span><span className="ms-mono">{t('ms.oneMonth')}</span></div></div>
      </article></section>

      <section className="ms-grid-3" aria-label={t('ms.plan.specs')}>
        <div className="ms-metric"><strong className="lime">{sar(PLAN.price)}</strong><span>{t('ms.plan.inclVat')}</span></div>
        <div className="ms-metric"><strong>10</strong><span>{t('ms.plan.perMonth')}</span></div>
        <div className="ms-metric"><strong>{ltr('15%')}</strong><span>{t('ms.plan.memberRate')}</span></div>
      </section>

      <section className="ms-block" aria-label={t('ms.plan.benefitsLabel')}><h2>{t('ms.plan.benefits')}</h2>
        {['football', 'padel', 'badminton'].map(key =>
          <div key={key} className="ms-benefit-row"><span className="ms-icon-box lg">{sportArt[key]}</span><div><h3 className="ms-title">{t('ms.plan.' + key)}</h3><p className="ms-body-sm muted">{t('ms.plan.' + key + 'Detail')}</p></div></div>)}
        <div className="ms-grid-2">
          <div className="ms-benefit low"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="#C5FF41" strokeWidth="1.4"/><path d="M8.5 15.5L15.5 8.5" stroke="#C5FF41" strokeWidth="1.4" strokeLinecap="round"/></svg><div><h3 className="ms-title">{t('ms.plan.pricing')}</h3><p className="ms-body-sm muted">{t('ms.plan.pricingDetail')}</p></div></div>
          <div className="ms-benefit low"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="2.5" stroke="#C5FF41" strokeWidth="1.4"/><rect x="8" y="8" width="8" height="8" rx="1" stroke="#6A7F36" strokeWidth="1.2"/></svg><div><h3 className="ms-title">{t('ms.plan.digital')}</h3><p className="ms-body-sm muted">{t('ms.plan.digitalDetail')}</p></div></div>
        </div>
      </section>

      <section className="ms-block ms-ruled-top" aria-label={t('ms.plan.conditionsLabel')}><h2>{t('ms.plan.conditions')}</h2>
        {conditions.map(key => <Fold key={key} title={t(`ms.plan.condition.${key}.title`)}><p>{t(`ms.plan.condition.${key}.text`)}</p></Fold>)}
      </section>
    </div>
    <footer className="ms-bar"><div><strong className="ms-bar-price">{sar(PLAN.price, true)}</strong><span className="ms-label">{t('unit.vat')}</span></div>
      <button className="ms-cta lg" onClick={getPlan}>{ctaLabel} <Arrow size={17}/></button></footer>
  </section>
}

/* ---------- Shared payment chooser (41 and 46) ---------- */
function PaymentChoice({ method, setMethod }) {
  const [extra, setExtra] = useState(method === 'demo-card')
  const options = extra ? [...payMethods, 'demo-card'] : payMethods
  const move = (event, index) => {
    const rtl = document.documentElement.dir === 'rtl'
    const keys = { ArrowDown: 1, ArrowRight: rtl ? -1 : 1, ArrowUp: -1, ArrowLeft: rtl ? 1 : -1 }
    if (!(event.key in keys)) return
    event.preventDefault()
    const next = options[(index + keys[event.key] + options.length) % options.length]
    setMethod(next)
    event.currentTarget.parentElement.querySelector(`[data-method="${next}"]`)?.focus()
  }
  return <div className="ms-radios" role="radiogroup" aria-label={t('ms.pay.method')}>
    {options.map((id, index) => <button type="button" key={id} data-method={id} role="radio" aria-checked={method === id} tabIndex={method === id ? 0 : -1}
      className={'ms-pay' + (method === id ? ' on' : '')} onClick={() => setMethod(id)} onKeyDown={event => move(event, index)}>
      <span className="ms-pay-left"><MethodLogo id={id}/><span><strong className="ms-title">{methodName(id)}</strong><span className={id === 'apple' ? 'ms-body-sm muted' : 'ms-mono muted'} dir="auto">{t('ms.pay.detail.' + id)}</span></span></span>
      <span className="ms-radio" aria-hidden="true"><i/></span>
    </button>)}
    {!extra && <button type="button" className="ms-add-card" onClick={() => { setExtra(true); setMethod('demo-card') }}>
      <span className="ms-pay-left"><span className="ms-add-icon"><Plus size={18}/></span><span className="ms-label-md">{t('ms.pay.add')}</span></span><ChevronRight size={18} className="muted" aria-hidden="true"/></button>}
  </div>
}
function usePurchase(setStore, go) {
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    if (!busy) return
    const timer = setTimeout(() => { setStore(old => purchaseMembership(old, busy)); setBusy(false); go('membership-activated', true) }, 1200)
    return () => clearTimeout(timer)
  }, [busy])
  return [busy, method => setBusy(method)]
}
function Breakdown({ title = t('ms.pay.breakdown'), label = t('ms.pay.price') }) {
  return <>{title && <h2>{title}</h2>}
    <div className="ms-line"><span>{label}</span><span className="ms-mono">{sar(PLAN.net, true)}</span></div>
    <div className="ms-line"><span>{t('ms.pay.vat')}</span><span className="ms-mono">{sar(PLAN.vat, true)}</span></div>
    <div className="ms-line total"><span className="ms-title">{t('ms.pay.total')}</span><span className="ms-display-md lime">{sar(PLAN.price, true)}</span></div></>
}

/* ---------- 41 · Membership Checkout ---------- */
function Checkout({ go, setStore, name }) {
  const [method, setMethod] = useState('apple')
  const [agreed, setAgreed] = useState(false)
  const [busy, pay] = usePurchase(setStore, go)
  const start = DEMO_TODAY, end = cycleEnd(start)
  return <section className="ms-page">
    <Header title={t('ms.checkout.title')} back={() => go('membership-plan')} backLabel={t('ms.checkout.back')} right={<span className="ms-chip neutral"><LockKeyhole size={14} className="lime"/> {t('ms.checkout.encrypted')}</span>}/>
    <div className="ms-main with-bar">
      <section aria-label={t('ms.checkout.summary')}><article className="ms-credential compact">
        <Emboss className="ms-mark-32" strokeOpacity={0.3} dot={null}/>
        <div className="ms-rel ms-row top"><div><span className="ms-eyebrow">{t('ms.checkout.pass')}</span><h2 className="ms-display-md">{t('ms.arenaPro')}</h2><p className="ms-body-sm on-green">{t('ms.checkout.member', { name })}</p></div><span className="ms-mono lime">{t('ms.off')}</span></div>
        <div className="ms-rel ms-split"><div><span className="ms-label">{t('ms.checkout.activation')}</span><span className="ms-body-sm">{fullYear(start)}</span></div><div className="ms-right"><span className="ms-label">{t('ms.checkout.expiry')}</span><span className="ms-body-sm">{fullYear(end)}</span></div></div>
        <p className="ms-rel ms-body-sm on-green ms-ruled-soft">{t('ms.checkout.includes')}</p>
      </article></section>
      <section className="ms-panel" aria-label={t('ms.checkout.breakdownLabel')}><Breakdown/></section>
      <section className="ms-block" aria-label={t('ms.checkout.methods')}><h2>{t('ms.checkout.methodTitle')}</h2><PaymentChoice method={method} setMethod={setMethod}/></section>
      <section className="ms-agree" aria-label={t('ms.checkout.agreement')}>
        <label><input type="checkbox" checked={agreed} onChange={event => setAgreed(event.target.checked)}/><span>{t('ms.checkout.consent')}</span></label>
        <p className="muted">{t('ms.checkout.note')}</p>
      </section>
    </div>
    <footer className="ms-bar single"><button className="ms-cta lg full" disabled={!agreed || Boolean(busy)} onClick={() => pay(method)}>{busy ? t('ms.checkout.processing') : t('ms.checkout.pay', { method: methodName(method), amount: sar(PLAN.price, true) })}</button></footer>
  </section>
}

/* ---------- 42 · Membership Activated ---------- */
function Activated({ go, info, name, store, openInvoice }) {
  const last = store.memberLast
  const item = last && info.membership?.cycles.find(entry => entry.id === last.cycle)
  if (!item) return <Missing go={go} title={t('ms.discover.title')} detail={t('ms.missing.none')}/>
  const renewal = last.kind === 'renewal'
  const balance = last.queued ? { left: item.credits, total: item.credits } : cycleBalance(store.bookings, item)
  return <section className="ms-page ms-center">
    <div className="ms-main roomy">
      <section className="ms-hero-state" aria-label={t('ms.activated.label')}>
        <svg className="ms-activate-art" viewBox="0 0 192 160" fill="none" aria-hidden="true">
          <defs><radialGradient id="ms-act-ambient" cx="50%" cy="50%" r="50%"><stop offset="0%" stopColor="#173A2A" stopOpacity="0.95"/><stop offset="58%" stopColor="#0F2417" stopOpacity="0.38"/><stop offset="100%" stopColor="#0B0D0E" stopOpacity="0"/></radialGradient></defs>
          <circle cx="96" cy="80" r="76" fill="url(#ms-act-ambient)"/>
          <circle cx="96" cy="80" r="62" stroke="#2A381D" strokeWidth="1"/><circle cx="96" cy="80" r="48" stroke="#6A7F36" strokeOpacity="0.45" strokeWidth="1" strokeDasharray="2 4"/>
          <path d="M26 56A72 72 0 0 1 146 28" stroke="#C5FF41" strokeOpacity="0.65" strokeWidth="1.3" strokeDasharray="3 4"/><circle cx="146" cy="28" r="2.6" fill="#C5FF41"/>
          <path d="M166 104A72 72 0 0 1 46 132" stroke="#6A7F36" strokeOpacity="0.65" strokeWidth="1.2" strokeLinecap="round"/>
          <line x1="96" y1="10" x2="96" y2="16" stroke="#C5FF41" strokeOpacity="0.6" strokeWidth="1.1"/><line x1="96" y1="144" x2="96" y2="150" stroke="#6A7F36" strokeOpacity="0.6" strokeWidth="1.1"/>
          <line x1="26" y1="80" x2="32" y2="80" stroke="#6A7F36" strokeOpacity="0.6" strokeWidth="1.1"/><line x1="160" y1="80" x2="166" y2="80" stroke="#6A7F36" strokeOpacity="0.6" strokeWidth="1.1"/>
          <g transform="translate(56, 36) scale(2.5)"><path d={MARK} fill="#C5FF41"/><ellipse {...ELLIPSE} fill="#CEEE8B"/></g>
          <circle cx="132" cy="112" r="14" fill="#0F2417" stroke="#C5FF41" strokeWidth="1.5"/><path d="M126 112L130 116L138 108" stroke="#C5FF41" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        <span className="ms-eyebrow">{renewal ? t('ms.activated.renewed') : t('ms.activated.activated')}</span>
        <h1 className="xl">{!renewal ? t('ms.activated.welcome') : last.queued ? t('ms.activated.nextMonth') : t('ms.activated.back')}</h1>
        <p className="muted">{last.queued ? t('ms.activated.queued', { date: longDay(item.start), name }) : t('ms.activated.active', { name })}</p>
      </section>
      <section className="ms-rise" aria-label={t('ms.activated.cardLabel')}><article className="ms-credential lit">
        <CardArt w={350} h={200} glow={null}><circle cx="300" cy="36" r="70" stroke="#6A7F36" strokeOpacity="0.32" strokeWidth="0.9"/><path d="M12 172C96 156 184 126 330 62" stroke="#C5FF41" strokeOpacity="0.16" strokeWidth="1" strokeDasharray="3 4"/></CardArt>
        <Emboss className="ms-mark-44" fillOpacity={0.36} strokeOpacity={0.34} dotOpacity={0.24}/>
        <div className="ms-rel ms-row"><div><span className="ms-eyebrow">{t('ms.arenaPro')}</span><h2 className="ms-display-md">{name}</h2></div><Pill>{last.queued ? t('ms.startsTag', { date: compactDate(item.start) }) : t('ms.activeTag')}</Pill></div>
        <div className="ms-rel ms-grid-3 ms-ruled"><div><span className="ms-label">{t('ms.activated.memberId')}</span><span className="ms-mono">{ltr(info.membership.id)}</span></div><div><span className="ms-label">{t('ms.activated.sessions')}</span><span className="ms-mono lime">{ltr(`${balance.left} / ${balance.total}`)}</span></div><div className="ms-right"><span className="ms-label">{t('ms.activated.validThru')}</span><span className="ms-mono">{shortYear(item.end)}</span></div></div>
      </article></section>
      <section className="ms-block" aria-label={t('ms.activated.actions')}>
        <button className="ms-cta lg full" onClick={() => go('membership')}>{t('ms.activated.view')}</button>
        <div className="ms-grid-3">
          <button className="ms-quick" onClick={() => go('sports')}><Volleyball size={18} className="lime"/><span>{t('ms.activated.book')}</span></button>
          <button className="ms-quick" onClick={() => openInvoice(item.id)}><ReceiptText size={18} className="lime"/><span>{t('ms.activated.invoice')}</span></button>
          <button className="ms-quick" onClick={() => go('home')}><House size={18} className="lime"/><span>{t('ms.activated.home')}</span></button>
        </div>
      </section>
    </div>
  </section>
}

/* ---------- 43 · My Membership ---------- */
function MyMembership({ go, onOpen, info, name, openInvoice, unread }) {
  const { membership, current, queued, balance } = info
  const shown = current || queued
  const cycles = membership.cycles.slice().sort((a, b) => b.start.localeCompare(a.start))
  return <section className="ms-page with-nav">
    <header className="ms-header"><div><h1 className="xl">{t('ms.my.title')}</h1><p className="muted ms-sub">{t('app.place')}</p></div>
      <div className="ms-header-actions"><button type="button" className="ms-round" aria-label={t('ms.my.manage')} onClick={() => go('membership-renew')}><SlidersHorizontal size={19}/></button>
        <button type="button" className="ms-round" aria-label={t('ms.my.notifications')} onClick={() => onOpen('notifications')}><Bell size={19}/>{unread > 0 && <span className="ms-bell-dot" aria-hidden="true"/>}</button></div></header>
    <div className="ms-main">
      <section aria-label={t('ms.my.cardLabel')}><article className="ms-credential hero-card">
        <div className="ms-hero-card-body">
          <CardArt w={350} h={200} glow={['15%', '10%', '75%', 0.45]}>
            <circle cx="305" cy="40" r="76" stroke="#6A7F36" strokeOpacity="0.32" strokeWidth="0.9"/><path d="M-10 165C92 145 196 112 360 32" stroke="#6A7F36" strokeOpacity="0.3" strokeWidth="1"/><path d="M-10 182C104 162 212 128 360 54" stroke="#C5FF41" strokeOpacity="0.16" strokeWidth="0.9" strokeDasharray="3 4"/>
          </CardArt>
          <Emboss className="ms-mark-48" fillOpacity={0.38} strokeOpacity={0.36} dotOpacity={0.25}/>
          <div className="ms-rel ms-row top"><div className="ms-brand"><Symbol size={24}/><span className="ms-headline-md">{t('ms.arenaPro')}</span></div><Pill>{current ? t('ms.activeTag') : t('ms.startsTag', { date: compactDate(shown.start) })}</Pill></div>
          <div className="ms-rel ms-row bottom"><div><span className="ms-label">{t('ms.my.member')}</span><h2 className="ms-display-md">{name}</h2><p className="ms-mono lime">{ltr(membership.id)}</p></div><div className="ms-right"><span className="ms-label">{t('ms.my.validThrough')}</span><span className="ms-body-sm">{longDay(shown.end)}</span></div></div>
        </div>
        <div className="ms-card-foot"><span className="ms-label">{t('ms.my.clubId')}</span><button className="ms-cta sm" onClick={() => go('membership-card')}><QrCode size={16} aria-hidden="true"/> {t('ms.my.qr')}</button></div>
      </article></section>

      {current && <section className="ms-panel" aria-label={t('ms.my.balanceLabel')}>
        <div className="ms-row baseline"><div><span className="ms-label up">{t('ms.my.balance')}</span><h2 className="ms-display-md">{tNodes('ms.my.remaining', { n: <span className="lime">{balance.left}</span> }, { count: balance.left })}</h2></div><span className="ms-mono muted">{ltr(`${balance.left} / ${balance.total}`)}</span></div>
        <Segments left={balance.left} total={balance.total} label={t('ms.usage.segments', { left: balance.left, total: balance.total })}/>
        <p className="ms-body-sm muted">{t('ms.my.used', { used: balance.used, total: balance.total, date: fullYear(current.end) })}</p>
      </section>}
      {queued && <section className="ms-panel next" aria-label={t('ms.my.nextLabel')}><span className="ms-eyebrow">{t('ms.my.next')}</span><strong className="ms-title">{range(queued)}</strong><p className="ms-body-sm muted">{t('ms.my.nextDetail', { stamp: stampLabel(queued.paidAt) })}</p></section>}

      <section className="ms-grid-4" aria-label={t('ms.my.quick')}>
        <button className="ms-quick" onClick={() => go('membership-card')}><IdCard size={18} className="lime"/><span>{t('ms.my.card')}</span></button>
        <button className="ms-quick" onClick={() => go('sports')}><Volleyball size={18} className="lime"/><span>{t('ms.my.book')}</span></button>
        <button className="ms-quick" onClick={() => go('membership-usage')}><History size={18} className="lime"/><span>{t('ms.my.usage')}</span></button>
        <button className="ms-quick" onClick={() => go('membership-renew')}><RefreshCw size={18} className="lime"/><span>{t('ms.my.renew')}</span></button>
      </section>
      <section className="ms-grid-3" aria-label={t('ms.my.benefitsLabel')}>
        <div className="ms-stat"><span className="ms-mono lime">{t('ms.off')}</span><span className="ms-label">{t('ms.my.memberRate')}</span></div>
        <div className="ms-stat"><strong className="ms-title">{t('ms.my.sports')}</strong><span className="ms-label">{t('ms.my.courts')}</span></div>
        <div className="ms-stat"><strong className="ms-title">{compactDate((queued || shown).end)}</strong><span className="ms-label">{t('ms.my.validUntil')}</span></div>
      </section>

      <section className="ms-block ms-ruled-top" aria-label={t('ms.my.infoLabel')}><h2>{t('ms.my.info')}</h2>
        <Fold title={t('ms.my.planDetails')}><p>{t('ms.my.planText', { amount: sar(PLAN.price, true) })}</p></Fold>
        <Fold title={t('ms.my.terms')}><p>{t('ms.my.termsText', { range: range(shown), renewed: queued && current ? t('ms.my.renewedFor', { range: range(queued) }) : '' })}</p></Fold>
        <Fold title={t('ms.my.payment')}><p>{t('ms.my.paymentText', { method: methodName(shown.method), date: longDay(shown.paidAt.slice(0, 10)) })}</p></Fold>
        <Fold title={t('ms.my.invoices')}>{cycles.map(item => <div key={item.id} className="ms-row ms-invoice-row"><span className="ms-mono muted">{ltr(item.invoice)} · {sar(item.price, true)}</span><button className="ms-link" onClick={() => openInvoice(item.id)}>{t('ms.my.receipt')}</button></div>)}</Fold>
      </section>
    </div>
    <ArenaNav page="membership" go={go}/>
  </section>
}

/* ---------- 44 · Digital Membership Card ---------- */
function MemberCard({ go, info, name }) {
  const [notice, setNotice] = useState('')
  const { membership, status, current, queued, last, balance } = info
  if (!membership) return <Missing go={go} title={t('ms.card.title')} detail={t('ms.card.none')}/>
  const shown = current || queued || last
  const expired = status === 'expired'
  const share = async () => {
    const text = t('ms.card.shareText', { id: membership.id, status: expired ? t('ms.card.ended') : t('ms.card.validThru'), date: fullYear(shown.end) })
    const result = await shareText(t('ms.card.title'), text)
    setNotice(result === 'copied' ? t('ms.card.copied') : result === 'unavailable' ? text : '')
  }
  return <section className="ms-page ms-credential-page">
    <header className="ms-header"><button type="button" className="ms-round" aria-label={t('ms.card.close')} onClick={() => go('membership')}><X size={19}/></button><span className="ms-headline-md wide">{t('ms.card.title')}</span>
      <button type="button" className="ms-round" aria-label={t('ms.card.share')} onClick={share}><Share size={18}/></button></header>
    <div className="ms-main centered">
      <article className={'ms-credential vertical' + (expired ? ' expired' : '')}>
        <div className="ms-vertical-top">
          <svg className="ms-card-art" viewBox="0 0 350 240" fill="none" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <defs><pattern id="ms-qr-net" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M12 0L0 0 0 12" stroke="#C5FF41" strokeOpacity="0.045" strokeWidth="0.6"/></pattern>
              <radialGradient id="ms-qr-glow" cx="85%" cy="18%" r="70%"><stop offset="0%" stopColor="#367040" stopOpacity="0.5"/><stop offset="100%" stopColor="#0F2417" stopOpacity="0"/></radialGradient></defs>
            <rect width="350" height="240" fill="url(#ms-qr-net)"/><rect width="350" height="240" fill="url(#ms-qr-glow)"/>
            <circle cx="306" cy="34" r="74" stroke="#6A7F36" strokeOpacity="0.45" strokeWidth="1"/><circle cx="306" cy="34" r="106" stroke="#6A7F36" strokeOpacity="0.32" strokeWidth="0.9" strokeDasharray="3 5"/><circle cx="306" cy="34" r="138" stroke="#C5FF41" strokeOpacity="0.14" strokeWidth="0.8" strokeDasharray="2 6"/>
            <path d="M-14 210C76 184 176 146 364 56" stroke="#6A7F36" strokeOpacity="0.4" strokeWidth="1.1"/><path d="M-14 226C86 202 192 162 364 82" stroke="#C5FF41" strokeOpacity="0.18" strokeWidth="0.9" strokeDasharray="4 4"/>
            <path d="M14 24V14H28" stroke="#C5FF41" strokeOpacity="0.6" strokeWidth="1.1"/>
          </svg>
          <Emboss className="ms-mark-56" fillOpacity={0.42} strokeOpacity={0.45} dotOpacity={0.28}/>
          <div className="ms-rel ms-row"><div className="ms-brand"><Symbol size={26}/><div><span className="ms-headline-md wide">{t('ms.arenaPro')}</span><span className="ms-label">{t('app.place')}</span></div></div>
            {expired ? <Pill tone="muted">{t('ms.expiredTag')}</Pill> : <Pill>{current ? t('ms.card.activeMembership') : t('ms.startsTag', { date: compactDate(shown.start) })}</Pill>}</div>
          <div className="ms-rel ms-row bottom spaced"><div><span className="ms-eyebrow">{t('ms.card.member')}</span><h1 className="xl">{name}</h1></div><div className="ms-right"><span className="ms-label up">{t('ms.card.memberId')}</span><span className="ms-mono lime">{ltr(membership.id)}</span></div></div>
        </div>
        <div className="ms-scan">
          <div className={'ms-qr-frame' + (expired ? ' void' : '')}>
            <QR data={`D1-MEMBER|${membership.id}|ARENA-PRO|${shown.end}`} label={expired ? t('ms.card.qrVoid', { id: membership.id }) : t('ms.card.qr', { id: membership.id })}/>
            {expired && <span className="ms-qr-void">{t('ms.card.notValid')}</span>}
          </div>
          <p className="ms-body-sm">{expired ? t('ms.card.scanEnded') : t('ms.card.scan')}</p>
        </div>
        <div className="ms-grid-3 ms-serial"><div><span className="ms-label">{t('ms.card.rate')}</span><span className="ms-mono lime">{expired ? t('ms.card.standard') : t('ms.off')}</span></div>
          <div className="ms-mid"><span className="ms-label">{t('ms.card.balance')}</span><span className="ms-mono">{ltr(current ? `${balance.left} / ${balance.total}` : expired ? '0 / 10' : '10 / 10')}</span></div>
          <div className="ms-right"><span className="ms-label">{expired ? t('ms.card.endedLabel') : t('ms.card.validThru2')}</span><span className="ms-mono">{shortYear(shown.end)}</span></div></div>
      </article>
      {notice && <p className="checkout-notice" role="status">{notice}</p>}
    </div>
    <footer className="ms-foot"><button className="ms-ghost" onClick={() => go('membership')}>{t('ms.card.back')}</button></footer>
  </section>
}

/* ---------- 45 · Usage History ---------- */
function Usage({ go, info, store, openBooking }) {
  const [filter, setFilter] = useState('all')
  const { membership, current, last } = info
  const item = current || last
  if (!membership || !item) return <Missing go={go} title={t('ms.usage.title')} detail={t('ms.usage.none')}/>
  const uses = creditUses(store.bookings, item.id)
  const balance = cycleBalance(store.bookings, item)
  const shown = uses.filter(({ booking }) => filter === 'all' || booking.sport === filter)
  const saved = shown.reduce((sum, { session }) => sum + session.standard - session.amount, 0)
  const filters = ['all', 'padel', 'football', 'badminton']
  const month = formatDate(item.start, { month: 'long' })
  const key = (event, index) => {
    const rtl = document.documentElement.dir === 'rtl'
    const next = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 }[event.key]
    if (event.key === 'Home' || event.key === 'End' || next) {
      event.preventDefault()
      const target = event.key === 'Home' ? 0 : event.key === 'End' ? filters.length - 1 : (index + next + filters.length) % filters.length
      setFilter(filters[target]); event.currentTarget.parentElement.children[target].focus()
    }
  }
  return <section className="ms-page">
    <Header title={t('ms.usage.title')} back={() => go('membership')} backLabel={t('ms.usage.back')} right={<span className="ms-mono muted">{ltr(membership.id)}</span>}/>
    <div className="ms-main tight">
      <section className="ms-panel" aria-label={t('ms.usage.overview')}>
        <div className="ms-row baseline"><div><span className="ms-label up">{t('ms.usage.cycle', { month: monthYear(item.start) })}</span><h2 className="ms-headline-lg">{tNodes('ms.usage.status', { left: <span className="lime">{balance.left}</span>, used: balance.used })}</h2></div><span className="ms-mono muted">{t('ms.usage.total', { count: balance.total })}</span></div>
        <Segments left={balance.left} total={balance.total} size="sm" label={t('ms.usage.segments', { left: balance.left, total: balance.total })}/>
        <div className="ms-grid-2 ms-ruled"><div className="ms-mini"><span className="ms-label up">{t('ms.usage.savings')}</span><span className="ms-mono-lg lime">{sar(balance.saved, true)}</span></div><div className="ms-mini"><span className="ms-label up">{current ? t('ms.usage.validThrough') : t('ms.usage.ended')}</span><span className="ms-mono-lg">{fullYear(item.end)}</span></div></div>
      </section>
      <div className="ms-filters" role="tablist" aria-label={t('ms.usage.filter')}>
        {filters.map((value, index) => <button key={value} role="tab" aria-selected={filter === value} tabIndex={filter === value ? 0 : -1} onClick={() => setFilter(value)} onKeyDown={event => key(event, index)}>{value === 'all' ? t('ms.usage.all') : sportName(value)}</button>)}
      </div>
      <section className="ms-block" aria-label={t('ms.usage.sessions')} role="tabpanel">
        <div className="ms-row baseline"><h2>{t('ms.usage.activity', { month })}</h2><span className="ms-label" aria-live="polite">{t('ms.usage.count', { count: shown.length, amount: sar(saved, true) })}</span></div>
        {shown.map(({ booking, session, index }) => <button key={booking.reference + index} className="ms-activity" onClick={() => openBooking(booking.reference, index)}>
          <div className="ms-row"><div className="ms-activity-left"><span className="ms-icon-box">{usageArt[booking.sport]}</span><div><h3>{t('sport.title.' + booking.sport)} · {spaceShort(session, booking.sport)}</h3><p className="ms-body-sm muted">{fullYear(session.date)} · {hours(session)}</p></div></div>
            <div className="ms-right"><span className="ms-mono lime">−{sar(session.standard - session.amount, true)}</span><span className="ms-label">{t('ms.usage.off')}</span></div></div>
          <div className="ms-row ms-ruled-soft"><span className="ms-label">{session.date >= DEMO_TODAY ? t('ms.usage.upcoming') : ''}{t('ms.usage.used')}</span><span className="ms-ref">{ltr(booking.reference)}<ChevronRight size={14} aria-hidden="true"/></span></div>
        </button>)}
        {!shown.length && <div className="ms-empty small"><p className="muted">{filter === 'all' ? t('ms.usage.emptyAll') : t('ms.usage.empty', { sport: sportName(filter) })}</p><button className="ms-link" onClick={() => go(filter === 'all' ? 'sports' : filter)}>{t('ms.usage.book')}</button></div>}
      </section>
    </div>
  </section>
}

/* ---------- 46 · Renew Membership ---------- */
function Renew({ go, setStore, info, openInvoice }) {
  const [method, setMethod] = useState('apple')
  const [choosing, setChoosing] = useState(false)
  const [busy, pay] = usePurchase(setStore, go)
  const { membership, status, current, queued, last, balance } = info
  if (!membership) return <Missing go={go} title={t('ms.renew.title')} detail={t('ms.renew.none')} action={t('ms.renew.explore')} to="membership-plan"/>
  const active = status === 'active' && current
  const start = active ? addDays(current.end, 1) : DEMO_TODAY
  const next = { start, end: cycleEnd(start) }
  const shownCurrent = current || last
  return <section className="ms-page">
    <Header title={t('ms.renew.title')} back={() => go('membership')} backLabel={t('ms.usage.back')} right={<span className="ms-mono muted">{ltr(membership.id)}</span>}/>
    <div className="ms-main with-bar">
      <section aria-label={t('ms.renew.currentLabel')}><article className="ms-current">
        <svg className="ms-current-mark" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d={MARK} fill="#6A7F36" fillOpacity="0.18"/></svg>
        <div><span className="ms-label up">{t('ms.renew.current')}</span><h2 className="ms-headline-lg">{t('ms.renew.planName')}</h2><p className="ms-body-sm muted">{active ? t('ms.renew.expires', { date: fullYear(current.end), count: balance.left }) : t('ms.renew.ended', { date: fullYear(shownCurrent.end) })}</p></div>
        <span className={'ms-chip' + (active ? '' : ' neutral')}>{active ? t('ms.activeTag') : t('ms.expiredTag')}</span>
      </article></section>

      {queued ? <section className="ms-panel next" aria-label={t('ms.renew.queuedLabel')}>
        <span className="ms-eyebrow">{t('ms.renew.queuedLabel')}</span><h2 className="ms-headline-lg">{range(queued)}</h2>
        <p className="ms-body-sm muted">{t('ms.renew.queuedDetail', { date: longDay(queued.start) })}</p>
        <button className="ms-cta full" onClick={() => openInvoice(queued.id)}><ReceiptText size={16}/> {t('ms.renew.queuedInvoice')}</button>
      </section> : <>
        <section className="ms-timeline" aria-label={t('ms.renew.timeline')}>
          <div className="ms-cycle old"><div><span className="ms-label up">{active ? t('ms.renew.currentCycle') : t('ms.renew.lastCycle')}</span><span className="ms-title muted">{range(shownCurrent)}</span></div><span className="ms-mono muted">{active ? t('ms.renew.left', { count: balance.left }) : t('ms.renew.endedTag')}</span></div>
          <svg className="ms-arrow" viewBox="0 0 128 32" fill="none" aria-hidden="true"><line x1="64" y1="0" x2="64" y2="32" stroke="#6A7F36" strokeOpacity="0.6" strokeWidth="1.2"/><circle cx="64" cy="16" r="10" fill="#0F2417" stroke="#C5FF41" strokeWidth="1.2"/><path d="M64 12V20M64 20L61 17M64 20L67 17" stroke="#C5FF41" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>
          <div className="ms-cycle new"><div><span className="ms-eyebrow">{active ? t('ms.renew.newCycle') : t('ms.renew.newToday')}</span><span className="ms-headline-lg">{range(next)}</span><span className="ms-body-sm on-green">{t('ms.renew.fresh')}</span></div><span className="ms-mono lime">{sar(PLAN.price, true)}</span></div>
        </section>
        <section className="ms-panel" aria-label={t('ms.renew.summary')}><Breakdown title={null} label={t('ms.pay.oneMonth')}/>
          <p className="ms-body-sm muted ms-ruled-soft">{active ? t('ms.renew.carry', { date: fullYear(current.end) }) : t('ms.renew.today')}</p></section>
        <section className="ms-block" aria-label={t('ms.checkout.methodTitle')}><h2>{t('ms.checkout.methodTitle')}</h2>
          {choosing ? <PaymentChoice method={method} setMethod={setMethod}/> :
            <div className="ms-pay on static"><span className="ms-pay-left"><MethodLogo id={method}/><span><strong className="ms-title">{methodName(method)}</strong><span className="ms-body-sm muted">{t('ms.renew.oneTime')}</span></span></span>
              <button className="ms-link" onClick={() => setChoosing(true)}>{t('action.change')}</button></div>}
          {choosing && <button className="ms-link self-end" onClick={() => setChoosing(false)}>{t('action.done')}</button>}
          <p className="ms-body-sm muted">{t('ms.renew.simulated')}</p>
        </section>
      </>}
    </div>
    {!queued && <footer className="ms-bar single"><button className="ms-cta lg full" disabled={Boolean(busy)} onClick={() => pay(method)}>{busy ? t('ms.renew.processing') : t('ms.renew.button', { amount: sar(PLAN.price, true) })}</button></footer>}
  </section>
}

/* ---------- 47 · Membership Expired ---------- */
function Expired({ go, info, name }) {
  const { membership, last } = info
  return <section className="ms-page with-nav">
    <div className="ms-main roomy">
      <section className="ms-hero-state" aria-label={t('ms.expired.label')}>
        <svg className="ms-expired-art" viewBox="0 0 160 128" fill="none" aria-hidden="true">
          <circle cx="80" cy="64" r="52" stroke="#2F3132" strokeWidth="1" strokeDasharray="3 4"/>
          <path d="M34 44A48 48 0 0 1 112 28" stroke="#6A7F36" strokeOpacity="0.45" strokeWidth="1.2" strokeLinecap="round"/><path d="M126 84A48 48 0 0 1 48 100" stroke="#6A7F36" strokeOpacity="0.3" strokeWidth="1" strokeDasharray="3 3"/>
          <g transform="translate(56, 20) scale(1.65)"><path d={MARK} fill="#1E2225" stroke="#6A7F36" strokeOpacity="0.35" strokeWidth="0.4"/><ellipse {...ELLIPSE} fill="#6A7F36" fillOpacity="0.35"/></g>
          <rect x="56" y="44" width="48" height="44" rx="6" fill="#16191B" stroke="#92989E" strokeOpacity="0.7" strokeWidth="1.3"/><line x1="56" y1="56" x2="104" y2="56" stroke="#2F3132" strokeWidth="1.2"/>
          <line x1="68" y1="39" x2="68" y2="47" stroke="#92989E" strokeOpacity="0.7" strokeWidth="1.3" strokeLinecap="round"/><line x1="92" y1="39" x2="92" y2="47" stroke="#92989E" strokeOpacity="0.7" strokeWidth="1.3" strokeLinecap="round"/>
          <path d="M74 68L86 80M86 68L74 80" stroke="#92989E" strokeWidth="1.8" strokeLinecap="round"/>
        </svg>
        <span className="ms-eyebrow warning">{t('ms.expired.eyebrow')}</span><h1 className="xl">{t('ms.expired.title')}</h1><p className="muted">{t('ms.expired.detail')}</p>
      </section>
      <section aria-label={t('ms.expired.cardLabel')}><article className="ms-credential muted-card">
        <Emboss className="ms-mark-44" fillOpacity={0.45} stroke="#2F3132" strokeOpacity={1} strokeWidth={0.4} dot={null}/>
        <div className="ms-rel ms-row"><div><span className="ms-label up wide">{t('ms.arenaPro')}</span><h2 className="ms-display-md">{name}</h2></div><Pill tone="muted">{t('ms.expiredTag')}</Pill></div>
        <div className="ms-rel ms-split ms-ruled"><div><span className="ms-label up">{t('ms.expired.memberId')}</span><span className="ms-mono muted">{ltr(membership.id)}</span></div><div className="ms-right"><span className="ms-label up">{t('ms.expired.endedOn')}</span><span className="ms-mono muted">{fullYear(last.end)}</span></div></div>
      </article></section>
      <section className="ms-panel low" aria-label={t('ms.expired.infoLabel')}>
        <div className="ms-line"><span>{t('ms.expired.previous')}</span><strong className="ms-title">{t('ms.arenaPro')}</strong></div>
        <div className="ms-line"><span>{t('ms.expired.price')}</span><span className="ms-mono lime">{t('ms.expired.perMonth', { amount: sar(PLAN.price, true) })}</span></div>
        <div className="ms-line"><span>{t('ms.expired.benefits')}</span><span className="ms-label-md">{t('ms.expired.benefitsValue')}</span></div>
      </section>
      <section className="ms-block" aria-label={t('ms.expired.actions')}>
        <button className="ms-cta lg full" onClick={() => go('membership-renew')}>{t('ms.expired.renew')}</button>
        <button className="ms-ghost" onClick={() => go('membership-discover')}>{t('ms.expired.other')}</button>
        <button className="ms-plain" onClick={() => go('sports')}>{t('ms.expired.standard')}</button>
      </section>
    </div>
    <ArenaNav page="membership" go={go}/>
  </section>
}

/* ---------- Membership invoice (reuses the booking invoice layout) ---------- */
function Invoice({ go, info, store, name, phone }) {
  const [notice, setNotice] = useState('')
  const item = info.membership?.cycles.find(entry => entry.id === store.memberDoc)
  if (!item) return <Missing go={go} title={t('ms.invoice.title')} detail={t('ms.invoice.none')}/>
  const back = () => { const from = history.state?.from; go([...membershipRoutes, 'payments', 'notifications'].includes(from) && from !== 'membership-invoice' ? from : 'membership') }
  const createPdf = async () => {
    const { jsPDF } = await import('jspdf')
    const QRCode = (await import('qrcode')).default
    const pdf = new jsPDF()
    pdf.setFontSize(25); pdf.text('DISTRICT 1', 18, 25)
    pdf.setFontSize(11); pdf.text('Jubail, KSA   |   Sample tax invoice', 18, 34)
    pdf.text(`${item.invoice}  /  ${info.membership.id}`, 18, 44); pdf.text('Billed to ' + (/^[\x00-\x7F]*$/.test(name) ? name : 'District 1 member'), 18, 53)
    pdf.text(`Arena Pro membership (1 month)  |  ${englishDay(item.start)} - ${englishDay(item.end)}`, 18, 66)
    pdf.text([`Subtotal: ${englishSar(PLAN.net)}`, `VAT (15%): ${englishSar(PLAN.vat)}`, `Total paid: ${englishSar(PLAN.price)} via ${englishMethod[item.method] || 'Demo payment card'}`], 18, 78)
    pdf.addImage(await QRCode.toDataURL(`DISTRICT1 DEMO INVOICE ${item.invoice} ${englishSar(PLAN.price)}`), 'PNG', 18, 100, 37, 37)
    pdf.text('Demo billing QR. Not valid for club entry.', 18, 144)
    return pdf
  }
  const download = async () => { try { (await createPdf()).save(item.invoice + '.pdf') } catch { setNotice(t('ms.invoice.pdfError')) } }
  const share = async () => {
    try {
      const pdf = await createPdf()
      const result = await shareFile(t('app.name') + ' · ' + item.invoice, pdf.output('blob'), item.invoice + '.pdf')
      if (result === 'unavailable') { pdf.save(item.invoice + '.pdf'); setNotice(t('ms.invoice.downloaded')) }
    } catch { setNotice(t('ms.invoice.shareError')) }
  }
  return <section className="checkout-page"><header className="checkout-header"><button className="icon-button" aria-label={t('action.back')} onClick={back}><ArrowLeft size={18}/></button><div><h1>{t('ms.invoice.heading')}</h1></div><span className="checkout-pin success">{t('ms.invoice.paid')}</span></header>
    <div className="checkout-content"><article className="invoice-paper"><header><div><h2>{t('app.name')}</h2><p>{t('ms.invoice.venue')}</p></div><span><b>{t('ms.invoice.sample')}</b><small>{ltr(item.invoice)}</small></span></header>
      <div className="invoice-customer"><div><small>{t('ms.invoice.billed')}</small><strong>{name}</strong>{phone && <span>{phone}</span>}</div><div><small>{t('ms.invoice.memberId')}</small><strong>{ltr(info.membership.id)}</strong><span>{fullYear(item.paidAt.slice(0, 10))}</span></div></div>
      <section><small>{item.kind === 'renewal' ? t('ms.invoice.renewal') : t('ms.invoice.purchase')}</small><h3>{t('ms.invoice.plan')}</h3><p>{t('ms.invoice.detail', { range: range(item) })}</p></section>
      <dl className="checkout-money"><div><dt>{t('ms.invoice.net')}</dt><dd>{sar(PLAN.net, true)}</dd></div><div><dt>{t('ms.invoice.vat')}</dt><dd>{sar(PLAN.vat, true)}</dd></div><div className="checkout-total"><dt>{t('ms.invoice.total')}</dt><dd>{sar(PLAN.price, true)}</dd></div></dl>
      <p className="invoice-paid">{t('ms.invoice.paidLine', { method: methodName(item.method), amount: sar(PLAN.price, true) })}</p>
      <footer><div><strong>{t('ms.invoice.qrTitle')}</strong><p>{t('ms.invoice.qrDetail')}</p></div><QR data={`DISTRICT1 DEMO INVOICE ${item.invoice} ${info.membership.id} ${englishSar(PLAN.price)}`} label={t('ms.invoice.qr')}/></footer>
    </article><div className="invoice-actions"><button className="button primary" onClick={download}><Download size={16}/> {t('ms.invoice.download')}</button><button className="button secondary" onClick={share}><Share2 size={16}/> {t('ms.invoice.share')}</button></div>
      {notice && <p className="checkout-notice" role="status">{notice}</p>}<button className="button secondary" onClick={back}>{t('ms.invoice.back')}</button></div></section>
}

/* ---------- Router ---------- */
export function MembershipScreens({ route, go, store, setStore, signedIn, name, phone, onOpen, onSignIn, openBooking, unread = 0 }) {
  const info = memberSummary(store)
  const fullName = (name || '').trim()
  const first = fullName.split(/\s+/)[0] || fullName
  const openInvoice = id => { setStore(old => ({ ...old, memberDoc: id })); go('membership-invoice') }
  // Discovery leads to the plan; the plan's CTA signs guests in first and sends existing members to renewal.
  const getPlan = () => go('membership-plan')
  const planCta = () => !signedIn ? onSignIn() : info.membership ? go('membership-renew') : go('membership-checkout')
  const ctaLabel = signedIn && info.membership ? t('ms.plan.renew') : t('ms.plan.get')
  const planBack = () => { const from = history.state?.from; go(['membership', 'membership-discover', 'my-profile'].includes(from) ? from : 'membership') }
  const maskedPhone = phone ? ltr('+966 ' + phone.slice(0, 2) + ' ••• ' + phone.slice(-4)) : ''

  if (route === 'membership') {
    if (!signedIn || info.status === 'none') return <Discovery {...{ go, onOpen, getPlan }}/>
    if (info.status === 'expired') return <Expired {...{ go, info }} name={first}/>
    return <MyMembership {...{ go, onOpen, info, openInvoice, unread }} name={first}/>
  }
  if (route === 'membership-discover') return <Discovery {...{ go, onOpen, getPlan }}/>
  if (route === 'membership-plan') return <PlanDetails back={planBack} getPlan={planCta} ctaLabel={ctaLabel}/>
  if (!signedIn) return <Missing go={go} title={t('ms.arenaPro')} detail={t('ms.missing.signIn')} action={t('action.signIn')} to="sign-in"/>
  if (route === 'membership-checkout') return info.membership ? <Renew {...{ go, setStore, info, openInvoice }}/> : <Checkout {...{ go, setStore }} name={first}/>
  if (route === 'membership-activated') return <Activated {...{ go, info, store, openInvoice }} name={first}/>
  if (route === 'membership-card') return <MemberCard {...{ go, info }} name={first}/>
  if (route === 'membership-usage') return <Usage {...{ go, info, store }} openBooking={(ref, index) => openBooking(ref, index, 'membership-usage')}/>
  if (route === 'membership-renew') return <Renew {...{ go, setStore, info, openInvoice }}/>
  return <Invoice {...{ go, info, store }} phone={maskedPhone} name={fullName}/>
}

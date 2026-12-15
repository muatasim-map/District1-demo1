import { useState } from 'react'
import {
  Bell,
  ChevronRight,
  Download,
  History,
  IdCard,
  QrCode,
  RefreshCw,
  Share,
  Share2,
  SlidersHorizontal,
  Volleyball,
  X,
} from 'lucide-react'
import { t, tNodes, ltr } from '../../i18n'
import { backTarget } from '../../navigation/routes'
import { ArenaNav } from '../../ui/ArenaNav'
import { QR } from '../../ui/QR'
import { MemberCardQrBackdrop } from '../../assets/illustrations/membership'
import { DEMO_TODAY } from '../../domain/bookings'
import { PLAN, creditUses, cycleBalance } from '../../domain/membership'
import type { MemberSummary } from '../../domain/membership'
import type { Store } from '../../domain'
import { compactDate, formatDate, hours, longDay, monthYear, sar, stampLabel } from '../../domain/format'
import { shareText } from '../../platform'
import { englishDay, englishSar } from '../../platform/bookingShare'
import { downloadInvoicePdf, shareInvoicePdf } from '../../platform/invoicePdf'
import { methodName, spaceShort, sportName } from '../../ui/labels'
import { Button, PageHeader, useTablistKeys } from '../../ui/kit'
import { InvoicePaper } from '../../ui/InvoicePaper'
import {
  CardArt,
  Emboss,
  Fold,
  Header,
  Missing,
  Pill,
  Segments,
  Symbol,
  fullYear,
  range,
  shortYear,
  usageArt,
} from './MembershipArt'

/* ---------- 43 · My Membership ---------- */
export function MyMembership({
  go,
  onOpen,
  info,
  name,
  openInvoice,
  unread,
}: {
  go: (name: string, replace?: boolean) => void
  onOpen: (name: string) => void
  info: MemberSummary
  name: string
  openInvoice: (id: string) => void
  unread: number
}) {
  const { membership, current, queued, balance } = info
  const shown = current || queued
  if (!membership || !shown) return <Missing go={go} title={t('ms.my.title')} detail={t('ms.missing.none')} />
  const cycles = membership.cycles.slice().sort((a, b) => b.start.localeCompare(a.start))
  return (
    <section className="ms-page with-nav">
      <header className="ms-header">
        <div>
          <h1 className="xl">{t('ms.my.title')}</h1>
          <p className="muted ms-sub">{t('app.place')}</p>
        </div>
        <div className="ms-header-actions">
          <button
            type="button"
            className="ms-round"
            aria-label={t('ms.my.manage')}
            onClick={() => go('membership-renew')}
          >
            <SlidersHorizontal size={19} />
          </button>
          <button
            type="button"
            className="ms-round"
            aria-label={t('ms.my.notifications')}
            onClick={() => onOpen('notifications')}
          >
            <Bell size={19} />
            {unread > 0 && <span className="ms-bell-dot" aria-hidden="true" />}
          </button>
        </div>
      </header>
      <div className="ms-main">
        <section aria-label={t('ms.my.cardLabel')}>
          <article className="ms-credential hero-card">
            <div className="ms-hero-card-body">
              <CardArt w={350} h={200} glow={['15%', '10%', '75%', 0.45]}>
                <circle cx="305" cy="40" r="76" stroke="#6A7F36" strokeOpacity="0.32" strokeWidth="0.9" />
                <path d="M-10 165C92 145 196 112 360 32" stroke="#6A7F36" strokeOpacity="0.3" strokeWidth="1" />
                <path
                  d="M-10 182C104 162 212 128 360 54"
                  stroke="#C5FF41"
                  strokeOpacity="0.16"
                  strokeWidth="0.9"
                  strokeDasharray="3 4"
                />
              </CardArt>
              <Emboss className="ms-mark-48" fillOpacity={0.38} strokeOpacity={0.36} dotOpacity={0.25} />
              <div className="ms-rel ms-row top">
                <div className="ms-brand">
                  <Symbol size={24} />
                  <span className="ms-headline-md">{t('ms.arenaPro')}</span>
                </div>
                <Pill>{current ? t('ms.activeTag') : t('ms.startsTag', { date: compactDate(shown.start) })}</Pill>
              </div>
              <div className="ms-rel ms-row bottom">
                <div>
                  <span className="ms-label">{t('ms.my.member')}</span>
                  <h2 className="ms-display-md">{name}</h2>
                  <p className="ms-mono lime">{ltr(membership.id)}</p>
                </div>
                <div className="ms-right">
                  <span className="ms-label">{t('ms.my.validThrough')}</span>
                  <span className="ms-body-sm">{longDay(shown.end)}</span>
                </div>
              </div>
            </div>
            <div className="ms-card-foot">
              <span className="ms-label">{t('ms.my.clubId')}</span>
              <button className="ms-cta sm" onClick={() => go('membership-card')}>
                <QrCode size={16} aria-hidden="true" /> {t('ms.my.qr')}
              </button>
            </div>
          </article>
        </section>

        {current && (
          <section className="ms-panel" aria-label={t('ms.my.balanceLabel')}>
            <div className="ms-row baseline">
              <div>
                <span className="ms-label up">{t('ms.my.balance')}</span>
                <h2 className="ms-display-md">
                  {tNodes(
                    'ms.my.remaining',
                    { n: <span className="lime">{balance.left}</span> },
                    { count: balance.left }
                  )}
                </h2>
              </div>
              <span className="ms-mono muted">{ltr(`${balance.left} / ${balance.total}`)}</span>
            </div>
            <Segments
              left={balance.left}
              total={balance.total}
              label={t('ms.usage.segments', { left: balance.left, total: balance.total })}
            />
            <p className="ms-body-sm muted">
              {t('ms.my.used', { used: balance.used, total: balance.total, date: fullYear(current.end) })}
            </p>
          </section>
        )}
        {queued && (
          <section className="ms-panel next" aria-label={t('ms.my.nextLabel')}>
            <span className="ms-eyebrow">{t('ms.my.next')}</span>
            <strong className="ms-title">{range(queued)}</strong>
            <p className="ms-body-sm muted">{t('ms.my.nextDetail', { stamp: stampLabel(queued.paidAt) })}</p>
          </section>
        )}

        <section className="ms-grid-4" aria-label={t('ms.my.quick')}>
          <button className="ms-quick" onClick={() => go('membership-card')}>
            <IdCard size={18} className="lime" />
            <span>{t('ms.my.card')}</span>
          </button>
          <button className="ms-quick" onClick={() => go('sports')}>
            <Volleyball size={18} className="lime" />
            <span>{t('ms.my.book')}</span>
          </button>
          <button className="ms-quick" onClick={() => go('membership-usage')}>
            <History size={18} className="lime" />
            <span>{t('ms.my.usage')}</span>
          </button>
          <button className="ms-quick" onClick={() => go('membership-renew')}>
            <RefreshCw size={18} className="lime" />
            <span>{t('ms.my.renew')}</span>
          </button>
        </section>
        <section className="ms-grid-3" aria-label={t('ms.my.benefitsLabel')}>
          <div className="ms-stat">
            <span className="ms-mono lime">{t('ms.off')}</span>
            <span className="ms-label">{t('ms.my.memberRate')}</span>
          </div>
          <div className="ms-stat">
            <strong className="ms-title">{t('ms.my.sports')}</strong>
            <span className="ms-label">{t('ms.my.courts')}</span>
          </div>
          <div className="ms-stat">
            <strong className="ms-title">{compactDate((queued || shown).end)}</strong>
            <span className="ms-label">{t('ms.my.validUntil')}</span>
          </div>
        </section>

        <section className="ms-block ms-ruled-top" aria-label={t('ms.my.infoLabel')}>
          <h2>{t('ms.my.info')}</h2>
          <Fold title={t('ms.my.planDetails')}>
            <p>{t('ms.my.planText', { amount: sar(PLAN.price, true) })}</p>
          </Fold>
          <Fold title={t('ms.my.terms')}>
            <p>
              {t('ms.my.termsText', {
                range: range(shown),
                renewed: queued && current ? t('ms.my.renewedFor', { range: range(queued) }) : '',
              })}
            </p>
          </Fold>
          <Fold title={t('ms.my.payment')}>
            <p>
              {t('ms.my.paymentText', { method: methodName(shown.method), date: longDay(shown.paidAt.slice(0, 10)) })}
            </p>
          </Fold>
          <Fold title={t('ms.my.invoices')}>
            {cycles.map(item => (
              <div key={item.id} className="ms-row ms-invoice-row">
                <span className="ms-mono muted">
                  {ltr(item.invoice)} · {sar(item.price, true)}
                </span>
                <button className="ms-link" onClick={() => openInvoice(item.id)}>
                  {t('ms.my.receipt')}
                </button>
              </div>
            ))}
          </Fold>
        </section>
      </div>
      <ArenaNav page="membership" go={go} />
    </section>
  )
}

/* ---------- 44 · Digital Membership Card ---------- */
export function MemberCard({
  go,
  info,
  name,
}: {
  go: (name: string, replace?: boolean) => void
  info: MemberSummary
  name: string
}) {
  const [notice, setNotice] = useState('')
  const { membership, status, current, queued, last, balance } = info
  const shown = current || queued || last
  if (!membership || !shown) return <Missing go={go} title={t('ms.card.title')} detail={t('ms.card.none')} />
  const expired = status === 'expired'
  const share = async () => {
    const text = t('ms.card.shareText', {
      id: membership.id,
      status: expired ? t('ms.card.ended') : t('ms.card.validThru'),
      date: fullYear(shown.end),
    })
    const result = await shareText(t('ms.card.title'), text)
    setNotice(result === 'copied' ? t('ms.card.copied') : result === 'unavailable' ? text : '')
  }
  return (
    <section className="ms-page ms-credential-page">
      <header className="ms-header">
        <button type="button" className="ms-round" aria-label={t('ms.card.close')} onClick={() => go('membership')}>
          <X size={19} />
        </button>
        <span className="ms-headline-md wide">{t('ms.card.title')}</span>
        <button type="button" className="ms-round" aria-label={t('ms.card.share')} onClick={share}>
          <Share size={18} />
        </button>
      </header>
      <div className="ms-main centered">
        <article className={'ms-credential vertical' + (expired ? ' expired' : '')}>
          <div className="ms-vertical-top">
            <MemberCardQrBackdrop expired={expired} />
            <Emboss className="ms-mark-56" fillOpacity={0.42} strokeOpacity={0.45} dotOpacity={0.28} />
            <div className="ms-rel ms-row">
              <div className="ms-brand">
                <Symbol size={26} />
                <div>
                  <span className="ms-headline-md wide">{t('ms.arenaPro')}</span>
                  <span className="ms-label">{t('app.place')}</span>
                </div>
              </div>
              {expired ? (
                <Pill tone="muted">{t('ms.expiredTag')}</Pill>
              ) : (
                <Pill>
                  {current ? t('ms.card.activeMembership') : t('ms.startsTag', { date: compactDate(shown.start) })}
                </Pill>
              )}
            </div>
            <div className="ms-rel ms-row bottom spaced">
              <div>
                <span className="ms-eyebrow">{t('ms.card.member')}</span>
                <h1 className="xl">{name}</h1>
              </div>
              <div className="ms-right">
                <span className="ms-label up">{t('ms.card.memberId')}</span>
                <span className="ms-mono lime">{ltr(membership.id)}</span>
              </div>
            </div>
          </div>
          <div className="ms-scan">
            <div className={'ms-qr-frame' + (expired ? ' void' : '')}>
              <QR
                data={`D1-MEMBER|${membership.id}|ARENA-PRO|${shown.end}`}
                label={expired ? t('ms.card.qrVoid', { id: membership.id }) : t('ms.card.qr', { id: membership.id })}
              />
              {expired && <span className="ms-qr-void">{t('ms.card.notValid')}</span>}
            </div>
            <p className="ms-body-sm">{expired ? t('ms.card.scanEnded') : t('ms.card.scan')}</p>
          </div>
          <div className="ms-grid-3 ms-serial">
            <div>
              <span className="ms-label">{t('ms.card.rate')}</span>
              <span className="ms-mono lime">{expired ? t('ms.card.standard') : t('ms.off')}</span>
            </div>
            <div className="ms-mid">
              <span className="ms-label">{t('ms.card.balance')}</span>
              <span className="ms-mono">
                {ltr(
                  current ? `${balance.left} / ${balance.total}` : `${expired ? 0 : PLAN.credits} / ${PLAN.credits}`
                )}
              </span>
            </div>
            <div className="ms-right">
              <span className="ms-label">{expired ? t('ms.card.endedLabel') : t('ms.card.validThru2')}</span>
              <span className="ms-mono">{shortYear(shown.end)}</span>
            </div>
          </div>
        </article>
        {notice && (
          <p className="checkout-notice" role="status">
            {notice}
          </p>
        )}
      </div>
      <footer className="ms-foot">
        <button className="ms-ghost" onClick={() => go('membership')}>
          {t('ms.card.back')}
        </button>
      </footer>
    </section>
  )
}

/* ---------- 45 · Usage History ---------- */
const filters = ['all', 'padel', 'football', 'badminton'] as const
type Filter = (typeof filters)[number]

export function Usage({
  go,
  info,
  store,
  openBooking,
}: {
  go: (name: string, replace?: boolean) => void
  info: MemberSummary
  store: Store
  openBooking: (ref: string, index: number) => void
}) {
  const [filter, setFilter] = useState<Filter>('all')
  const { refs: filterRefs, onKeyDown: onFilterKey } = useTablistKeys(filters, filter, setFilter)
  const { membership, current, last } = info
  const item = current || last
  if (!membership || !item) return <Missing go={go} title={t('ms.usage.title')} detail={t('ms.usage.none')} />
  const uses = creditUses(store.bookings, item.id)
  const balance = cycleBalance(store.bookings, item)
  const shown = uses.filter(({ booking }) => filter === 'all' || booking.sport === filter)
  const saved = shown.reduce((sum, { session }) => sum + (session.standard ?? session.amount) - session.amount, 0)
  const month = formatDate(item.start, { month: 'long' })
  return (
    <section className="ms-page">
      <Header
        title={t('ms.usage.title')}
        back={() => go('membership')}
        backLabel={t('ms.usage.back')}
        right={<span className="ms-mono muted">{ltr(membership.id)}</span>}
      />
      <div className="ms-main tight">
        <section className="ms-panel" aria-label={t('ms.usage.overview')}>
          <div className="ms-row baseline">
            <div>
              <span className="ms-label up">{t('ms.usage.cycle', { month: monthYear(item.start) })}</span>
              <h2 className="ms-headline-lg">
                {tNodes('ms.usage.status', { left: <span className="lime">{balance.left}</span>, used: balance.used })}
              </h2>
            </div>
            <span className="ms-mono muted">{t('ms.usage.total', { count: balance.total })}</span>
          </div>
          <Segments
            left={balance.left}
            total={balance.total}
            size="sm"
            label={t('ms.usage.segments', { left: balance.left, total: balance.total })}
          />
          <div className="ms-grid-2 ms-ruled">
            <div className="ms-mini">
              <span className="ms-label up">{t('ms.usage.savings')}</span>
              <span className="ms-mono-lg lime">{sar(balance.saved, true)}</span>
            </div>
            <div className="ms-mini">
              <span className="ms-label up">{current ? t('ms.usage.validThrough') : t('ms.usage.ended')}</span>
              <span className="ms-mono-lg">{fullYear(item.end)}</span>
            </div>
          </div>
        </section>
        <div className="ms-filters" role="tablist" aria-label={t('ms.usage.filter')} onKeyDown={onFilterKey}>
          {filters.map((value, index) => (
            <button
              key={value}
              ref={el => {
                filterRefs.current[index] = el
              }}
              role="tab"
              aria-selected={filter === value}
              tabIndex={filter === value ? 0 : -1}
              onClick={() => setFilter(value)}
            >
              {value === 'all' ? t('ms.usage.all') : sportName(value)}
            </button>
          ))}
        </div>
        <section className="ms-block" aria-label={t('ms.usage.sessions')} role="tabpanel">
          <div className="ms-row baseline">
            <h2>{t('ms.usage.activity', { month })}</h2>
            <span className="ms-label" aria-live="polite">
              {shown.length > 0 && t('ms.usage.count', { count: shown.length, amount: sar(saved, true) })}
            </span>
          </div>
          {shown.map(({ booking, session, index }) => (
            <button
              key={booking.reference + index}
              className="ms-activity"
              onClick={() => openBooking(booking.reference, index)}
            >
              <div className="ms-row">
                <div className="ms-activity-left">
                  <span className="ms-icon-box">{usageArt[booking.sport]}</span>
                  <div>
                    <h3>
                      {t('sport.title.' + booking.sport)} · {spaceShort(session, booking.sport)}
                    </h3>
                    <p className="ms-body-sm muted">
                      {fullYear(session.date)} · {hours(session)}
                    </p>
                  </div>
                </div>
                <div className="ms-right">
                  <span className="ms-mono lime">
                    −{sar((session.standard ?? session.amount) - session.amount, true)}
                  </span>
                  <span className="ms-label">{t('ms.usage.off')}</span>
                </div>
              </div>
              <div className="ms-row ms-ruled-soft">
                <span className="ms-label">
                  {session.date >= DEMO_TODAY ? t('ms.usage.upcoming') : ''}
                  {t('ms.usage.used')}
                </span>
                <span className="ms-ref">
                  {ltr(booking.reference)}
                  <ChevronRight size={14} aria-hidden="true" />
                </span>
              </div>
            </button>
          ))}
          {!shown.length && (
            <div className="ms-empty small">
              <p className="muted">
                {filter === 'all' ? t('ms.usage.emptyAll') : t('ms.usage.empty', { sport: sportName(filter) })}
              </p>
              <button className="ms-link" onClick={() => go(filter === 'all' ? 'sports' : filter)}>
                {t('ms.usage.book')}
              </button>
            </div>
          )}
        </section>
      </div>
    </section>
  )
}

/* ---------- Membership invoice (reuses the booking invoice layout) ---------- */
export function Invoice({
  go,
  info,
  store,
  name,
  phone,
}: {
  go: (name: string, replace?: boolean) => void
  info: MemberSummary
  store: Store
  name: string
  phone: string
}) {
  const [notice, setNotice] = useState('')
  const item = info.membership?.cycles.find(entry => entry.id === store.memberDoc)
  if (!item || !info.membership) return <Missing go={go} title={t('ms.invoice.title')} detail={t('ms.invoice.none')} />
  const memberId = info.membership.id
  const back = () => go(backTarget('membership-invoice', 'membership'))
  const pdfSpec = {
    invoiceId: item.invoice,
    headerMeta: `${item.invoice}  /  ${memberId}`,
    customerName: name,
    lines: [`Arena Pro membership (1 month)  |  ${englishDay(item.start)} - ${englishDay(item.end)}`],
    totals: { net: PLAN.net, vat: PLAN.vat, total: PLAN.price },
    method: item.method,
    qrData: `DISTRICT1 DEMO INVOICE ${item.invoice} ${englishSar(PLAN.price)}`,
    qrFootnote: 'Demo billing QR. Not valid for club entry.',
  }
  const download = async () => {
    if (!(await downloadInvoicePdf(pdfSpec))) setNotice(t('ms.invoice.pdfError'))
  }
  const share = async () => {
    const outcome = await shareInvoicePdf(pdfSpec)
    if (outcome === 'downloaded') setNotice(t('ms.invoice.downloaded'))
    else if (outcome === 'error') setNotice(t('ms.invoice.shareError'))
  }
  return (
    <section className="checkout-page">
      <PageHeader
        className="checkout-header"
        title={t('ms.invoice.heading')}
        back={back}
        right={<span className="checkout-pin success">{t('ms.invoice.paid')}</span>}
      />
      <div className="checkout-content">
        <InvoicePaper
          venue={t('ms.invoice.venue')}
          sampleLabel={t('ms.invoice.sample')}
          invoiceId={item.invoice}
          billedLabel={t('ms.invoice.billed')}
          customerName={name}
          customerPhone={phone}
          refLabel={t('ms.invoice.memberId')}
          refValue={memberId}
          dateMeta={fullYear(item.paidAt.slice(0, 10))}
          service={
            <>
              <small>{item.kind === 'renewal' ? t('ms.invoice.renewal') : t('ms.invoice.purchase')}</small>
              <h3>{t('ms.invoice.plan')}</h3>
              <p>{t('ms.invoice.detail', { range: range(item) })}</p>
            </>
          }
          breakdown={
            <dl className="checkout-money">
              <div>
                <dt>{t('ms.invoice.net')}</dt>
                <dd>{sar(PLAN.net, true)}</dd>
              </div>
              <div>
                <dt>{t('ms.invoice.vat')}</dt>
                <dd>{sar(PLAN.vat, true)}</dd>
              </div>
              <div className="checkout-total">
                <dt>{t('ms.invoice.total')}</dt>
                <dd>{sar(PLAN.price, true)}</dd>
              </div>
            </dl>
          }
          paidLine={t('ms.invoice.paidLine', { method: methodName(item.method), amount: sar(PLAN.price, true) })}
          qrTitle={t('ms.invoice.qrTitle')}
          qrDetail={t('ms.invoice.qrDetail')}
          qrData={`DISTRICT1 DEMO INVOICE ${item.invoice} ${memberId} ${englishSar(PLAN.price)}`}
          qrLabel={t('ms.invoice.qr')}
        />
        <div className="invoice-actions">
          <Button onClick={download}>
            <Download size={16} /> {t('ms.invoice.download')}
          </Button>
          <Button secondary onClick={share}>
            <Share2 size={16} /> {t('ms.invoice.share')}
          </Button>
        </div>
        {notice && (
          <p className="checkout-notice" role="status">
            {notice}
          </p>
        )}
        <Button secondary onClick={back}>
          {t('ms.invoice.back')}
        </Button>
      </div>
    </section>
  )
}

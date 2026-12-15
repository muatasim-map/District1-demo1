// 53 · Payments & Invoices
import { useState } from 'react'
import { ArrowLeft, CalendarDays, ReceiptText, Share } from 'lucide-react'
import { t, ltr } from '../../i18n'
import { compactYear, longDay, monthYear, shortMonthYear, sar } from '../../domain/format'
import { monthsOf, transactionsFor } from '../../domain/transactions'
import type { Transaction } from '../../domain/transactions'
import { shareText } from '../../platform'
import { LineIcon } from '../../assets/icons/LineIcon'
import type { LineIconName } from '../../assets/icons/LineIcon'
import { gameTitle, methodName } from '../../ui/labels'
import { Button, ListGroup, Notice, RoundButton, Section, SegmentedTabs, Sheet } from '../../ui/kit'
import type { AccountContext } from './types'

type Kind = 'all' | 'payment' | 'refund'

function titleOf(item: Transaction) {
  if (item.source === 'membership')
    return item.cycle?.kind === 'renewal' ? t('payments.renewal') : t('payments.membership')
  const booking = item.booking!
  return booking.sessions.length > 1
    ? `${gameTitle(booking.sport, booking.sessions[0])} · ${t('payments.series', { count: booking.sessions.length })}`
    : gameTitle(booking.sport, booking.sessions[0])
}
function iconOf(item: Transaction): { name: LineIconName; green: boolean } {
  if (item.kind === 'refund') return { name: 'refund', green: false }
  if (item.source === 'membership') return { name: 'shield', green: true }
  return {
    name: item.sport === 'football' ? 'football' : item.sport === 'badminton' ? 'badminton' : 'padel',
    green: item.sport === 'padel',
  }
}
const amountOf = (item: Transaction) => (item.kind === 'refund' ? '+ ' : '') + sar(item.amount, true)

export function PaymentsScreen({ ctx }: { ctx: AccountContext }) {
  const all = transactionsFor(ctx.store)
  const months = monthsOf(all)
  const [kind, setKind] = useState<Kind>('all')
  const [month, setMonth] = useState<string>('all')
  const [picking, setPicking] = useState(false)
  const [open, setOpen] = useState<Transaction | null>(null)
  const [notice, setNotice] = useState('')
  const shown = all.filter(
    item => (kind === 'all' || item.kind === kind) && (month === 'all' || item.date.startsWith(month))
  )
  const grouped = monthsOf(shown).map(key => ({ key, items: shown.filter(item => item.date.startsWith(key)) }))
  const viewDocument = (item: Transaction) => {
    setOpen(null)
    if (item.source === 'membership' && item.cycle) ctx.openMemberInvoice(item.cycle.id)
    else if (item.kind === 'refund' && item.booking) {
      const refund = item.booking.refunds.find(entry => entry.ref === item.id)
      ctx.openBooking(
        item.ref,
        refund?.indices[0] ?? 0,
        refund?.kind === 'cancellation' ? 'booking-cancelled' : 'booking-details'
      )
    } else ctx.openDoc(item.ref, 0, 'invoice')
  }
  const share = async (item: Transaction) => {
    const text = t('payments.shareText', {
      title: titleOf(item),
      doc: item.document,
      amount: amountOf(item),
      date: longDay(item.date),
    })
    const result = await shareText(t('payments.title'), text)
    setNotice(
      result === 'copied' ? t('share.copied') : result === 'unavailable' ? t('share.unavailable', { text }) : ''
    )
  }
  return (
    <section className="ac-page">
      <header className="ds-header">
        <div className="ac-header-start">
          <RoundButton label={t('action.back')} onClick={() => ctx.back('my-profile')}>
            <ArrowLeft size={19} className="ds-dir" aria-hidden="true" />
          </RoundButton>
          <h1 className="ac-display">{t('payments.title')}</h1>
        </div>
        <button
          type="button"
          className="ac-chip-button"
          aria-label={t('payments.filterLabel')}
          aria-haspopup="dialog"
          onClick={() => setPicking(true)}
        >
          <CalendarDays size={15} />
          {month === 'all' ? t('payments.allMonths') : shortMonthYear(month + '-01')}
        </button>
      </header>
      <div className="ac-tabs-wrap">
        <SegmentedTabs
          label={t('payments.tabs')}
          value={kind}
          onChange={setKind}
          items={(['all', 'payment', 'refund'] as const).map(value => ({ value, label: t('payments.tab.' + value) }))}
        />
      </div>
      <div className="ac-main tight" role="tabpanel" aria-label={t('payments.tab.' + kind)}>
        {grouped.map(group => (
          <Section
            key={group.key}
            label={monthYear(group.key + '-01')}
            aside={<span className="ac-mono-muted">{t('payments.count', { count: group.items.length })}</span>}
          >
            <ListGroup>
              {group.items.map(item => {
                const icon = iconOf(item)
                return (
                  <button
                    key={item.id}
                    type="button"
                    className="ac-tx"
                    onClick={() => setOpen(item)}
                    aria-haspopup="dialog"
                  >
                    <span className={'ac-tx-icon' + (icon.green ? ' green' : item.kind === 'refund' ? ' success' : '')}>
                      <LineIcon name={icon.name} size={18} />
                    </span>
                    <span className="ac-tx-text">
                      <span className="ac-title-md">{titleOf(item)}</span>
                      <span className="ac-body-sm muted">
                        {compactYear(item.date)} · <bdi className="ac-nowrap">{methodName(item.method)}</bdi>
                        {item.kind === 'refund' ? ' · ' + t('payments.refund') : ''}
                      </span>
                    </span>
                    <span className="ac-tx-amount">
                      <span className={'ac-mono' + (item.kind === 'refund' ? ' success' : '')}>{amountOf(item)}</span>
                      <span className={'ac-label-sm ' + (item.status === 'paid' ? 'success' : 'warning')}>
                        {t('payments.status.' + item.status)}
                      </span>
                    </span>
                  </button>
                )
              })}
            </ListGroup>
          </Section>
        ))}
        {!shown.length && (
          <div className="ac-empty">
            <LineIcon name="card" size={28} />
            <h2 className="ac-headline">{t('payments.empty.title')}</h2>
            <p className="ac-body-muted">{t('payments.empty.detail')}</p>
          </div>
        )}
        <Notice tone="info">{notice}</Notice>
        <p className="ac-help center">{t('payments.note')}</p>
      </div>

      <Sheet
        open={Boolean(open)}
        onClose={() => setOpen(null)}
        title={open ? titleOf(open) : ''}
        eyebrow={open ? ltr(open.document) : ''}
        labelledBy="ac-tx-title"
      >
        {open && (
          <>
            <dl className="ac-ledger">
              <div>
                <dt>{t('payments.sheet.date')}</dt>
                <dd>{longDay(open.date)}</dd>
              </div>
              <div>
                <dt>{t('payments.sheet.method')}</dt>
                <dd>{methodName(open.method)}</dd>
              </div>
              {open.source === 'booking' && (
                <div>
                  <dt>{t('payments.sheet.reference')}</dt>
                  <dd className="ac-mono">{ltr(open.ref)}</dd>
                </div>
              )}
              <div>
                <dt>{t('payments.sheet.subtotal')}</dt>
                <dd className="ac-mono">{sar(open.net, true)}</dd>
              </div>
              <div>
                <dt>{t('payments.sheet.vat')}</dt>
                <dd className="ac-mono">{sar(open.vat, true)}</dd>
              </div>
              <div>
                <dt>{t('payments.sheet.status')}</dt>
                <dd className={open.status === 'paid' ? 'success' : 'warning'}>
                  {t('payments.status.' + open.status)}
                </dd>
              </div>
              <div className="total">
                <dt>{open.kind === 'refund' ? t('payments.sheet.refundTotal') : t('payments.sheet.total')}</dt>
                <dd className="ac-mono lime">{amountOf(open)}</dd>
              </div>
            </dl>
            <div className="ac-grid-2">
              <Button ds onClick={() => viewDocument(open)}>
                <ReceiptText size={17} />
                {open.kind === 'refund' ? t('payments.sheet.viewRefund') : t('payments.sheet.viewInvoice')}
              </Button>
              <Button ds variant="ghost" onClick={() => share(open)}>
                <Share size={17} />
                {t('action.share')}
              </Button>
            </div>
          </>
        )}
      </Sheet>

      <Sheet
        open={picking}
        onClose={() => setPicking(false)}
        title={t('payments.filterLabel')}
        labelledBy="ac-month-title"
      >
        <div className="ac-radios" role="radiogroup" aria-labelledby="ac-month-title">
          {['all', ...months].map(value => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={month === value}
              className="ac-radio-row"
              onClick={() => {
                setMonth(value)
                setPicking(false)
              }}
            >
              <span>{value === 'all' ? t('payments.allMonths') : monthYear(value + '-01')}</span>
              <span className="ac-radio" aria-hidden="true">
                <i />
              </span>
            </button>
          ))}
        </div>
      </Sheet>
    </section>
  )
}

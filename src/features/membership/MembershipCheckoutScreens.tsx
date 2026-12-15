import { useEffect, useState } from 'react'
import type { Dispatch, KeyboardEvent, SetStateAction } from 'react'
import { ChevronRight, House, LockKeyhole, Plus, ReceiptText, Volleyball } from 'lucide-react'
import { isRtl, t, ltr } from '../../i18n'
import { ArenaNav } from '../../ui/ArenaNav'
import { ActivatedArt, CurrentPlanMark, ExpiredArt, RenewArrowArt } from '../../assets/illustrations/membership'
import { DEMO_TODAY, addDays } from '../../domain/bookings'
import { PLAN, cycleBalance, cycleEnd, purchaseMembership } from '../../domain/membership'
import type { MemberSummary } from '../../domain/membership'
import type { PaymentMethod, Store } from '../../domain'
import { compactDate, longDay, sar } from '../../domain/format'
import { methodName } from '../../ui/labels'
import { StickyBar } from '../../ui/kit'
import {
  CardArt,
  Emboss,
  Header,
  MethodLogo,
  Missing,
  Pill,
  fullYear,
  payMethods,
  range,
  shortYear,
} from './MembershipArt'

/* ---------- Shared payment chooser (41 and 46) ---------- */
function PaymentChoice({ method, setMethod }: { method: PaymentMethod; setMethod: (next: PaymentMethod) => void }) {
  const [extra, setExtra] = useState(method === 'demo-card')
  const options: PaymentMethod[] = extra ? [...payMethods, 'demo-card'] : payMethods
  const move = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const rtl = isRtl()
    const keys: Record<string, number> = {
      ArrowDown: 1,
      ArrowRight: rtl ? -1 : 1,
      ArrowUp: -1,
      ArrowLeft: rtl ? 1 : -1,
    }
    if (!(event.key in keys)) return
    event.preventDefault()
    const next = options[(index + keys[event.key] + options.length) % options.length]
    setMethod(next)
    ;(event.currentTarget.parentElement?.querySelector(`[data-method="${next}"]`) as HTMLButtonElement | null)?.focus()
  }
  return (
    <div className="ms-radios" role="radiogroup" aria-label={t('ms.pay.method')}>
      {options.map((id, index) => (
        <button
          type="button"
          key={id}
          data-method={id}
          role="radio"
          aria-checked={method === id}
          tabIndex={method === id ? 0 : -1}
          className={'ms-pay' + (method === id ? ' on' : '')}
          onClick={() => setMethod(id)}
          onKeyDown={event => move(event, index)}
        >
          <span className="ms-pay-left">
            <MethodLogo id={id} />
            <span>
              <strong className="ms-title">{methodName(id)}</strong>
              <span className={id === 'apple' ? 'ms-body-sm muted' : 'ms-mono muted'} dir="auto">
                {t('ms.pay.detail.' + id)}
              </span>
            </span>
          </span>
          <span className="ms-radio" aria-hidden="true">
            <i />
          </span>
        </button>
      ))}
      {!extra && (
        <button
          type="button"
          className="ms-add-card"
          onClick={() => {
            setExtra(true)
            setMethod('demo-card')
          }}
        >
          <span className="ms-pay-left">
            <span className="ms-add-icon">
              <Plus size={18} />
            </span>
            <span className="ms-label-md">{t('ms.pay.add')}</span>
          </span>
          <ChevronRight size={18} className="muted" aria-hidden="true" />
        </button>
      )}
    </div>
  )
}

function usePurchase(setStore: Dispatch<SetStateAction<Store>>, go: (name: string, replace?: boolean) => void) {
  const [busy, setBusy] = useState<PaymentMethod | false>(false)
  useEffect(() => {
    if (!busy) return
    const timer = setTimeout(() => {
      setStore(old => purchaseMembership(old, busy))
      setBusy(false)
      go('membership-activated', true)
    }, 1200)
    return () => clearTimeout(timer)
  }, [busy, go, setStore])
  return [busy, (method: PaymentMethod) => setBusy(method)] as const
}

function Breakdown({
  title = t('ms.pay.breakdown'),
  label = t('ms.pay.price'),
}: {
  title?: string | null
  label?: string
}) {
  return (
    <>
      {title && <h2>{title}</h2>}
      <div className="ms-line">
        <span>{label}</span>
        <span className="ms-mono">{sar(PLAN.net, true)}</span>
      </div>
      <div className="ms-line">
        <span>{t('ms.pay.vat')}</span>
        <span className="ms-mono">{sar(PLAN.vat, true)}</span>
      </div>
      <div className="ms-line total">
        <span className="ms-title">{t('ms.pay.total')}</span>
        <span className="ms-display-md lime">{sar(PLAN.price, true)}</span>
      </div>
    </>
  )
}

/* ---------- 41 · Membership Checkout ---------- */
export function Checkout({
  go,
  setStore,
  name,
}: {
  go: (name: string, replace?: boolean) => void
  setStore: Dispatch<SetStateAction<Store>>
  name: string
}) {
  const [method, setMethod] = useState<PaymentMethod>('apple')
  const [agreed, setAgreed] = useState(false)
  const [busy, pay] = usePurchase(setStore, go)
  const start = DEMO_TODAY
  const end = cycleEnd(start)
  return (
    <section className="ms-page">
      <Header
        title={t('ms.checkout.title')}
        back={() => go('membership-plan')}
        backLabel={t('ms.checkout.back')}
        right={
          <span className="ms-chip neutral">
            <LockKeyhole size={14} className="lime" /> {t('ms.checkout.encrypted')}
          </span>
        }
      />
      <div className="ms-main with-bar">
        <section aria-label={t('ms.checkout.summary')}>
          <article className="ms-credential compact">
            <Emboss className="ms-mark-32" strokeOpacity={0.3} dot={null} />
            <div className="ms-rel ms-row top">
              <div>
                <span className="ms-eyebrow">{t('ms.checkout.pass')}</span>
                <h2 className="ms-display-md">{t('ms.arenaPro')}</h2>
                <p className="ms-body-sm on-green">{t('ms.checkout.member', { name })}</p>
              </div>
              <span className="ms-mono lime">{t('ms.off')}</span>
            </div>
            <div className="ms-rel ms-split">
              <div>
                <span className="ms-label">{t('ms.checkout.activation')}</span>
                <span className="ms-body-sm">{fullYear(start)}</span>
              </div>
              <div className="ms-right">
                <span className="ms-label">{t('ms.checkout.expiry')}</span>
                <span className="ms-body-sm">{fullYear(end)}</span>
              </div>
            </div>
            <p className="ms-rel ms-body-sm on-green ms-ruled-soft">{t('ms.checkout.includes')}</p>
          </article>
        </section>
        <section className="ms-panel" aria-label={t('ms.checkout.breakdownLabel')}>
          <Breakdown />
        </section>
        <section className="ms-block" aria-label={t('ms.checkout.methods')}>
          <h2>{t('ms.checkout.methodTitle')}</h2>
          <PaymentChoice method={method} setMethod={setMethod} />
        </section>
        <section className="ms-agree" aria-label={t('ms.checkout.agreement')}>
          <label>
            <input type="checkbox" checked={agreed} onChange={event => setAgreed(event.target.checked)} />
            <span>{t('ms.checkout.consent')}</span>
          </label>
          <p className="muted">{t('ms.checkout.note')}</p>
        </section>
      </div>
      <StickyBar className="ms-bar single">
        <button className="ms-cta lg full" disabled={!agreed || Boolean(busy)} onClick={() => pay(method)}>
          {busy
            ? t('ms.checkout.processing')
            : t('ms.checkout.pay', { method: methodName(method), amount: sar(PLAN.price, true) })}
        </button>
      </StickyBar>
    </section>
  )
}

/* ---------- 42 · Membership Activated ---------- */
export function Activated({
  go,
  info,
  name,
  store,
  openInvoice,
}: {
  go: (name: string, replace?: boolean) => void
  info: MemberSummary
  name: string
  store: Store
  openInvoice: (id: string) => void
}) {
  const last = store.memberLast
  const item = last && info.membership?.cycles.find(entry => entry.id === last.cycle)
  if (!last || !item || !info.membership)
    return <Missing go={go} title={t('ms.discover.title')} detail={t('ms.missing.none')} />
  const renewal = last.kind === 'renewal'
  const balance = last.queued ? { left: item.credits, total: item.credits } : cycleBalance(store.bookings, item)
  return (
    <section className="ms-page ms-center">
      <div className="ms-main roomy">
        <section className="ms-hero-state" aria-label={t('ms.activated.label')}>
          <ActivatedArt />
          <span className="ms-eyebrow">{renewal ? t('ms.activated.renewed') : t('ms.activated.activated')}</span>
          <h1 className="xl">
            {!renewal ? t('ms.activated.welcome') : last.queued ? t('ms.activated.nextMonth') : t('ms.activated.back')}
          </h1>
          <p className="muted">
            {last.queued
              ? t('ms.activated.queued', { date: longDay(item.start), name })
              : t('ms.activated.active', { name })}
          </p>
        </section>
        <section className="ms-rise" aria-label={t('ms.activated.cardLabel')}>
          <article className="ms-credential lit">
            <CardArt w={350} h={200} glow={null}>
              <circle cx="300" cy="36" r="70" stroke="#6A7F36" strokeOpacity="0.32" strokeWidth="0.9" />
              <path
                d="M12 172C96 156 184 126 330 62"
                stroke="#C5FF41"
                strokeOpacity="0.16"
                strokeWidth="1"
                strokeDasharray="3 4"
              />
            </CardArt>
            <Emboss className="ms-mark-44" fillOpacity={0.36} strokeOpacity={0.34} dotOpacity={0.24} />
            <div className="ms-rel ms-row">
              <div>
                <span className="ms-eyebrow">{t('ms.arenaPro')}</span>
                <h2 className="ms-display-md">{name}</h2>
              </div>
              <Pill>{last.queued ? t('ms.startsTag', { date: compactDate(item.start) }) : t('ms.activeTag')}</Pill>
            </div>
            <div className="ms-rel ms-grid-3 ms-ruled">
              <div>
                <span className="ms-label">{t('ms.activated.memberId')}</span>
                <span className="ms-mono">{ltr(info.membership.id)}</span>
              </div>
              <div>
                <span className="ms-label">{t('ms.activated.sessions')}</span>
                <span className="ms-mono lime">{ltr(`${balance.left} / ${balance.total}`)}</span>
              </div>
              <div className="ms-right">
                <span className="ms-label">{t('ms.activated.validThru')}</span>
                <span className="ms-mono">{shortYear(item.end)}</span>
              </div>
            </div>
          </article>
        </section>
        <section className="ms-block" aria-label={t('ms.activated.actions')}>
          <button className="ms-cta lg full" onClick={() => go('membership')}>
            {t('ms.activated.view')}
          </button>
          <div className="ms-grid-3">
            <button className="ms-quick" onClick={() => go('sports')}>
              <Volleyball size={18} className="lime" />
              <span>{t('ms.activated.book')}</span>
            </button>
            <button className="ms-quick" onClick={() => openInvoice(item.id)}>
              <ReceiptText size={18} className="lime" />
              <span>{t('ms.activated.invoice')}</span>
            </button>
            <button className="ms-quick" onClick={() => go('home')}>
              <House size={18} className="lime" />
              <span>{t('ms.activated.home')}</span>
            </button>
          </div>
        </section>
      </div>
    </section>
  )
}

/* ---------- 46 · Renew Membership ---------- */
export function Renew({
  go,
  setStore,
  info,
  openInvoice,
}: {
  go: (name: string, replace?: boolean) => void
  setStore: Dispatch<SetStateAction<Store>>
  info: MemberSummary
  openInvoice: (id: string) => void
}) {
  const [method, setMethod] = useState<PaymentMethod>('apple')
  const [choosing, setChoosing] = useState(false)
  const [busy, pay] = usePurchase(setStore, go)
  const { membership, status, current, queued, last, balance } = info
  if (!membership || (!current && !last)) {
    return (
      <Missing
        go={go}
        title={t('ms.renew.title')}
        detail={t('ms.renew.none')}
        action={t('ms.renew.explore')}
        to="membership-plan"
      />
    )
  }
  const active = status === 'active' && Boolean(current)
  const start = active && current ? addDays(current.end, 1) : DEMO_TODAY
  const next = { start, end: cycleEnd(start) }
  const shownCurrent = (current || last)!
  return (
    <section className="ms-page">
      <Header
        title={t('ms.renew.title')}
        back={() => go('membership')}
        backLabel={t('ms.usage.back')}
        right={<span className="ms-mono muted">{ltr(membership.id)}</span>}
      />
      <div className="ms-main with-bar">
        <section aria-label={t('ms.renew.currentLabel')}>
          <article className="ms-current">
            <CurrentPlanMark />
            <div>
              <span className="ms-label up">{t('ms.renew.current')}</span>
              <h2 className="ms-headline-lg">{t('ms.renew.planName')}</h2>
              <p className="ms-body-sm muted">
                {active && current
                  ? t('ms.renew.expires', { date: fullYear(current.end), count: balance.left })
                  : t('ms.renew.ended', { date: fullYear(shownCurrent.end) })}
              </p>
            </div>
            <span className={'ms-chip' + (active ? '' : ' neutral')}>
              {active ? t('ms.activeTag') : t('ms.expiredTag')}
            </span>
          </article>
        </section>

        {queued ? (
          <section className="ms-panel next" aria-label={t('ms.renew.queuedLabel')}>
            <span className="ms-eyebrow">{t('ms.renew.queuedLabel')}</span>
            <h2 className="ms-headline-lg">{range(queued)}</h2>
            <p className="ms-body-sm muted">{t('ms.renew.queuedDetail', { date: longDay(queued.start) })}</p>
            <button className="ms-cta full" onClick={() => openInvoice(queued.id)}>
              <ReceiptText size={16} /> {t('ms.renew.queuedInvoice')}
            </button>
          </section>
        ) : (
          <>
            <section className="ms-timeline" aria-label={t('ms.renew.timeline')}>
              <div className="ms-cycle old">
                <div>
                  <span className="ms-label up">{active ? t('ms.renew.currentCycle') : t('ms.renew.lastCycle')}</span>
                  <span className="ms-title muted">{range(shownCurrent)}</span>
                </div>
                <span className="ms-mono muted">
                  {active ? t('ms.renew.left', { count: balance.left }) : t('ms.renew.endedTag')}
                </span>
              </div>
              <RenewArrowArt />
              <div className="ms-cycle new">
                <div>
                  <span className="ms-eyebrow">{active ? t('ms.renew.newCycle') : t('ms.renew.newToday')}</span>
                  <span className="ms-headline-lg">{range(next)}</span>
                  <span className="ms-body-sm on-green">{t('ms.renew.fresh')}</span>
                </div>
                <span className="ms-mono lime">{sar(PLAN.price, true)}</span>
              </div>
            </section>
            <section className="ms-panel" aria-label={t('ms.renew.summary')}>
              <Breakdown title={null} label={t('ms.pay.oneMonth')} />
              <p className="ms-body-sm muted ms-ruled-soft">
                {active && current ? t('ms.renew.carry', { date: fullYear(current.end) }) : t('ms.renew.today')}
              </p>
            </section>
            <section className="ms-block" aria-label={t('ms.checkout.methodTitle')}>
              <h2>{t('ms.checkout.methodTitle')}</h2>
              {choosing ? (
                <PaymentChoice method={method} setMethod={setMethod} />
              ) : (
                <div className="ms-pay on static">
                  <span className="ms-pay-left">
                    <MethodLogo id={method} />
                    <span>
                      <strong className="ms-title">{methodName(method)}</strong>
                      <span className="ms-body-sm muted">{t('ms.renew.oneTime')}</span>
                    </span>
                  </span>
                  <button className="ms-link" onClick={() => setChoosing(true)}>
                    {t('action.change')}
                  </button>
                </div>
              )}
              {choosing && (
                <button className="ms-link self-end" onClick={() => setChoosing(false)}>
                  {t('action.done')}
                </button>
              )}
              <p className="ms-body-sm muted">{t('ms.renew.simulated')}</p>
            </section>
          </>
        )}
      </div>
      {!queued && (
        <StickyBar className="ms-bar single">
          <button className="ms-cta lg full" disabled={Boolean(busy)} onClick={() => pay(method)}>
            {busy ? t('ms.renew.processing') : t('ms.renew.button', { amount: sar(PLAN.price, true) })}
          </button>
        </StickyBar>
      )}
    </section>
  )
}

/* ---------- 47 · Membership Expired ---------- */
export function Expired({
  go,
  info,
  name,
}: {
  go: (name: string, replace?: boolean) => void
  info: MemberSummary
  name: string
}) {
  const { membership, last } = info
  if (!membership || !last) return <Missing go={go} title={t('ms.discover.title')} detail={t('ms.missing.none')} />
  return (
    <section className="ms-page with-nav">
      <div className="ms-main roomy">
        <section className="ms-hero-state" aria-label={t('ms.expired.label')}>
          <ExpiredArt />
          <span className="ms-eyebrow warning">{t('ms.expired.eyebrow')}</span>
          <h1 className="xl">{t('ms.expired.title')}</h1>
          <p className="muted">{t('ms.expired.detail')}</p>
        </section>
        <section aria-label={t('ms.expired.cardLabel')}>
          <article className="ms-credential muted-card">
            <Emboss
              className="ms-mark-44"
              fillOpacity={0.45}
              stroke="#2F3132"
              strokeOpacity={1}
              strokeWidth={0.4}
              dot={null}
            />
            <div className="ms-rel ms-row">
              <div>
                <span className="ms-label up wide">{t('ms.arenaPro')}</span>
                <h2 className="ms-display-md">{name}</h2>
              </div>
              <Pill tone="muted">{t('ms.expiredTag')}</Pill>
            </div>
            <div className="ms-rel ms-split ms-ruled">
              <div>
                <span className="ms-label up">{t('ms.expired.memberId')}</span>
                <span className="ms-mono muted">{ltr(membership.id)}</span>
              </div>
              <div className="ms-right">
                <span className="ms-label up">{t('ms.expired.endedOn')}</span>
                <span className="ms-mono muted">{fullYear(last.end)}</span>
              </div>
            </div>
          </article>
        </section>
        <section className="ms-panel low" aria-label={t('ms.expired.infoLabel')}>
          <div className="ms-line">
            <span>{t('ms.expired.previous')}</span>
            <strong className="ms-title">{t('ms.arenaPro')}</strong>
          </div>
          <div className="ms-line">
            <span>{t('ms.expired.price')}</span>
            <span className="ms-mono lime">{t('ms.expired.perMonth', { amount: sar(PLAN.price, true) })}</span>
          </div>
          <div className="ms-line">
            <span>{t('ms.expired.benefits')}</span>
            <span className="ms-label-md">{t('ms.expired.benefitsValue')}</span>
          </div>
        </section>
        <section className="ms-block" aria-label={t('ms.expired.actions')}>
          <button className="ms-cta lg full" onClick={() => go('membership-renew')}>
            {t('ms.expired.renew')}
          </button>
          <button className="ms-ghost" onClick={() => go('membership-discover')}>
            {t('ms.expired.other')}
          </button>
          <button className="ms-plain" onClick={() => go('sports')}>
            {t('ms.expired.standard')}
          </button>
        </section>
      </div>
      <ArenaNav page="membership" go={go} />
    </section>
  )
}

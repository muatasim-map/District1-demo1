// 51 · Notification Centre and 52 · Notification Settings
import { useState } from 'react'
import { ArrowLeft, QrCode, SlidersHorizontal } from 'lucide-react'
import { t, ltr } from '../../i18n'
import { compactDate, dayMonth, shortDate, hours, sar, timeRange } from '../../domain/format'
import { PHOTOS } from '../../domain/venue'
import { upcomingEntries } from '../../domain/bookings'
import { groupNotices, isUnread, notificationsFor } from '../../domain/notifications'
import type { Notice, NoticeCategory } from '../../domain/notifications'
import type { NotificationPrefs } from '../../domain/account'
import { LineIcon } from '../../assets/icons/LineIcon'
import type { LineIconName } from '../../assets/icons/LineIcon'
import { CourtLinesArt } from '../../assets/illustrations/account'
import { gateOf, methodName, placeName, sportName } from '../../ui/labels'
import { Button, ListGroup, ListRow, RoundButton, ScreenHeader, Section, SegmentedTabs, Switch } from '../../ui/kit'
import type { AccountContext } from './types'

const iconFor: Record<Notice['type'], { name: LineIconName; tone: 'green' | 'success' | 'warning' | 'plain' }> = {
  booked: { name: 'check', tone: 'green' },
  paid: { name: 'card', tone: 'success' },
  rescheduled: { name: 'clock', tone: 'plain' },
  cancelled: { name: 'cancel', tone: 'warning' },
  refund: { name: 'refund', tone: 'success' },
  memberActivated: { name: 'shield', tone: 'green' },
  memberRenewed: { name: 'shield', tone: 'green' },
  memberQueued: { name: 'shield', tone: 'green' },
}

function noticeText(item: Notice) {
  const key = 'notifications.item.' + item.type
  const session = item.booking && item.index !== undefined ? item.booking.sessions[item.index] : undefined
  const place = item.sport && session ? placeName(item.sport, session) : ''
  const vars = {
    place,
    ref: ltr(item.ref || ''),
    amount: item.amount !== undefined ? sar(item.amount, item.amount % 1 !== 0) : '',
    method: item.method ? methodName(item.method) : '',
    date: item.date ? dayMonth(item.date) : '',
    time: item.time && item.duration ? timeRange(item.time, item.duration) : '',
    start: item.start ? dayMonth(item.start) : '',
    end: item.end ? dayMonth(item.end) : '',
  }
  const body = item.type === 'cancelled' && item.amount ? t(key + '.refund', vars) : t(key + '.body', vars)
  return { title: t(key + '.title'), body }
}

export function NotificationCentre({ ctx }: { ctx: AccountContext }) {
  const { store, setStore, go } = ctx
  const [filter, setFilter] = useState<'all' | NoticeCategory>('all')
  const all = notificationsFor(store)
  const items = all.filter(item => filter === 'all' || item.category === filter)
  const unread = all.filter(item => isUnread(item, store))
  const next = upcomingEntries(store.bookings)[0]
  const markRead = (ids: string[]) =>
    setStore(old => ({ ...old, readNotifications: [...new Set([...old.readNotifications, ...ids])] }))
  const open = (item: Notice) => {
    markRead([item.id])
    const target = item.target
    if (target.ref !== undefined && target.index !== undefined) ctx.openBooking(target.ref, target.index, target.route)
    else go(target.route)
  }
  const label = (key: NoticeCategory | 'all') => t('notifications.filter.' + key)
  return (
    <section className="ac-page">
      <header className="ds-header">
        <div className="ac-header-start">
          <RoundButton label={t('action.back')} onClick={() => ctx.back('my-profile')}>
            <ArrowLeft size={19} className="ds-dir" aria-hidden="true" />
          </RoundButton>
          <h1 className="ac-display">{t('notifications.title')}</h1>
        </div>
        <div className="ac-header-end">
          <button
            type="button"
            className="ac-text-action sm"
            disabled={!unread.length}
            onClick={() => markRead(unread.map(item => item.id))}
          >
            {unread.length ? t('notifications.markAll') : t('notifications.allRead')}
          </button>
          <RoundButton label={t('notifications.settings')} onClick={() => go('notification-settings')}>
            <SlidersHorizontal size={18} />
          </RoundButton>
        </div>
      </header>
      <div className="ac-tabs-wrap">
        <SegmentedTabs
          label={t('notifications.categories')}
          value={filter}
          onChange={setFilter}
          items={(['all', 'bookings', 'payments', 'membership'] as const).map(value => ({
            value,
            label: label(value),
          }))}
        />
      </div>

      <div className="ac-main tight" role="tabpanel" aria-label={label(filter)}>
        {next && (filter === 'all' || filter === 'bookings') && (
          <section aria-label={t('notifications.featured.label')}>
            <article className="ac-featured">
              <div className="ac-featured-photo">
                <img src={PHOTOS[next.booking.sport]} alt="" />
                <span className="ac-featured-shade" />
                <CourtLinesArt />
                <span className="ac-featured-when">
                  <i aria-hidden="true" />
                  {shortDate(next.session.date)} · {ltr(next.session.time)}
                </span>
              </div>
              <div className="ac-featured-body">
                <div>
                  <h2 className="ac-headline">
                    {t('notifications.featured.title', { sport: sportName(next.booking.sport) })}
                  </h2>
                  <p className="ac-featured-detail">
                    {placeName(next.booking.sport, next.session)} · {hours(next.session)} · {gateOf(next.booking.sport)}
                  </p>
                </div>
                <Button ds className="sm" onClick={() => ctx.openDoc(next.booking.reference, next.index, 'entry-pass')}>
                  <QrCode size={17} />
                  {t('notifications.featured.viewPass')}
                </Button>
              </div>
            </article>
          </section>
        )}

        {groupNotices(items).map(group => (
          <Section
            key={group.key + (group.date || '')}
            label={group.key === 'day' ? dayMonth(group.date!) : t('notifications.group.' + group.key)}
          >
            <ListGroup>
              {group.items.map(item => {
                const { title, body } = noticeText(item)
                const icon = iconFor[item.type]
                return (
                  <button key={item.id} type="button" className="ac-notice" onClick={() => open(item)}>
                    <span className={'ac-notice-icon ' + icon.tone}>
                      <LineIcon name={icon.name} />
                    </span>
                    <span className="ac-notice-text">
                      <span className="ac-notice-head">
                        <span className="ac-title-md">{title}</span>
                        {isUnread(item, store) && <span className="ds-dot" aria-label={t('status.unread')} />}
                      </span>
                      <span className="ac-body-sm">{body}</span>
                      <span className="ac-label-sm">
                        {compactDate(item.at.slice(0, 10))} · {ltr(item.at.slice(11, 16))}
                      </span>
                    </span>
                  </button>
                )
              })}
            </ListGroup>
          </Section>
        ))}

        {!items.length && (
          <div className="ac-empty">
            <LineIcon name="bell" size={28} />
            <h2 className="ac-headline">
              {filter === 'all'
                ? t('notifications.empty.title')
                : t('notifications.emptyFilter', { category: label(filter) })}
            </h2>
            {filter === 'all' && <p className="ac-body-muted">{t('notifications.empty.detail')}</p>}
          </div>
        )}
        <p className="ac-help center">{t('notifications.note')}</p>
      </div>
    </section>
  )
}

const groups: { title: string; keys: (keyof NotificationPrefs)[] }[] = [
  { title: 'settings.channels', keys: ['push', 'sms', 'whatsapp', 'email'] },
  { title: 'settings.bookings', keys: ['confirmations', 'reminders', 'changes', 'cancellations'] },
  { title: 'settings.finance', keys: ['payments', 'invoices', 'membership', 'balance'] },
  { title: 'settings.optional', keys: ['promotions', 'news'] },
]

export function NotificationSettings({ ctx }: { ctx: AccountContext }) {
  const prefs = ctx.account.prefs
  const set = (key: keyof NotificationPrefs, value: boolean) => ctx.updateAccount({ prefs: { ...prefs, [key]: value } })
  const allOff = !prefs.push && !prefs.sms && !prefs.whatsapp && !prefs.email
  return (
    <section className="ac-page">
      <ScreenHeader title={t('settings.title')} back={() => ctx.back('notifications')} />
      <div className="ac-main tight">
        {groups.map(group => (
          <Section key={group.title} label={t(group.title)}>
            <ListGroup>
              {group.keys.map(key => (
                <ListRow
                  key={key}
                  label={t('settings.' + key)}
                  detail={key === 'push' ? t('settings.pushDetail') : undefined}
                  trailing={
                    <Switch checked={prefs[key]} onChange={value => set(key, value)} label={t('settings.' + key)} />
                  }
                />
              ))}
            </ListGroup>
            {group.keys.includes('email') && allOff && (
              <p className="ac-help warn" role="status">
                {t('settings.allOff')}
              </p>
            )}
          </Section>
        ))}
        <p className="ac-help center">{t('settings.note')}</p>
      </div>
    </section>
  )
}

// 48 · My Profile
import { Download, UserRound } from 'lucide-react'
import { t, ltr } from '../../i18n'
import { compactYear, longDay, maskedPhone } from '../../domain/format'
import { memberSummary } from '../../domain/membership'
import { upcomingEntries } from '../../domain/bookings'
import { unreadCount } from '../../domain/notifications'
import { initials } from '../../domain/account'
import { BrandSymbol, EmbossedMark } from '../../assets/brand'
import { LineIcon } from '../../assets/icons/LineIcon'
import { MemberMiniArt, PortraitRings, ProfileHeroArt } from '../../assets/illustrations/account'
import { Button, ListGroup, ListRow, RoundButton, Section } from '../../ui/kit'
import type { AccountContext } from './types'

function Portrait({ ctx, size }: { ctx: AccountContext; size: 'hero' | 'edit' }) {
  const name = ctx.account.name
  return ctx.portrait ? (
    <img src={ctx.portrait} alt={name} className="ac-portrait-img" />
  ) : ctx.signedIn && name ? (
    <span className={'ac-initials ' + size} aria-hidden="true">
      {initials(name)}
    </span>
  ) : (
    <span className={'ac-initials ' + size} aria-hidden="true">
      <UserRound size={size === 'hero' ? 30 : 34} />
    </span>
  )
}
export { Portrait }

function MemberCard({ ctx }: { ctx: AccountContext }) {
  const info = memberSummary(ctx.store)
  const { membership, status, current, queued, last, balance } = info
  if (!membership || status === 'none')
    return (
      <button className="ac-member none" onClick={() => ctx.go('membership-plan')}>
        <MemberMiniArt />
        <span className="ac-member-top">
          <span className="ac-brandline">
            <BrandSymbol size={20} />
            <span className="ac-headline-md">{t('profile.card.noneTitle')}</span>
          </span>
          <span className="ac-link-lime">
            {t('profile.card.noneCta')}
            <LineArrow />
          </span>
        </span>
        <span className="ac-member-sub">{t('profile.card.noneDetail')}</span>
      </button>
    )
  const expired = status === 'expired'
  const shown = current || queued || last!
  const left = current ? balance.left : expired ? 0 : shown.credits
  const total = current ? balance.total : shown.credits
  return (
    <button
      className={'ac-member' + (expired ? ' expired' : '')}
      onClick={() => ctx.go(expired ? 'membership' : 'membership-card')}
      aria-label={t('profile.card.label') + ' · ' + t('profile.card.digital')}
    >
      <MemberMiniArt expired={expired} />
      <span className="ac-member-top">
        <span className="ac-brandline">
          <BrandSymbol size={20} />
          <span className="ac-headline-md">ARENA PRO</span>
          <span className="ac-mono-soft">· {ltr(membership.id)}</span>
        </span>
        <span className="ac-link-lime">
          {expired ? t('profile.card.renew') : t('profile.card.digital')}
          <LineArrow />
        </span>
      </span>
      <span className="ac-member-grid">
        <span>
          <small>{t('profile.card.sessions')}</small>
          <b>{t('profile.card.sessionsValue', { left, total })}</b>
        </span>
        <span>
          <small>{t('profile.card.rate')}</small>
          <b className={expired ? '' : 'lime'}>{expired ? t('status.expired') : t('profile.card.rateValue')}</b>
        </span>
        <span className="end">
          <small>{t('profile.card.validUntil')}</small>
          <b className="sm">
            {expired
              ? compactYear(shown.end)
              : current
                ? compactYear(current.end)
                : t('profile.card.startsOn', { date: longDay(shown.start) })}
          </b>
        </span>
      </span>
      <span className="ac-segments" role="img" aria-label={t('profile.card.balance', { left, total })}>
        {Array.from({ length: total }, (_, i) => (
          <i key={i} className={i < left ? 'on' : ''} />
        ))}
      </span>
    </button>
  )
}
const LineArrow = () => (
  <svg
    className="ds-dir"
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
)

export function ProfileScreen({ ctx }: { ctx: AccountContext }) {
  const { account, signedIn, store, go } = ctx
  const info = memberSummary(store)
  const upcoming = upcomingEntries(store.bookings).length
  const unread = unreadCount(store)
  const plan =
    info.status === 'active'
      ? t('profile.plan.active')
      : info.status === 'expired'
        ? t('profile.plan.expired')
        : t('profile.plan.none')
  const phone = maskedPhone(account.phone)
  return (
    <section className="ac-page with-nav">
      <header className="ac-hero">
        <ProfileHeroArt />
        <EmbossedMark
          className="ac-hero-mark"
          fillOpacity={0.34}
          strokeOpacity={0.32}
          strokeWidth={0.32}
          dotOpacity={0.2}
        />
        <div className="ac-hero-top">
          <span className="ac-eyebrow-green">{t('profile.eyebrow')}</span>
          <RoundButton label={t('profile.notifications')} onClick={() => go('notifications')} className="on-green">
            <LineIcon name="bell" size={20} />
            {unread > 0 && <span className="ac-bell-dot" aria-hidden="true" />}
          </RoundButton>
        </div>
        <div className="ac-identity">
          <div className="ac-portrait">
            <PortraitRings />
            <button
              type="button"
              className="ac-portrait-frame"
              onClick={() => go(signedIn ? 'edit-profile' : 'sign-in')}
              aria-label={signedIn ? t('profile.editPhoto') : t('action.signIn')}
            >
              <Portrait ctx={ctx} size="hero" />
            </button>
            {signedIn && (
              <button
                type="button"
                className="ac-portrait-edit"
                aria-label={t('profile.editProfile')}
                onClick={() => go('edit-profile')}
              >
                <LineIcon name="pencil" size={13} strokeWidth={1.8} />
              </button>
            )}
          </div>
          <div className="ac-identity-text">
            <h1 className="ac-display">{signedIn ? account.name || t('profile.guestName') : t('profile.guestName')}</h1>
            {signedIn ? (
              <>
                {phone && (
                  <p className="ac-mono-soft">
                    <span className="ac-num">{phone}</span>
                  </p>
                )}
                <div className="ac-identity-row">
                  {info.status === 'active' && (
                    <span className="ac-pill">
                      <i aria-hidden="true" />
                      Arena Pro
                    </span>
                  )}
                  <button type="button" className="ac-underline" onClick={() => go('edit-profile')}>
                    {t('profile.editProfile')}
                  </button>
                </div>
              </>
            ) : (
              <p className="ac-hero-detail">{t('profile.guestDetail')}</p>
            )}
          </div>
        </div>
      </header>

      <div className="ac-main">
        {signedIn ? (
          <>
            <section aria-label={t('profile.card.label')}>
              <MemberCard ctx={ctx} />
            </section>
            <Section label={t('profile.sections.personal')}>
              <ListGroup>
                <ListRow
                  icon={<LineIcon name="person" />}
                  label={t('profile.row.personal')}
                  onClick={() => go('edit-profile')}
                />
                <ListRow
                  icon={<LineIcon name="calendar" />}
                  label={t('profile.row.games')}
                  value={upcoming ? t('profile.upcoming', { count: upcoming }) : t('profile.upcoming.zero')}
                  onClick={() => go('my-games')}
                />
                <ListRow
                  icon={<LineIcon name="card" />}
                  label={t('profile.row.payments')}
                  onClick={() => go('payments')}
                />
                <ListRow
                  icon={<LineIcon name="shield" />}
                  label={t('profile.row.membership')}
                  value={plan}
                  valueTone={info.status === 'active' ? 'lime' : 'muted'}
                  onClick={() => go('membership')}
                />
              </ListGroup>
            </Section>
          </>
        ) : (
          <section className="ac-guest-cta">
            <Button ds onClick={ctx.onSignIn}>
              {t('profile.guestCta')}
            </Button>
          </section>
        )}

        <Section label={t('profile.sections.preferences')}>
          <ListGroup>
            <ListRow
              iconStyle="bare"
              icon={<LineIcon name="bell" size={20} />}
              label={t('profile.row.notifications')}
              badge={unread > 0}
              onClick={() => go('notifications')}
            />
            <ListRow
              iconStyle="bare"
              icon={<LineIcon name="globe" size={20} />}
              label={t('profile.row.language')}
              value={t('language.current')}
              onClick={() => go('language-settings')}
            />
            <ListRow
              iconStyle="bare"
              icon={<LineIcon name="lock" size={20} />}
              label={t('profile.row.privacy')}
              onClick={() => go('privacy')}
            />
          </ListGroup>
        </Section>

        <Section label={t('profile.sections.district')}>
          <ListGroup>
            <ListRow
              iconStyle="bare"
              icon={<LineIcon name="pin" size={20} />}
              label={t('profile.row.about')}
              onClick={() => go('about')}
            />
            <ListRow
              iconStyle="bare"
              icon={<LineIcon name="chat" size={20} />}
              label={t('profile.row.help')}
              onClick={() => go('help')}
            />
            <ListRow
              iconStyle="bare"
              icon={<LineIcon name="document" size={20} />}
              label={t('profile.row.terms')}
              onClick={() => go('privacy')}
            />
            {ctx.installApp && (
              <ListRow
                iconStyle="bare"
                icon={<Download size={20} />}
                label={t('pwa.installRow')}
                detail={t('pwa.installRowDetail')}
                onClick={ctx.installApp}
              />
            )}
          </ListGroup>
        </Section>

        <section className="ac-session" aria-label={t('profile.sections.session')}>
          {signedIn ? (
            <Button ds variant="ghost" tone="error" onClick={() => go('privacy')}>
              <LineIcon name="signOut" size={16} strokeWidth={1.75} />
              {t('action.signOut')}
            </Button>
          ) : (
            <Button ds variant="ghost" onClick={ctx.onSignIn}>
              {t('action.signIn')}
            </Button>
          )}
          <span className="ac-footnote">
            {signedIn ? t('profile.memberSince', { year: account.memberSince }) : t('profile.guestFooter')}
          </span>
        </section>
      </div>
      {ctx.nav('my-profile')}
    </section>
  )
}

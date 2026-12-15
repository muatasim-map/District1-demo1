// 56 · About District 1 and 57 · Help & Contact
import { useState } from 'react'
import { ArrowRight, ChevronRight, Clock3, Copy, MapPin, Navigation, Phone, Trophy } from 'lucide-react'
import { t, ltr } from '../../i18n'
import { hours, shortDate } from '../../domain/format'
import { upcomingEntries } from '../../domain/bookings'
import { VENUE_MAPS_QUERY, copyText, mapsUrl, openExternal } from '../../platform'
import { EmbossedMark } from '../../assets/brand'
import { LineIcon } from '../../assets/icons/LineIcon'
import { AboutHeroArt, ConciergeArt, MapPreviewArt, PillarArt } from '../../assets/illustrations/account'
import { placeName } from '../../ui/labels'
import { Accordion, BackButton, Button, ListGroup, Notice, ScreenHeader, Section, Sheet } from '../../ui/kit'
import type { AccountContext } from './types'

// Sample venue contact details from the Stitch design. Not confirmed by the venue.
export const VENUE_CONTACT = {
  phone: '+966 13 340 0000',
  whatsapp: '+966 13 340 0000',
  email: 'support@district1.sa',
  hours: { open: 6, close: 1 },
  coordinates: '27.13° N · 49.55° E',
  mapsQuery: VENUE_MAPS_QUERY,
}
// Daily 06:00–01:00, following the device clock like the rest of the demo.
const openNow = (now = new Date()) =>
  now.getHours() >= VENUE_CONTACT.hours.open || now.getHours() < VENUE_CONTACT.hours.close

type Channel = 'call' | 'whatsapp' | 'email'
function ContactSheet({ channel, onClose }: { channel: Channel | null; onClose: () => void }) {
  const [copied, setCopied] = useState(false)
  const value =
    channel === 'email' ? VENUE_CONTACT.email : channel === 'whatsapp' ? VENUE_CONTACT.whatsapp : VENUE_CONTACT.phone
  const close = () => {
    setCopied(false)
    onClose()
  }
  return (
    <Sheet
      open={Boolean(channel)}
      onClose={close}
      title={channel ? t('help.' + channel) : ''}
      labelledBy="ac-contact-title"
    >
      <p className="ac-contact-value" dir="ltr">
        {value}
      </p>
      <p className="ac-body-muted">{t('help.sheet.body')}</p>
      <Button ds variant="ghost" onClick={async () => setCopied(await copyText(value))}>
        <Copy size={16} />
        {t('help.sheet.copy')}
      </Button>
      {copied && <Notice>{t('help.sheet.copied')}</Notice>}
    </Sheet>
  )
}

export function AboutScreen({ ctx }: { ctx: AccountContext }) {
  const [channel, setChannel] = useState<Channel | null>(null)
  const open = openNow()
  const pillars = ['play', 'connect', 'gather', 'belong'] as const
  return (
    <section className="ac-page with-dock">
      <div className="ac-about-hero">
        <img src="/assets/arena.webp" alt={t('about.heroAlt')} />
        <span className="ac-about-shade" aria-hidden="true" />
        <AboutHeroArt />
        <EmbossedMark
          className="ac-about-mark"
          fill="#C5FF41"
          fillOpacity={0.12}
          stroke="#C5FF41"
          strokeOpacity={0.35}
          strokeWidth={0.32}
          dotOpacity={0.4}
        />
        <header className="ac-about-top">
          <BackButton onClick={() => ctx.back('my-profile')} />
          <span className="ac-chip-lime">{t('about.location')}</span>
        </header>
        <div className="ac-about-copy">
          <span className="ac-eyebrow">{t('about.eyebrow')}</span>
          <h1 className="ac-display-lg">
            {t('about.title')
              .split('\n')
              .map((line, i) => (
                <span key={i}>
                  {line}
                  <br />
                </span>
              ))}
          </h1>
        </div>
      </div>
      <div className="ac-main roomy">
        <section className="ac-story" aria-label={t('about.lead')}>
          <p className="ac-title-md">{t('about.lead')}</p>
          <p className="ac-body-muted">{t('about.body')}</p>
        </section>
        <Section label={t('about.pillars')} className="lime-label">
          <div className="ac-pillars">
            {pillars.map(key => (
              <article key={key} className={'ac-pillar' + (key === 'belong' ? ' green' : '')}>
                <PillarArt kind={key} />
                <div>
                  <h3 className="ac-headline-md">{t('about.pillar.' + key + '.title')}</h3>
                  <p className="ac-body-sm">{t('about.pillar.' + key + '.detail')}</p>
                </div>
              </article>
            ))}
          </div>
        </Section>
        <Section
          label={t('about.visit')}
          className="lime-label"
          aside={
            <span className="ac-mono-muted" dir="ltr">
              {VENUE_CONTACT.coordinates}
            </span>
          }
        >
          <div className="ac-visit">
            <div className="ac-map" role="img" aria-label={t('about.mapLabel')}>
              <MapPreviewArt />
              <span className={'ac-map-status' + (open ? '' : ' closed')}>
                <i aria-hidden="true" />
                {open ? t('about.openNow') : t('about.closedNow')}
              </span>
              <span className="ac-map-road">{t('about.road')}</span>
            </div>
            <div className="ac-visit-rows">
              <div>
                <MapPin size={18} className="lime" />
                <span>
                  <small>{t('about.locationLabel')}</small>
                  <b>{t('about.locationValue')}</b>
                </span>
              </div>
              <div>
                <Clock3 size={18} className="lime" />
                <span>
                  <small>{t('about.hours')}</small>
                  <b>{t('about.daily')}</b>
                </span>
                <span className="ac-mono">{ltr('06:00 – 01:00')}</span>
              </div>
              <div>
                <Trophy size={18} className="lime" />
                <span>
                  <small>{t('about.facilities')}</small>
                  <b>{t('about.facilitiesValue')}</b>
                </span>
              </div>
            </div>
            <div className="ac-visit-actions">
              <button
                type="button"
                className="ac-green-button"
                onClick={() => openExternal(mapsUrl(VENUE_CONTACT.mapsQuery))}
              >
                <Navigation size={17} />
                {t('about.directions')}
              </button>
              <button
                type="button"
                className="ds-round"
                aria-label={t('about.call')}
                onClick={() => setChannel('call')}
              >
                <Phone size={17} />
              </button>
            </div>
          </div>
        </Section>
      </div>
      <footer className="ds-dock">
        <Button ds onClick={() => ctx.go('sports')}>
          {t('about.explore')}
          <ArrowRight size={18} className="ds-dir" aria-hidden="true" />
        </Button>
      </footer>
      <ContactSheet channel={channel} onClose={() => setChannel(null)} />
    </section>
  )
}

export function HelpScreen({ ctx }: { ctx: AccountContext }) {
  const [channel, setChannel] = useState<Channel | null>(null)
  const next = upcomingEntries(ctx.store.bookings)[0]
  const questions = ['reschedule', 'pass', 'refund', 'membership', 'invoice'] as const
  const contacts: { key: Channel | 'directions'; icon: 'phone' | 'chat' | 'mail' | 'nav' }[] = [
    { key: 'call', icon: 'phone' },
    { key: 'whatsapp', icon: 'chat' },
    { key: 'email', icon: 'mail' },
    { key: 'directions', icon: 'nav' },
  ]
  return (
    <section className="ac-page">
      <ScreenHeader title={t('help.title')} back={() => ctx.back('my-profile')} />
      <div className="ac-main tight">
        <section className="ac-green-card" aria-label={t('help.concierge')}>
          <ConciergeArt />
          <div>
            <h2 className="ac-headline-md">{t('help.concierge')}</h2>
            <p className="ac-body-sm on-green">{t('help.conciergeDetail')}</p>
          </div>
        </section>
        {next && (
          <Section label={t('help.upcoming')}>
            <button
              type="button"
              className="ac-help-booking"
              onClick={() => ctx.openBooking(next.booking.reference, next.index, 'booking-details')}
            >
              <span>
                <span className="ac-title-md">{placeName(next.booking.sport, next.session)}</span>
                <span className="ac-body-sm muted">
                  {shortDate(next.session.date)} · {hours(next.session)} ·{' '}
                  {t('help.ref', { ref: ltr(next.booking.reference) })}
                </span>
              </span>
              <ChevronRight size={18} className="lime ds-dir" aria-hidden="true" />
            </button>
          </Section>
        )}
        <Section label={t('help.faq')}>
          <ListGroup>
            {questions.map((key, i) => (
              <Accordion key={key} open={i === 0} title={t('help.q.' + key + '.q')}>
                {t('help.q.' + key + '.a')}
              </Accordion>
            ))}
          </ListGroup>
        </Section>
        <Section label={t('help.contact')}>
          <div className="ac-contacts">
            {contacts.map(item => (
              <button
                key={item.key}
                type="button"
                className="ac-contact"
                onClick={() => (item.key === 'directions' ? ctx.go('about') : setChannel(item.key))}
              >
                {item.icon === 'phone' ? (
                  <Phone size={20} />
                ) : item.icon === 'chat' ? (
                  <LineIcon name="chat" size={20} />
                ) : item.icon === 'mail' ? (
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.65"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <rect x="3" y="5" width="18" height="14" rx="2.5" />
                    <path d="m3 7 9 6 9-6" />
                  </svg>
                ) : (
                  <Navigation size={20} />
                )}
                <span>{t('help.' + item.key)}</span>
              </button>
            ))}
          </div>
        </Section>
      </div>
      <ContactSheet channel={channel} onClose={() => setChannel(null)} />
    </section>
  )
}

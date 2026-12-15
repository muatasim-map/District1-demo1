// Screens 10–14: Home, Choose Your Sport and the three venue detail screens.
import { useState } from 'react'
import type { CSSProperties, ComponentType, ReactNode } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  CalendarDays,
  ChevronDown,
  ChevronRight,
  Clock3,
  Info,
  MapPin,
  RotateCcw,
  ScanLine,
  Share2,
  Shield,
  UserRound,
} from 'lucide-react'
import { t, ltr } from '../../i18n'
import { Mark } from '../../assets/brand'
import {
  BadmintonCourt,
  DetailBrackets,
  FootballFormat,
  HeroBrackets,
  HeroWatermark,
  PadelCourt,
  TicketPerforation,
  TileArt,
} from '../../assets/illustrations/venue'
import { sar } from '../../domain/format'
import { BADMINTON_MAINTENANCE_COURT, VENUE, footballRate } from '../../domain/venue'
import type { FootballFormat as FootballFormatType, Sport } from '../../domain/venue'
import { firstName, initials } from '../../domain/account'
import { shareText } from '../../platform'
import { InstallBanner } from '../../pwa/PwaChrome'
import type { PwaState } from '../../pwa/usePwa'
import { ArenaNav } from '../../ui/ArenaNav'
import { Button } from '../../ui/kit'
import { courtLabel, formatLabel, sportName, sportTitle } from '../../ui/labels'
import '../../sports.css'

type CourtEntry = [FootballFormatType, 'full' | 'half' | 'quarter'] | [number]
interface SportConfig {
  key: Sport
  image: string
  courts: CourtEntry[]
  photos: [string, string?][]
  amenities: number
}

// Venue catalogue for these screens. Copy lives in i18n (venue.<sport>.*); facts live in domain/venue.
const sports: SportConfig[] = [
  {
    key: 'football',
    image: '/assets/football-cinematic.webp',
    courts: [
      ['Full Pitch', 'full'],
      ['7-a-side', 'half'],
      ['5-a-side', 'quarter'],
    ],
    photos: [['/assets/football.webp'], ['/assets/football.webp', 'detail-crop'], ['/assets/team.webp']],
    amenities: 4,
  },
  {
    key: 'padel',
    image: '/assets/padel-cinematic.webp',
    courts: [[0], [1]],
    photos: [['/assets/padel.webp'], ['/assets/padel.webp', 'detail-crop']],
    amenities: 3,
  },
  {
    key: 'badminton',
    image: '/assets/badminton-cinematic.webp',
    courts: [[0], [1], [2]],
    photos: [['/assets/badminton.webp'], ['/assets/badminton.webp', 'detail-crop']],
    amenities: 3,
  },
]

const v = (sport: Sport, key: string) => t(`venue.${sport}.${key}`)

function Status({ children }: { children: ReactNode }) {
  return (
    <span className="venue-status">
      <i aria-hidden="true" />
      {children}
    </span>
  )
}

function SportTile({ sport, large = false, onClick }: { sport: SportConfig; large?: boolean; onClick: () => void }) {
  return (
    <button className={`sport-tile ${large ? 'sport-tile-large' : ''} sport-photo-${sport.key}`} onClick={onClick}>
      <img src={sport.image} alt="" loading="lazy" />
      <span className="tile-shade" />
      <TileArt sport={sport.key} />
      <span className="tile-top">
        <Status>{v(sport.key, 'availability')}</Status>
        {large && (
          <span className="tile-details">
            {t('tile.details')} <Info size={12} />
          </span>
        )}
      </span>
      <span className="tile-bottom">
        <span>
          <strong>{large ? sportTitle(sport.key) : sportName(sport.key)}</strong>
          <small>{v(sport.key, 'short')}</small>
        </span>
        <span className="tile-price">
          <span className="tile-price-row">
            {t('tile.from', { price: sar(VENUE[sport.key].from) })}
            <ChevronRight size={14} />
          </span>
          {large && <small>{t('unit.vat')}</small>}
        </span>
      </span>
    </button>
  )
}

interface MemberTeaser {
  status: 'active' | 'none' | 'expired'
  left: number
  total: number
  queued: boolean
}

interface UpcomingCard {
  reference: string
  status: string
  title: string
  when: string
  open: (target: string) => void
}

function Home({
  name,
  guest,
  go,
  onOpen,
  portrait,
  upcoming,
  resumeCheckout,
  member,
  unread,
  pwa,
}: {
  name: string
  guest: boolean
  go: (name: string) => void
  onOpen: (key: string) => void
  portrait: string | null
  upcoming?: UpcomingCard
  resumeCheckout: (() => void) | null
  member?: MemberTeaser
  unread: number
  pwa?: PwaState
}) {
  const active = !guest && member?.status === 'active'
  const left = member?.left ?? 0
  const teaser = active
    ? member.left || !member.queued
      ? t('home.teaser', { count: left })
      : t('home.teaserQueued')
    : !guest && member?.status === 'expired'
      ? t('home.teaserExpired')
      : t('home.teaserNone')
  const first = firstName(name || '')
  return (
    <section className="arena-page">
      <header className="arena-header">
        <div className="venue-mark">
          <Mark />
        </div>
        <div className="arena-greeting">
          <strong>{guest || !first ? t('home.welcomeGuest') : t('home.welcome', { name: first })}</strong>
          <span>{t('app.place')}</span>
        </div>
        <button
          className="icon-button"
          aria-label={guest ? t('home.account') : t('home.profile')}
          onClick={() => go('my-profile')}
        >
          {guest || !name ? (
            <UserRound size={17} />
          ) : portrait ? (
            <img className="header-portrait" src={portrait} alt="" />
          ) : (
            <span className="profile-initials" aria-hidden="true">
              {initials(name)}
            </span>
          )}
        </button>
        <button
          className="icon-button notification-control"
          aria-label={
            unread ? t('home.notifications') + ', ' + t('home.unreadCount', { count: unread }) : t('home.notifications')
          }
          onClick={() => onOpen('notifications')}
        >
          <Bell size={17} />
          {unread > 0 && <i className="notification-dot" aria-hidden="true" />}
        </button>
      </header>
      <div className="home-hero">
        <div className="home-image">
          <img src="/assets/home-arena.webp" alt={t('home.heroAlt')} />
          <HeroBrackets />
        </div>
        <div className="home-hero-content">
          <HeroWatermark />
          <p className="eyebrow">
            <i className="live-dot" /> {t('home.live')}
          </p>
          <h1>{t('home.title')}</h1>
          <Button arrow onClick={resumeCheckout || (() => go('sports'))}>
            {resumeCheckout ? t('home.resume') : t('home.book')}
          </Button>
        </div>
      </div>
      {pwa && <InstallBanner pwa={pwa} />}
      {upcoming && (
        <section className="home-section" aria-label={t('home.upcomingLabel')}>
          <div className="section-heading">
            <h2>{t('home.upcoming')}</h2>
            <button onClick={() => upcoming.open('booking-details')}>{t('home.details')}</button>
          </div>
          <article className="booking-ticket">
            <header>
              <Status>{upcoming.status}</Status>
              <b>{ltr(upcoming.reference)}</b>
            </header>
            <TicketPerforation />
            <div className="booking-body">
              <div>
                <h3>{upcoming.title}</h3>
                <span>{upcoming.when}</span>
              </div>
              <Button secondary onClick={() => upcoming.open('entry-pass')}>
                <ScanLine size={14} /> {t('home.pass')}
              </Button>
            </div>
          </article>
        </section>
      )}
      <section className="home-section" aria-label={t('home.explore')}>
        <div className="section-heading">
          <h2>{t('home.explore')}</h2>
        </div>
        <div className="sport-list">
          {sports.map(sport => (
            <SportTile key={sport.key} sport={sport} onClick={() => go(sport.key)} />
          ))}
        </div>
      </section>
      <section aria-label={t('home.membership')}>
        <button className="membership-teaser" onClick={() => go('membership')}>
          <svg className="member-arcs" viewBox="0 0 160 120" fill="none" aria-hidden="true">
            <circle cx="110" cy="60" r="46" stroke="#C5FF41" strokeWidth="1" />
            <circle cx="110" cy="60" r="68" stroke="#E3F2D3" strokeWidth=".8" strokeDasharray="4 4" />
          </svg>
          <span className="member-copy">
            <span className="eyebrow">{t('home.memberEyebrow')}</span>
            <strong>{teaser}</strong>
            {active && (
              <span
                className="membership-progress"
                role="img"
                aria-label={t('home.progress', { left, total: member.total })}
              >
                {Array.from({ length: member.total }, (_, i) => (
                  <i key={i} className={i < left ? 'remaining' : ''} />
                ))}
              </span>
            )}
          </span>
          <span className="member-insignia" aria-hidden="true">
            D1
          </span>
        </button>
      </section>
      <ArenaNav page="home" go={go} />
    </section>
  )
}

function ChooseSport({ guest, go, member }: { guest: boolean; go: (name: string) => void; member?: MemberTeaser }) {
  return (
    <section className="arena-page choose-sport">
      <header className="arena-header compact">
        <div className="venue-mark">
          <Mark />
        </div>
        <span className="venue-location">
          <MapPin size={13} /> {t('app.venue')}
        </span>
        {!guest && member?.status === 'active' && <span className="venue-plan">{t('choose.plan')}</span>}
      </header>
      <div className="choose-title">
        <h1>{t('choose.title')}</h1>
        <p className="muted">{t('choose.detail')}</p>
      </div>
      {!guest && (
        <button className="rebook" onClick={() => go('padel')}>
          <span className="rebook-icon">
            <RotateCcw size={17} />
          </span>
          <span>
            <strong>{t('choose.rebook')}</strong>
            <small>{t('choose.rebookDetail')}</small>
          </span>
          <span className="rebook-link">
            {t('choose.rebookCta')} <ArrowRight size={13} />
          </span>
        </button>
      )}
      <div className="sport-list">
        {sports.map(sport => (
          <SportTile key={sport.key} sport={sport} large onClick={() => go(sport.key)} />
        ))}
      </div>
      <ArenaNav page="sports" go={go} />
    </section>
  )
}

function courtCaption(sport: Sport, court: CourtEntry): [string, string?] {
  if (sport === 'football') {
    const format = court[0] as FootballFormatType
    return [formatLabel(format), t('formatNote.' + format)]
  }
  const index = court[0] as number
  if (sport === 'padel') return [courtLabel(index), t('court.' + (index === 0 ? 'panoramic' : 'championship'))]
  return [courtLabel(index)]
}

function SportDetails({
  sport,
  onBack,
  onOpen,
  onAvailability,
}: {
  sport: SportConfig
  onBack: () => void
  onOpen: (key: string) => void
  onAvailability: (sport: Sport, court: number) => void
}) {
  const [photoIndex, setPhotoIndex] = useState(0)
  const [court, setCourt] = useState(sport.key === 'badminton' ? 1 : 0)
  const [photo, crop] = sport.photos[photoIndex]
  const title = sportTitle(sport.key)
  const share = async () => {
    const result = await shareText(t('app.titleSuffix', { title }), title, location.href)
    if (result === 'copied') onOpen('copied')
    else if (result === 'unavailable') onOpen('share')
  }
  const facts: [ComponentType<{ size?: number }>, string, string][] = [
    [Shield, v(sport.key, 'feature'), v(sport.key, 'featureValue')],
    [Clock3, t('detail.durations'), t('detail.durationsValue')],
    [CalendarDays, t('detail.hours'), ltr('06:00–00:00')],
    [MapPin, t('detail.location'), t('app.venue')],
  ]
  const detailPrice =
    sport.key === 'football'
      ? footballRate({ format: sport.courts[court][0] as FootballFormatType, duration: 60 })
      : VENUE[sport.key].from
  return (
    <article className={`arena-page sport-detail detail-${sport.key}`}>
      <div className={`detail-hero sport-photo-${sport.key}`}>
        <img
          className={crop}
          src={photo}
          alt={photoIndex ? v(sport.key, 'photos.' + photoIndex) : v(sport.key, 'alt')}
        />
        <div className="tile-shade" />
        <DetailBrackets />
        <div className="detail-top">
          <button className="icon-button" onClick={onBack} aria-label={t('action.back')}>
            <ArrowLeft size={19} />
          </button>
          <button className="icon-button" onClick={share} aria-label={t('detail.share', { title })}>
            <Share2 size={17} />
          </button>
        </div>
        <div className="detail-photo-bar">
          <Status>{v(sport.key, 'detailAvailability')}</Status>
          {sport.photos.length > 1 && (
            <div className="detail-gallery" aria-label={t('detail.photos')}>
              {sport.photos.map(([src], i) => (
                <button
                  key={i}
                  aria-label={v(sport.key, 'photos.' + i)}
                  aria-pressed={i === photoIndex}
                  onClick={() => setPhotoIndex(i)}
                >
                  <img src={src} alt="" />
                </button>
              ))}
              <span>{ltr(`${photoIndex + 1} / ${sport.photos.length}`)}</span>
            </div>
          )}
        </div>
      </div>
      <div className="detail-content">
        <header>
          <div className="detail-eyebrow">
            <span>{t('app.place')}</span>
            <span>{t('detail.from', { price: sar(VENUE[sport.key].from) })}</span>
          </div>
          <h1>{title}</h1>
          <p className="muted">{v(sport.key, 'description')}</p>
        </header>
        <section className="layout-panel" aria-label={v(sport.key, 'layout')}>
          <div className="section-heading">
            <h2>{v(sport.key, 'layout')}</h2>
            <small>{v(sport.key, 'layoutNote')}</small>
          </div>
          <div className="court-grid" style={{ '--court-count': sport.courts.length } as CSSProperties}>
            {sport.courts.map((item, i) => {
              const [name, caption] = courtCaption(sport.key, item)
              const closed = sport.key === 'badminton' && i === BADMINTON_MAINTENANCE_COURT
              const on = court === i
              const art =
                sport.key === 'football' ? (
                  <FootballFormat zone={item[1] as 'full' | 'half' | 'quarter'} />
                ) : sport.key === 'padel' ? (
                  <PadelCourt selected={on} court={i} />
                ) : (
                  <BadmintonCourt selected={on} closed={closed} court={i} />
                )
              return (
                <button
                  key={i}
                  className={`court-option ${closed ? 'court-closed' : ''}`}
                  aria-pressed={on}
                  disabled={closed}
                  onClick={() => setCourt(i)}
                >
                  {art}
                  <strong>{name}</strong>
                  {caption && <small>{caption}</small>}
                </button>
              )
            })}
          </div>
          {sport.key === 'football' && <p className="helper muted">{t('detail.zonesNote')}</p>}
        </section>
        <dl className="venue-facts">
          {facts.map(([Icon, label, value]) => (
            <div key={label}>
              <dt>
                <Icon size={16} />
                {label}
              </dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <ul className="amenities" aria-label={t('detail.amenities')}>
          {Array.from({ length: sport.amenities }, (_, i) => (
            <li key={i}>{v(sport.key, 'amenities.' + i)}</li>
          ))}
        </ul>
        <details className="venue-notes">
          <summary>
            {v(sport.key, 'notesTitle')}
            <ChevronDown size={17} />
          </summary>
          <p className="muted">{v(sport.key, 'notes')}</p>
        </details>
      </div>
      <footer className="availability-bar">
        <div>
          <small>{t('detail.startingFrom')}</small>
          <strong>{sar(detailPrice)}</strong> <span>{t('unit.vat')}</span>
        </div>
        <Button arrow onClick={() => onAvailability(sport.key, court)}>
          {t('detail.check')}
        </Button>
      </footer>
    </article>
  )
}

export function SportsScreens({
  page,
  go,
  onBack,
  onOpen,
  onAvailability,
  guest,
  name,
  portrait,
  upcoming,
  resumeCheckout,
  member,
  unread = 0,
  pwa,
}: {
  page: string
  go: (name: string) => void
  onBack: () => void
  onOpen: (key: string) => void
  onAvailability: (sport: Sport, court: number) => void
  guest: boolean
  name: string
  portrait: string | null
  upcoming?: UpcomingCard
  resumeCheckout: (() => void) | null
  member?: MemberTeaser
  unread?: number
  pwa?: PwaState
}) {
  if (page === 'home')
    return <Home {...{ name, guest, go, onOpen, portrait, upcoming, resumeCheckout, member, unread, pwa }} />
  if (page === 'sports') return <ChooseSport {...{ guest, go, member }} />
  const sport = sports.find(item => item.key === page) ?? sports[0]
  return <SportDetails key={page} {...{ sport, onBack, onOpen, onAvailability }} />
}

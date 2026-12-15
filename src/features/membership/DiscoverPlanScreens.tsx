import { Building2, Info, Ticket } from 'lucide-react'
import { t, ltr } from '../../i18n'
import { ArenaNav } from '../../ui/ArenaNav'
import { PLAN } from '../../domain/membership'
import { sar } from '../../domain/format'
import { StickyBar } from '../../ui/kit'
import { Arrow, Brackets, CardArt, Emboss, Fold, Header, Pill, Symbol, benefitArt, sportArt } from './MembershipArt'

const conditions = ['times', 'usage', 'validity', 'restrictions', 'cancel', 'renewal'] as const

/* ---------- 39 · Membership Discovery ---------- */
export function Discovery({
  go,
  onOpen,
  getPlan,
}: {
  go: (name: string, replace?: boolean) => void
  onOpen: (name: string) => void
  getPlan: () => void
}) {
  return (
    <section className="ms-page with-nav">
      <header className="ms-header">
        <div className="ms-header-title">
          <span className="ms-tile" aria-hidden="true">
            <Symbol size={24} />
          </span>
          <div>
            <h1 className="xl">{t('ms.discover.title')}</h1>
            <p className="muted ms-sub">{t('app.place')}</p>
          </div>
        </div>
        <button
          type="button"
          className="ms-round"
          aria-label={t('ms.discover.info')}
          onClick={() => go('membership-plan')}
        >
          <Info size={19} />
        </button>
      </header>
      <div className="ms-main">
        <section aria-label={t('ms.discover.community')}>
          <article className="ms-hero">
            <img src="/assets/team.webp" alt={t('ms.discover.heroAlt')} />
            <span className="ms-hero-shade" aria-hidden="true" />
            <Brackets />
            <Emboss
              className="ms-hero-mark"
              fill="#C5FF41"
              fillOpacity={0.14}
              stroke="#C5FF41"
              strokeOpacity={0.28}
              strokeWidth={0.3}
              dotOpacity={0.24}
            />
            <div className="ms-hero-copy">
              <Pill>{t('ms.discover.club')}</Pill>
              <h2 className="xl">{t('ms.discover.heroTitle')}</h2>
              <p>{t('ms.discover.heroDetail')}</p>
            </div>
          </article>
        </section>

        <section className="ms-block" aria-label={t('ms.discover.featuredLabel')}>
          <div className="ms-row baseline">
            <h2>{t('ms.discover.featured')}</h2>
            <span className="ms-eyebrow">{t('ms.discover.monthlyAccess')}</span>
          </div>
          <article className="ms-credential featured">
            <CardArt w={350} h={240} glow={['85%', '20%', '65%', 0.45]}>
              <circle cx="295" cy="48" r="78" stroke="#6A7F36" strokeOpacity="0.32" strokeWidth="0.9" />
              <circle
                cx="295"
                cy="48"
                r="108"
                stroke="#6A7F36"
                strokeOpacity="0.22"
                strokeWidth="0.85"
                strokeDasharray="3 5"
              />
              <path
                d="M16 210C90 198 180 180 265 128"
                stroke="#C5FF41"
                strokeOpacity="0.16"
                strokeWidth="1"
                strokeDasharray="3 4"
              />
            </CardArt>
            <Emboss className="ms-mark-52" />
            <div className="ms-rel ms-row top">
              <div>
                <span className="ms-eyebrow">{t('ms.discover.monthly')}</span>
                <h3 className="ms-display-md">{t('ms.arenaPro')}</h3>
              </div>
              <span className="ms-off">{t('ms.off')}</span>
            </div>
            <div className="ms-rel ms-split">
              <div>
                <span className="ms-label">{t('ms.discover.sessions')}</span>
                <strong className="ms-title">{t('ms.discover.sessionsValue')}</strong>
              </div>
              <div>
                <span className="ms-label">{t('ms.discover.sports')}</span>
                <span className="ms-body-sm on-green">{t('ms.discover.sportsValue')}</span>
              </div>
            </div>
            <div className="ms-rel ms-row ms-ruled">
              <div>
                <span className="ms-display-md">{sar(PLAN.price)}</span>
                <span className="ms-label">{t('ms.discover.perMonth')}</span>
              </div>
              <button className="ms-cta" onClick={getPlan}>
                {t('ms.discover.explore')} <Arrow />
              </button>
            </div>
          </article>
        </section>

        <section className="ms-block" aria-label={t('ms.discover.othersLabel')}>
          <h2>{t('ms.discover.others')}</h2>
          <div className="ms-grid-2">
            <button className="ms-option" onClick={() => onOpen('multiVisit')}>
              <svg className="ms-option-art" viewBox="0 0 80 80" fill="none" aria-hidden="true">
                <rect
                  x="20"
                  y="20"
                  width="48"
                  height="48"
                  rx="4"
                  stroke="#6A7F36"
                  strokeOpacity="0.28"
                  strokeWidth="1"
                />
                <line
                  x1="20"
                  y1="44"
                  x2="68"
                  y2="44"
                  stroke="#6A7F36"
                  strokeOpacity="0.22"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                />
              </svg>
              <span className="ms-icon-box">
                <Ticket size={17} />
              </span>
              <span>
                <strong className="ms-title">{t('ms.discover.multi')}</strong>
                <span className="ms-body-sm muted">{t('ms.discover.multiDetail')}</span>
              </span>
            </button>
            <button className="ms-option" onClick={() => onOpen('corporate')}>
              <svg className="ms-option-art" viewBox="0 0 80 80" fill="none" aria-hidden="true">
                <circle cx="48" cy="48" r="24" stroke="#6A7F36" strokeOpacity="0.28" strokeWidth="1" />
                <circle
                  cx="48"
                  cy="48"
                  r="12"
                  stroke="#6A7F36"
                  strokeOpacity="0.22"
                  strokeWidth="1"
                  strokeDasharray="2 3"
                />
              </svg>
              <span className="ms-icon-box">
                <Building2 size={17} />
              </span>
              <span>
                <strong className="ms-title">{t('ms.discover.corporate')}</strong>
                <span className="ms-body-sm muted">{t('ms.discover.corporateDetail')}</span>
              </span>
            </button>
          </div>
        </section>

        <section className="ms-block" aria-label={t('ms.discover.benefitsLabel')}>
          <h2>{t('ms.discover.why')}</h2>
          <div className="ms-grid-2">
            {(['pricing', 'sports', 'card', 'tracking'] as const).map(key => (
              <div key={key} className="ms-benefit">
                {benefitArt[key]}
                <div>
                  <h3 className="ms-title">{t(`ms.discover.benefit.${key}.title`)}</h3>
                  <p className="ms-body-sm muted">{t(`ms.discover.benefit.${key}.detail`)}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
      <ArenaNav page="membership" go={go} />
    </section>
  )
}

/* ---------- 40 · Plan Details ---------- */
export function PlanDetails({ back, getPlan, ctaLabel }: { back: () => void; getPlan: () => void; ctaLabel: string }) {
  return (
    <section className="ms-page">
      <Header
        title={t('ms.arenaPro')}
        back={back}
        backLabel={t('ms.plan.back')}
        right={<span className="ms-chip">{t('ms.plan.monthlyPlan')}</span>}
      />
      <div className="ms-main with-bar">
        <section aria-label={t('ms.plan.cardLabel')}>
          <article className="ms-credential plan">
            <CardArt w={350} h={212} glow={['20%', '15%', '75%', 0.42]}>
              <path d="M-20 176C72 150 185 110 370 34" stroke="#6A7F36" strokeOpacity="0.35" strokeWidth="1" />
              <path
                d="M-20 194C85 170 205 130 370 58"
                stroke="#C5FF41"
                strokeOpacity="0.16"
                strokeWidth="0.9"
                strokeDasharray="3 4"
              />
              <circle cx="305" cy="40" r="64" stroke="#6A7F36" strokeOpacity="0.28" strokeWidth="0.9" />
            </CardArt>
            <Emboss className="ms-mark-48" fillOpacity={0.38} strokeOpacity={0.38} dotOpacity={0.26} />
            <div className="ms-rel ms-row top">
              <div className="ms-brand">
                <Symbol size={26} />
                <div>
                  <span className="ms-headline-md">{t('app.name')}</span>
                  <span className="ms-label">{t('ms.plan.jubailClub')}</span>
                </div>
              </div>
              <span className="ms-mono lime">{t('ms.rate')}</span>
            </div>
            <div className="ms-rel ms-row bottom">
              <div>
                <span className="ms-eyebrow">{t('ms.plan.credential')}</span>
                <h2 className="xl">{t('ms.arenaPro')}</h2>
              </div>
              <div className="ms-right">
                <span className="ms-label">{t('ms.plan.validity')}</span>
                <span className="ms-mono">{t('ms.oneMonth')}</span>
              </div>
            </div>
          </article>
        </section>

        <section className="ms-grid-3" aria-label={t('ms.plan.specs')}>
          <div className="ms-metric">
            <strong className="lime">{sar(PLAN.price)}</strong>
            <span>{t('ms.plan.inclVat')}</span>
          </div>
          <div className="ms-metric">
            <strong>10</strong>
            <span>{t('ms.plan.perMonth')}</span>
          </div>
          <div className="ms-metric">
            <strong>{ltr('15%')}</strong>
            <span>{t('ms.plan.memberRate')}</span>
          </div>
        </section>

        <section className="ms-block" aria-label={t('ms.plan.benefitsLabel')}>
          <h2>{t('ms.plan.benefits')}</h2>
          {(['football', 'padel', 'badminton'] as const).map(key => (
            <div key={key} className="ms-benefit-row">
              <span className="ms-icon-box lg">{sportArt[key]}</span>
              <div>
                <h3 className="ms-title">{t('ms.plan.' + key)}</h3>
                <p className="ms-body-sm muted">{t('ms.plan.' + key + 'Detail')}</p>
              </div>
            </div>
          ))}
          <div className="ms-grid-2">
            <div className="ms-benefit low">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="12" cy="12" r="9" stroke="#C5FF41" strokeWidth="1.4" />
                <path d="M8.5 15.5L15.5 8.5" stroke="#C5FF41" strokeWidth="1.4" strokeLinecap="round" />
              </svg>
              <div>
                <h3 className="ms-title">{t('ms.plan.pricing')}</h3>
                <p className="ms-body-sm muted">{t('ms.plan.pricingDetail')}</p>
              </div>
            </div>
            <div className="ms-benefit low">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <rect x="4" y="4" width="16" height="16" rx="2.5" stroke="#C5FF41" strokeWidth="1.4" />
                <rect x="8" y="8" width="8" height="8" rx="1" stroke="#6A7F36" strokeWidth="1.2" />
              </svg>
              <div>
                <h3 className="ms-title">{t('ms.plan.digital')}</h3>
                <p className="ms-body-sm muted">{t('ms.plan.digitalDetail')}</p>
              </div>
            </div>
          </div>
        </section>

        <section className="ms-block ms-ruled-top" aria-label={t('ms.plan.conditionsLabel')}>
          <h2>{t('ms.plan.conditions')}</h2>
          {conditions.map(key => (
            <Fold key={key} title={t(`ms.plan.condition.${key}.title`)}>
              <p>{t(`ms.plan.condition.${key}.text`)}</p>
            </Fold>
          ))}
        </section>
      </div>
      <StickyBar
        className="ms-bar"
        summary={
          <div>
            <strong className="ms-bar-price">{sar(PLAN.price, true)}</strong>
            <span className="ms-label">{t('unit.vat')}</span>
          </div>
        }
      >
        <button className="ms-cta lg" onClick={getPlan}>
          {ctaLabel} <Arrow size={17} />
        </button>
      </StickyBar>
    </section>
  )
}

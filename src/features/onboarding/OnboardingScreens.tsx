// Screens 01–09: splash, language, onboarding slides, sign-in, verification, profile setup and welcome.
// The shell owns the account state; these screens render it and report intents.
import { useRef } from 'react'
import type { ChangeEvent } from 'react'
import { ArrowLeft, Camera, Globe2, ShieldCheck, UserRound } from 'lucide-react'
import { t, tNodes, ltr } from '../../i18n'
import type { Lang } from '../../i18n'
import { DEMO_CODE } from '../../app/AppContext'
import type { ProfileDraft } from '../../app/AppContext'
import { Mark } from '../../assets/brand'
import {
  ArenaArt,
  BrandTile,
  LanguageArt,
  LoginArt,
  OtpArt,
  PadelArt,
  PadelBall,
  ProfileCardMark,
  SplashArt,
  SplashSymbol,
  TeamArt,
  WelcomeArt,
  WelcomeEmblem,
} from '../../assets/illustrations/onboarding'
import { firstName, isValidMobile } from '../../domain/account'
import { fullPhone, maskedPhone } from '../../domain/format'
import { Button } from '../../ui/kit'
import './onboarding.css'

const slides = ['arena', 'padel', 'team'] as const

export function Brand({ location = true }: { location?: boolean }) {
  return (
    <span className="brand">
      <Mark /> <span>{location ? t('app.place') : t('app.name')}</span>
    </span>
  )
}

export function Back({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" className="icon-button" onClick={onClick} aria-label={t('action.back')}>
      <ArrowLeft size={19} />
    </button>
  )
}

const lines = (text: string) =>
  text.split('\n').map((line, i, all) => (
    <span key={i}>
      {line}
      {i < all.length - 1 && <br />}
    </span>
  ))

export interface OnboardingProps {
  route: string
  go: (name: string, replace?: boolean) => void
  lang: Lang
  setLanguage: (next: Lang) => void
  phone: string
  setPhone: (value: string) => void
  code: string
  setCode: (value: string) => void
  otp: { error: string; notice: string; seconds: number }
  profile: ProfileDraft
  update: (key: keyof ProfileDraft, value: string | boolean) => void
  portrait: string | null
  portraitError: string
  choosePortrait: (event: ChangeEvent<HTMLInputElement>) => void
  changingNumber: string
  onRequestCode: (resend?: boolean) => void
  onVerify: () => void
  onCreate: () => void
  onGuest: () => void
  onEnter: (target: string) => void
  onPopup: (key: string) => void
}

export function OnboardingScreens({
  route,
  go,
  lang,
  setLanguage,
  phone,
  setPhone,
  code,
  setCode,
  otp,
  profile,
  update,
  portrait,
  portraitError,
  choosePortrait,
  changingNumber,
  onRequestCode,
  onVerify,
  onCreate,
  onGuest,
  onEnter,
  onPopup,
}: OnboardingProps) {
  const swipeStart = useRef<{ x: number; y: number } | null>(null)
  const termsLinks = {
    terms: (
      <button type="button" className="text-link" onClick={() => onPopup('terms')}>
        {t('auth.terms')}
      </button>
    ),
    privacy: (
      <button type="button" className="text-link" onClick={() => onPopup('privacy')}>
        {t('auth.privacy')}
      </button>
    ),
  }
  const validPhone = isValidMobile(phone)
  const toggleLanguage = () => setLanguage(lang === 'ar' ? 'en' : 'ar')

  if (route === 'splash')
    return (
      <button className="splash" onClick={() => go('language')} aria-label={t('splash.enter')}>
        <SplashArt />
        <div className="splash-centre">
          <SplashSymbol />
          <div className="ob-wordmark">
            <h1>District 1</h1>
            <p>{t('app.city')}</p>
          </div>
        </div>
        <span className="splash-prompt">
          <i />
          {t('splash.tap')}
        </span>
      </button>
    )

  if (route === 'language')
    return (
      <div className="page language">
        <LanguageArt />
        <div className="language-content">
          <BrandTile />
          <div className="bilingual">
            <h1 lang="en" dir="ltr">
              Welcome
            </h1>
            <span lang="ar" dir="rtl">
              أهلًا بك
            </span>
          </div>
          <p className="muted" lang="en" dir="ltr">
            Choose your preferred language.
          </p>
          <p className="muted arabic-line" lang="ar" dir="rtl">
            اختر لغتك المفضلة
          </p>
          <div className="language-options" role="radiogroup" aria-label={t('lang.options')}>
            <button
              type="button"
              role="radio"
              aria-checked={lang === 'en'}
              className={'language-choice' + (lang === 'en' ? ' selected' : '')}
              lang="en"
              dir="ltr"
              onClick={() => setLanguage('en')}
            >
              <span>
                <strong>English</strong>
                <small>Left-to-right interface</small>
              </span>
              <span className={'radio' + (lang === 'en' ? ' selected-radio' : '')} aria-hidden="true" />
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={lang === 'ar'}
              className={'language-choice' + (lang === 'ar' ? ' selected' : '')}
              lang="ar"
              dir="rtl"
              onClick={() => setLanguage('ar')}
            >
              <span>
                <strong>العربية</strong>
                <small>واجهة من اليمين إلى اليسار</small>
              </span>
              <span className={'radio' + (lang === 'ar' ? ' selected-radio' : '')} aria-hidden="true" />
            </button>
          </div>
        </div>
        <footer className="actions">
          <Button arrow onClick={() => go('your-arena')}>
            {t('action.continue')}
          </Button>
        </footer>
      </div>
    )

  const slideIndex = ['your-arena', 'book-play-repeat', 'every-game-connects'].indexOf(route)
  if (slideIndex >= 0) {
    const key = slides[slideIndex]
    const next = ['your-arena', 'book-play-repeat', 'every-game-connects', 'sign-in']
    const forward = lang === 'ar' ? 1 : -1 // Swipe toward the reading direction to advance.
    const pagination = (
      <div className="pagination" aria-label={t('slide.progress', { n: slideIndex + 1 })}>
        {slides.map((item, i) => (
          <button
            key={item}
            className={i === slideIndex ? 'active' : ''}
            onClick={() => go(next[i])}
            aria-label={t('slide.page', { n: i + 1 })}
            aria-current={i === slideIndex ? 'step' : undefined}
          >
            <i />
          </button>
        ))}
      </div>
    )
    const top = (
      <div className="slide-top">
        {slideIndex === 0 ? <Brand /> : <Back onClick={() => go(next[slideIndex - 1])} />}
        {slideIndex === 2 ? (
          pagination
        ) : (
          <button className="pill" onClick={() => go('sign-in')}>
            {t('slide.skip')}
          </button>
        )}
      </div>
    )
    const art =
      key === 'arena' ? (
        <ArenaArt />
      ) : key === 'padel' ? (
        <>
          <PadelArt />
          <PadelBall />
        </>
      ) : (
        <TeamArt />
      )
    return (
      <div className={`page slide slide-${key}`}>
        {key === 'padel' && top}
        <div
          className="photo-wrap"
          onTouchStart={event => {
            if (!(event.target as HTMLElement).closest('button'))
              swipeStart.current = { x: event.touches[0].clientX, y: event.touches[0].clientY }
          }}
          onTouchEnd={event => {
            const start = swipeStart.current
            swipeStart.current = null
            if (!start) return
            const dx = event.changedTouches[0].clientX - start.x
            const dy = event.changedTouches[0].clientY - start.y
            if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.25) {
              const target = slideIndex + (Math.sign(dx) === forward ? 1 : -1)
              if (target >= 0 && target <= 2) go(next[target])
            }
          }}
          onTouchCancel={() => {
            swipeStart.current = null
          }}
        >
          <img src={`/assets/${key}.webp`} alt={t(`slide.${key}.alt`)} className="photo" />
          <div className="photo-shade" />
          {art}
          {key !== 'padel' && top}
          {key === 'padel' && (
            <div className="photo-caption">
              <span>
                <i /> {t('slide.padel.caption')}
              </span>
              <span>{ltr('19:00–20:00')}</span>
            </div>
          )}
        </div>
        <section className="slide-copy">
          <p className="eyebrow">{t(`slide.${key}.category`)}</p>
          <h1>{lines(t(`slide.${key}.title`))}</h1>
          <p className="muted">{t(`slide.${key}.detail`)}</p>
        </section>
        <footer className={`actions slide-actions ${slideIndex === 2 ? 'stack' : ''}`}>
          {slideIndex < 2 && pagination}
          <Button arrow onClick={() => go(next[slideIndex + 1])}>
            {slideIndex === 2 ? t('slide.getStarted') : t('action.continue')}
          </Button>
          {slideIndex === 2 && (
            <Button secondary onClick={onGuest}>
              {t('slide.guest')}
            </Button>
          )}
        </footer>
      </div>
    )
  }

  if (route === 'sign-in')
    return (
      <form
        className="page auth"
        onSubmit={event => {
          event.preventDefault()
          if (validPhone) onRequestCode(false)
        }}
      >
        <header className="auth-hero">
          <LoginArt />
          <div className="toolbar">
            <Back onClick={() => go('every-game-connects')} />
            <button className="pill" type="button" onClick={toggleLanguage} aria-label={t('auth.language')}>
              <Globe2 size={14} /> <span lang="en">EN</span> / <span lang="ar">عربية</span>
            </button>
          </div>
          <Brand />
          <h1>{t('auth.title')}</h1>
          <p className="muted">{t('auth.detail')}</p>
        </header>
        <div className="auth-body">
          <label htmlFor="mobile">{t('auth.mobile')}</label>
          <div className="phone-field" dir="ltr">
            <span>+966</span>
            <input
              id="mobile"
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              placeholder="5X XXX XXXX"
              value={phone}
              maxLength={9}
              onChange={event => setPhone(event.target.value.replace(/\D/g, '').slice(0, 9))}
              aria-describedby="phone-hint"
            />
          </div>
          <p className="helper" id="phone-hint">
            {phone && !phone.startsWith('5') ? t('auth.badStart') : t('auth.hint')}
          </p>
          <Button type="submit" arrow disabled={!validPhone}>
            {t('action.continue')}
          </Button>
          <div className="or">
            <span>{t('auth.or')}</span>
          </div>
          <Button secondary onClick={onGuest}>
            {t('slide.guest')}
          </Button>
        </div>
        <footer className="actions fine-print">{tNodes('auth.agree', termsLinks)}</footer>
      </form>
    )

  if (route === 'verification') {
    const shown = changingNumber || phone
    const back = () => go(changingNumber ? 'change-number' : 'sign-in')
    return (
      <form
        className="page otp"
        onSubmit={event => {
          event.preventDefault()
          onVerify()
        }}
      >
        <div className="toolbar">
          <Back onClick={back} />
          <span className="eyebrow quiet">{changingNumber ? t('verify.changeEyebrow') : t('verify.eyebrow')}</span>
          <span className="toolbar-spacer" />
        </div>
        <section className="verification-content">
          <OtpArt />
          <h1>{t('verify.title')}</h1>
          <p className="muted">{t('verify.detail')}</p>
          <div className="verify-phone">
            <b>{shown ? maskedPhone(shown) : ''}</b>{' '}
            <button type="button" className="text-link" onClick={back}>
              {t('verify.edit')}
            </button>
          </div>
          <label className="sr-only" htmlFor="otp">
            {t('verify.label')}
          </label>
          <div className="code-field" dir="ltr">
            <div className="digits" aria-hidden="true">
              {Array.from({ length: 6 }, (_, i) => (
                <span key={i} className={code.length === i ? 'current' : ''}>
                  {code[i]}
                </span>
              ))}
            </div>
            <input
              id="otp"
              inputMode="numeric"
              autoComplete="one-time-code"
              value={code}
              onChange={event => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))}
              aria-invalid={!!otp.error}
              aria-describedby="otp-hint"
            />
          </div>
          <div className="resend">
            <span>
              {otp.seconds
                ? t('verify.resendIn', { time: ltr('0:' + String(otp.seconds).padStart(2, '0')) })
                : t('verify.needCode')}
            </span>
            <button disabled={otp.seconds > 0} type="button" className="text-link" onClick={() => onRequestCode(true)}>
              {t('verify.resend')}
            </button>
          </div>
          <p className={otp.error ? 'error' : 'helper'} id="otp-hint" aria-live="polite">
            {otp.error || otp.notice || tNodes('verify.demo', { code: <b>{DEMO_CODE}</b> })}
          </p>
        </section>
        <footer className="actions stack">
          <Button type="submit" disabled={code.length !== 6}>
            {t('verify.submit')}
          </Button>
          <button type="button" className="plain" onClick={back}>
            {t('verify.change')}
          </button>
        </footer>
      </form>
    )
  }

  if (route === 'profile')
    return (
      <form
        className="page profile"
        onSubmit={event => {
          event.preventDefault()
          if (profile.name.trim() && profile.consent) onCreate()
        }}
      >
        <div className="toolbar">
          <Back onClick={() => go('verification')} />
          <span className="eyebrow quiet">{t('setup.step')}</span>
          <span className="toolbar-spacer" />
        </div>
        <header className="profile-hero">
          <ProfileCardMark />
          <label className="profile-icon portrait-picker">
            <input
              className="sr-only"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={choosePortrait}
              aria-label={t('setup.photo')}
            />
            {portrait ? <img src={portrait} alt={t('setup.selected')} /> : <UserRound size={28} />}
            <span>
              <Camera size={13} />
            </span>
          </label>
          <div>
            <h1>{t('setup.title')}</h1>
            <p className="muted">{t('setup.detail')}</p>
          </div>
        </header>
        <div className="profile-body">
          {portraitError && (
            <p className="error" role="alert">
              {portraitError}
            </p>
          )}
          <label htmlFor="name">{t('setup.name')}</label>
          <input
            id="name"
            autoComplete="name"
            value={profile.name}
            onChange={event => update('name', event.target.value)}
            placeholder={t('setup.namePlaceholder')}
            maxLength={80}
            required
          />
          <div className="label-row">
            <label htmlFor="verified-mobile">{t('setup.mobile')}</label>
            <span>
              <ShieldCheck size={14} /> {t('status.verified')}
            </span>
          </div>
          <input id="verified-mobile" dir="ltr" value={fullPhone(phone, false)} readOnly />
          <div className="label-row">
            <label htmlFor="email">{t('setup.email')}</label>
            <span className="quiet">{t('status.optional')}</span>
          </div>
          <input
            id="email"
            type="email"
            dir="ltr"
            autoComplete="email"
            value={profile.email}
            onChange={event => update('email', event.target.value)}
            placeholder="name@example.com"
          />
          <div className="consent">
            <div className="consent-row">
              <input
                type="checkbox"
                id="consent"
                checked={profile.consent}
                onChange={event => update('consent', event.target.checked)}
                required
              />
              <label htmlFor="consent">{tNodes('setup.agree', termsLinks)}</label>
            </div>
            <label className="consent-row">
              <input
                type="checkbox"
                checked={profile.updates}
                onChange={event => update('updates', event.target.checked)}
              />
              {t('setup.updates')} <span className="quiet">{t('setup.optional')}</span>
            </label>
          </div>
        </div>
        <footer className="actions">
          <Button type="submit" arrow disabled={!profile.name.trim() || !profile.consent}>
            {t('setup.create')}
          </Button>
        </footer>
      </form>
    )

  if (route === 'welcome')
    return (
      <div className="page welcome">
        <WelcomeArt />
        <section className="welcome-content">
          <WelcomeEmblem />
          <p className="eyebrow">{t('welcome.eyebrow')}</p>
          <h1>{lines(t('welcome.title'))}</h1>
          <p className="muted">{t('welcome.allSet', { name: firstName(profile.name) })}</p>
        </section>
        <footer className="actions stack">
          <Button arrow onClick={() => onEnter('home')}>
            {t('welcome.explore')}
          </Button>
          <Button secondary onClick={() => onEnter('sports')}>
            {t('welcome.bookFirst')}
          </Button>
        </footer>
      </div>
    )
  return null
}

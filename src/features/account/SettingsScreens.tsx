// 54 · Language Preferences and 55 · Privacy & Account
import { useState } from 'react'
import { t, getLang } from '../../i18n'
import type { Lang } from '../../i18n'
import { maskedPhone } from '../../domain/format'
import { ShieldArt, GlobeTypeArt } from '../../assets/illustrations/account'
import { Button, ListGroup, ListRow, Notice, ScreenHeader, Section, Sheet, Switch } from '../../ui/kit'
import type { AccountContext } from './types'

// Preview copy is shown in the language being considered, before it is applied.
const preview = {
  en: { title: 'PADEL · COURT 01', date: 'Sat, 19 Dec · 19:00–20:00', price: 'SAR 200', apply: 'Apply Language' },
  ar: { title: 'بادل · ملعب 01', date: 'السبت 19 ديسمبر · ⁦19:00–20:00⁩', price: '200 ر.س', apply: 'تطبيق اللغة' },
}

export function LanguageScreen({ ctx }: { ctx: AccountContext }) {
  const [picked, setPicked] = useState<Lang>(getLang())
  const options: { lang: Lang; name: string; detail: string }[] = [
    { lang: 'en', name: 'English', detail: 'Left-to-right interface' },
    { lang: 'ar', name: 'العربية', detail: 'واجهة من اليمين إلى اليسار' },
  ]
  const apply = () => {
    if (picked !== getLang()) ctx.setLanguage(picked)
    ctx.back('my-profile')
  }
  const copy = preview[picked]
  return (
    <section className="ac-page ac-flow">
      <ScreenHeader title={t('language.title')} back={() => ctx.back('my-profile')} />
      <div className="ac-main tight">
        <div className="ac-art-panel">
          <GlobeTypeArt />
        </div>
        <div className="ac-options" role="radiogroup" aria-label={t('language.options')}>
          {options.map(option => (
            <button
              key={option.lang}
              type="button"
              role="radio"
              aria-checked={picked === option.lang}
              lang={option.lang}
              dir={option.lang === 'ar' ? 'rtl' : 'ltr'}
              className={'ac-option' + (picked === option.lang ? ' on' : '')}
              onClick={() => setPicked(option.lang)}
            >
              <span>
                <span className="ac-title-lg">{option.name}</span>
                <span className="ac-body-sm">{option.detail}</span>
              </span>
              <span className="ac-radio lg" aria-hidden="true">
                <i />
              </span>
            </button>
          ))}
        </div>
        <Section label={t('language.preview')}>
          <div className="ac-preview" lang={picked} dir={picked === 'ar' ? 'rtl' : 'ltr'}>
            <div>
              <span className="ac-headline-md">{copy.title}</span>
              <span className="ac-body-sm muted">{copy.date}</span>
            </div>
            <span className="ac-mono lime" dir="ltr">
              {copy.price}
            </span>
          </div>
        </Section>
      </div>
      <footer className="ac-flow-foot">
        <Button ds onClick={apply}>
          <span lang={picked}>{copy.apply}</span>
        </Button>
      </footer>
    </section>
  )
}

type SheetKind = 'signOut' | 'delete' | 'data' | null

export function PrivacyScreen({ ctx }: { ctx: AccountContext }) {
  const { account, signedIn, go } = ctx
  const [sheet, setSheet] = useState<SheetKind>(null)
  const [notice, setNotice] = useState('')
  return (
    <section className="ac-page">
      <ScreenHeader title={t('privacy.title')} back={() => ctx.back('my-profile')} />
      <div className="ac-main tight">
        <section className="ac-green-card" aria-label={signedIn ? t('privacy.heroTitle') : t('privacy.guestHeroTitle')}>
          <ShieldArt />
          <div>
            <h2 className="ac-headline-md">{signedIn ? t('privacy.heroTitle') : t('privacy.guestHeroTitle')}</h2>
            <p className="ac-body-sm on-green">{signedIn ? t('privacy.heroDetail') : t('privacy.guestHeroDetail')}</p>
          </div>
        </section>

        {signedIn && (
          <Section label={t('privacy.accountInfo')}>
            <ListGroup>
              <ListRow
                label={t('privacy.verifiedMobile')}
                detail={
                  <span className="ac-mono-muted ac-num">{maskedPhone(account.phone) || t('changeNumber.notSet')}</span>
                }
                value={t('privacy.change')}
                valueTone="lime"
                chevron={false}
                onClick={() => go('change-number')}
              />
              <ListRow label={t('privacy.personal')} onClick={() => go('edit-profile')} />
            </ListGroup>
          </Section>
        )}

        <Section label={t('privacy.privacy')}>
          <ListGroup>
            {signedIn && <ListRow label={t('privacy.consent')} onClick={() => go('notification-settings')} />}
            <ListRow label={t('privacy.notice')} onClick={() => ctx.onPopup('privacy')} />
            <ListRow label={t('privacy.dataPrefs')} onClick={() => setSheet('data')} />
          </ListGroup>
        </Section>

        <Section label={t('privacy.legal')}>
          <ListGroup>
            <ListRow label={t('privacy.terms')} onClick={() => ctx.onPopup('terms')} />
            <ListRow label={t('privacy.bookingPolicy')} onClick={() => ctx.onPopup('bookingPolicy')} />
            <ListRow label={t('privacy.waiver')} onClick={() => ctx.onPopup('waiver')} />
          </ListGroup>
        </Section>

        <section className="ac-actions" aria-label={t('privacy.actions')}>
          {signedIn ? (
            <>
              <Button ds variant="ghost" onClick={() => setSheet('signOut')}>
                {t('privacy.signOut')}
              </Button>
              <Button ds variant="ghost" tone="danger" onClick={() => setSheet('delete')}>
                {t('privacy.delete')}
              </Button>
            </>
          ) : (
            <Button ds onClick={ctx.onSignIn}>
              {t('profile.guestCta')}
            </Button>
          )}
          <Notice tone="info">{notice}</Notice>
        </section>
      </div>

      <Sheet
        open={sheet === 'signOut' || sheet === 'delete'}
        onClose={() => setSheet(null)}
        labelledBy="ac-confirm-title"
        title={sheet === 'delete' ? t('privacy.deleteSheet.title') : t('privacy.signOutSheet.title')}
      >
        <p className="ac-body-muted">
          {sheet === 'delete' ? t('privacy.deleteSheet.body') : t('privacy.signOutSheet.body')}
        </p>
        <div className="ac-stack">
          <Button
            ds
            variant="plain"
            className="ac-danger-fill"
            onClick={() => {
              if (sheet === 'delete') {
                setSheet(null)
                setNotice(t('privacy.deleteDone'))
              } else {
                setSheet(null)
                ctx.onSignOut()
              }
            }}
          >
            {sheet === 'delete' ? t('privacy.deleteSheet.confirm') : t('privacy.signOutSheet.confirm')}
          </Button>
          <Button ds variant="ghost" onClick={() => setSheet(null)}>
            {t('action.cancel')}
          </Button>
        </div>
      </Sheet>

      <Sheet
        open={sheet === 'data'}
        onClose={() => setSheet(null)}
        title={t('privacy.data.title')}
        labelledBy="ac-data-title"
      >
        <p className="ac-body-muted">{t('privacy.data.body')}</p>
        {signedIn && (
          <ListGroup>
            <ListRow
              label={t('privacy.data.updates')}
              detail={t('privacy.data.updatesDetail')}
              trailing={
                <Switch
                  checked={account.updates}
                  onChange={value => ctx.updateAccount({ updates: value })}
                  label={t('privacy.data.updates')}
                />
              }
            />
          </ListGroup>
        )}
      </Sheet>
    </section>
  )
}

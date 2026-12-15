// 49 · Edit Personal Information and 50 · Change Mobile Number
import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { ArrowRight, BadgeCheck, Camera } from 'lucide-react'
import { t } from '../../i18n'
import { fullPhone, groupPhone, maskedPhone } from '../../domain/format'
import { isValidEmail, isValidMobile } from '../../domain/account'
import { readPhoto, releasePhoto } from '../../platform'
import { EditPhotoArt, EditPortraitRing, TwoDeviceArt } from '../../assets/illustrations/account'
import { Button, Dock, Notice, ScreenHeader } from '../../ui/kit'
import { Portrait } from './ProfileScreen'
import type { AccountContext } from './types'

export function EditProfileScreen({ ctx }: { ctx: AccountContext }) {
  const { account, flash, clearFlash } = ctx
  const [form, setForm] = useState({ name: account.name, email: account.email, location: account.location })
  const [errors, setErrors] = useState<{ name?: boolean; email?: boolean }>({})
  const [notice, setNotice] = useState(flash)
  const [photoError, setPhotoError] = useState('')
  const fileInput = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (flash) clearFlash()
  }, [flash, clearFlash])
  const set = (key: keyof typeof form) => (event: ChangeEvent<HTMLInputElement>) => {
    setForm(old => ({ ...old, [key]: event.target.value }))
    setNotice('')
  }
  const save = (event?: FormEvent) => {
    event?.preventDefault()
    const next = { name: !form.name.trim(), email: Boolean(form.email.trim()) && !isValidEmail(form.email) }
    setErrors(next)
    if (next.name || next.email) {
      setNotice('')
      return
    }
    const patch = {
      name: form.name.trim().replace(/\s+/g, ' '),
      email: form.email.trim(),
      location: form.location.trim(),
    }
    const changed = patch.name !== account.name || patch.email !== account.email || patch.location !== account.location
    if (changed) ctx.updateAccount(patch)
    setNotice(changed ? t('edit.saved') : t('edit.noChanges'))
  }
  const choosePhoto = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    const result = readPhoto(file)
    if ('error' in result) {
      setPhotoError(t('edit.photoError'))
      return
    }
    setPhotoError('')
    releasePhoto(ctx.portrait)
    ctx.setPortrait(result.url)
    setNotice(t('edit.saved'))
  }
  const pick = () => fileInput.current?.click()
  return (
    <section className="ac-page with-dock">
      <ScreenHeader
        title={t('edit.title')}
        back={() => ctx.back('my-profile')}
        right={
          <button type="submit" form="ac-profile-form" className="ac-text-action">
            {t('action.save')}
          </button>
        }
      />
      <div className="ac-main tight">
        <section className="ac-photo-panel" aria-label={t('edit.photo')}>
          <EditPhotoArt />
          <div className="ac-photo-portrait">
            <EditPortraitRing />
            <span className="ac-photo-frame">
              <Portrait ctx={ctx} size="edit" />
            </span>
            <button type="button" className="ac-camera" aria-label={t('edit.camera')} onClick={pick}>
              <Camera size={16} />
            </button>
          </div>
          <input
            ref={fileInput}
            className="sr-only"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={choosePhoto}
            tabIndex={-1}
            aria-hidden="true"
          />
          <div className="ac-photo-actions">
            <button type="button" className="ac-text-action" onClick={pick}>
              {t('edit.changePhoto')}
            </button>
            {ctx.portrait && (
              <button
                type="button"
                className="ac-text-action muted"
                onClick={() => {
                  releasePhoto(ctx.portrait)
                  ctx.setPortrait(null)
                }}
              >
                {t('edit.removePhoto')}
              </button>
            )}
          </div>
          <p className="ac-help center">{t('edit.photoNote')}</p>
          {photoError && (
            <p className="ac-error" role="alert">
              {photoError}
            </p>
          )}
        </section>

        <form id="ac-profile-form" className="ac-form" noValidate onSubmit={save}>
          <div className="ac-field">
            <label htmlFor="ac-name">{t('edit.name')}</label>
            <input
              id="ac-name"
              autoComplete="name"
              value={form.name}
              onChange={set('name')}
              maxLength={80}
              aria-invalid={errors.name}
              aria-describedby={errors.name ? 'ac-name-error' : undefined}
            />
            {errors.name && (
              <p id="ac-name-error" className="ac-error" role="alert">
                {t('edit.nameError')}
              </p>
            )}
          </div>
          <div className="ac-field">
            <label htmlFor="ac-email">{t('edit.email')}</label>
            <input
              id="ac-email"
              type="email"
              dir="ltr"
              autoComplete="email"
              value={form.email}
              onChange={set('email')}
              placeholder={t('edit.emailPlaceholder')}
              aria-invalid={errors.email}
              aria-describedby={errors.email ? 'ac-email-error' : undefined}
            />
            {errors.email && (
              <p id="ac-email-error" className="ac-error" role="alert">
                {t('edit.emailError')}
              </p>
            )}
          </div>
          <div className="ac-field">
            <div className="ac-label-row">
              <span className="ac-label" id="ac-mobile-label">
                {t('edit.mobile')}
              </span>
              <span className="ac-verified">
                <BadgeCheck size={15} />
                {t('status.verified')}
              </span>
            </div>
            <div className="ac-readonly" aria-labelledby="ac-mobile-label">
              <span className="ac-mono-muted ac-num">{fullPhone(account.phone) || t('changeNumber.notSet')}</span>
              <button type="button" className="ac-text-action sm" onClick={() => ctx.go('change-number')}>
                {t('edit.changeNumber')}
              </button>
            </div>
            <p className="ac-help">{t('edit.mobileHelp')}</p>
          </div>
          <div className="ac-field">
            <label htmlFor="ac-location">{t('edit.location')}</label>
            <input
              id="ac-location"
              autoComplete="address-level2"
              value={form.location}
              onChange={set('location')}
              placeholder={t('edit.locationPlaceholder')}
              maxLength={80}
            />
          </div>
        </form>
        <Notice>{notice}</Notice>
      </div>
      <Dock>
        <Button ds type="submit" form="ac-profile-form">
          {t('action.saveChanges')}
        </Button>
      </Dock>
    </section>
  )
}

export function ChangeNumberScreen({ ctx }: { ctx: AccountContext }) {
  const [digits, setDigits] = useState('')
  const [touched, setTouched] = useState(false)
  const same = digits === ctx.account.phone
  const valid = isValidMobile(digits) && !same
  const error =
    touched && digits ? (!isValidMobile(digits) ? t('changeNumber.invalid') : same ? t('changeNumber.same') : '') : ''
  const submit = (event: FormEvent) => {
    event.preventDefault()
    setTouched(true)
    if (valid) ctx.onChangeNumber(digits)
  }
  return (
    <form className="ac-page ac-flow" onSubmit={submit} noValidate>
      <ScreenHeader eyebrow={t('changeNumber.eyebrow')} back={() => ctx.back('edit-profile')} />
      <div className="ac-main tight">
        <div className="ac-art-panel">
          <TwoDeviceArt />
        </div>
        <div className="ac-intro">
          <h1 className="ac-display">{t('changeNumber.title')}</h1>
          <p className="ac-body-muted">{t('changeNumber.detail')}</p>
        </div>
        <div className="ac-field">
          <span className="ac-label upper">{t('changeNumber.current')}</span>
          <div className="ac-readonly">
            <span className="ac-mono ac-num">{maskedPhone(ctx.account.phone) || t('changeNumber.notSet')}</span>
            {ctx.account.phone && (
              <span className="ac-verified">
                <i className="ac-success-dot" aria-hidden="true" />
                {t('status.verified')}
              </span>
            )}
          </div>
        </div>
        <div className="ac-field">
          <label htmlFor="ac-new-mobile">{t('changeNumber.newLabel')}</label>
          <div className="ac-phone" dir="ltr">
            <span className="ac-mono">+966</span>
            <input
              id="ac-new-mobile"
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              placeholder="5X XXX XXXX"
              value={groupPhone(digits)}
              onChange={event => setDigits(event.target.value.replace(/\D/g, '').slice(0, 9))}
              onBlur={() => setTouched(true)}
              aria-invalid={Boolean(error)}
              aria-describedby="ac-number-hint"
            />
          </div>
          <p id="ac-number-hint" className={error ? 'ac-error' : 'ac-help'} aria-live="polite">
            {error || t('changeNumber.hint')}
          </p>
        </div>
      </div>
      <footer className="ac-flow-foot">
        <Button ds type="submit" disabled={!valid}>
          {t('changeNumber.send')}
          <ArrowRight size={18} className="ds-dir" aria-hidden="true" />
        </Button>
      </footer>
    </form>
  )
}

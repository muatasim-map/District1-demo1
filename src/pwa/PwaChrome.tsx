// Subtle native-feel PWA overlays: offline status pill, update toast, Home install card, and iOS guide sheet.
import { Download, PlusSquare, RefreshCw, Share, Wifi, WifiOff, X } from 'lucide-react'
import { t } from '../i18n'
import { BrandSymbol } from '../assets/brand'
import { Sheet } from '../ui/kit'
import type { PwaState } from './usePwa'
import './pwa.css'

export function PwaChrome({ pwa, hasNav }: { pwa: PwaState; hasNav: boolean }) {
  return (
    <>
      {(!pwa.online || pwa.onlineToast) && (
        <div className={'pwa-status-pill ' + (pwa.online ? 'online' : 'offline')} role="status" aria-live="polite">
          {pwa.online ? <Wifi size={14} aria-hidden="true" /> : <WifiOff size={14} aria-hidden="true" />}
          <span>{pwa.online ? t('pwa.online') : t('pwa.offline')}</span>
        </div>
      )}

      {pwa.needRefresh && (
        <div className={'pwa-update-toast' + (hasNav ? ' above-nav' : '')} role="status" aria-live="polite">
          <RefreshCw size={15} className="pwa-toast-icon" aria-hidden="true" />
          <span className="pwa-toast-label">{t('pwa.updateReady')}</span>
          <button type="button" className="pwa-toast-action" onClick={pwa.updateApp}>
            {t('pwa.updateAction')}
          </button>
          <button type="button" className="pwa-toast-close" aria-label={t('pwa.dismiss')} onClick={pwa.dismissUpdate}>
            <X size={14} />
          </button>
        </div>
      )}

      <Sheet
        open={pwa.iosSheetOpen}
        onClose={() => pwa.setIosSheetOpen(false)}
        eyebrow={t('pwa.iosEyebrow')}
        title={t('pwa.iosTitle')}
        labelledBy="pwa-ios-title"
      >
        <p className="pwa-ios-intro">{t('pwa.iosIntro')}</p>
        <ol className="pwa-ios-steps">
          <li>
            <span className="pwa-ios-badge" aria-hidden="true">
              <Share size={16} />
            </span>
            <span>{t('pwa.iosStep1')}</span>
          </li>
          <li>
            <span className="pwa-ios-badge" aria-hidden="true">
              <PlusSquare size={16} />
            </span>
            <span>{t('pwa.iosStep2')}</span>
          </li>
        </ol>
        <p className="pwa-ios-note">{t('pwa.iosNote')}</p>
      </Sheet>
    </>
  )
}

export function InstallBanner({ pwa }: { pwa: PwaState }) {
  if (!pwa.canInstall || pwa.bannerDismissed || pwa.installed) return null
  return (
    <aside className="pwa-install-banner" aria-label={t('pwa.installTitle')}>
      <span className="pwa-install-icon" aria-hidden="true">
        <BrandSymbol size={22} />
      </span>
      <div className="pwa-install-copy">
        <strong>{t('pwa.installTitle')}</strong>
        <span>{t('pwa.installDetail')}</span>
      </div>
      <button type="button" className="pwa-install-cta" onClick={() => void pwa.promptInstall()}>
        <Download size={14} aria-hidden="true" />
        {t('pwa.installAction')}
      </button>
      <button type="button" className="pwa-install-close" aria-label={t('pwa.dismiss')} onClick={pwa.dismissBanner}>
        <X size={15} />
      </button>
    </aside>
  )
}

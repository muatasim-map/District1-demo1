// Shared lazy-loaded QR generator used by Entry Pass, Invoice, and Digital Membership Card.
import { useEffect, useState } from 'react'
import { t } from '../i18n'

export function QR({ data, label }: { data: string; label: string }) {
  const [image, setImage] = useState('')
  useEffect(() => {
    let active = true
    import('qrcode')
      .then(({ default: QRCode }) => QRCode.toDataURL(data, { width: 300, margin: 4, errorCorrectionLevel: 'M' }))
      .then(url => {
        if (active) setImage(url)
      })
      .catch(() => {
        if (active) setImage('')
      })
    return () => {
      active = false
    }
  }, [data])
  return (
    <div className="checkout-qr">
      {image ? <img src={image} alt={label} /> : <span role="status">{t('checkout.qrPreparing')}</span>}
    </div>
  )
}

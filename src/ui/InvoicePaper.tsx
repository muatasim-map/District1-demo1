// Shared invoice paper presentation used by both booking and membership invoices.
import type { ReactNode } from 'react'
import { t, ltr } from '../i18n'
import { QR } from './QR'

export function InvoicePaper({
  venue,
  sampleLabel,
  invoiceId,
  billedLabel,
  customerName,
  customerPhone,
  refLabel,
  refValue,
  dateMeta,
  service,
  breakdown,
  paidLine,
  notes,
  qrTitle,
  qrDetail,
  qrData,
  qrLabel,
}: {
  venue: string
  sampleLabel: string
  invoiceId: string
  billedLabel: string
  customerName: string
  customerPhone?: string
  refLabel: string
  refValue: string
  dateMeta: string
  service: ReactNode
  breakdown: ReactNode
  paidLine: string
  notes?: ReactNode
  qrTitle: string
  qrDetail: string
  qrData: string
  qrLabel: string
}) {
  return (
    <article className="invoice-paper">
      <header>
        <div>
          <h2>{t('app.name')}</h2>
          <p>{venue}</p>
        </div>
        <span>
          <b>{sampleLabel}</b>
          <small>{ltr(invoiceId)}</small>
        </span>
      </header>
      <div className="invoice-customer">
        <div>
          <small>{billedLabel}</small>
          <strong>{customerName}</strong>
          {customerPhone && <span>{customerPhone}</span>}
        </div>
        <div>
          <small>{refLabel}</small>
          <strong>{ltr(refValue)}</strong>
          <span>{dateMeta}</span>
        </div>
      </div>
      <section>{service}</section>
      {breakdown}
      <p className="invoice-paid">{paidLine}</p>
      {notes}
      <footer>
        <div>
          <strong>{qrTitle}</strong>
          <p>{qrDetail}</p>
        </div>
        <QR data={qrData} label={qrLabel} />
      </footer>
    </article>
  )
}

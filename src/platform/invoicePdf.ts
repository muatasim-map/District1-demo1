// Shared PDF invoice builder and download/share adapter for booking and membership receipts.
import { t } from '../i18n'
import type { PaymentMethod } from '../domain'
import { shareFile } from './index'
import { englishMethod, englishSar } from './bookingShare'

export interface InvoicePdfSpec {
  invoiceId: string
  headerMeta: string
  customerName: string
  lines: string[]
  totals: { net: number; vat: number; total: number }
  method: PaymentMethod
  qrData: string
  qrFootnote: string
}

async function createInvoicePdf(spec: InvoicePdfSpec) {
  const [{ jsPDF }, { default: QRCode }] = await Promise.all([import('jspdf'), import('qrcode')])
  const pdf = new jsPDF()
  pdf.setFontSize(25)
  pdf.text('DISTRICT 1', 18, 25)
  pdf.setFontSize(11)
  pdf.text('Jubail, KSA   |   Sample tax invoice', 18, 34)
  pdf.text(spec.headerMeta, 18, 44)
  const safeName = [...spec.customerName].every(ch => ch.charCodeAt(0) < 128) ? spec.customerName : 'District 1 member'
  pdf.text('Billed to ' + safeName, 18, 53)
  let y = 66
  for (const line of spec.lines) {
    pdf.text(line, 18, y)
    y += 8
  }
  const summaryY = Math.max(y + 5, 78)
  pdf.text(
    [
      `Subtotal: ${englishSar(spec.totals.net, true)}`,
      `VAT (15%): ${englishSar(spec.totals.vat, true)}`,
      `Total paid: ${englishSar(spec.totals.total, true)} via ${englishMethod[spec.method] || 'Demo payment card'}`,
    ],
    18,
    summaryY
  )
  pdf.addImage(await QRCode.toDataURL(spec.qrData), 'PNG', 18, summaryY + 21, 37, 37)
  pdf.text(spec.qrFootnote, 18, summaryY + 65)
  return pdf
}

export async function downloadInvoicePdf(spec: InvoicePdfSpec): Promise<boolean> {
  try {
    ;(await createInvoicePdf(spec)).save(spec.invoiceId + '.pdf')
    return true
  } catch {
    return false
  }
}

export async function shareInvoicePdf(spec: InvoicePdfSpec): Promise<'shared' | 'downloaded' | 'error'> {
  try {
    const pdf = await createInvoicePdf(spec)
    const result = await shareFile(t('app.name') + ' · ' + spec.invoiceId, pdf.output('blob'), spec.invoiceId + '.pdf')
    if (result === 'unavailable') {
      pdf.save(spec.invoiceId + '.pdf')
      return 'downloaded'
    }
    return 'shared'
  } catch {
    return 'error'
  }
}

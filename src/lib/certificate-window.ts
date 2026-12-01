export const CERTIFICATE_WINDOW_END = '2026-12-09T23:59:59.999+05:30'
export const CERTIFICATE_WINDOW_LABEL = 'Till 9 December 2026'

export type CertificateWindowStatus = 'active' | 'expired'

export interface CertificateWindowState {
  status: CertificateWindowStatus
  isOpen: boolean
  code: 'WINDOW_ACTIVE' | 'WINDOW_EXPIRED'
  message: string
  windowEnd: string
  label: string
}

export function getCertificateWindowState(
  now: Date | number = new Date(),
  windowEnd = CERTIFICATE_WINDOW_END,
): CertificateWindowState {
  const nowMs = now instanceof Date ? now.getTime() : Number(now)
  const endMs = Date.parse(windowEnd)

  if (nowMs > endMs) {
    return {
      status: 'expired',
      isOpen: false,
      code: 'WINDOW_EXPIRED',
      message: 'Certificates were downloadable till 9 December 2026 only.',
      windowEnd,
      label: CERTIFICATE_WINDOW_LABEL,
    }
  }

  return {
    status: 'active',
    isOpen: true,
    code: 'WINDOW_ACTIVE',
    message: 'Certificates are downloadable till 9 December 2026 only.',
    windowEnd,
    label: CERTIFICATE_WINDOW_LABEL,
  }
}

export function normalizeBibInput(raw: string): number | null {
  const cleaned = raw.trim().replace(/^(bib\s*#?|#)/i, '').trim()
  if (!/^\d{1,8}$/.test(cleaned)) return null
  const num = Number.parseInt(cleaned, 10)
  return Number.isSafeInteger(num) && num > 0 ? num : null
}

/**
 * Certificate distribution window & BIB normalization helpers.
 *
 * Certificates are downloadable till 9 December 2026 only (23:59:59.999 IST).
 */

export const DEFAULT_CERTIFICATE_WINDOW_END = '2026-12-09T23:59:59.999+05:30'

export const CERTIFICATE_WINDOW_LABEL = 'Till 9 December 2026'

/**
 * Resolves the configured distribution window end timestamp.
 */
export function getCertificateWindowBounds() {
  const endIso =
    process.env.CERTIFICATE_WINDOW_END || DEFAULT_CERTIFICATE_WINDOW_END

  const endMs = Date.parse(endIso)

  return {
    endIso: Number.isNaN(endMs) ? DEFAULT_CERTIFICATE_WINDOW_END : endIso,
    endMs: Number.isNaN(endMs)
      ? Date.parse(DEFAULT_CERTIFICATE_WINDOW_END)
      : endMs,
  }
}

/**
 * Evaluates whether certificate distribution is currently active or expired.
 */
export function getCertificateWindowState(now = new Date()) {
  const nowMs = now instanceof Date ? now.getTime() : Number(now)
  const { endIso, endMs } = getCertificateWindowBounds()

  if (nowMs > endMs) {
    return {
      status: 'expired',
      isOpen: false,
      code: 'WINDOW_EXPIRED',
      message: 'Certificates were downloadable till 9 December 2026 only.',
      windowEnd: endIso,
      label: CERTIFICATE_WINDOW_LABEL,
    }
  }

  return {
    status: 'active',
    isOpen: true,
    code: 'WINDOW_ACTIVE',
    message: 'Certificates are downloadable till 9 December 2026 only.',
    windowEnd: endIso,
    label: CERTIFICATE_WINDOW_LABEL,
  }
}

/**
 * Parses a user-entered BIB string (e.g. "1018", "#1018", "BIB 1018") into a positive integer,
 * or returns null if invalid.
 */
export function parseBibNumber(raw) {
  if (typeof raw === 'number') {
    return Number.isInteger(raw) && raw > 0 ? raw : null
  }
  if (typeof raw !== 'string') return null
  const cleaned = raw.trim().replace(/^(bib\s*#?|#)/i, '').trim()
  if (!/^\d{1,8}$/.test(cleaned)) return null
  const num = Number.parseInt(cleaned, 10)
  return Number.isSafeInteger(num) && num > 0 ? num : null
}

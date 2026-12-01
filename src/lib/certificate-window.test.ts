// @vitest-environment node
import { describe, expect, it } from 'vitest'

import {
  getCertificateWindowState as getClientWindowState,
  normalizeBibInput,
} from './certificate-window'
// @ts-expect-error - import server module in test
import { getCertificateWindowState as getServerWindowState, parseBibNumber } from '../../server/src/lib/certificate-window.js'

describe('Certificate distribution window (valid till 9 Dec 2026) & BIB parsing', () => {
  it('marks dates on or before 9 December 2026 as active (open)', () => {
    const dec1 = new Date('2026-12-01T22:00:00+05:30')
    const dec5 = new Date('2026-12-05T14:30:00+05:30')
    const dec9End = new Date('2026-12-09T23:59:59+05:30')

    for (const d of [dec1, dec5, dec9End]) {
      const clientState = getClientWindowState(d)
      const serverState = getServerWindowState(d)

      expect(clientState.status).toBe('active')
      expect(clientState.isOpen).toBe(true)
      expect(clientState.code).toBe('WINDOW_ACTIVE')

      expect(serverState.status).toBe('active')
      expect(serverState.isOpen).toBe(true)
      expect(serverState.code).toBe('WINDOW_ACTIVE')
    }
  })

  it('marks dates after 9 December 2026 as expired (closed)', () => {
    const after = new Date('2026-12-10T00:00:00+05:30')
    const clientState = getClientWindowState(after)
    const serverState = getServerWindowState(after)

    expect(clientState.status).toBe('expired')
    expect(clientState.isOpen).toBe(false)
    expect(clientState.code).toBe('WINDOW_EXPIRED')

    expect(serverState.status).toBe('expired')
    expect(serverState.isOpen).toBe(false)
    expect(serverState.code).toBe('WINDOW_EXPIRED')
  })

  it('normalizes valid BIB inputs and rejects invalid ones', () => {
    expect(normalizeBibInput('1018')).toBe(1018)
    expect(normalizeBibInput(' #1018 ')).toBe(1018)
    expect(normalizeBibInput('BIB 2045')).toBe(2045)
    expect(normalizeBibInput('bib#3001')).toBe(3001)

    expect(parseBibNumber(1018)).toBe(1018)
    expect(parseBibNumber('BIB 1018')).toBe(1018)

    expect(normalizeBibInput('')).toBeNull()
    expect(normalizeBibInput('0')).toBeNull()
    expect(normalizeBibInput('-12')).toBeNull()
    expect(normalizeBibInput('abc')).toBeNull()
    expect(parseBibNumber('12ab')).toBeNull()
    expect(parseBibNumber(0)).toBeNull()
  })
})

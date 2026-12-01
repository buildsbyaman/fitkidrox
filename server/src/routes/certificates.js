import { Router } from 'express'

import { createRateLimiter } from '../auth.js'
import {
  buildCertificateFilename,
  generateCertificatePdf,
  resolveCertificateData,
} from '../lib/certificate.js'
import {
  getCertificateWindowState,
  parseBibNumber,
} from '../lib/certificate-window.js'
import { Participant } from '../models/Participant.js'

export const certificatesRouter = Router()

const certificateLookupLimiter = createRateLimiter({
  windowMs: 10 * 60 * 1000,
  maxRequests: 40,
  message: 'Too many certificate lookup requests from this IP. Please try again later.',
})

const certificateGenerationLimiter = createRateLimiter({
  windowMs: 10 * 60 * 1000,
  maxRequests: 20,
  message: 'Too many certificate downloads from this IP. Please wait a few minutes and try again.',
})

function enforceCertificateWindow(req, res, next) {
  const windowState = getCertificateWindowState()
  if (!windowState.isOpen) {
    return res.status(403).json({
      error: windowState.message,
      code: windowState.code,
      window: windowState,
    })
  }
  req.certificateWindow = windowState
  return next()
}

/**
 * GET /api/certificates/status
 * Public endpoint returning whether the 7-day certificate window is upcoming, active, or expired.
 */
certificatesRouter.get('/status', (_req, res) => {
  const windowState = getCertificateWindowState()
  return res.json({ ok: true, window: windowState })
})

/**
 * GET /api/certificates/bib/:bibNumber
 * Looks up a participant by BIB number during the active 7-day distribution window.
 * Returns only non-sensitive certificate display details (never guardian PII).
 */
certificatesRouter.get(
  '/bib/:bibNumber',
  certificateLookupLimiter,
  enforceCertificateWindow,
  async (req, res, next) => {
    try {
      const bibNumber = parseBibNumber(req.params.bibNumber)
      if (!bibNumber) {
        return res.status(400).json({
          error: 'Please enter a valid numeric BIB number (for example, 1018).',
        })
      }

      const doc = await Participant.findOne({ bibNumber })
        .select('childName dob school category gender bibNumber heat course position')
        .lean()

      if (!doc) {
        return res.status(404).json({
          error: `No participant found with BIB #${bibNumber}. Please double-check your BIB number.`,
        })
      }

      const resolved = resolveCertificateData(doc)
      return res.json({
        ok: true,
        window: req.certificateWindow,
        participant: {
          childName: doc.childName || 'Participant',
          school: doc.school || '',
          category: resolved.categoryName,
          challengeLabel: resolved.challengeLabel,
          bibNumber: resolved.bibNumber || bibNumber,
          heat: resolved.heat,
          course: resolved.courseCode ? `Course ${resolved.courseCode}` : '',
          bibLabel: resolved.bibLabel,
          heatCourseLabel: resolved.heatCourseLabel,
          position: resolved.position,
        },
      })
    } catch (err) {
      next(err)
    }
  },
)

/**
 * GET /api/certificates/bib/:bibNumber/download
 * Generates and streams the personalized PDF certificate for the given BIB number
 * during the active 7-day distribution window.
 */
certificatesRouter.get(
  '/bib/:bibNumber/download',
  certificateGenerationLimiter,
  enforceCertificateWindow,
  async (req, res, next) => {
    try {
      const bibNumber = parseBibNumber(req.params.bibNumber)
      if (!bibNumber) {
        return res.status(400).json({
          error: 'Please enter a valid numeric BIB number (for example, 1018).',
        })
      }

      const doc = await Participant.findOne({ bibNumber })
        .select('childName dob school category gender bibNumber heat course position')
        .lean()

      if (!doc) {
        return res.status(404).json({
          error: `No participant found with BIB #${bibNumber}. Please double-check your BIB number.`,
        })
      }

      const pdfBuffer = await generateCertificatePdf(doc)
      const filename = buildCertificateFilename(doc)

      res.setHeader('Content-Type', 'application/pdf')
      res.setHeader('Content-Length', String(pdfBuffer.length))
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="${filename}"`,
      )
      res.setHeader('Cache-Control', 'no-store')
      return res.status(200).end(pdfBuffer)
    } catch (err) {
      next(err)
    }
  },
)

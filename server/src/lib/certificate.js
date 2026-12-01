import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib'

import { calculateHeatAndCourse, resolveCategoryConfig } from './bib.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const TEMPLATE_PATH = path.resolve(
  __dirname,
  '../../../LittleNinjaRox_Certificate.pdf',
)

// Exact brand colors extracted from LittleNinjaRox_Certificate.pdf
const BRAND_NAVY = rgb(0.070588, 0.145098, 0.266667) // #122544
const BRAND_RED = rgb(0.929412, 0.12549, 0.160784) // #ED2029
const PILL_BG = rgb(0.94902, 0.960784, 0.972549) // #F2F5F8
const WHITE = rgb(1, 1, 1)

let cachedTemplateBytes = null

function getTemplateBytes() {
  if (!cachedTemplateBytes) {
    cachedTemplateBytes = readFileSync(TEMPLATE_PATH)
  }
  return cachedTemplateBytes
}

/**
 * Sanitizes text to characters safely representable in WinAnsi (StandardFonts).
 */
function toWinAnsiSafe(input) {
  if (input == null) return ''
  return String(input)
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u00A0/g, ' ')
    .replace(/[^\x20-\x7E\xA1-\xFF\u2022]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * Shrinks fontSize until the measured text fits inside maxWidth (down to minSize).
 */
function fitFontSize(font, text, startSize, minSize, maxWidth) {
  let size = startSize
  while (size > minSize && font.widthOfTextAtSize(text, size) > maxWidth) {
    size -= 0.5
  }
  return size
}

/**
 * Normalizes a participant record into the exact fields rendered onto the certificate.
 */
export function resolveCertificateData(participant) {
  const name = toWinAnsiSafe(participant?.childName || 'Participant').toUpperCase()
  const school = toWinAnsiSafe(participant?.school || '').toUpperCase()

  let categoryName = toWinAnsiSafe(participant?.category || '')
  if (!categoryName && participant?.dob) {
    const cfg = resolveCategoryConfig('', participant.dob)
    if (cfg?.name) categoryName = cfg.name
  }
  if (!categoryName) {
    categoryName = 'FITKIDROX'
  }

  const challengeLabel = /challenge$/i.test(categoryName)
    ? categoryName
    : `${categoryName} challenge`

  const bibNumber = participant?.bibNumber ? Number(participant.bibNumber) : null
  let heat = participant?.heat ? Number(participant.heat) : null
  let courseRaw = toWinAnsiSafe(participant?.course || '')

  if (bibNumber && (!heat || !courseRaw)) {
    try {
      const computed = calculateHeatAndCourse(bibNumber, categoryName)
      if (!heat) heat = computed.heat
      if (!courseRaw) courseRaw = computed.course
    } catch {
      // Ignore if bibNumber is non-standard
    }
  }

  if (heat && !courseRaw) {
    courseRaw = heat % 2 !== 0 ? 'Course A' : 'Course B'
  }

  const courseCode = courseRaw
    ? courseRaw.replace(/^course\s+/i, '').trim().toUpperCase()
    : ''

  const bibLabel = bibNumber ? `BIB #${bibNumber}` : 'BIB PENDING'
  const heatCourseLabel =
    heat && courseCode
      ? `HEAT ${heat}  \u2022  COURSE ${courseCode}`
      : heat
        ? `HEAT ${heat}`
        : 'HEAT —  \u2022  COURSE —'

  return {
    name,
    school,
    categoryName,
    challengeLabel,
    bibNumber,
    heat,
    courseCode,
    bibLabel,
    heatCourseLabel,
  }
}

/**
 * Generates a personalized LittleNinjaRox Certificate of Participation PDF buffer
 * from a Participant DB record using LittleNinjaRox_Certificate.pdf as the template.
 */
export async function generateCertificatePdf(participant) {
  const templateBytes = getTemplateBytes()
  const templateDoc = await PDFDocument.load(templateBytes)
  const [templatePage] = templateDoc.getPages()
  const { width, height } = templatePage.getSize()

  // Create a clean PDF without carrying over invalidated C2PA / Content Credentials
  // metadata from the template's catalog.
  const pdfDoc = await PDFDocument.create()
  const embeddedTemplate = await pdfDoc.embedPage(templatePage)
  const page = pdfDoc.addPage([width, height])
  page.drawPage(embeddedTemplate, { x: 0, y: 0, width, height })
  const centerX = width / 2

  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica)
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold)

  const data = resolveCertificateData(participant)

  // 1. Participant Name (Brand Red, uppercase, centered below "PROUDLY PRESENTED TO")
  const nameFontSize = fitFontSize(fontBold, data.name, 36, 18, 680)
  const nameWidth = fontBold.widthOfTextAtSize(data.name, nameFontSize)
  const nameY = data.school ? 329 : 316
  page.drawText(data.name, {
    x: centerX - nameWidth / 2,
    y: nameY,
    size: nameFontSize,
    font: fontBold,
    color: BRAND_RED,
  })

  // 2. School Name (Brand Navy, uppercase, centered below participant name)
  if (data.school) {
    const schoolFontSize = fitFontSize(fontBold, data.school, 12.5, 8.5, 680)
    const schoolWidth = fontBold.widthOfTextAtSize(data.school, schoolFontSize)
    page.drawText(data.school, {
      x: centerX - schoolWidth / 2,
      y: 304,
      size: schoolFontSize,
      font: fontBold,
      color: BRAND_NAVY,
    })
  }

  // 3. Challenge sentence (mask underscore placeholder line at y=270, draw full centered line)
  page.drawRectangle({
    x: 90,
    y: 263,
    width: width - 180,
    height: 22,
    color: WHITE,
  })
  const sentence = `For showing true ninja spirit and successfully completing the ${data.challengeLabel} at`
  const sentenceFontSize = fitFontSize(fontRegular, sentence, 13, 9.5, 700)
  const sentenceWidth = fontRegular.widthOfTextAtSize(sentence, sentenceFontSize)
  page.drawText(sentence, {
    x: centerX - sentenceWidth / 2,
    y: 270,
    size: sentenceFontSize,
    font: fontRegular,
    color: BRAND_NAVY,
  })

  // 4. Left Pill: BIB ____  (pill bounds: x 298.9449..392.9449, y 208..235, center x 345.9449)
  page.drawRectangle({
    x: 303,
    y: 210,
    width: 86,
    height: 23,
    color: PILL_BG,
  })
  const bibFontSize = fitFontSize(fontBold, data.bibLabel, 9.5, 7, 82)
  const bibWidth = fontBold.widthOfTextAtSize(data.bibLabel, bibFontSize)
  page.drawText(data.bibLabel, {
    x: 345.9449 - bibWidth / 2,
    y: 217.5,
    size: bibFontSize,
    font: fontBold,
    color: BRAND_NAVY,
  })

  // 5. Right Pill: HEAT ____ • COURSE ____ (pill bounds: x 404.9449..542.9449, y 208..235, center x 473.9449)
  page.drawRectangle({
    x: 409,
    y: 210,
    width: 130,
    height: 23,
    color: PILL_BG,
  })
  const heatFontSize = fitFontSize(fontBold, data.heatCourseLabel, 9.5, 7, 124)
  const heatWidth = fontBold.widthOfTextAtSize(data.heatCourseLabel, heatFontSize)
  page.drawText(data.heatCourseLabel, {
    x: 473.9449 - heatWidth / 2,
    y: 217.5,
    size: heatFontSize,
    font: fontBold,
    color: BRAND_NAVY,
  })

  const pdfBytes = await pdfDoc.save({ useObjectStreams: false })
  return Buffer.from(pdfBytes)
}

/**
 * Generates a clean PDF attachment filename for a participant's certificate.
 */
export function buildCertificateFilename(participant) {
  const safeName = toWinAnsiSafe(participant?.childName || 'Athlete')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  const bibPart = participant?.bibNumber ? `-Bib-${participant.bibNumber}` : ''
  return `LittleNinjaRox-Certificate-${safeName || 'Athlete'}${bibPart}.pdf`
}

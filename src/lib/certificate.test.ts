// @vitest-environment node
import { describe, expect, it } from 'vitest'
// @ts-expect-error - import server module in test
import { buildCertificateFilename, generateCertificatePdf, resolveCertificateData } from '../../server/src/lib/certificate.js'
// @ts-expect-error - import server module in test
import { buildParticipantCertificateEmail, sendParticipantCertificateEmail } from '../../server/src/lib/mailer.js'

describe('Participant Certificate PDF & Email', () => {
  const sampleParticipant = {
    _id: '6720f1234567890abcdef123',
    childName: 'Aryavardhan',
    dob: '2021-05-15',
    gender: 'Boy',
    category: 'Mini Rox',
    school: 'Doon International School, New Chandigarh',
    guardianName: 'Rajesh Sharma',
    guardianPhone: '9876543210',
    guardianEmail: 'parent@example.com',
    bibNumber: 1018,
    heat: 3,
    course: 'Course A',
  }

  it('resolves database participant fields into certificate display values', () => {
    const data = resolveCertificateData(sampleParticipant)

    expect(data.name).toBe('ARYAVARDHAN')
    expect(data.school).toBe('DOON INTERNATIONAL SCHOOL, NEW CHANDIGARH')
    expect(data.challengeLabel).toBe('Mini Rox challenge')
    expect(data.bibLabel).toBe('BIB #1018')
    expect(data.heatCourseLabel).toBe('HEAT 3  \u2022  COURSE A')
  })

  it('derives heat and course from bibNumber when omitted and handles missing optional fields', () => {
    const derived = resolveCertificateData({
      childName: 'Mehar Kaur Gill',
      category: 'Junior Rox',
      bibNumber: 2015,
    })
    expect(derived.school).toBe('')
    expect(derived.bibLabel).toBe('BIB #2015')
    expect(derived.heatCourseLabel).toBe('HEAT 2  \u2022  COURSE B')

    const pending = resolveCertificateData({
      childName: 'Aarav',
      dob: '2021-01-01',
    })
    expect(pending.challengeLabel).toBe('Mini Rox challenge')
    expect(pending.bibLabel).toBe('BIB PENDING')
    expect(pending.heatCourseLabel).toBe('HEAT —  \u2022  COURSE —')
  })

  it('generates a valid single-page PDF buffer from LittleNinjaRox_Certificate.pdf', async () => {
    const pdfBuffer = await generateCertificatePdf(sampleParticipant)
    expect(Buffer.isBuffer(pdfBuffer)).toBe(true)
    expect(pdfBuffer.subarray(0, 5).toString('ascii')).toBe('%PDF-')
    expect(pdfBuffer.length).toBeGreaterThan(100_000)

    const filename = buildCertificateFilename(sampleParticipant)
    expect(filename).toBe('LittleNinjaRox-Certificate-Aryavardhan-Bib-1018.pdf')
  })

  it('builds certificate email content and simulates sending safely when dispatch is disabled', async () => {
    const previous = process.env.EMAIL_DISPATCH_ENABLED
    process.env.EMAIL_DISPATCH_ENABLED = 'false'

    try {
      const mail = buildParticipantCertificateEmail({
        participant: sampleParticipant,
      })
      expect(mail.recipient).toBe('parent@example.com')
      expect(mail.subject).toContain('Aryavardhan')
      expect(mail.html).toContain('Mini Rox')
      expect(mail.html).toContain('#1018')
      expect(mail.html).toContain('Heat 3')
      expect(mail.html).toContain('Course A')

      const pdfBuffer = await generateCertificatePdf(sampleParticipant)
      const res = await sendParticipantCertificateEmail({
        participant: sampleParticipant,
        pdfBuffer,
        filename: buildCertificateFilename(sampleParticipant),
      })

      expect(res.simulated).toBe(true)
      expect(res.to).toBe('parent@example.com')
      expect(res.attachmentCount).toBe(1)
    } finally {
      process.env.EMAIL_DISPATCH_ENABLED = previous
    }
  })

  it('generates a valid PDF even when participant fields are missing, null, or invalid', async () => {
    const emptyData = resolveCertificateData({})
    expect(emptyData.name).toBe('PARTICIPANT')
    expect(emptyData.challengeLabel).toBe('FITKIDROX challenge')
    expect(emptyData.bibLabel).toBe('BIB PENDING')
    expect(emptyData.heatCourseLabel).toBe('HEAT —  \u2022  COURSE —')

    const pdfEmpty = await generateCertificatePdf({})
    expect(pdfEmpty.subarray(0, 5).toString('ascii')).toBe('%PDF-')

    const pdfPartial = await generateCertificatePdf({
      childName: null,
      dob: 'invalid-date',
      school: null,
      category: '',
      bibNumber: 'not-a-number',
      heat: 'TBD',
      course: null,
    })
    expect(pdfPartial.subarray(0, 5).toString('ascii')).toBe('%PDF-')
  })

  it('generates a Certificate of Achievement PDF for rank holders while preserving heat and course', async () => {
    const rankHolder = {
      ...sampleParticipant,
      position: '1st',
    }
    const data = resolveCertificateData(rankHolder)
    expect(data.isRankHolder).toBe(true)
    expect(data.position).toBe('1st')
    expect(data.divisionLabel).toBe('Boys')
    expect(data.heatCourseLabel).toBe('HEAT 3  \u2022  COURSE A')

    const pdfBuffer = await generateCertificatePdf(rankHolder)
    expect(Buffer.isBuffer(pdfBuffer)).toBe(true)
    expect(pdfBuffer.subarray(0, 5).toString('ascii')).toBe('%PDF-')
  })
})

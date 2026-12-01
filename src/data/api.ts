/**
 * Thin client for the FITKIDROX API (see /server).
 *
 * In dev the Vite proxy forwards /api to the local server, so no CORS setup
 * is needed. Set VITE_API_BASE to point at a deployed instance.
 */

const API_BASE = (import.meta.env.VITE_API_BASE ?? '').replace(/\/$/, '')

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

async function post<T>(path: string, body: unknown): Promise<T> {
  let res: Response
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(body),
    })
  } catch {
    // fetch rejects on network failure — the server is likely not running.
    throw new ApiError('Could not reach the server.', 0)
  }

  const data = (await res.json().catch(() => null)) as { error?: string } | null

  if (!res.ok) {
    throw new ApiError(
      data?.error ?? 'The server rejected this submission.',
      res.status,
    )
  }

  return data as T
}

async function get<T>(path: string): Promise<T> {
  let res: Response
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method: 'GET',
      credentials: 'include',
    })
  } catch {
    throw new ApiError('Could not reach the server.', 0)
  }

  const data = (await res.json().catch(() => null)) as { error?: string } | null

  if (!res.ok) {
    throw new ApiError(
      data?.error ?? 'The server rejected this request.',
      res.status,
    )
  }

  return data as T
}

export interface AuthUser {
  id: string
  email: string
  name: string
  picture?: string
}

export function getCurrentUser(): Promise<AuthUser | null> {
  return get<{ ok: boolean; user: AuthUser | null }>('/api/auth/me')
    .then((res) => res.user)
    .catch(() => null)
}

export function getAuthConfig(): Promise<{ googleClientId: string }> {
  return get<{ googleClientId: string }>('/api/auth/config').catch(() => ({
    googleClientId: '',
  }))
}

export function loginWithGoogleCredential(
  credential: string,
): Promise<AuthUser> {
  return post<{ ok: boolean; user: AuthUser }>('/api/auth/google', {
    credential,
  }).then((res) => res.user)
}

export function logoutUser(): Promise<void> {
  return post<{ ok: boolean }>('/api/auth/logout', {}).then(() => undefined)
}

export interface ParticipantRecord {
  _id: string
  reference: string
  childName: string
  dob: string
  gender: string
  category: string
  tshirt: string
  school: string
  guardianName: string
  guardianPhone: string
  guardianEmail: string
  relation: string
  medicalNotes?: string
  consentParticipation: boolean
  consentMedical: boolean
  consentPhotos: boolean
  couponCode?: string
  discountAmount?: number
  payment?: {
    status?: 'unpaid' | 'paid' | 'waived' | 'failed'
    amount?: number
    orderId?: string
    paymentId?: string
    paidAt?: string
  }
  bibNumber?: number | null
  heat?: number | null
  course?: 'Course A' | 'Course B' | null
  checkedIn?: boolean
  checkedInAt?: string | null
  createdAt: string
  updatedAt: string
}

export function getMyRegistrations(): Promise<ParticipantRecord[]> {
  return get<{ ok: boolean; registrations: ParticipantRecord[] }>(
    '/api/participants/my',
  ).then((res) => res.registrations)
}

export interface ParticipantSubmission {
  childName: string
  dob: string
  gender: string
  category: string
  tshirt: string
  school: string
  guardianName: string
  guardianPhone: string
  guardianEmail: string
  relation: string
  medicalNotes: string
  consentParticipation: boolean
  consentMedical: boolean
  consentPhotos: boolean
  couponCode?: string
}

export interface ParticipantSubmissionResponse {
  reference: string
  waived?: boolean
  bibNumber?: number | null
  heat?: number | null
  course?: 'Course A' | 'Course B' | null
  grossAmount?: number
  discountAmount?: number
  finalAmount?: number
}

export function submitParticipantRegistration(data: ParticipantSubmission) {
  return post<ParticipantSubmissionResponse>('/api/participants', data)
}

/** @deprecated Use submitParticipantRegistration. */
export const submitParticipantInterest = submitParticipantRegistration

export interface RazorpayOrder {
  order_id: string
  amount: number
  currency: string
  key_id?: string
}

/** Creates the Razorpay order the checkout modal opens against. */
export function createRazorpayOrder(amountPaise: number, receipt: string) {
  return post<RazorpayOrder>('/api/create-order', {
    amount: amountPaise,
    currency: 'INR',
    receipt,
  })
}

export interface VerifyPaymentPayload {
  razorpay_payment_id: string
  razorpay_order_id: string
  razorpay_signature: string
  reference: string
}

export interface VerifyPaymentResponse {
  ok: true
  paymentId: string
  bibNumber?: number
  heat?: number
  course?: 'Course A' | 'Course B'
  courseCode?: 'A' | 'B'
  message?: string
}

/** Server-side HMAC check; resolves only when the signature matches. */
export function verifyRazorpayPayment(payload: VerifyPaymentPayload) {
  return post<VerifyPaymentResponse>('/api/verify-payment', payload)
}

const CHECKOUT_SCRIPT = 'https://checkout.razorpay.com/v1/checkout.js'

/**
 * Injects Razorpay's checkout script exactly once. Resolves when
 * `window.Razorpay` is available, rejects if the CDN cannot be reached.
 */
export function loadRazorpayCheckout(): Promise<void> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Checkout only runs in the browser.'))
  }
  if (window.Razorpay) return Promise.resolve()

  return new Promise((resolve, reject) => {
    const fail = () =>
      reject(new Error('Could not load the Razorpay checkout.'))

    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${CHECKOUT_SCRIPT}"]`,
    )
    if (existing) {
      existing.addEventListener('load', () => resolve())
      existing.addEventListener('error', fail)
      return
    }

    const script = document.createElement('script')
    script.src = CHECKOUT_SCRIPT
    script.async = true
    script.onload = () => resolve()
    script.onerror = () => {
      script.remove()
      fail()
    }
    document.body.appendChild(script)
  })
}

export interface CouponValidationResult {
  valid: boolean
  code: string
  description?: string
  discountType: 'per_student_rate' | 'percentage' | 'fixed'
  discountValue: number
  grossAmount: number
  discountAmount: number
  finalAmount: number
  perStudentRate?: number
}

/** Validates coupon code securely against backend rules for individual child registration. */
export function validateParticipantCoupon(payload: { code: string }) {
  return post<CouponValidationResult>(
    '/api/participants/validate-coupon',
    payload,
  )
}

/** Validates coupon code securely against backend rules and returns calculated discounts. */
export function validateSchoolCoupon(payload: {
  code: string
  participants: number
}) {
  return post<CouponValidationResult>('/api/schools/validate-coupon', payload)
}

/** Creates Razorpay order for the remaining amount of a school delegation. */
export function createSchoolRazorpayOrder(amountPaise: number, receipt: string) {
  return post<RazorpayOrder & { waived?: boolean }>('/api/schools/create-order', {
    amount: amountPaise,
    currency: 'INR',
    receipt,
  })
}

/** Server-side HMAC check for school delegation payment. */
export function verifySchoolRazorpayPayment(payload: VerifyPaymentPayload) {
  return post<VerifyPaymentResponse>('/api/schools/verify-payment', payload)
}

export interface SchoolRosterEntry {
  name: string
  dob: string
  gender: string
  tshirt: string
  category: string
}

export interface SchoolSubmission {
  schoolName: string
  city: string
  coordinator: string
  phone: string
  email: string
  participants: number
  couponCode?: string
  roster?: SchoolRosterEntry[]
}

export interface SchoolSubmissionResponse {
  reference: string
  grossAmount?: number
  discountAmount?: number
  finalAmount?: number
  requiresPayment?: boolean
}

export function submitSchoolRoster(data: SchoolSubmission) {
  return post<SchoolSubmissionResponse>('/api/schools', data)
}

export const submitSchoolEntry = submitSchoolRoster

export interface SponsorSubmission {
  company: string
  contact: string
  email: string
  phone: string
  packageId: string
  message: string
}

export function submitSponsorEnquiry(data: SponsorSubmission) {
  return post<{ reference: string }>('/api/sponsors', data)
}

export interface CertificateParticipantSummary {
  childName: string
  school: string
  category: string
  challengeLabel: string
  bibNumber: number
  heat: number | null
  course: string
  bibLabel: string
  heatCourseLabel: string
  position?: string
}

export interface CertificateWindowResponse {
  status: 'active' | 'expired'
  isOpen: boolean
  code: 'WINDOW_ACTIVE' | 'WINDOW_EXPIRED'
  message: string
  windowEnd: string
  label: string
}

export interface CertificateLookupResponse {
  ok: boolean
  window: CertificateWindowResponse
  participant: CertificateParticipantSummary
}

export function getCertificateStatus(): Promise<CertificateWindowResponse> {
  return get<{ ok: boolean; window: CertificateWindowResponse }>(
    '/api/certificates/status',
  ).then((res) => res.window)
}

export function lookupCertificateByBib(
  bibNumber: number,
): Promise<CertificateLookupResponse> {
  return get<CertificateLookupResponse>(
    `/api/certificates/bib/${encodeURIComponent(String(bibNumber))}`,
  )
}

export function getCertificateDownloadUrl(bibNumber: number): string {
  return `${API_BASE}/api/certificates/bib/${encodeURIComponent(String(bibNumber))}/download`
}

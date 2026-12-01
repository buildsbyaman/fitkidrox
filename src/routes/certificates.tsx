import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import {
  AlertCircle,
  Award,
  CheckCircle2,
  Download,
  Loader2,
  Search,
} from 'lucide-react'
import { toast } from 'sonner'

import { PageShell } from '@/components/site/page-shell'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  ApiError,
  getCertificateDownloadUrl,
  getCertificateStatus,
  lookupCertificateByBib,
  type CertificateParticipantSummary,
  type CertificateWindowResponse,
} from '@/data/api'
import {
  getCertificateWindowState,
  normalizeBibInput,
} from '@/lib/certificate-window'

export const Route = createFileRoute('/certificates')({
  head: () => ({
    meta: [
      {
        title: 'Download Certificate · FITKIDROX Chandigarh 2026',
      },
      {
        name: 'description',
        content:
          'Enter your BIB number to download your LittleNinjaRox Certificate of Participation. Downloadable till 9 December 2026 only.',
      },
    ],
  }),
  component: CertificatesPage,
})

function CertificatesPage() {
  const [windowState, setWindowState] = useState<CertificateWindowResponse>(
    () => getCertificateWindowState(),
  )
  const [bibInput, setBibInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [downloading, setDownloading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [participant, setParticipant] =
    useState<CertificateParticipantSummary | null>(null)

  useEffect(() => {
    let active = true
    getCertificateStatus()
      .then((serverWindow) => {
        if (active) setWindowState(serverWindow)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  const isWindowOpen = windowState.isOpen

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!isWindowOpen) {
      setError(windowState.message)
      return
    }

    const parsedBib = normalizeBibInput(bibInput)
    if (!parsedBib) {
      setError('Please enter a valid numeric BIB number')
      return
    }

    setLoading(true)
    setParticipant(null)
    try {
      const res = await lookupCertificateByBib(parsedBib)
      setWindowState(res.window)
      setParticipant(res.participant)
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message)
        if (err.status === 403) {
          getCertificateStatus()
            .then((w) => setWindowState(w))
            .catch(() => {})
        }
      } else {
        setError('Could not look up your BIB number. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleDownloadPdf = async () => {
    if (!participant) return
    setDownloading(true)
    try {
      const url = getCertificateDownloadUrl(participant.bibNumber)
      const res = await fetch(url, { credentials: 'include' })
      if (!res.ok) {
        const payload = (await res.json().catch(() => null)) as {
          error?: string
        } | null
        throw new Error(payload?.error || 'Failed to download certificate PDF.')
      }

      const blob = await res.blob()
      const objectUrl = URL.createObjectURL(blob)
      const safeName = (participant.childName || 'Athlete')
        .replace(/[^a-zA-Z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
      const filename = `LittleNinjaRox-Certificate-${safeName || 'Athlete'}-Bib-${participant.bibNumber}.pdf`

      const link = document.createElement('a')
      link.href = objectUrl
      link.download = filename
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(objectUrl)

      toast.success('Certificate downloaded!', {
        description: `Saved ${filename}`,
      })
    } catch (err) {
      toast.error('Download failed', {
        description:
          err instanceof Error
            ? err.message
            : 'Unable to download your certificate right now.',
      })
    } finally {
      setDownloading(false)
    }
  }

  return (
    <PageShell>
      <section className="mx-auto max-w-content px-4 py-10 sm:px-6 sm:py-16">
        <div className="grid items-start gap-8 lg:grid-cols-2">
          {/* Left Column: BIB Lookup */}
          <div className="rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Award className="size-5" />
                </div>
                <h1 className="font-display text-2xl font-black uppercase tracking-tight sm:text-3xl">
                  Certificates
                </h1>
              </div>
              <Badge
                variant="outline"
                className={
                  windowState.status === 'active'
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-bold'
                    : 'border-destructive/40 bg-destructive/10 text-destructive font-bold'
                }
              >
                {windowState.status === 'active' ? 'Till 9 Dec 2026' : 'Closed'}
              </Badge>
            </div>

            <p className="mt-3 text-sm font-medium text-muted-foreground">
              {windowState.status === 'expired'
                ? 'Certificates were downloadable till 9 December 2026 only.'
                : 'Certificates are downloadable till 9 December 2026 only.'}
            </p>

            <form onSubmit={handleLookup} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="bib-number-input"
                  className="mb-2 block text-sm font-semibold text-foreground"
                >
                  BIB Number
                </label>
                <div className="relative">
                  <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="bib-number-input"
                    name="bibNumber"
                    type="text"
                    inputMode="numeric"
                    placeholder="Enter BIB number"
                    value={bibInput}
                    onChange={(e) => {
                      setBibInput(e.target.value)
                      if (error) setError(null)
                    }}
                    disabled={loading}
                    className="h-12 pl-10 text-base font-semibold"
                  />
                </div>
              </div>

              <Button
                type="submit"
                size="lg"
                disabled={loading || !bibInput.trim()}
                className="h-12 w-full font-bold"
              >
                {loading ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Fetching…
                  </>
                ) : (
                  'Get Certificate'
                )}
              </Button>
            </form>

            {error && (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 p-3.5 text-sm text-destructive"
              >
                <AlertCircle className="mt-0.5 size-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}
          </div>

          {/* Right Column: Certificate Result / Preview */}
          <div className="rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
            {participant ? (
              <div>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                      <CheckCircle2 className="size-3.5" />
                      Verified
                    </div>
                    <h2 className="font-display mt-3 text-3xl font-black uppercase text-foreground">
                      {participant.childName || 'Participant'}
                    </h2>
                    {participant.school && (
                      <p className="mt-1 text-sm font-medium text-muted-foreground">
                        {participant.school}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {participant.position && (
                      <Badge className="bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/40 px-3 py-1 text-xs font-bold">
                        {participant.position} Position
                      </Badge>
                    )}
                    <Badge
                      variant="secondary"
                      className="px-3 py-1 text-xs font-bold"
                    >
                      {participant.bibLabel}
                    </Badge>
                    <Badge
                      variant="outline"
                      className="px-3 py-1 text-xs font-bold"
                    >
                      {participant.challengeLabel}
                    </Badge>
                  </div>
                </div>

                <p className="mt-3 text-xs font-semibold text-muted-foreground">
                  {participant.heatCourseLabel}
                </p>

                <div className="mt-6">
                  <Button
                    type="button"
                    size="lg"
                    onClick={handleDownloadPdf}
                    disabled={downloading}
                    className="h-11 w-full font-bold"
                  >
                    {downloading ? (
                      <>
                        <Loader2 className="size-4 animate-spin" />
                        Generating…
                      </>
                    ) : (
                      <>
                        <Download className="size-4" />
                        Download PDF
                      </>
                    )}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex min-h-[260px] flex-col items-center justify-center text-center text-muted-foreground">
                <Award className="size-10 text-muted-foreground/40" />
                <p className="mt-3 text-sm font-semibold text-foreground">
                  Your certificate will appear here
                </p>
                <p className="mt-1 text-xs">
                  Downloadable till 9 December 2026 only.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>
    </PageShell>
  )
}

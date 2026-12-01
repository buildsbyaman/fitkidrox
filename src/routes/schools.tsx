import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowRight, Award } from 'lucide-react'

import { PageHero } from '@/components/site/field'
import { PageShell } from '@/components/site/page-shell'
import { Button } from '@/components/ui/button'
import { EVENT } from '@/data/fixtures'

export const Route = createFileRoute('/schools')({
  head: () => ({
    meta: [
      {
        title: 'School Partnerships · FITKIDROX Chandigarh 2026',
      },
      {
        name: 'description',
        content:
          'FITKIDROX Chandigarh 2026 has been successfully completed. Thank you to all partner schools across Chandigarh, Mohali & Panchkula.',
      },
    ],
    links: [{ rel: 'canonical', href: 'https://www.fitkidrox.in/schools' }],
  }),
  component: SchoolsCompletedPage,
})

function SchoolsCompletedPage() {
  return (
    <PageShell>
      <PageHero
        eyebrow={`School partnerships · ${EVENT.dateLabel}`}
        title={
          <>
            Thank you, <span className="text-primary">partner schools</span>
          </>
        }
      >
        FITKIDROX Chandigarh 2026 has been successfully completed at{' '}
        {EVENT.venue}, {EVENT.city}.
      </PageHero>

      <div className="mx-auto max-w-xl px-4 py-12 sm:px-6">
        <div className="rounded-2xl border border-border/80 bg-card p-6 shadow-sm sm:p-8 text-center">
          <p className="text-xs font-bold tracking-widest uppercase text-emerald-600">
            Mission Accomplished
          </p>
          <h2 className="font-display mt-2 text-3xl font-black uppercase text-foreground">
            2026 School Entries Closed
          </h2>
          <p className="mt-3 text-sm text-muted-foreground">
            Thank you to every school delegation that joined us on 28–29
            November 2026. For next edition partnerships, write to{' '}
            <a
              href={`mailto:${EVENT.email}`}
              className="font-bold text-primary hover:underline"
            >
              {EVENT.email}
            </a>
            .
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Button asChild size="lg" className="font-bold">
              <Link to="/certificates">
                <Award className="size-4" />
                Download Certificate
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="font-bold">
              <Link to="/">
                Back to Home <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </PageShell>
  )
}

import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowRight, Award } from 'lucide-react'

import { PageHero } from '@/components/site/field'
import { PageShell } from '@/components/site/page-shell'
import { Button } from '@/components/ui/button'
import { EVENT } from '@/data/fixtures'

export const Route = createFileRoute('/register')({
  head: () => ({
    meta: [
      {
        title:
          'Registrations Closed · FITKIDROX Chandigarh 2026 Kids Fitness Race',
      },
      {
        name: 'description',
        content:
          'FITKIDROX Chandigarh 2026 has been successfully completed on 28–29 November 2026 at Sector 10D Skating Rink, Chandigarh. Registrations for the 2026 edition are now closed.',
      },
    ],
    links: [{ rel: 'canonical', href: 'https://www.fitkidrox.in/register' }],
  }),
  component: RegisterClosedPage,
})

function RegisterClosedPage() {
  return (
    <PageShell>
      <PageHero
        eyebrow={EVENT.dateLabel}
        title="Registrations are closed"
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
            Event Completed
          </h2>
          <p className="mt-3 text-sm text-muted-foreground">
            Thank you for being part of FITKIDROX Chandigarh 2026. Registrations
            are now closed. Parents can still download certificates or view
            existing entries.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Button asChild size="lg" className="font-bold">
              <Link to="/certificates">
                <Award className="size-4" />
                Download Certificate
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="font-bold">
              <Link to="/dashboard">
                My Registrations <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </PageShell>
  )
}

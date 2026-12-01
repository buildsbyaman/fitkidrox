import { Link } from '@tanstack/react-router'

import { EVENT } from '@/data/fixtures'
import { InstagramIcon, INSTAGRAM_URL } from './instagram-icon'
import { Logo } from './logo'
import { WhatsAppIcon, WHATSAPP_ENQUIRY_URL } from './whatsapp-icon'

export function SiteFooter() {
  return (
    <footer className="bg-slate-900 text-slate-100 border-t border-slate-800">
      <div className="mx-auto grid max-w-content gap-10 px-4 py-16 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo inverted />
          <p className="font-display mt-6 text-3xl leading-tight font-extrabold uppercase text-slate-100">
            Young Minds. Stronger Bodies.
            <br />
            <span className="text-primary">Brighter Futures.</span>
          </p>
        </div>
        <div className="text-sm">
          <p className="mb-4 font-bold tracking-widest text-slate-400 uppercase text-xs">
            Event
          </p>
          <ul className="space-y-2.5 text-slate-300">
            <li>{EVENT.dateLabel}</li>
            <li>
              {EVENT.venue}, {EVENT.city}
            </li>
            <li className="text-slate-400 text-xs">{EVENT.venueStatus}</li>
          </ul>
        </div>
        <div className="text-sm">
          <p className="mb-4 font-bold tracking-widest text-slate-400 uppercase text-xs">
            Get involved
          </p>
          <ul className="space-y-2.5 text-slate-300">
            <li>
              <Link
                to="/certificates"
                className="hover:text-primary transition-colors"
              >
                Download certificate (Till 9 Dec 2026)
              </Link>
            </li>
            <li>
              <Link
                to="/certificates"
                className="hover:text-primary transition-colors"
              >
                Download certificate
              </Link>
            </li>
            <li>
              <Link
                to="/dashboard"
                className="hover:text-primary transition-colors"
              >
                Parent portal
              </Link>
            </li>
            <li>
              <Link
                to="/schools"
                className="hover:text-primary transition-colors"
              >
                School partnerships
              </Link>
            </li>
            <li>
              <Link
                to="/sponsors"
                className="hover:text-primary transition-colors"
              >
                Sponsor FITKIDROX
              </Link>
            </li>
            <li>
              <a
                href={`mailto:${EVENT.email}`}
                className="hover:text-primary transition-colors"
              >
                {EVENT.email}
              </a>
            </li>
            <li>
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 hover:text-pink-400 transition-colors"
              >
                <InstagramIcon className="size-4 shrink-0" />
                <span>Instagram (@fitkidrox)</span>
              </a>
            </li>
            <li>
              <a
                href={WHATSAPP_ENQUIRY_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 hover:text-emerald-400 transition-colors"
              >
                <WhatsAppIcon className="size-4 shrink-0" />
                <span>WhatsApp (+91 73895 05338)</span>
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-slate-800/80">
        <p className="mx-auto max-w-content px-4 py-5 text-xs text-slate-500 sm:px-6">
          © 2026 PSSS · FITKIDROX · {EVENT.domain}. FITKIDROX Chandigarh 2026
          has been successfully completed.
        </p>
      </div>
    </footer>
  )
}

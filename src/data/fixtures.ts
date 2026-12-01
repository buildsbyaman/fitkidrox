/**
 * Stubbed event data for the FITKIDROX website.
 *
 * Everything the UI renders about the event, categories, sponsors and
 * schools lives here so a later milestone can replace it with records from
 * a database without touching the screens.
 */

export const EVENT = {
  name: 'FITKIDROX Chandigarh 2026',
  edition: 'Inaugural edition · Successfully completed',
  startDate: '2026-11-28T08:00:00+05:30',
  dateLabel: '28–29 November 2026',
  days: 'Two days · Saturday & Sunday',
  venue: 'Sector 10D Skating Rink',
  city: 'Chandigarh',
  venueStatus: 'Successfully held at Sector 10D Skating Rink, Chandigarh',
  targetParticipants: 1000,
  entryFee: 1250,
  feeStatus:
    'Included event T-shirt, race bib, finisher medal & certificate',
  domain: 'www.fitkidrox.in',
  email: 'hello@fitkidrox.in',
  instagramUrl: 'https://www.instagram.com/fitkidrox?exln=eWU4ZTA4eXltbnA%3D',
  instagramHandle: '@fitkidrox',
} as const

export type CategoryId =
  | 'mini'
  | 'junior'
  | 'rising'
  | 'senior'
  | 'kids'
  | 'athletic'
  | 'performance'

export interface Category {
  id: CategoryId
  name: string
  ages: string
  minAge: number
  maxAge: number | null
  focus: string
  stations: string[]
  format: string
  image: string
}

export const CATEGORIES: Category[] = [
  {
    id: 'mini',
    name: 'Mini Rox',
    ages: '3–5 years',
    minAge: 3,
    maxAge: 5,
    focus: 'Play-based movement, balance, crawling and coordination.',
    stations: ['Tunnel crawl', 'Balance beam', 'Bean-bag toss', 'Hop-the-dots'],
    format: 'Non-timed play circuit · parent may accompany',
    image: '/img/mini.png',
  },
  {
    id: 'junior',
    name: 'Junior Rox',
    ages: '6–8 years',
    minAge: 6,
    maxAge: 8,
    focus: 'Agility, short runs, jumping and simple obstacle activities.',
    stations: ['Agility ladder', 'Mini hurdles', 'Cone shuttle', 'Frog jumps'],
    format: 'Fun-timed circuit · finisher medal for every child',
    image: '/img/relay.png',
  },
  {
    id: 'rising',
    name: 'Rising Rox',
    ages: '9–12 years',
    minAge: 9,
    maxAge: 12,
    focus: 'Stamina, coordination, bodyweight movements and relay challenges.',
    stations: [
      'Shuttle runs',
      'Bear crawl',
      'Medicine-ball carry',
      'Team relay',
    ],
    format: 'Timed race · individual and school-team rankings',
    image: '/img/hero.png',
  },
  {
    id: 'senior',
    name: 'Senior Rox',
    ages: '13+ years',
    minAge: 13,
    maxAge: null,
    focus:
      'Age-appropriate endurance, strength, speed and performance challenges.',
    stations: [
      'Light sled push',
      'Farmer carry',
      'Wall-ball',
      '400 m run laps',
    ],
    format: 'Timed race · age-group podiums',
    image: '/img/teens.png',
  },
]

/** Category for a child's age on event day, or null if under 3. */
export function categoryForAge(age: number): Category | null {
  return (
    CATEGORIES.find(
      (c) => age >= c.minAge && (c.maxAge === null || age <= c.maxAge),
    ) ?? null
  )
}

/** Age in whole years on the first event day. */
export function ageOnEventDay(dob: string): number | null {
  const birth = new Date(dob)
  if (Number.isNaN(birth.getTime())) return null
  const day = new Date(EVENT.startDate)
  let age = day.getFullYear() - birth.getFullYear()
  const m = day.getMonth() - birth.getMonth()
  if (m < 0 || (m === 0 && day.getDate() < birth.getDate())) age--
  return age
}

export const SAFETY_POINTS = [
  {
    title: 'Age-appropriate rules',
    body: 'Every station is scaled by category: lighter loads, shorter distances and softer surfaces for younger children.',
  },
  {
    title: 'Trained supervision',
    body: 'Certified coaches and marshals at each station, with a fixed child-to-supervisor ratio for every heat.',
  },
  {
    title: 'First aid on site',
    body: 'A first-aid post, hydration points and an emergency response plan across both event days.',
  },
  {
    title: 'Parental consent',
    body: 'No child takes part without a signed parent or guardian consent and medical declaration.',
  },
]

export const REVENUE_STREAMS = [
  'Participant registrations',
  'School partnerships',
  'T-shirt sponsorship',
  'Title & associate sponsors',
  'Merchandise',
  'Future city events',
]

export interface SponsorPackage {
  id: string
  name: string
  tagline: string
  slots: string
  benefits: string[]
}

export const SPONSOR_PACKAGES: SponsorPackage[] = [
  {
    id: 'title',
    name: 'Title Sponsor',
    tagline: 'FITKIDROX presented by your brand',
    slots: '1 slot',
    benefits: [
      'Naming rights on all event communication',
      'Largest logo on the participant T-shirt front',
      'Main-stage and finish-arch branding',
      'Medal and certificate co-branding',
      'Activation zone for both days',
    ],
  },
  {
    id: 'tshirt',
    name: 'T-shirt Sponsor',
    tagline: 'On every participant, at every school',
    slots: 'Limited slots',
    benefits: [
      'Logo on the participant T-shirt sleeve or back',
      'Visibility in event photographs',
      'Mention in school communication',
      'Sampling at the expo area',
    ],
  },
  {
    id: 'associate',
    name: 'Associate Sponsor',
    tagline: 'Cash or in-kind partnership',
    slots: 'Multiple slots',
    benefits: [
      'Station naming, e.g. “Hydration Zone by …”',
      'Logo on website and venue banners',
      'Stall at the family expo area',
      'Social media mentions',
    ],
  },
]

export const FAQS = [
  {
    q: 'Has FITKIDROX Chandigarh 2026 ended?',
    a: 'Yes — the inaugural FITKIDROX Chandigarh 2026 was successfully completed on 28–29 November 2026 at Sector 10D Skating Rink, Chandigarh. Registrations for the 2026 edition are now closed.',
  },
  {
    q: 'How can I view my child’s registration or bib details?',
    a: 'Parents can sign in with their Google account in the Parent Portal (My Registrations) to view their child’s confirmed entry, allotted bib number, and digital pass.',
  },
  {
    q: 'How was my child’s category decided?',
    a: 'Categories were decided by each participant’s age on race weekend (28 November 2026), across Mini Rox (3–5 yrs), Junior Rox (6–8 yrs), Rising Rox (9–12 yrs), and Senior Rox (13+ yrs).',
  },
  {
    q: 'Did schools participate as groups?',
    a: 'Yes. Partner schools across Chandigarh, Mohali, and Panchkula entered student delegations and competed for the school-team trophy. Schools interested in our next edition can reach out on the Schools page.',
  },
  {
    q: 'What did the entry fee include?',
    a: 'The ₹1,250 entry included an official event T-shirt, race bib, finisher medal, and a digital certificate of participation.',
  },
  {
    q: 'Will FITKIDROX return for another edition?',
    a: 'Yes! FITKIDROX is built as an annual youth fitness movement. Follow @fitkidrox on Instagram or message us on WhatsApp to stay updated on upcoming dates and cities.',
  },
]

export interface RosterEntry {
  id: string
  name: string
  dob: string
  gender: 'Girl' | 'Boy' | 'Other'
  tshirt: TshirtSize
}

export const TSHIRT_SIZES = [
  'XS (3–4y)',
  'S (5–6y)',
  'M (7–8y)',
  'L (9–10y)',
  'XL (11–12y)',
  'Adult S',
  'Adult M',
  'Adult L',
] as const
export type TshirtSize = (typeof TSHIRT_SIZES)[number]

export const SAMPLE_ROSTER: RosterEntry[] = [
  {
    id: 'r1',
    name: 'Aarav Sandhu',
    dob: '2016-03-14',
    gender: 'Boy',
    tshirt: 'L (9–10y)',
  },
  {
    id: 'r2',
    name: 'Mehar Kaur Gill',
    dob: '2018-09-02',
    gender: 'Girl',
    tshirt: 'M (7–8y)',
  },
  {
    id: 'r3',
    name: 'Vihaan Bansal',
    dob: '2012-06-21',
    gender: 'Boy',
    tshirt: 'Adult S',
  },
  {
    id: 'r4',
    name: 'Ishita Rana',
    dob: '2021-01-30',
    gender: 'Girl',
    tshirt: 'XS (3–4y)',
  },
]

export const PARTNER_SCHOOLS_TARGET = 25

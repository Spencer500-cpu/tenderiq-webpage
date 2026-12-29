import { useEffect, useState } from 'react'
import AutoBidModule from '../autobid-module/src/components/AutoBidModule.jsx'

const registerUrl = 'https://www.tenderiq.co.zw/login'
const contactEmail = 'info@tenderiq.co.zw'
const verificationRequestText = 'Hi TenderIQ,\n\nMy name or company is: [Enter your name or company]\nPlease assist me with obtaining a PRAZ verification code.'
const whatsappUrl = `https://wa.me/263772198275?text=${encodeURIComponent(verificationRequestText)}`
const emailUrl = `mailto:${contactEmail}?subject=${encodeURIComponent('PRAZ verification code request')}&body=${encodeURIComponent(verificationRequestText)}`
const shareText = `Discover TenderIQ for tender opportunities: https://tenderiq-webpage.vercel.app/`
const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`
const emailShareUrl = `mailto:?subject=${encodeURIComponent('Discover TenderIQ')}&body=${encodeURIComponent(shareText)}`

const navigation = [
  ['About', '#about'],
  ['Why TenderIQ', '#benefits'],
  ['How it works', '#how-it-works'],
  ['Plans', '#pricing'],
  ['FAQs', '#faq'],
]

const plans = [
  {
    name: 'Individual',
    audience: 'For individual tender seekers',
    monthly: '$15',
    annual: '$150',
    monthlyAmount: 15,
    annualAmount: 150,
    features: [
      '1 user',
      'Personalised tender alerts',
      'Category & procuring-entity preferences',
    ],
  },
  {
    name: 'Professional',
    audience: 'For growing teams',
    monthly: '$49',
    annual: '$490',
    monthlyAmount: 49,
    annualAmount: 490,
    features: [
      'Up to 3 users',
      'Centralised company preferences',
      'Administrator & activation-code invites',
    ],
    featured: true,
  },
  {
    name: 'Business',
    audience: 'For established organisations',
    monthly: '$99',
    annual: '$990',
    monthlyAmount: 99,
    annualAmount: 990,
    features: [
      'Up to 5 users',
      'Centralised company preferences',
      'Administrator & activation-code invites',
    ],
  },
  {
    name: 'Enterprise',
    audience: 'For larger organisations',
    monthly: '$199+',
    annual: 'from $1,990',
    features: [
      'Custom user allocations',
      'For larger organisations',
      'Custom commercial arrangements',
    ],
  },
]

function ArrowIcon({ diagonal = false }) {
  return diagonal ? (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4">
      <path d="M5 15 15 5M6 5h9v9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ) : (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4">
      <path d="M3.5 10h12m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="mt-0.5 h-5 w-5 shrink-0">
      <path d="m4 10.5 4 4 8-9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function WhatsAppIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5">
      <path d="M20.2 11.8a8.2 8.2 0 0 1-12.1 7.2l-4.3 1.1 1.1-4.2a8.2 8.2 0 1 1 15.3-4.1Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M9.1 7.6c-.3-.6-1-.6-1.3-.1-.6.7-.9 1.4-.5 2.5.8 2.2 2.7 4.2 5 5.2 1.1.4 1.9.1 2.6-.5.4-.3.4-1-.2-1.3l-1.5-.7c-.3-.1-.6-.1-.8.2l-.5.6c-1.1-.5-2-1.4-2.5-2.5l.6-.5c.3-.2.3-.5.2-.8l-.7-1.6Z" fill="currentColor" />
    </svg>
  )
}

function EmailIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5">
      <rect x="3" y="5" width="18" height="14" rx="2" stroke="currentColor" strokeWidth="1.7" />
      <path d="m4 7 8 6 8-6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function SectionLabel({ number, children, light = false }) {
  return (
    <p className={`flex items-center gap-3 text-[10px] font-bold uppercase tracking-[.18em] ${light ? 'text-teal-100' : 'text-slate-500'}`}>
      <span className={light ? 'text-lime' : 'text-teal-700'}>{number}</span>
      {children}
    </p>
  )
}

function PriceCard({ plan }) {
  const featured = plan.featured

  return (
    <article
      className={`relative flex h-full flex-col rounded-2xl border p-6 transition duration-200 hover:-translate-y-1 hover:shadow-card ${
        featured
          ? 'border-teal-700 bg-[#0c303e] text-white shadow-xl'
          : 'border-slate-200 bg-white text-ink'
      }`}
    >
      {featured && (
        <span className="absolute right-5 top-5 rounded-full bg-lime px-3 py-1 text-[9px] font-extrabold uppercase tracking-[.12em] text-midnight">
          Team plan
        </span>
      )}
      <p className={`text-[10px] font-bold uppercase tracking-[.16em] ${featured ? 'text-teal-100' : 'text-slate-500'}`}>
        {plan.audience}
      </p>
      <h3 className="mt-3 font-display text-2xl font-bold tracking-tight">{plan.name}</h3>
      <div className="mt-6 flex items-baseline gap-2">
        <span className="text-4xl font-extrabold tracking-[-.06em]">{plan.monthly}</span>
        <span className={`text-sm ${featured ? 'text-slate-300' : 'text-slate-500'}`}>/ month</span>
      </div>
      <p className={`mt-2 min-h-6 text-sm font-semibold ${featured ? 'text-lime' : 'text-teal-800'}`}>
        Annual: {plan.annual}
      </p>
      <div className={`my-5 border-t ${featured ? 'border-white/15' : 'border-slate-200'}`} />
      <ul className="mb-7 flex flex-1 flex-col gap-3">
        {plan.features.map(feature => (
          <li key={feature} className={`flex gap-2.5 text-sm leading-6 ${featured ? 'text-slate-200' : 'text-slate-600'}`}>
            <span className={featured ? 'text-lime' : 'text-teal-700'}>
              <CheckIcon />
            </span>
            <span>{feature}</span>
          </li>
        ))}
      </ul>
      <a
        className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-lg px-4 text-sm font-bold transition ${
          featured
            ? 'bg-tide text-midnight hover:bg-teal-200'
            : 'border border-slate-300 text-ink hover:border-teal-700 hover:bg-teal-50'
        }`}
        href={registerUrl}
      >
        Choose {plan.name}
        <ArrowIcon diagonal />
      </a>
    </article>
  )
}

function AnnualSavingsCalculator() {
  const fixedPricePlans = plans.filter(plan => Number.isFinite(plan.monthlyAmount) && Number.isFinite(plan.annualAmount))
  const [selectedPlanName, setSelectedPlanName] = useState(fixedPricePlans[0].name)
  const selectedPlan = fixedPricePlans.find(plan => plan.name === selectedPlanName)
  const monthlyTotal = selectedPlan.monthlyAmount * 12
  const savings = monthlyTotal - selectedPlan.annualAmount
  const savingsPercent = ((savings / monthlyTotal) * 100).toFixed(1)

  return (
    <section aria-labelledby="annual-calculator-title" className="mt-6 grid gap-5 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-[.9fr_1.1fr] sm:items-center sm:p-7">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[.16em] text-teal-800">Savings calculator</p>
        <h3 id="annual-calculator-title" className="mt-2 text-xl font-bold tracking-tight text-midnight">
          Compare proposed annual billing
        </h3>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          Choose a fixed-price plan to compare 12 monthly payments with its proposed annual price.
        </p>
        <label htmlFor="savings-plan" className="mt-4 block text-xs font-bold text-slate-700">
          Select a plan
        </label>
        <select
          id="savings-plan"
          value={selectedPlanName}
          onChange={event => setSelectedPlanName(event.target.value)}
          className="mt-2 min-h-12 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-midnight focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
        >
          {fixedPricePlans.map(plan => (
            <option key={plan.name} value={plan.name}>{plan.name}</option>
          ))}
        </select>
      </div>
      <div aria-live="polite" className="rounded-xl bg-teal-50 p-5">
        <dl className="space-y-3 text-sm">
          <div className="flex items-center justify-between gap-4">
            <dt className="text-slate-600">12 monthly payments</dt>
            <dd className="font-bold text-midnight">${monthlyTotal.toLocaleString('en-US')}</dd>
          </div>
          <div className="flex items-center justify-between gap-4">
            <dt className="text-slate-600">Proposed annual price</dt>
            <dd className="font-bold text-midnight">${selectedPlan.annualAmount.toLocaleString('en-US')}</dd>
          </div>
        </dl>
        <p className="mt-4 border-t border-teal-200 pt-4 text-sm font-bold text-teal-950">
          Estimated saving: ${savings.toLocaleString('en-US')} per year ({savingsPercent}%)
        </p>
        <p className="mt-2 text-xs leading-5 text-slate-600">
          Estimates use proposed USD prices. Enterprise pricing is custom and is not included.
        </p>
      </div>
    </section>
  )
}

export default function App() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const isAutoBidPreview = new URLSearchParams(window.location.search).get('view') === 'autobid'

  useEffect(() => {
    document.title = isAutoBidPreview ? 'TenderIQ | AutoBid preview' : 'TenderIQ | Access tenders quickly'
  }, [isAutoBidPreview])

  if (isAutoBidPreview) {
    return <AutoBidModule onBack={() => window.location.assign('/')} />
  }

  return (
    <div className="min-h-screen bg-paper pb-[calc(5rem+env(safe-area-inset-bottom))] text-ink md:pb-0">
      <a
        href="#main"
        className="sr-only z-50 rounded bg-white px-4 py-3 text-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>

      <header className="relative z-20 border-b border-slate-200/80 bg-white">
        <div className="mx-auto flex min-h-[76px] max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
          <a href="#top" className="inline-flex shrink-0 items-center gap-2.5" aria-label="TenderIQ home">
            <img src="/tenderiq-logo.jpeg" alt="" className="h-11 w-11 shrink-0 rounded-full object-cover" />
            <span className="text-xl font-extrabold tracking-[-.07em] text-midnight">
              Tender<span className="text-teal-700">IQ</span>
            </span>
          </a>

          <nav
            id="primary-navigation"
            aria-label="Main navigation"
            className={`${mobileMenuOpen ? 'flex' : 'hidden'} absolute inset-x-4 top-[calc(100%-1px)] flex-col gap-1 rounded-xl border border-slate-200 bg-white p-3 shadow-card md:static md:flex md:flex-row md:items-center md:gap-7 md:border-0 md:bg-transparent md:p-0 md:shadow-none`}
          >
            {navigation.map(([label, href]) => (
              <a
                key={href}
                href={href}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-teal-50 hover:text-teal-800 md:px-0 md:py-1 md:hover:bg-transparent"
              >
                {label}
              </a>
            ))}
            <a
              href="/?view=autobid"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg bg-teal-50 px-3 py-2 text-sm font-bold text-teal-900 transition hover:bg-teal-100 md:py-1"
            >
              AutoBid preview
            </a>
            <a
              href={registerUrl}
              className="mt-1 inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-midnight px-4 text-sm font-bold text-white transition hover:bg-teal-900 md:hidden"
            >
              Register <ArrowIcon diagonal />
            </a>
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <a
              href={registerUrl}
              className="hidden min-h-11 items-center gap-2 rounded-lg border border-slate-300 px-4 text-sm font-bold text-ink transition hover:border-teal-700 hover:bg-teal-50 sm:inline-flex"
            >
              Register <ArrowIcon diagonal />
            </a>
            <button
              type="button"
              className="grid h-11 w-11 place-items-center rounded-lg border border-slate-200 text-midnight md:hidden"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              aria-controls="primary-navigation"
              onClick={() => setMobileMenuOpen(open => !open)}
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5">
                {mobileMenuOpen ? (
                  <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                ) : (
                  <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                )}
              </svg>
            </button>
          </div>
        </div>
      </header>

      <main id="main">
        <section id="top" className="relative isolate overflow-hidden bg-midnight text-white">
          <div className="hero-grid pointer-events-none absolute inset-0 opacity-80" aria-hidden="true" />
          <div className="pointer-events-none absolute -right-36 -top-48 h-[620px] w-[620px] rounded-full bg-teal-500/10 blur-3xl" aria-hidden="true" />
          <div className="relative mx-auto grid min-h-[560px] max-w-7xl items-center gap-8 px-5 py-16 sm:px-8 md:grid-cols-[1.08fr_.92fr] md:py-20">
            <div className="max-w-2xl">
              <p className="flex items-center gap-2.5 text-[10px] font-bold uppercase tracking-[.18em] text-teal-100">
                <span className="h-2 w-2 rounded-full bg-lime shadow-[0_0_14px_rgba(215,237,114,.8)]" />
                A clearer route to tender opportunities
              </p>
              <h1 className="mt-6 max-w-2xl text-[clamp(3.2rem,8vw,5.6rem)] font-bold leading-[.98] tracking-[-.075em]">
                Access tenders <span className="text-lime">quickly.</span>
              </h1>
              <p className="mt-6 max-w-xl text-base leading-8 text-slate-300 sm:text-lg">
                TenderIQ helps you get to tender opportunities faster, so you can spend less time searching and more time considering the right opportunities.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
                <a
                  href={registerUrl}
                  className="inline-flex min-h-14 items-center gap-4 rounded-lg bg-tide px-6 text-sm font-extrabold text-midnight transition hover:-translate-y-0.5 hover:bg-teal-200"
                >
                  Register with TenderIQ <ArrowIcon />
                </a>
                <a href="#about" className="inline-flex items-center gap-2 text-sm font-bold text-slate-100 hover:text-lime">
                  Discover TenderIQ <span aria-hidden="true">↓</span>
                </a>
                <a href="/?view=autobid" className="inline-flex items-center gap-2 text-sm font-bold text-lime hover:text-white">
                  See AutoBid demo <ArrowIcon />
                </a>
              </div>
              <p className="mt-5 text-xs text-slate-400">Start with the opportunities that matter to you.</p>
            </div>

            <div className="relative mx-auto hidden h-[380px] w-full max-w-[470px] place-items-center md:grid" aria-hidden="true">
              <div className="absolute h-72 w-72 rounded-full bg-tide/10 blur-3xl" />
              <div className="orbit-spin absolute h-[340px] w-[340px] rounded-full border border-dashed border-teal-100/20" />
              <div className="absolute h-[245px] w-[245px] rounded-full border border-lime/25" />
              <img
                src="/tenderiq-logo.jpeg"
                alt=""
                className="relative z-10 h-52 w-52 rounded-full object-cover shadow-[0_18px_70px_rgba(0,0,0,.3)]"
              />
              <div className="absolute left-0 top-14 rounded-md border border-white/15 bg-[#0f2c3c]/95 px-4 py-3 text-[10px] font-semibold text-slate-200 shadow-xl">
                <span className="mr-2 inline-block h-1.5 w-1.5 rounded-full bg-tide" />
                Find opportunities
              </div>
              <div className="absolute bottom-14 right-0 rounded-md border border-white/15 bg-[#0f2c3c]/95 px-4 py-3 text-[10px] font-semibold text-slate-200 shadow-xl">
                Make time for the right work <span className="ml-2 text-lime">↗</span>
              </div>
              <span className="absolute right-[20%] top-8 text-2xl text-lime">✳</span>
              <span className="absolute bottom-10 left-[15%] text-lg text-tide">✳</span>
            </div>
          </div>
          <div className="relative mx-auto flex max-w-7xl items-center gap-4 px-5 pb-6 text-[8px] font-bold tracking-[.2em] text-slate-500 sm:px-8">
            <span>BUILT AROUND BETTER ACCESS</span>
            <span className="h-px w-14 bg-slate-600" />
            <span>TENDERIQ</span>
          </div>
        </section>

        <section id="about" className="bg-paper py-20 sm:py-28">
          <div className="mx-auto grid max-w-7xl gap-8 px-5 sm:px-8 md:grid-cols-[.65fr_1.35fr] md:gap-12">
            <SectionLabel number="01">About TenderIQ</SectionLabel>
            <div className="max-w-3xl">
              <h2 className="text-4xl font-bold leading-tight tracking-[-.065em] text-midnight sm:text-5xl">
                A faster way to reach the opportunities you’re looking for.
              </h2>
              <p className="mt-6 text-[15px] leading-8 text-muted">
                Tender opportunities can take time to find. TenderIQ is designed to make access quicker and simpler, helping you focus your attention on opportunities that fit your goals.
              </p>
              <p className="mt-4 text-[15px] leading-8 text-muted">
                Whether you’re exploring what’s available or ready to take your next step, TenderIQ gives you a clear place to begin.
              </p>
              <a href={registerUrl} className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-teal-800 hover:text-teal-600">
                Get started with TenderIQ <ArrowIcon diagonal />
              </a>
            </div>
          </div>
        </section>

        <section id="benefits" className="bg-[#edf2ef] py-20 sm:py-28">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="mb-10 grid gap-5 md:grid-cols-[.7fr_1fr_.8fr] md:items-end md:gap-8">
              <SectionLabel number="02">Why TenderIQ</SectionLabel>
              <h2 className="text-4xl font-bold leading-tight tracking-[-.065em] text-midnight sm:text-5xl">
                Less searching.<br /><span className="text-teal-800">More possibility.</span>
              </h2>
              <p className="max-w-xs text-sm leading-7 text-muted">A straightforward way to get closer to tender opportunities.</p>
            </div>
            <div className="grid gap-3 md:grid-cols-3">
              {[
                {
                  index: '01 / ACCESS',
                  title: 'Get there quicker',
                  text: 'Spend less time looking for tenders and more time reviewing the opportunities that interest you.',
                  icon: 'search',
                },
                {
                  index: '02 / FOCUS',
                  title: 'Keep your search focused',
                  text: 'Bring your attention to tender opportunities that are relevant to what you’re looking to do.',
                  icon: 'filter',
                  featured: true,
                },
                {
                  index: '03 / MOMENTUM',
                  title: 'Make your next move',
                  text: 'Start with a clearer view of opportunities, then decide which ones deserve your attention.',
                  icon: 'trend',
                },
              ].map(item => (
                <article
                  key={item.index}
                  className={`relative overflow-hidden border p-6 sm:min-h-[260px] ${
                    item.featured
                      ? 'border-teal-800 bg-[#0c303e] text-white'
                      : 'border-slate-200 bg-[#f9fbf8] text-ink'
                  }`}
                >
                  <span className={`text-[9px] font-bold tracking-[.16em] ${item.featured ? 'text-teal-100' : 'text-slate-500'}`}>
                    {item.index}
                  </span>
                  <span className={`mt-7 grid h-12 w-12 place-items-center rounded-full border ${
                    item.featured ? 'border-lime/40 text-lime' : 'border-slate-300 text-teal-800'
                  }`}>
                    <svg aria-hidden="true" viewBox="0 0 32 32" fill="none" className="h-6 w-6">
                      {item.icon === 'search' && (
                        <>
                          <circle cx="14" cy="14" r="8.5" stroke="currentColor" strokeWidth="1.8" />
                          <path d="m20.5 20.5 6 6M10 14h8M14 10v8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                        </>
                      )}
                      {item.icon === 'filter' && (
                        <>
                          <path d="M5 8h22M9 16h14M13 24h6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                          <circle cx="11" cy="8" r="2" fill="currentColor" />
                          <circle cx="21" cy="16" r="2" fill="currentColor" />
                          <circle cx="16" cy="24" r="2" fill="currentColor" />
                        </>
                      )}
                      {item.icon === 'trend' && (
                        <path d="M6 22 13 15l5 4 9-11M20 8h7v7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                      )}
                    </svg>
                  </span>
                  <h3 className={`mt-5 text-lg font-bold tracking-tight ${item.featured ? 'text-white' : 'text-midnight'}`}>
                    {item.title}
                  </h3>
                  <p className={`mt-2 max-w-sm text-[13px] leading-6 ${item.featured ? 'text-slate-300' : 'text-slate-600'}`}>
                    {item.text}
                  </p>
                  {item.featured && <span className="absolute -bottom-16 -right-3 text-[170px] leading-none text-tide/10" aria-hidden="true">✳</span>}
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="how-it-works" className="scroll-mt-8 bg-[#f3f7f4] py-20 sm:py-28">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="grid gap-5 md:grid-cols-[.65fr_1.35fr] md:items-end">
              <SectionLabel number="03">How it works</SectionLabel>
              <div className="max-w-3xl">
                <h2 className="text-4xl font-bold leading-tight tracking-[-.065em] text-midnight sm:text-5xl">
                  Find the opportunities worth your attention.
                </h2>
                <p className="mt-4 text-sm leading-7 text-muted">
                  Set your preferences, receive tender alerts, and review the details before deciding what to pursue.
                </p>
              </div>
            </div>

            <ol className="mt-10 grid gap-3 md:grid-cols-3">
              {[
                ['01', 'Set your focus', 'Choose the categories and procuring entities that matter to you.'],
                ['02', 'Receive tender alerts', 'Get personalised alerts based on your selected preferences.'],
                ['03', 'Review and decide', 'Check the opportunity details and requirements before taking your next step.'],
              ].map(([number, title, description]) => (
                <li key={number} className="rounded-xl border border-slate-200 bg-white p-5">
                  <span className="text-xs font-extrabold tracking-[.14em] text-teal-700">{number}</span>
                  <h3 className="mt-4 text-lg font-bold text-midnight">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
                </li>
              ))}
            </ol>

            <div className="mt-8 grid gap-6 rounded-2xl bg-midnight p-5 text-white sm:p-8 lg:grid-cols-[.7fr_1.3fr] lg:items-start">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[.18em] text-lime">Email notification sample</p>
                <h3 className="mt-3 text-2xl font-bold tracking-tight">PRAZ Tender Digest</h3>
                <p className="mt-3 text-sm leading-6 text-slate-300">
                  An example of a tender digest email from TenderIQ. The opportunities shown are illustrative, not live listings.
                </p>
                <div className="mt-6 rounded-xl border border-white/15 bg-white/5 p-5">
                  <h4 className="text-lg font-bold text-white">Need a PRAZ verification code?</h4>
                  <p className="mt-2 text-sm leading-6 text-slate-300">
                    Contact TenderIQ via WhatsApp or email, and include your name or company name with your request.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#20c35a] px-4 text-sm font-bold text-[#071c2f] transition hover:bg-[#48dc78]"
                    >
                      <WhatsAppIcon /> WhatsApp
                    </a>
                    <a
                      href={emailUrl}
                      className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/25 px-4 text-sm font-bold text-white transition hover:bg-white/10"
                    >
                      <EmailIcon /> Email TenderIQ
                    </a>
                  </div>
                  <p className="mt-3 break-all text-xs text-slate-300">{contactEmail}</p>
                  <div className="mt-5 border-t border-white/15 pt-4">
                    <p className="text-[10px] font-bold uppercase tracking-[.14em] text-teal-100">Share TenderIQ</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <a
                        href={whatsappShareUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-white/20 px-3 text-xs font-semibold text-white transition hover:bg-white/10"
                      >
                        <WhatsAppIcon /> Share on WhatsApp
                      </a>
                      <a
                        href={emailShareUrl}
                        className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-white/20 px-3 text-xs font-semibold text-white transition hover:bg-white/10"
                      >
                        <EmailIcon /> Share by email
                      </a>
                    </div>
                  </div>
                </div>
              </div>
              <article className="overflow-hidden rounded-xl border border-slate-200 bg-[#f7f8fa] text-ink shadow-card">
                <header className="border-b border-slate-200 bg-white px-5 py-4 sm:px-6">
                  <p className="text-xs text-slate-500">
                    From <span className="font-semibold text-slate-800">{contactEmail}</span>
                  </p>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-lg font-bold text-midnight">PRAZ Tender Digest</h4>
                    <span className="rounded-full bg-amber-100 px-3 py-1 text-[9px] font-extrabold uppercase tracking-[.12em] text-amber-900">
                      Sample email
                    </span>
                  </div>
                </header>
                <div className="p-4 sm:p-5">
                  <p className="text-center text-sm font-semibold text-slate-800">
                    We found sample opportunities matching your criteria.
                  </p>
                  <p className="mt-1 text-center text-xs text-slate-500">
                    Example notification — not a live digest
                  </p>
                  <div className="mt-4 grid gap-3">
                    {[
                      {
                        title: 'SUPPLY AND DELIVERY OF OFFICE STATIONERY',
                        entity: 'Example procuring organisation',
                        category: 'Supplies',
                      },
                      {
                        title: 'FACILITY MAINTENANCE SERVICES',
                        entity: 'Example public institution',
                        category: 'Services',
                      },
                    ].map(opportunity => (
                      <div key={opportunity.title} className="rounded-lg border border-slate-200 bg-white p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="rounded bg-amber-100 px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-[.08em] text-amber-900">
                            Sample relevance
                          </span>
                          <span className="text-[9px] font-bold uppercase tracking-[.08em] text-slate-500">Illustrative only</span>
                        </div>
                        <h5 className="mt-3 text-sm font-extrabold leading-5 text-slate-900">{opportunity.title}</h5>
                        <dl className="mt-3 grid gap-x-3 gap-y-1.5 text-xs sm:grid-cols-[auto_1fr]">
                          <dt className="text-slate-500">Procuring entity:</dt>
                          <dd className="font-medium text-slate-700">{opportunity.entity}</dd>
                          <dt className="text-slate-500">Closing date:</dt>
                          <dd className="font-medium text-slate-700">Example date</dd>
                          <dt className="text-slate-500">Category:</dt>
                          <dd className="font-medium text-slate-700">{opportunity.category}</dd>
                        </dl>
                        <span
                          aria-hidden="true"
                          className="mt-4 inline-flex min-h-9 items-center rounded-md bg-blue-600 px-4 text-xs font-bold text-white"
                        >
                          View Opportunity →
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </article>
            </div>
          </div>
        </section>

        <section id="pricing" className="scroll-mt-8 bg-paper py-20 sm:py-28">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="mx-auto mb-10 max-w-3xl text-center">
              <SectionLabel number="04">Proposed subscription pricing</SectionLabel>
              <h2 className="mt-4 text-4xl font-bold tracking-[-.065em] text-midnight sm:text-5xl">
                A plan for every stage.
              </h2>
              <p className="mt-4 text-base leading-7 text-muted">
                Simple plans for individuals, growing teams and established organisations.
              </p>
            </div>

            <div role="note" className="mb-6 rounded-xl border border-amber-300 bg-amber-50 px-5 py-4 text-sm leading-6 text-amber-950">
              <strong className="font-extrabold">Pricing proposal:</strong> All prices are proposed in USD and subject to review before public launch.
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {plans.map(plan => <PriceCard key={plan.name} plan={plan} />)}
            </div>

            <div className="mt-6 flex flex-col gap-3 rounded-xl border border-teal-200 bg-teal-50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-bold text-teal-950">Annual subscription</p>
                <p className="mt-1 text-sm leading-6 text-teal-900">
                  Pay for 10 months and receive 12 months of access — a 2-month saving (approximately 16.7% off).
                </p>
              </div>
              <span className="shrink-0 rounded-full bg-white px-4 py-2 text-xs font-extrabold uppercase tracking-[.1em] text-teal-900">
                2 months free
              </span>
            </div>

            <AnnualSavingsCalculator />

            <p className="mt-4 text-xs leading-5 text-slate-500">
              Enterprise pricing starts at $199 per month and from $1,990 annually. Final pricing depends on user requirements and organisational needs.
            </p>

            <div className="mt-8 flex flex-col gap-5 rounded-2xl border border-teal-200 bg-white p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
              <div className="max-w-2xl">
                <p className="text-[10px] font-bold uppercase tracking-[.16em] text-teal-800">For larger organisations</p>
                <h3 className="mt-2 text-2xl font-bold tracking-tight text-midnight">Need a more tailored setup?</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  The proposed Enterprise plan includes custom user allocations and commercial arrangements. Visit TenderIQ to explore access.
                </p>
              </div>
              <a
                href={registerUrl}
                className="inline-flex min-h-12 shrink-0 items-center justify-center gap-3 rounded-lg bg-midnight px-5 text-sm font-bold text-white transition hover:bg-teal-900"
              >
                Explore Enterprise access <ArrowIcon diagonal />
              </a>
            </div>
          </div>
        </section>

        <section className="bg-[#0c303e] py-16 text-white sm:py-20">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-7 px-5 sm:px-8 md:flex-row md:items-center">
            <div>
              <p className="flex items-center gap-2.5 text-[10px] font-bold uppercase tracking-[.18em] text-teal-100">
                <span className="h-2 w-2 rounded-full bg-lime" />
                Your next opportunity starts here
              </p>
              <h2 className="mt-4 text-3xl font-bold tracking-[-.06em] sm:text-4xl">Ready to find tenders faster?</h2>
              <p className="mt-3 max-w-xl text-sm leading-7 text-slate-300">
                Register with TenderIQ and take the next step toward the opportunities you’re looking for.
              </p>
            </div>
            <a href={registerUrl} className="inline-flex min-h-12 shrink-0 items-center gap-4 rounded-lg bg-paper px-5 text-sm font-extrabold text-midnight transition hover:bg-white">
              Register <ArrowIcon diagonal />
            </a>
          </div>
        </section>

        <section id="faq" className="bg-white py-20 sm:py-28">
          <div className="mx-auto grid max-w-7xl gap-10 px-5 sm:px-8 md:grid-cols-[.75fr_1.25fr] md:gap-16">
            <div>
              <SectionLabel number="05">Good to know</SectionLabel>
              <h2 className="mt-5 text-4xl font-bold tracking-[-.065em] text-midnight sm:text-[2.9rem]">
                A few quick answers.
              </h2>
              <p className="mt-4 text-sm leading-7 text-muted">Still curious? Register to explore TenderIQ.</p>
              <a href={registerUrl} className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-teal-800 hover:text-teal-600">
                Go to TenderIQ <ArrowIcon diagonal />
              </a>
            </div>

            <div className="divide-y divide-slate-200 border-y border-slate-200">
              {[
                ['What is TenderIQ?', 'TenderIQ is a service designed to help people access tender opportunities quickly.'],
                ['Who is TenderIQ for?', 'TenderIQ is for people and organisations looking for a quicker way to access tender opportunities.'],
                ['How do I get started?', 'Use the Register button to go to TenderIQ and follow the registration steps there.'],
                ['Are these final subscription prices?', 'No. These are proposed prices in USD and are subject to review before public launch.'],
                ['How does annual billing work?', 'Pay for 10 months and receive 12 months of access, which is approximately 16.7% off the monthly rate.'],
                ['Can Enterprise plans be tailored?', 'The proposal includes custom user allocations and commercial arrangements. Final terms are subject to review before public launch.'],
                ['Does TenderIQ guarantee a tender award?', 'No. Tender decisions are made by the issuing organisations. Always review the original tender details, eligibility requirements and deadlines before applying.'],
              ].map(([question, answer]) => (
                <details key={question} className="group">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-5 py-5 text-sm font-bold text-midnight marker:hidden">
                    {question}
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-slate-200 text-lg font-normal text-teal-800 transition group-open:rotate-45" aria-hidden="true">+</span>
                  </summary>
                  <p className="max-w-2xl pb-5 pr-8 text-sm leading-7 text-slate-600">{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-midnight text-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 items-center gap-5 px-5 py-8 sm:px-8 md:grid-cols-[1fr_1.2fr_auto_auto] md:gap-8">
          <a href="#top" className="inline-flex items-center gap-2.5" aria-label="TenderIQ home">
            <img src="/tenderiq-logo.jpeg" alt="" className="h-10 w-10 shrink-0 rounded-full object-cover" />
            <span className="text-xl font-extrabold tracking-[-.07em]">Tender<span className="text-teal-300">IQ</span></span>
          </a>
          <p className="col-span-2 row-start-2 m-0 text-xs text-slate-400 md:col-span-1 md:row-auto">
            Access tender opportunities with more focus.
          </p>
          <a href={registerUrl} className="justify-self-end text-xs font-bold text-lime hover:text-white">
            Register <span aria-hidden="true">↗</span>
          </a>
          <small className="col-span-2 row-start-3 text-[10px] text-slate-500 md:col-span-1 md:row-auto md:justify-self-end">
            © 2026 TenderIQ. All rights reserved.
          </small>
        </div>
      </footer>

      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Request PRAZ verification assistance on WhatsApp"
        className="fixed bottom-5 right-5 z-30 hidden h-14 w-14 place-items-center rounded-full bg-[#20c35a] text-[#071c2f] shadow-xl transition hover:scale-105 hover:bg-[#48dc78] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#20c35a] md:grid"
      >
        <WhatsAppIcon />
      </a>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 px-3 pt-3 pb-[calc(.75rem+env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgba(7,28,47,.08)] backdrop-blur md:hidden">
        <div className="mx-auto flex max-w-lg gap-3">
          <a
            href={registerUrl}
            className="inline-flex min-h-12 flex-1 items-center justify-center rounded-lg bg-midnight px-3 text-sm font-bold text-white transition hover:bg-teal-900"
          >
            Register
          </a>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-lg bg-[#20c35a] px-3 text-sm font-bold text-[#071c2f] transition hover:bg-[#48dc78]"
          >
            <WhatsAppIcon /> WhatsApp
          </a>
        </div>
      </div>
    </div>
  )
}

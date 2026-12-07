import { useEffect, useMemo, useState } from 'react'
import { en, ar } from './i18n'

type Lang = 'en' | 'ar'
type LegalKey = 'privacy' | 'terms'

const LANG_KEY = 'lang-043-planner'
const COOKIE_KEY = 'cookie-043-planner'

function readLang(): Lang {
  try {
    return localStorage.getItem(LANG_KEY) === 'ar' ? 'ar' : 'en'
  } catch {
    return 'en'
  }
}

function Arrow() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" className="rtl:-scale-x-100">
      <path d="M5 12h13M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

const CH_COLOR: Record<string, string> = {
  Instagram: 'bg-[#ffe9f3] text-[#a8316b]',
  LinkedIn: 'bg-[#e6f0ff] text-[#1e4f9c]',
  Email: 'bg-[#fff2dd] text-[#8a5a12]',
  Blog: 'bg-[#e9f7ee] text-[#1f6b3d]',
  'إنستجرام': 'bg-[#ffe9f3] text-[#a8316b]',
  'لينكدإن': 'bg-[#e6f0ff] text-[#1e4f9c]',
  'بريد': 'bg-[#fff2dd] text-[#8a5a12]',
  'مدونة': 'bg-[#e9f7ee] text-[#1f6b3d]',
}

const STATE_COLOR: Record<string, string> = {
  Scheduled: 'bg-violet text-white',
  Drafted: 'bg-char/8 text-char/70',
  Idea: 'bg-lime/60 text-[#3c4a12]',
  'مجدول': 'bg-violet text-white',
  'مسودة': 'bg-char/8 text-char/70',
  'فكرة': 'bg-lime/60 text-[#3c4a12]',
}

export default function App() {
  const [lang, setLang] = useState<Lang>(readLang)
  const [legal, setLegal] = useState<LegalKey | null>(null)
  const [cookie, setCookie] = useState(false)
  const t = useMemo(() => (lang === 'en' ? en : ar), [lang])

  useEffect(() => {
    const html = document.documentElement
    html.lang = lang
    html.dir = lang === 'ar' ? 'rtl' : 'ltr'
    document.title = t.meta.title
    try {
      localStorage.setItem(LANG_KEY, lang)
    } catch {
      /* noop */
    }
  }, [lang, t])

  useEffect(() => {
    try {
      if (!localStorage.getItem(COOKIE_KEY)) setCookie(true)
    } catch {
      setCookie(true)
    }
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLegal(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const dismiss = () => {
    setCookie(false)
    try {
      localStorage.setItem(COOKIE_KEY, '1')
    } catch {
      /* noop */
    }
  }

  return (
    <div className="min-h-screen bg-fog text-char">
      <a href="#features" className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:bg-char focus:px-4 focus:py-2 focus:text-white">{t.nav.skip}</a>

      <header className="border-b border-char/10 bg-fog/85 backdrop-blur sticky top-0 z-30">
        <div className="wrap flex items-center justify-between gap-6 py-3.5">
          <a href="#top" className="flex items-center gap-2.5">
            <span className="grid h-7 w-7 place-items-center rounded-md bg-char">
              <span className="h-2.5 w-2.5 rounded-sm bg-lime" />
            </span>
            <span className="font-display text-[1.05rem] font-medium">{t.brand}</span>
          </a>
          <nav className="hidden items-center gap-7 text-[0.86rem] text-char-soft md:flex">
            <a href="#week" className="transition hover:text-char">{t.nav.plan}</a>
            <a href="#features" className="transition hover:text-char">{t.nav.features}</a>
            <a href="#pricing" className="transition hover:text-char">{t.nav.pricing}</a>
          </nav>
          <div className="flex items-center gap-3">
            <button onClick={() => setLang(lang === 'en' ? 'ar' : 'en')} className="text-[0.7rem] tracking-[0.14em] uppercase text-char-soft transition hover:text-char rtl:tracking-normal" aria-label={t.nav.language}>{lang === 'en' ? 'العربية' : 'EN'}</button>
            <a href="#pricing" className="btn btn-violet hidden !px-4 !py-2 text-[0.82rem] sm:inline-flex">{t.nav.start}</a>
          </div>
        </div>
      </header>

      {/* hero */}
      <section id="top" className="relative overflow-hidden">
        <div className="wrap grid items-center gap-10 py-12 md:grid-cols-[1fr_1.05fr] md:gap-14 md:py-16">
          <div className="rise">
            <p className="kicker">{t.hero.kicker}</p>
            <h1 className="display mt-4">
              {t.hero.title1}
              <br />
              {t.hero.title2}
              <br />
              <span className="text-violet">{t.hero.title3}</span>
            </h1>
            <p className="mt-5 max-w-md text-[0.98rem] leading-relaxed text-char-soft">{t.hero.lead}</p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a href="#pricing" className="btn btn-violet">{t.hero.cta}<Arrow /></a>
              <a href="#week" className="btn btn-outline">{t.hero.secondary}</a>
            </div>
            <p className="mt-4 text-[0.78rem] text-char-soft">{t.hero.note}</p>
          </div>

          {/* calendar mock */}
          <div className="panel rise overflow-hidden shadow-[0_30px_70px_-50px_rgba(20,22,26,0.6)]">
            <div className="flex items-center justify-between gap-3 border-b border-char/8 px-4 py-3">
              <span className="text-[0.72rem] font-medium text-char-soft">{t.hero.badge}</span>
              <span className="chip bg-violet-soft text-violet">{t.cal.idea}</span>
            </div>
            <div className="grid grid-cols-5 gap-2 p-3 sm:p-4">
              {t.cal.days.map((d, di) => (
                <div key={d} className="min-w-0">
                  <p className="mb-2 text-[0.6rem] font-medium uppercase tracking-[0.08em] text-char/40 rtl:tracking-normal">{d}</p>
                  <div className="space-y-1.5">
                    {t.cal.slots.filter((s) => s.day === di).map((s) => (
                      <div key={s.text} className="slot bg-fog">
                        <span className={`chip ${CH_COLOR[s.ch] ?? 'bg-char/8 text-char/60'}`}>{s.ch}</span>
                        <p className="mt-1 text-char/80">{s.text}</p>
                        <span className={`chip mt-1.5 ${STATE_COLOR[s.state] ?? 'bg-char/8 text-char/60'}`}>{s.state}</span>
                      </div>
                    ))}
                    {di > 1 && (
                      <div className="rounded-lg border border-dashed border-char/15 px-2 py-3 text-center text-[0.58rem] text-char/35">{t.cal.empty}</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="border-y border-char/10 bg-panel/70">
          <div className="wrap flex flex-wrap items-center gap-x-7 gap-y-2 py-4">
            <span className="kicker">{t.channels.label}</span>
            {t.channels.items.map((c) => (
              <span key={c} className="text-[0.84rem] text-char/50">{c}</span>
            ))}
          </div>
        </div>
      </section>

      {/* value */}
      <section className="py-14 md:py-20">
        <div className="wrap grid gap-8 md:grid-cols-[1fr_1fr] md:gap-16">
          <div>
            <p className="kicker">{t.value.label}</p>
            <h2 className="h2 mt-3 max-w-md">{t.value.title}</h2>
          </div>
          <div>
            <p className="text-[0.97rem] leading-relaxed text-char-soft">{t.value.body}</p>
            <div className="mt-7 grid grid-cols-3 gap-4">
              {t.value.items.map((v) => (
                <div key={v.k} className="border-t border-char/15 pt-3">
                  <p className="font-display text-[1.5rem] leading-none">{v.v}</p>
                  <p className="mt-1 text-[0.7rem] leading-snug text-char-soft">{v.k}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* features */}
      <section id="features" className="border-t border-char/10 bg-panel/60 py-14 md:py-20">
        <div className="wrap">
          <div className="max-w-2xl">
            <p className="kicker">{t.features.label}</p>
            <h2 className="h2 mt-3">{t.features.title}</h2>
          </div>
          <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {t.features.items.map((f, i) => (
              <div key={f.name} className="rounded-xl border border-char/8 bg-white p-5">
                <span className="font-mono text-[0.62rem] text-char/30">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="mt-2 text-[1rem] font-medium" style={{ fontFamily: 'inherit' }}>{f.name}</h3>
                <p className="mt-1.5 text-[0.85rem] leading-relaxed text-char-soft">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* week */}
      <section id="week" className="py-14 md:py-20">
        <div className="wrap grid gap-10 md:grid-cols-[0.9fr_1.1fr] md:gap-16">
          <div>
            <p className="kicker">{t.week.label}</p>
            <h2 className="h2 mt-3">{t.week.title}</h2>
            <p className="mt-4 max-w-sm text-[0.9rem] leading-relaxed text-char-soft">{t.week.note}</p>
          </div>
          <div className="panel divide-y divide-char/8 overflow-hidden">
            {t.week.rows.map((r) => (
              <div key={r.ch} className="flex items-start gap-4 p-4">
                <span className={`chip shrink-0 ${CH_COLOR[r.ch] ?? 'bg-char/8 text-char/60'}`}>{r.ch}</span>
                <div className="min-w-0">
                  <p className="text-[0.9rem] font-medium">{r.n}</p>
                  <p className="mt-0.5 text-[0.83rem] leading-relaxed text-char-soft">{r.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* how */}
      <section className="border-t border-char/10 bg-char py-14 text-white md:py-20">
        <div className="wrap">
          <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="kicker !text-lime">{t.how.label}</p>
              <h2 className="h2 mt-3">{t.how.title}</h2>
            </div>
          </div>
          <div className="mt-9 grid gap-8 md:grid-cols-3 md:gap-10">
            {t.how.steps.map((s) => (
              <div key={s.n} className="border-t border-white/20 pt-4">
                <span className="font-display text-[0.8rem] text-lime">{s.n}</span>
                <h3 className="mt-2 text-[1.05rem] font-medium" style={{ fontFamily: 'inherit' }}>{s.name}</h3>
                <p className="mt-1.5 text-[0.86rem] leading-relaxed text-white/60">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* quote */}
      <section className="py-14 md:py-16">
        <div className="wrap max-w-3xl">
          <p className="font-display text-[1.4rem] leading-snug md:text-[1.85rem]">“{t.quote.quote}”</p>
          <p className="mt-4 text-[0.72rem] uppercase tracking-[0.14em] text-char/45 rtl:tracking-normal">{t.quote.name} · {t.quote.role}</p>
        </div>
      </section>

      {/* pricing */}
      <section id="pricing" className="border-t border-char/10 bg-panel/60 py-14 md:py-20">
        <div className="wrap">
          <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="kicker">{t.pricing.label}</p>
              <h2 className="h2 mt-3">{t.pricing.title}</h2>
            </div>
          </div>
          <div className="mt-9 grid gap-4 md:grid-cols-3">
            {t.pricing.plans.map((p) => (
              <div key={p.name} className={`flex flex-col rounded-xl border bg-white p-6 ${p.featured ? 'border-violet shadow-[0_24px_60px_-45px_rgba(109,74,255,0.8)]' : 'border-char/10'}`}>
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-[1rem] font-medium" style={{ fontFamily: 'inherit' }}>{p.name}</h3>
                  {p.featured && <span className="chip bg-violet-soft text-violet">{t.pricing.featured}</span>}
                </div>
                <p className="mt-4 flex items-baseline gap-1.5">
                  <span className="font-display text-[2.1rem] leading-none">{p.price}</span>
                  <span className="text-[0.72rem] text-char-soft">{p.unit}</span>
                </p>
                <p className="mt-2.5 text-[0.85rem] leading-relaxed text-char-soft">{p.desc}</p>
                <ul className="mt-4 flex-1 space-y-2">
                  {p.features.map((f) => (
                    <li key={f} className="flex gap-2 text-[0.84rem] text-char/75">
                      <span className="mt-[0.4rem] h-[4px] w-[4px] shrink-0 rounded-full bg-violet" />
                      {f}
                    </li>
                  ))}
                </ul>
                <button className={`btn mt-5 w-full ${p.featured ? 'btn-violet' : 'btn-outline'}`}>{p.cta}</button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* cta */}
      <section className="bg-lime py-12 md:py-14">
        <div className="wrap flex flex-col items-start justify-between gap-5 md:flex-row md:items-center">
          <div>
            <h2 className="h2 max-w-xl text-[#1b2410]">{t.cta.title}</h2>
            <p className="mt-2 max-w-lg text-[0.9rem] text-[#2f3c1c]">{t.cta.body}</p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <a href="#pricing" className="btn btn-violet">{t.cta.button}<Arrow /></a>
            <a href="#pricing" className="btn bg-white/70 text-char hover:bg-white">{t.cta.secondary}</a>
          </div>
        </div>
      </section>

      <footer className="bg-char py-12 text-white/70">
        <div className="wrap grid gap-10 md:grid-cols-[1.7fr_1fr_1fr]">
          <div>
            <p className="font-display text-[1.1rem] text-white">{t.brand}</p>
            <p className="mt-2 max-w-xs text-[0.84rem] leading-relaxed">{t.footer.tag}</p>
          </div>
          <div>
            <p className="text-[0.62rem] uppercase tracking-[0.18em] text-white/40 rtl:tracking-normal">{t.footer.product}</p>
            <ul className="mt-3 space-y-2 text-[0.85rem]">
              <li><a href="#week" className="transition hover:text-white">{t.nav.plan}</a></li>
              <li><a href="#features" className="transition hover:text-white">{t.nav.features}</a></li>
              <li><a href="#pricing" className="transition hover:text-white">{t.nav.pricing}</a></li>
            </ul>
          </div>
          <div>
            <p className="text-[0.62rem] uppercase tracking-[0.18em] text-white/40 rtl:tracking-normal">{t.footer.legal}</p>
            <ul className="mt-3 space-y-2 text-[0.85rem]">
              <li><button onClick={() => setLegal('privacy')} className="transition hover:text-white">{t.footer.privacy}</button></li>
              <li><button onClick={() => setLegal('terms')} className="transition hover:text-white">{t.footer.terms}</button></li>
            </ul>
          </div>
        </div>
        <div className="wrap mt-10 flex flex-col gap-2 border-t border-white/12 pt-5 text-[0.72rem] text-white/40 md:flex-row md:items-center md:justify-between">
          <p>{t.footer.rights}</p>
          <p className="max-w-xl md:text-end">{t.footer.note}</p>
        </div>
      </footer>

      {cookie && (
        <div className="fixed inset-x-3 bottom-3 z-40 rounded-xl border border-char/12 bg-white p-4 shadow-2xl md:inset-x-auto md:end-6 md:bottom-6 md:max-w-sm">
          <p className="text-[0.83rem] leading-relaxed text-char-soft">{t.cookie.text}</p>
          <div className="mt-3 flex items-center gap-4">
            <button onClick={dismiss} className="btn btn-violet !px-4 !py-2 text-[0.78rem]">{t.cookie.accept}</button>
            <button onClick={() => setLegal('privacy')} className="text-[0.76rem] text-char-soft underline underline-offset-4">{t.cookie.more}</button>
          </div>
        </div>
      )}

      {legal && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-char/70 p-0 md:items-center md:p-6" role="dialog" aria-modal="true" onClick={() => setLegal(null)}>
          <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-t-xl bg-white p-6 md:rounded-xl md:p-8" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-6">
              <h2 className="font-display text-[1.5rem]">{t.legal[legal].title}</h2>
              <button onClick={() => setLegal(null)} className="text-[0.68rem] uppercase tracking-[0.14em] text-char-soft rtl:tracking-normal">{t.legal.close}</button>
            </div>
            <div className="mt-4 space-y-3">
              {t.legal[legal].body.map((p, i) => (
                <p key={i} className="text-[0.88rem] leading-relaxed text-char-soft">{p}</p>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

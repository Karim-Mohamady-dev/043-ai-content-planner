import { useEffect, useMemo, useState } from 'react'
import { CalendarBlank, CaretLeft, CaretRight, MagnifyingGlass, PencilSimple, Plus, Trash, X } from '@phosphor-icons/react'
import { loadLang, saveLang, t, type Lang } from './i18n'

type Status = 'idea' | 'draft' | 'scheduled' | 'published'
type Post = { id: string; title: string; caption: string; platform: string; status: Status; date: string; demo?: boolean }
const KEY = 'planpost-posts-v1'
const PLATFORMS = ['Instagram', 'X', 'LinkedIn', 'YouTube', 'TikTok']
const STATUSES: Status[] = ['idea', 'draft', 'scheduled', 'published']

function iso(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
function seed(): Post[] {
  const today = new Date()
  const at = (offset: number) => { const d = new Date(today); d.setDate(d.getDate() + offset); return iso(d) }
  return [
    { id: 'demo-1', title: 'Morning routine tips', caption: 'Three small habits that make mornings calmer.', platform: 'Instagram', status: 'scheduled', date: at(1), demo: true },
    { id: 'demo-2', title: 'Behind the scenes', caption: 'A look at how we prepare the weekly video.', platform: 'YouTube', status: 'draft', date: at(3), demo: true },
    { id: 'demo-3', title: 'Quick poll about topics', caption: 'Which topic should we cover next week?', platform: 'X', status: 'idea', date: at(5), demo: true },
    { id: 'demo-4', title: 'New product walkthrough', caption: 'A short tour of the new features.', platform: 'LinkedIn', status: 'published', date: at(-2), demo: true },
  ]
}
function load(): Post[] {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return seed()
    return JSON.parse(raw) as Post[]
  } catch {
    return seed()
  }
}

export default function App() {
  const [lang, setLang] = useState<Lang>(loadLang)
  const tr = (k: string) => t(lang, k)
  const [posts, setPosts] = useState<Post[]>(load)
  const [search, setSearch] = useState('')
  const [platform, setPlatform] = useState('all')
  const [status, setStatus] = useState('all')
  const [month, setMonth] = useState(() => { const d = new Date(); return { y: d.getFullYear(), m: d.getMonth() } })
  const [selectedDay, setSelectedDay] = useState(iso(new Date()))
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Post | null>(null)
  const [title, setTitle] = useState('')
  const [caption, setCaption] = useState('')
  const [fPlatform, setFPlatform] = useState(PLATFORMS[0])
  const [fStatus, setFStatus] = useState<Status>('idea')
  const [fDate, setFDate] = useState(iso(new Date()))
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [legal, setLegal] = useState<'privacy' | 'terms' | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    saveLang(lang)
  }, [lang])
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(posts)) } catch { /* ignore */ }
  }, [posts])

  const filtered = useMemo(() => posts.filter((p) =>
    (platform === 'all' || p.platform === platform) &&
    (status === 'all' || p.status === status) &&
    (!search.trim() || `${p.title} ${p.caption}`.toLowerCase().includes(search.trim().toLowerCase()))
  ), [posts, search, platform, status])

  const dayPosts = useMemo(() => filtered.filter((p) => p.date === selectedDay), [filtered, selectedDay])
  const stats = useMemo(() => ({
    total: posts.length,
    ideas: posts.filter((p) => p.status === 'idea').length,
    drafts: posts.filter((p) => p.status === 'draft').length,
    scheduled: posts.filter((p) => p.status === 'scheduled').length,
    published: posts.filter((p) => p.status === 'published').length,
  }), [posts])

  const days = useMemo(() => {
    const first = new Date(month.y, month.m, 1)
    const startDay = first.getDay()
    const count = new Date(month.y, month.m + 1, 0).getDate()
    const cells: (number | null)[] = Array.from({ length: startDay }, () => null)
    for (let d = 1; d <= count; d++) cells.push(d)
    return cells
  }, [month])
  const monthName = new Date(month.y, month.m, 1).toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB', { month: 'long', year: 'numeric' })
  const countOn = (day: number) => posts.filter((p) => p.date === iso(new Date(month.y, month.m, day))).length

  function shiftMonth(delta: number) {
    setMonth((cur) => {
      const d = new Date(cur.y, cur.m + delta, 1)
      return { y: d.getFullYear(), m: d.getMonth() }
    })
  }
  function openNew() {
    setEditing(null); setTitle(''); setCaption(''); setFPlatform(PLATFORMS[0]); setFStatus('idea'); setFDate(selectedDay); setError(''); setFormOpen(true)
  }
  function openEdit(p: Post) {
    setEditing(p); setTitle(p.title); setCaption(p.caption); setFPlatform(p.platform); setFStatus(p.status); setFDate(p.date); setError(''); setFormOpen(true)
  }
  function savePost() {
    if (!title.trim()) { setError(tr('titleRequired')); return }
    if (editing) {
      setPosts((ps) => ps.map((p) => p.id === editing.id ? { ...p, title: title.trim(), caption, platform: fPlatform, status: fStatus, date: fDate } : p))
    } else {
      setPosts((ps) => [{ id: `${Date.now()}`, title: title.trim(), caption, platform: fPlatform, status: fStatus, date: fDate }, ...ps])
    }
    setFormOpen(false); setNotice(tr('saved'))
  }
  function statusStyle(s: Status) {
    return s === 'published' ? 'bg-green-100 text-green-800' : s === 'scheduled' ? 'bg-teal-100 text-teal-800' : s === 'draft' ? 'bg-amber-100 text-amber-800' : 'bg-neutral-100 text-neutral-700'
  }

  return (
    <div className="min-h-screen">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:px-4 focus:py-2 focus:text-sm">{tr('skipToContent')}</a>
      <header className="bg-[#181818] text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F766E]"><CalendarBlank size={20} weight="bold" /></span>
            <div>
              <p className="text-base font-semibold leading-6">{tr('appName')}</p>
              <p className="text-xs font-medium leading-4 text-neutral-400">{tr('appTagline')}</p>
            </div>
          </div>
          <div className="flex items-center gap-2" role="group" aria-label={tr('language')}>
            <button type="button" onClick={() => setLang('en')} aria-pressed={lang === 'en'} className={`rounded-lg px-3 py-2 text-sm font-semibold duration-300 ${lang === 'en' ? 'bg-white text-[#181818]' : 'bg-[#272727] text-white'}`}>English</button>
            <button type="button" onClick={() => setLang('ar')} aria-pressed={lang === 'ar'} className={`rounded-lg px-3 py-2 text-sm font-semibold duration-300 ${lang === 'ar' ? 'bg-white text-[#181818]' : 'bg-[#272727] text-white'}`}>العربية</button>
          </div>
        </div>
      </header>

      <main id="main" className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        <section className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <span className="inline-block rounded-full bg-[#ECFDF5] px-3 py-1 text-xs font-semibold text-[#0F766E]">{tr('demoLabel')}</span>
            <h1 className="mt-4 text-4xl font-semibold leading-10 sm:text-5xl sm:leading-none">{tr('appName')}</h1>
            <p className="mt-4 max-w-[680px] text-base font-medium leading-6 text-neutral-600">{tr('demoNote')}</p>
          </div>
          <button type="button" onClick={openNew} className="flex items-center gap-2 rounded-xl bg-[#0F766E] px-3 py-2 text-base font-semibold text-white duration-300 hover:bg-[#0B5E57]"><Plus size={18} weight="bold" /> {tr('newPost')}</button>
        </section>

        <section className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-5" aria-label={tr('statsTotal')}>
          {[[tr('statsTotal'), stats.total], [tr('statsIdeas'), stats.ideas], [tr('statsDraft'), stats.drafts], [tr('statsScheduled'), stats.scheduled], [tr('statsPublished'), stats.published]].map(([label, value]) => (
            <div key={label} className="rounded-2xl border border-neutral-200 bg-white p-4">
              <p className="text-2xl font-semibold leading-8">{value}</p>
              <p className="text-sm font-medium text-neutral-500">{label}</p>
            </div>
          ))}
        </section>

        <section className="mt-8 flex flex-wrap items-center gap-3" aria-label={tr('filter')}>
          <div className="relative min-w-0 flex-1">
            <MagnifyingGlass size={18} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-neutral-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={tr('searchPlaceholder')} aria-label={tr('searchPlaceholder')} className="w-full rounded-xl border border-neutral-300 bg-white py-2 pe-3 ps-10 text-base" />
          </div>
          <select value={platform} onChange={(e) => setPlatform(e.target.value)} aria-label={tr('platform')} className="rounded-xl border border-neutral-300 bg-white px-3 py-2 text-sm font-medium">
            <option value="all">{tr('allPlatforms')}</option>
            {PLATFORMS.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
          <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label={tr('status')} className="rounded-xl border border-neutral-300 bg-white px-3 py-2 text-sm font-medium">
            <option value="all">{tr('allStatuses')}</option>
            {STATUSES.map((s) => <option key={s} value={s}>{tr(s)}</option>)}
          </select>
          {(search || platform !== 'all' || status !== 'all') && (
            <button type="button" onClick={() => { setSearch(''); setPlatform('all'); setStatus('all') }} className="rounded-xl border border-neutral-300 bg-white px-3 py-2 text-sm font-semibold">{tr('clearFilters')}</button>
          )}
        </section>
        {notice && <p className="mt-4 text-sm font-medium text-green-700">{notice}</p>}

        <div className="mt-8 grid gap-8 lg:grid-cols-2">
          <section className="rounded-2xl border border-neutral-200 bg-white p-4 sm:p-6" aria-label={tr('calendar')}>
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold leading-7">{monthName}</h2>
              <div className="flex gap-2">
                <button type="button" onClick={() => shiftMonth(-1)} aria-label={tr('prevMonth')} className="rounded-lg border border-neutral-300 p-2 duration-300 hover:bg-neutral-100"><CaretLeft size={18} /></button>
                <button type="button" onClick={() => shiftMonth(1)} aria-label={tr('nextMonth')} className="rounded-lg border border-neutral-300 p-2 duration-300 hover:bg-neutral-100"><CaretRight size={18} /></button>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-7 gap-2 text-center text-xs font-semibold text-neutral-500">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => <span key={d}>{d}</span>)}
            </div>
            <div className="mt-2 grid grid-cols-7 gap-2">
              {days.map((d, i) => {
                if (d === null) return <span key={`e-${i}`} />
                const dateStr = iso(new Date(month.y, month.m, d))
                const n = countOn(d)
                const active = selectedDay === dateStr
                return (
                  <button key={dateStr} type="button" onClick={() => setSelectedDay(dateStr)} aria-pressed={active} className={`flex min-h-12 flex-col items-center justify-center rounded-xl border px-1 py-2 text-sm font-semibold duration-300 ${active ? 'border-[#0F766E] bg-[#0F766E] text-white' : 'border-neutral-200 bg-white hover:bg-neutral-50'}`}>
                    {d}
                    {n > 0 && <span className={`mt-1 rounded-full px-2 text-xs ${active ? 'bg-white/25 text-white' : 'bg-teal-100 text-teal-800'}`}>{n}</span>}
                  </button>
                )
              })}
            </div>
            <p className="mt-4 text-sm text-neutral-500">{tr('date')}: {selectedDay}</p>
          </section>

          <section className="rounded-2xl border border-neutral-200 bg-white p-4 sm:p-6" aria-label={tr('content')}>
            <h2 className="text-xl font-semibold leading-7">{tr('content')}</h2>
            {dayPosts.length === 0 ? (
              <div className="mt-4 rounded-xl bg-neutral-50 p-8 text-center">
                <CalendarBlank size={32} className="mx-auto text-neutral-400" />
                <p className="mt-4 text-base font-medium text-neutral-600">{filtered.length === 0 ? tr('emptyTitle') : tr('noPostsDay')}</p>
                <p className="mt-2 text-sm text-neutral-500">{tr('emptyBody')}</p>
                <button type="button" onClick={openNew} className="mt-4 rounded-xl bg-[#0F766E] px-3 py-2 text-sm font-semibold text-white">{tr('addPost')}</button>
              </div>
            ) : (
              <ul className="mt-4 space-y-3">
                {dayPosts.map((p) => (
                  <li key={p.id} className="rounded-xl border border-neutral-200 p-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-base font-semibold leading-6">{p.title}</p>
                        <p className="mt-1 text-sm leading-5 text-neutral-600">{p.caption}</p>
                        <p className="mt-2 text-xs text-neutral-500">{p.platform} · {p.date}</p>
                      </div>
                      <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(p.status)}`}>{tr(p.status)}</span>
                    </div>
                    <div className="mt-3 flex gap-2">
                      <button type="button" onClick={() => openEdit(p)} className="flex items-center gap-1 rounded-lg bg-neutral-100 px-3 py-2 text-sm font-semibold"><PencilSimple size={16} /> {tr('edit')}</button>
                      {confirmDelete === p.id ? (
                        <>
                          <button type="button" onClick={() => { setPosts((ps) => ps.filter((x) => x.id !== p.id)); setConfirmDelete(null) }} className="rounded-lg bg-red-700 px-3 py-2 text-sm font-semibold text-white">{tr('deleteConfirm')}</button>
                          <button type="button" onClick={() => setConfirmDelete(null)} className="rounded-lg border border-neutral-300 px-3 py-2 text-sm font-semibold">{tr('cancel')}</button>
                        </>
                      ) : (
                        <button type="button" onClick={() => setConfirmDelete(p.id)} aria-label={tr('delete')} className="flex items-center gap-1 rounded-lg border border-neutral-300 px-3 py-2 text-sm font-semibold text-red-700"><Trash size={16} /> {tr('delete')}</button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
            {filtered.length > 0 && dayPosts.length === 0 && (
              <p className="mt-4 text-sm text-neutral-500">{tr('emptySearchBody')}</p>
            )}
          </section>
        </div>
      </main>

      <footer className="border-t border-neutral-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-6 sm:px-6">
          <p className="text-xs text-neutral-500">{tr('footerNote')}</p>
          <div className="flex gap-4">
            <button type="button" onClick={() => setLegal('privacy')} className="text-sm font-medium text-neutral-600 underline">{tr('privacy')}</button>
            <button type="button" onClick={() => setLegal('terms')} className="text-sm font-medium text-neutral-600 underline">{tr('terms')}</button>
          </div>
        </div>
      </footer>

      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 sm:items-center" role="dialog" aria-modal="true" aria-label={editing ? tr('editPost') : tr('newPost')}>
          <div className="w-full max-w-lg rounded-2xl bg-white p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">{editing ? tr('editPost') : tr('newPost')}</h2>
              <button type="button" onClick={() => setFormOpen(false)} aria-label={tr('close')} className="rounded-lg p-2 hover:bg-neutral-100"><X size={18} /></button>
            </div>
            <div className="mt-4 space-y-4">
              <div>
                <label htmlFor="cp-title" className="text-sm font-medium">{tr('title')}</label>
                <input id="cp-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder={tr('titlePlaceholder')} className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-base" />
                {error && <p className="mt-1 text-sm text-red-700">{error}</p>}
              </div>
              <div>
                <label htmlFor="cp-caption" className="text-sm font-medium">{tr('caption')}</label>
                <textarea id="cp-caption" value={caption} onChange={(e) => setCaption(e.target.value)} rows={3} placeholder={tr('captionPlaceholder')} className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-base" />
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label htmlFor="cp-platform" className="text-sm font-medium">{tr('platform')}</label>
                  <select id="cp-platform" value={fPlatform} onChange={(e) => setFPlatform(e.target.value)} className="mt-1 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-base">
                    {PLATFORMS.map((p) => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="cp-status" className="text-sm font-medium">{tr('status')}</label>
                  <select id="cp-status" value={fStatus} onChange={(e) => setFStatus(e.target.value as Status)} className="mt-1 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-base">
                    {STATUSES.map((s) => <option key={s} value={s}>{tr(s)}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="cp-date" className="text-sm font-medium">{tr('date')}</label>
                  <input id="cp-date" type="date" value={fDate} onChange={(e) => setFDate(e.target.value)} className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-base" />
                </div>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={savePost} className="flex-1 rounded-xl bg-[#0F766E] px-3 py-2 text-base font-semibold text-white">{editing ? tr('save') : tr('create')}</button>
                <button type="button" onClick={() => setFormOpen(false)} className="rounded-xl border border-neutral-300 px-3 py-2 text-base font-semibold">{tr('cancel')}</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {legal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-md rounded-2xl bg-white p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">{tr(legal)}</h2>
              <button type="button" onClick={() => setLegal(null)} aria-label={tr('close')} className="rounded-lg p-2 hover:bg-neutral-100"><X size={18} /></button>
            </div>
            <p className="mt-4 text-base leading-6 text-neutral-600">{tr(legal === 'privacy' ? 'privacyText' : 'termsText')}</p>
          </div>
        </div>
      )}
    </div>
  )
}

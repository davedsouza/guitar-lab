"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useId, useMemo, useState } from "react"
import { CLASSICS } from "@/lib/jam/classics"
import { JAM_MODULES } from "@/lib/jam/modules"
import { POPULAR_ACOUSTIC } from "@/lib/jam/songs"
import {
  CHARTS_KEY, SETLIST_KEY, makeChart, parseCharts, parseSetlist, useLocalState, type SavedChart, type SetlistItem,
} from "@/lib/jam/storage"
import { findVoicings, parseChord } from "@/lib/jam/theory"
import { inputClass } from "./ui"

interface Hit {
  key: string
  label: string
  kind: string
  detail?: string
  href?: string
  onGo?: () => void
}

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9# ]/g, " ").replace(/\s+/g, " ").trim()
const matches = (hay: string, words: string[]) => words.every(w => hay.includes(w))

export default function JamSearch() {
  const router = useRouter()
  const inputId = useId()
  const [q, setQ] = useState("")
  const [charts, setCharts] = useLocalState<SavedChart[]>(CHARTS_KEY, [], parseCharts)
  const [setlist] = useLocalState<SetlistItem[]>(SETLIST_KEY, [], parseSetlist)

  const hits = useMemo<Hit[]>(() => {
    const raw = q.trim()
    if (!raw) return []
    const words = norm(raw).split(" ").filter(Boolean)
    if (words.length === 0) return []
    const out: Hit[] = []

    const parsed = parseChord(raw)
    if (parsed && findVoicings(raw)) {
      out.push({ key: "chord", label: `Show the ${raw} chord`, kind: "Chord", detail: "Diagram, tab and other shapes", href: `/jam/chords?c=${encodeURIComponent(raw)}` })
    }
    for (const m of JAM_MODULES) {
      if (matches(norm(`${m.title} ${m.sub} ${m.keywords}`), words)) out.push({ key: m.href, label: m.title, kind: "Tool", detail: m.sub, href: m.href })
    }
    for (const c of CLASSICS) {
      if (matches(norm(`${c.name} ${c.mood} ${c.roman.join(" ")} ${c.nash.join(" ")} classic loop`), words)) {
        out.push({ key: `c-${c.id}`, label: c.name, kind: "Classic loop", detail: c.roman.join(" "), href: `/jam/progressions?view=classics#classic-${c.id}` })
      }
    }
    for (const c of charts) {
      if (matches(norm(c.title), words)) out.push({ key: `chart-${c.id}`, label: c.title, kind: "Your chart", detail: `Key of ${c.key}`, href: `/jam/chart?id=${c.id}` })
    }
    for (const s of setlist) {
      if (matches(norm(s.title), words)) out.push({ key: `set-${s.id}`, label: s.title, kind: "Setlist", detail: `Key of ${s.key}`, href: "/jam/setlist" })
    }
    for (const s of POPULAR_ACOUSTIC) {
      if (matches(norm(`${s.title} ${s.artist}`), words)) {
        out.push({
          key: `song-${s.title}`, label: s.title, kind: "Popular song", detail: `${s.artist}. Opens a chart you can edit`,
          onGo: () => {
            const c = makeChart(s)
            setCharts(prev => [c, ...prev])
            router.push(`/jam/chart?id=${c.id}`)
          },
        })
      }
    }
    return out.slice(0, 10)
  }, [q, charts, setlist, setCharts, router])

  const row = "flex min-h-14 w-full items-center justify-between gap-3 rounded-xl bg-slate-950/60 px-4 py-2 text-left active:bg-white/15"
  const inner = (h: Hit) => (
    <>
      <span className="min-w-0">
        <span className="block truncate text-base font-bold text-white">{h.label}</span>
        {h.detail && <span className="block truncate text-xs text-purple-200">{h.detail}</span>}
      </span>
      <span className="shrink-0 rounded-full bg-amber-400/15 px-2 py-0.5 text-xs font-semibold text-amber-300">{h.kind}</span>
    </>
  )

  return (
    <div role="search" aria-label="Search Jam">
      <label htmlFor={inputId} className="sr-only">Search tools, chords, loops, songs</label>
      <input
        id={inputId}
        type="search"
        className={inputClass}
        placeholder="Search: Am7, capo, blues, Wonderwall..."
        value={q}
        onChange={e => setQ(e.target.value)}
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
      />
      {q.trim() !== "" && (
        <div className="mt-2" aria-live="polite">
          {hits.length === 0 ? (
            <p className="px-1 text-sm text-purple-200">Nothing matches that. Try a chord name, a tool, or a song.</p>
          ) : (
            <ul className="space-y-2">
              {hits.map(h => (
                <li key={h.key}>
                  {h.href ? <Link href={h.href} className={row}>{inner(h)}</Link> : <button type="button" onClick={h.onGo} className={row}>{inner(h)}</button>}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}

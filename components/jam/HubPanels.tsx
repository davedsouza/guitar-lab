"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import {
  BACKUP_LAST_KEY, BACKUP_SNOOZE_KEY, DAY, PINS_KEY, RECENT_KEY, TOUR_KEY, backupDue, parseFlag, parseStrings, parseTime,
} from "@/lib/jam/hub"
import { JAM_MODULES, JAM_MODULE_BY_HREF } from "@/lib/jam/modules"
import { downloadBackup } from "@/lib/jam/share"
import {
  CHARTS_KEY, SETLIST_KEY, parseCharts, parseSetlist, useLocalState, type SavedChart, type SetlistItem,
} from "@/lib/jam/storage"
import { Panel } from "./ui"

const STEPS = [
  { n: "1", title: "Say who is playing", text: "Use the button at the top. Bass, piano, harmonica and the number of guitars change the tips you see." },
  { n: "2", title: "Find your chords", text: "Chords, Key Finder and Chord Identifier answer \"what is this chord?\" and \"what key are we in?\"." },
  { n: "3", title: "Pick or build a progression", text: "Ideas has proven classic loops. Song Builder suggests what comes next." },
  { n: "4", title: "Play it", text: "Chart, Setlist and Tuner & Tempo keep you ready on stage. Save for offline at the bottom if signal is spotty." },
]

export function TourCard() {
  const [seen, setSeen, loaded] = useLocalState<boolean>(TOUR_KEY, false, parseFlag)
  if (!loaded || seen) return null
  return (
    <section className="rounded-2xl border border-amber-400/40 bg-amber-400/10 p-4" aria-label="Quick tour">
      <h2 className="text-lg font-bold text-amber-200">New here? Four steps</h2>
      <ol className="mt-3 space-y-3">
        {STEPS.map(s => (
          <li key={s.n} className="flex gap-3">
            <span aria-hidden className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-400 text-base font-black text-slate-950">{s.n}</span>
            <span className="text-sm leading-relaxed text-white/90"><span className="font-bold text-white">{s.title}.</span> {s.text}</span>
          </li>
        ))}
      </ol>
      <button
        type="button"
        onClick={() => setSeen(true)}
        className="mt-4 min-h-12 w-full rounded-xl bg-amber-400 px-4 text-base font-bold text-slate-950 active:bg-amber-300"
      >
        Got it
      </button>
    </section>
  )
}

export function TourAgain() {
  const [, setSeen] = useLocalState<boolean>(TOUR_KEY, false, parseFlag)
  return (
    <button
      type="button"
      onClick={() => { setSeen(false); window.scrollTo({ top: 0 }) }}
      className="min-h-12 rounded-xl border border-white/20 bg-white/10 px-4 text-base font-semibold text-white active:bg-white/20"
    >
      Show the quick tour again
    </button>
  )
}

export function BackupReminder() {
  const [charts] = useLocalState<SavedChart[]>(CHARTS_KEY, [], parseCharts)
  const [setlist] = useLocalState<SetlistItem[]>(SETLIST_KEY, [], parseSetlist)
  const [last] = useLocalState<number | null>(BACKUP_LAST_KEY, null, parseTime)
  const [snooze, setSnooze] = useLocalState<number | null>(BACKUP_SNOOZE_KEY, null, parseTime)
  const [stamp] = useState(() => Date.now())
  if (!backupDue(charts.length + setlist.length > 0, last, snooze, stamp)) return null
  return (
    <section className="rounded-2xl border border-amber-400/40 bg-amber-400/10 p-4" aria-label="Backup reminder">
      <h2 className="text-base font-bold text-amber-200">{last === null ? "Your songs are only on this phone" : "Time for a fresh backup"}</h2>
      <p className="mt-1 text-sm text-white/90">
        {last === null
          ? "You have charts or a setlist saved here and no backup yet. If the phone is lost or reset, they go with it."
          : `Your last backup was ${Math.floor((stamp - last) / DAY)} days ago. Save a new one so recent changes are safe.`}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={downloadBackup} className="min-h-12 rounded-xl bg-amber-400 px-4 text-base font-bold text-slate-950 active:bg-amber-300">
          Save a backup now
        </button>
        <button type="button" onClick={() => setSnooze(stamp + 3 * DAY)} className="min-h-12 rounded-xl border border-white/25 bg-white/10 px-4 text-base font-semibold text-white active:bg-white/20">
          Remind me in 3 days
        </button>
      </div>
    </section>
  )
}

export function ResumePanel() {
  const [recent] = useLocalState<string[]>(RECENT_KEY, [], parseStrings)
  const [charts] = useLocalState<SavedChart[]>(CHARTS_KEY, [], parseCharts)
  const tools = recent.map(h => JAM_MODULE_BY_HREF[h]).filter(Boolean).slice(0, 4)
  const latest = useMemo(() => [...charts].sort((a, b) => b.updated - a.updated).slice(0, 3), [charts])
  if (tools.length === 0 && latest.length === 0) return null
  const link = "flex min-h-12 items-center rounded-xl border border-white/20 bg-white/10 px-3 text-base font-semibold text-white active:bg-white/20"
  return (
    <Panel title="Pick up where you left off">
      {tools.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {tools.map(t => <Link key={t.href} href={t.href} className={link}>{t.title}</Link>)}
        </div>
      )}
      {latest.length > 0 && (
        <>
          <p className="mb-2 mt-3 text-xs font-bold uppercase tracking-wider text-purple-300">Recent charts</p>
          <ul className="space-y-2">
            {latest.map(c => (
              <li key={c.id}>
                <Link href={`/jam/chart?id=${c.id}`} className="flex min-h-12 items-center justify-between gap-3 rounded-xl bg-slate-950/60 px-4 py-2 active:bg-white/15">
                  <span className="min-w-0 truncate text-base font-bold">{c.title}</span>
                  <span className="shrink-0 text-sm font-semibold text-amber-300">{c.key}</span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </Panel>
  )
}

export function usePins() {
  return useLocalState<string[]>(PINS_KEY, [], parseStrings)
}

export function ToolGuide() {
  return (
    <details className="group rounded-2xl border border-white/15 bg-white/[0.06]">
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-4 py-2 [&::-webkit-details-marker]:hidden">
        <span className="min-w-0">
          <span className="block text-xs font-bold uppercase tracking-wider text-purple-300">What each tool is for</span>
          <span className="block text-sm text-purple-200">What it does and when you would use it</span>
        </span>
        <span aria-hidden className="shrink-0 text-xl text-purple-300 transition-transform group-open:rotate-90">›</span>
      </summary>
      <ul className="space-y-2 px-4 pb-4">
        {JAM_MODULES.map(m => (
          <li key={m.href} className="rounded-xl bg-slate-950/60">
            <details className="group/tool">
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 py-2 [&::-webkit-details-marker]:hidden">
                <span className="min-w-0">
                  <span className="block text-base font-bold">{m.title}</span>
                  <span className="block text-xs text-purple-200">{m.sub}</span>
                </span>
                <span aria-hidden className="shrink-0 text-xl text-purple-300 transition-transform group-open/tool:rotate-90">›</span>
              </summary>
              <div className="space-y-2 px-4 pb-4 text-sm leading-relaxed text-white/90">
                <p>{m.what}</p>
                <p><span className="font-bold text-amber-300">Why use it:</span> {m.why}</p>
                <p><span className="font-bold text-amber-300">Reach for it when:</span> {m.when}</p>
                <Link href={m.href} className="inline-flex min-h-12 items-center font-semibold text-amber-300 underline underline-offset-2">Open {m.title}</Link>
              </div>
            </details>
          </li>
        ))}
      </ul>
    </details>
  )
}

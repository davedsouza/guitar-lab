"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useMemo, useState } from "react"
import { useBand } from "./BandContext"
import { ChordTap } from "./ChordSheet"
import ClassicShapes from "./ClassicShapes"
import { BigButton, Chip } from "./ui"
import {
  CLASSIC_BY_ID, classicChordNames, recommendClassics, songsUsing, supportFor, type Classic, type ClassicPart,
} from "@/lib/jam/classics"
import { chartLink } from "@/lib/jam/back"
import { chordsToChartBody } from "@/lib/jam/charts"
import type { GenreId } from "@/lib/jam/genres"
import { makeChart, prependChart } from "@/lib/jam/storage"
import { fromNashville, keyLabel, noteName, prefersFlats, type KeyRef } from "@/lib/jam/theory"

const PARTS: { id: ClassicPart | "any"; label: string }[] = [
  { id: "any", label: "Any part" },
  { id: "verse", label: "Verse" },
  { id: "chorus", label: "Chorus" },
  { id: "bridge", label: "Bridge" },
  { id: "riff", label: "Riff" },
]

function Card({ c, keyRef, both, onChart }: { c: Classic; keyRef: KeyRef; both?: boolean; onChart: (c: Classic, chords: string[]) => void }) {
  const { band } = useBand()
  const [open, setOpen] = useState(false)
  const flats = prefersFlats({ root: keyRef.root, minor: false })
  const names = classicChordNames(c, keyRef)
  const support = supportFor(c, keyRef)
  const songs = songsUsing(c.id)
  const hasSupport = band.bass || band.piano || band.harmonica
  const id = `classic-${c.id}`

  return (
    <li id={id} className="rounded-2xl border border-white/15 bg-white/[0.06] p-4">
      <div className="flex items-start justify-between gap-2">
        <h2 className="text-lg font-bold leading-tight">
          {c.name}
          {both && <span className="ml-2 inline-block rounded-md bg-amber-400 px-1.5 py-0.5 align-middle text-[11px] font-bold uppercase tracking-wide text-slate-950">Fits both</span>}
        </h2>
        <span className="shrink-0 rounded-lg bg-white/10 px-2 py-1 text-xs font-semibold text-purple-200">{noteName(keyRef.root, flats)} major</span>
      </div>
      <p className="mt-2 text-sm font-black tracking-wide text-amber-300">{c.roman.join("  ")}</p>
      <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
        {names.map((n, i) => (
          <ChordTap key={i} chord={n} className="-mx-1 min-h-12 rounded-lg px-1 text-xl font-bold">{n}</ChordTap>
        ))}
      </div>
      <p className="mt-1 text-xs font-semibold text-purple-200">{c.mood} · {c.feel} · {c.bpm[0]}-{c.bpm[1]} bpm</p>
      <p className="mt-2 text-sm leading-relaxed text-white/85">{c.summary}</p>
      {songs.length > 0 && (
        <p className="mt-2 text-sm text-purple-200">
          <span className="font-semibold text-white">In your song library:</span>{" "}
          {songs.map(s => `${s.title} (${s.key})`).join(", ")}
        </p>
      )}
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(o => !o)}
        className="mt-3 min-h-12 w-full rounded-xl border border-purple-300/50 bg-purple-400/15 px-3 text-base font-bold text-purple-100 active:bg-purple-400/30"
      >
        {open ? "Close shapes and tips" : "Shapes, positions and who plays what"}
      </button>
      {open && (
        <div className="mt-2 space-y-4">
          <ClassicShapes classic={c} keyRoot={keyRef.root} />
          <div className="space-y-2 text-sm leading-relaxed text-white/85">
            <h3 className="text-xs font-bold uppercase tracking-wider text-purple-300">Why it works</h3>
            <p>{c.why}</p>
            <h3 className="pt-1 text-xs font-bold uppercase tracking-wider text-purple-300">Lead guitar</h3>
            <p>{c.lead}</p>
            <p>{support.lead}</p>
            {hasSupport && <h3 className="pt-1 text-xs font-bold uppercase tracking-wider text-purple-300">The rest of the band</h3>}
            {band.bass && <p><span className="font-bold text-amber-300">Bass:</span> {support.bass}</p>}
            {band.piano && <p><span className="font-bold text-amber-300">Piano:</span> {support.piano}</p>}
            {band.harmonica && <p><span className="font-bold text-amber-300">Harmonica:</span> {support.harmonica}</p>}
            {!hasSupport && <p className="text-xs text-white/60">Add bass, piano or harmonica with the button at the top to see their parts.</p>}
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-purple-300">Ways to change it</h3>
            <ul className="mt-2 space-y-2">
              {c.variations.map(v => {
                const chords = v.chords.map(t => fromNashville(t, keyRef.root, flats))
                return (
                  <li key={v.label} className="rounded-xl bg-white/[0.06] p-3">
                    <p className="text-sm font-bold text-white">{v.label}</p>
                    <div className="flex flex-wrap gap-x-3">
                      {chords.map((n, i) => <ChordTap key={i} chord={n} className="-mx-1 min-h-10 px-1 text-base font-semibold text-amber-200">{n}</ChordTap>)}
                    </div>
                    <p className="text-sm text-white/80">{v.note}</p>
                    <button
                      type="button"
                      onClick={() => onChart(c, chords)}
                      className="mt-1 min-h-10 rounded-lg px-1 text-sm font-semibold text-purple-200 underline underline-offset-2"
                    >
                      Send this to Chart
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-purple-300">Pairs well with</h3>
            <p className="mt-1 text-sm text-white/85">
              Try it against{" "}
              {c.pairs.map((p, i) => (
                <span key={p}>
                  {i > 0 && " or "}
                  <a href={`#classic-${p}`} className="font-semibold text-amber-300 underline underline-offset-2">{CLASSIC_BY_ID[p].name} ({CLASSIC_BY_ID[p].roman.join("-")})</a>
                </span>
              ))}{" "}
              for the next section. Changing the loop is the easiest way to make a chorus feel different from the verse.
            </p>
          </div>
        </div>
      )}
      <BigButton tone="ghost" className="mt-3 min-h-12 w-full text-base" onClick={() => onChart(c, names)}>Send to Chart</BigButton>
    </li>
  )
}

export default function ClassicsList({ keyRef, genres }: { keyRef: KeyRef; genres: GenreId[] }) {
  const router = useRouter()
  const [part, setPart] = useState<ClassicPart | "any">("any")

  const list = useMemo(
    () => recommendClassics({ genre: genres, part: part === "any" ? undefined : part }),
    [genres, part]
  )

  function sendToChart(c: Classic, chords: string[]) {
    const k: KeyRef = { root: keyRef.root, minor: false }
    const chart = makeChart({
      title: `${c.name} (${c.roman.join("-")})`,
      key: keyLabel(k),
      genre: c.genres[0],
      body: chordsToChartBody(chords),
    })
    prependChart(chart)
    router.push(chartLink(chart.id, `#classic-${c.id}`))
  }

  return (
    <div className="space-y-4">
      <p className="text-sm leading-relaxed text-purple-200">
        Nine chord loops that show up in thousands of songs, best fits for your style first.{genres.length > 1 && " Loops that suit both styles are marked."} Each one has real shapes at five places on the neck, so two guitars never have to play the same thing.
      </p>
      <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1" role="group" aria-label="Song part">
        {PARTS.map(p => <Chip key={p.id} active={part === p.id} onClick={() => setPart(p.id)} className="shrink-0">{p.label}</Chip>)}
      </div>
      <ul className="space-y-3">
        {list.map(c => <Card key={`${c.id}-${keyRef.root}`} c={c} keyRef={keyRef} both={genres.length > 1 && genres.every(g => c.genres.includes(g))} onChart={sendToChart} />)}
      </ul>
      <p className="text-sm text-purple-200">
        Not sure which one a song uses? Type its chords into the <Link href="/jam/builder" className="font-semibold text-amber-300 underline underline-offset-2">Song Builder</Link> and it will tell you.
      </p>
    </div>
  )
}

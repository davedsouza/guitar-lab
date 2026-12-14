"use client"

import { useRouter, useSearchParams } from "next/navigation"
import { Suspense, useEffect, useState } from "react"
import BandGuidance from "@/components/jam/BandGuidance"
import ClassicsList from "@/components/jam/ClassicsList"
import ChordLab, { applySwaps, type Swaps } from "@/components/jam/ChordLab"
import { ChordTap } from "@/components/jam/ChordSheet"
import PlayBar from "@/components/jam/PlayBar"
import KeyPicker from "@/components/jam/KeyPicker"
import { BigButton, Chip, NextSteps, Panel } from "@/components/jam/ui"
import { GENRES, type GenreId, type JamProgression } from "@/lib/jam/genres"
import { chartLink } from "@/lib/jam/back"
import { GROOVE, blendView, dressChords, genreLabel, type Recipe } from "@/lib/jam/blend"
import { chordsToChartBody, progressionChords, progressionKeyLabel } from "@/lib/jam/charts"
import { makeChart, prependChart, useLocalState, useRememberedKey } from "@/lib/jam/storage"
import { noteName, prefersFlats, type KeyRef } from "@/lib/jam/theory"

function Card({
  p, keyRef, genre, badge, dressIn, onChart,
}: { p: Recipe | JamProgression; keyRef: KeyRef; genre: GenreId; badge?: string; dressIn?: GenreId; onChart: (chords: string[]) => void }) {
  const written = progressionChords(p, keyRef)
  const [swaps, setSwaps] = useState<Swaps>({})
  const [open, setOpen] = useState(false)
  const [now, setNow] = useState<number | null>(null)
  const chords = applySwaps(written, swaps)
  const effective: KeyRef = { root: keyRef.root, minor: p.minor ?? keyRef.minor }
  const dressSwaps = dressIn ? dressChords(written, dressIn, effective) : {}
  const canDress = Object.keys(dressSwaps).length > 0
  const dressed = canDress && Object.entries(dressSwaps).every(([k, v]) => swaps[k] === v)
  const why = "why" in p ? p.why : undefined
  return (
    <li className="rounded-2xl border border-white/15 bg-white/[0.06] p-4">
      <div className="flex items-start justify-between gap-2">
        <h2 className="text-lg font-bold leading-tight">
          {p.name}
          {badge && <span className={`ml-2 inline-block rounded-md px-1.5 py-0.5 align-middle text-[11px] font-bold uppercase tracking-wide ${badge === "Blend" ? "bg-amber-400 text-slate-950" : "bg-white/15 text-purple-100"}`}>{badge}</span>}
        </h2>
        <span className="shrink-0 rounded-lg bg-white/10 px-2 py-1 text-xs font-semibold text-purple-200">{progressionKeyLabel(p, keyRef)}</span>
      </div>
      <p className="mt-2 text-sm font-black tracking-wide text-amber-300">{p.chords.join("  ")}</p>
      <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
        {chords.map((c, i) => (
          <ChordTap
            key={i}
            chord={c}
            className={`-mx-1 min-h-12 rounded-lg px-1 text-xl font-bold ${now === i ? "bg-amber-400 text-slate-950" : c !== written[i] ? "text-amber-300" : ""}`}
          >
            {c}
          </ChordTap>
        ))}
      </div>
      <p className="mt-2 text-xs font-semibold text-purple-200">{p.feel} · {p.bpm[0]}-{p.bpm[1]} bpm{p.example ? ` · like ${p.example}` : ""}</p>
      <p className="mt-2 text-sm leading-relaxed text-white/85">{p.note}</p>
      {why && <p className="mt-1 text-sm leading-relaxed text-white/85">{why}</p>}
      {dressIn && canDress && (
        <button
          type="button"
          aria-pressed={dressed}
          onClick={() => setSwaps(dressed ? {} : dressSwaps)}
          className={`mt-3 min-h-12 w-full rounded-xl border px-3 text-base font-bold active:scale-[0.98] ${dressed ? "border-amber-400 bg-amber-400 text-slate-950" : "border-amber-300/60 bg-amber-300/10 text-amber-200"}`}
        >
          {dressed ? `Dressed in ${genreLabel(dressIn)} (tap to undo)` : `Dress it in ${genreLabel(dressIn)}`}
        </button>
      )}
      {dressed && dressIn && <p className="mt-2 text-sm leading-relaxed text-white/85"><span className="font-bold text-amber-300">{genreLabel(dressIn)} groove:</span> {GROOVE[dressIn]}</p>}
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(o => !o)}
        className="mt-3 min-h-12 w-full rounded-xl border border-purple-300/50 bg-purple-400/15 px-3 text-base font-bold text-purple-100 active:bg-purple-400/30"
      >
        {open ? "Close play and try" : "Play it and try changes"}
      </button>
      {open && (
        <div className="mt-3">
          <PlayBar chords={chords} original={written} defaultBpm={Math.round((p.bpm[0] + p.bpm[1]) / 2)} onStep={setNow} />
          <ChordLab written={written} swaps={swaps} setSwaps={u => setSwaps(u)} genre={genre} keyRef={effective} title={`${p.name} (my version)`} />
        </div>
      )}
      <BigButton tone="ghost" className="mt-3 min-h-12 w-full text-base" onClick={() => onChart(chords)}>Send to Chart</BigButton>
    </li>
  )
}

type View = "classics" | "style"
const parseView = (raw: unknown): View | null => (raw === "classics" || raw === "style" ? raw : null)

const GENRE_IDS = GENRES.map(g => g.id)
const parseGenres = (raw: unknown): GenreId[] | null => {
  if (!Array.isArray(raw) || raw.length < 1 || raw.length > 2) return null
  const ids = raw.filter((g): g is GenreId => GENRE_IDS.includes(g as GenreId))
  return ids.length === raw.length && new Set(ids).size === ids.length ? ids : null
}

export default function ProgressionIdeas() {
  return (
    <Suspense fallback={null}>
      <IdeasInner />
    </Suspense>
  )
}

function IdeasInner() {
  const router = useRouter()
  const params = useSearchParams()
  const [storedView, setStoredView] = useLocalState<View>("jam.ideas.view.v1", "classics", parseView)
  const view = parseView(params.get("view")) ?? storedView
  const [genres, setGenres] = useLocalState<GenreId[]>("jam.ideas.genres.v1", ["pop"], parseGenres)
  const [key, setKey] = useRememberedKey({ root: 7, minor: false }, false)
  const [order, setOrder] = useState(0)

  const genre = genres[0]
  const info = GENRES.find(g => g.id === genre)!
  const second = genres[1]
  const blend = second ? blendView(genre, second) : null
  const items: { p: Recipe | JamProgression; from: GenreId | "blend"; dressIn?: GenreId }[] =
    blend ? blend.items : info.progressions.map(p => ({ p, from: genre }))
  const rot = order % items.length
  // Shuffle by rotating the list so each press shows a different first card
  const shown = [...items.slice(rot), ...items.slice(0, rot)]

  function toggleGenre(id: GenreId) {
    setOrder(0)
    if (genres.includes(id)) {
      if (genres.length > 1) setGenres(genres.filter(g => g !== id))
    } else {
      setGenres(genres.length < 2 ? [...genres, id] : [genres[1], id])
    }
  }

  useEffect(() => {
    const hash = window.location.hash
    if (view !== "classics" || !hash.startsWith("#classic-")) return
    document.getElementById(hash.slice(1))?.scrollIntoView({ block: "start" })
  }, [view])

  function pickView(v: View) {
    setStoredView(v)
    if (params.get("view")) router.replace("/jam/progressions", { scroll: false })
  }

  function sendToChart(p: JamProgression, from: GenreId | "blend", chords: string[]) {
    const effective: KeyRef = { root: key.root, minor: p.minor ?? key.minor }
    const keyName = noteName(effective.root, prefersFlats(effective)) + (effective.minor ? "m" : "")
    const chart = makeChart({
      title: `${p.name} (${from === "blend" && blend ? blend.label : genreLabel(from === "blend" ? genre : from)})`,
      key: keyName,
      genre: from === "blend" ? genre : from,
      body: chordsToChartBody(chords),
    })
    prependChart(chart)
    router.push(chartLink(chart.id))
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2" role="group" aria-label="What to look at">
        <Chip active={view === "classics"} onClick={() => pickView("classics")}>Classic loops</Chip>
        <Chip active={view === "style"} onClick={() => pickView("style")}>Ideas by style</Chip>
      </div>
      <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1" role="group" aria-label="Genre (pick one or two)">
        {GENRES.map(g => (
          <Chip key={g.id} active={genres.includes(g.id)} onClick={() => toggleGenre(g.id)} className="shrink-0">{g.label}</Chip>
        ))}
      </div>
      {blend ? (
        <div className="rounded-2xl border border-amber-300/40 bg-amber-300/10 p-3">
          <p className="text-sm font-bold text-amber-200">Blend: {blend.label}</p>
          <p className="mt-1 text-sm leading-relaxed text-white/90">{blend.blurb}</p>
          {genres.map(g => (
            <p key={g} className="mt-2 text-sm leading-relaxed text-white/85"><span className="font-bold text-amber-300">{genreLabel(g)} groove:</span> {GROOVE[g]}</p>
          ))}
          <p className="mt-2 text-xs text-white/60">Tap a chip again to drop a style. Tap a third style and it replaces the older pick.</p>
        </div>
      ) : (
        <>
          <p className="text-sm leading-relaxed text-purple-200">{info.blurb}</p>
          <p className="text-xs text-white/60">Want a mix? Tap a second style to blend the two.</p>
        </>
      )}

      <Panel>
        <KeyPicker value={key} onChange={setKey} label="Play in" allowMinor={false} />
      </Panel>

      {view === "classics" ? (
        <ClassicsList keyRef={key} genres={genres} />
      ) : (
        <>
          <BigButton className="w-full" onClick={() => setOrder(o => o + 1 + Math.floor(Math.random() * Math.max(1, items.length - 1)))}>
            Shuffle
          </BigButton>

          <p className="text-sm text-purple-200">Tap any chord to see how to play it. Open &quot;Play it and try changes&quot; on a card to hear it and swap chords.</p>

          <ul className="space-y-3">
            {shown.map(({ p, from, dressIn }) => (
              <Card
                key={`${from}-${p.name}-${key.root}`}
                p={p}
                keyRef={key}
                genre={from === "blend" ? genre : from}
                badge={from === "blend" ? "Blend" : blend ? genreLabel(from) : undefined}
                dressIn={dressIn}
                onChart={c => sendToChart(p, from, c)}
              />
            ))}
          </ul>

          {genres.map((g, gi) => (
            <BandGuidance
              key={g}
              genre={g}
              title={`${genreLabel(g)}: who plays what`}
              defaultOpen={gi === 0}
              progressions={shown.map(({ p }) => ({ label: p.name, chords: progressionChords(p, key), key: { root: key.root, minor: p.minor ?? key.minor } }))}
            />
          ))}
        </>
      )}
      <NextSteps items={[{ href: "/jam/builder", label: "Song Builder" }, { href: "/jam/chart", label: "Chart" }, { href: "/jam/scales", label: "Scales" }, { href: "/jam/solo", label: "Solo over these" }]} />
    </div>
  )
}

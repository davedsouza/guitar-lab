"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useMemo } from "react"
import { CLASSIC_BY_ID, detectClassics, songsUsing } from "@/lib/jam/classics"
import { useRememberedKey } from "@/lib/jam/storage"

/** Tells the player when a chord list is one of the classic loops, and what to try with it. */
export default function ClassicHint({ chords, label }: { chords: string[]; label?: string }) {
  const router = useRouter()
  const [, setKey] = useRememberedKey({ root: 7, minor: false }, false)
  const match = useMemo(() => detectClassics(chords)[0] ?? null, [chords])
  if (!match) return null
  const { classic, keyName, rotation, startsOn } = match
  const songs = songsUsing(classic.id).filter(s => s.key !== undefined).slice(0, 2)
  const pairs = classic.pairs.map(p => CLASSIC_BY_ID[p])

  function open() {
    setKey({ root: match!.key, minor: false })
    router.push(`/jam/progressions?view=classics#classic-${classic.id}`)
  }

  return (
    <div className="rounded-xl border border-amber-400/40 bg-amber-400/10 p-3 text-sm leading-relaxed text-amber-50">
      <p className="font-bold text-amber-200">
        {label ? `${label}: ` : ""}This is the {classic.name} ({classic.roman.join("-")}) in {keyName}
        {rotation !== 0 ? `, starting on the ${startsOn}` : ""}.
      </p>
      <p className="mt-1">{classic.mood}. {classic.summary}</p>
      {songs.length > 0 && <p className="mt-1">Same loop as {songs.map(s => s.title).join(" and ")}.</p>}
      <p className="mt-1">
        For a different section, try {pairs.map((p, i) => <span key={p.id}>{i > 0 && " or "}<span className="font-semibold">{p.name}</span> ({p.roman.join("-")})</span>)}.
      </p>
      <button
        type="button"
        onClick={open}
        className="mt-2 min-h-12 rounded-xl border border-amber-300/60 bg-amber-300/20 px-4 text-base font-bold text-amber-100 active:bg-amber-300/30"
      >
        See shapes up the neck in {keyName}
      </button>
      <p className="mt-1 text-xs text-amber-100/70">
        Or browse <Link href="/jam/progressions?view=classics" className="font-semibold underline underline-offset-2">all nine</Link>.
      </p>
    </div>
  )
}

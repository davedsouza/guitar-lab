"use client"

import { useEffect, useMemo, useState } from "react"
import ChordDiagram from "@/components/ChordDiagram"
import { assignGuitars, classicPositions, type Classic } from "@/lib/jam/classics"
import { PLAYBACK_STYLES, playShapes, stopProgression, type PlaybackStyle } from "@/lib/jam/playback"
import { useLocalState } from "@/lib/jam/storage"
import { useBand } from "./BandContext"
import { Chip } from "./ui"

const parseStyle = (raw: unknown): PlaybackStyle | null =>
  raw === "hold" || raw === "strum" || raw === "arp" ? raw : null
const parseBpm = (raw: unknown): number | null =>
  typeof raw === "number" && raw >= 40 && raw <= 200 ? raw : null

export default function ClassicShapes({ classic, keyRoot }: { classic: Classic; keyRoot: number }) {
  const { band } = useBand()
  const [set, setSet] = useState<0 | 1>(0)
  const [pick, setPick] = useState(0)
  const [now, setNow] = useState<number | null>(null)
  const [playing, setPlaying] = useState(false)
  const [style, setStyle] = useLocalState<PlaybackStyle>("jam.play.style.v1", "strum", parseStyle)
  const [bpm, setBpm] = useLocalState<number>("jam.play.bpm.v1", Math.round((classic.bpm[0] + classic.bpm[1]) / 2), parseBpm)
  useEffect(() => () => stopProgression(), [])

  const positions = useMemo(() => classicPositions(classic, keyRoot, set), [classic, keyRoot, set])
  const assigned = useMemo(() => assignGuitars(classic, keyRoot, band.guitars), [classic, keyRoot, band.guitars])
  const safe = Math.min(pick, Math.max(0, positions.length - 1))
  const position = positions[safe]

  function toggle() {
    if (playing) { stopProgression(); return }
    if (!position) return
    setPlaying(true)
    playShapes(position.chords.map(c => c.fingers), {
      bpm, style, loop: true,
      onStep: setNow,
      onEnd: () => { setPlaying(false); setNow(null) },
    })
  }

  function changeSet(next: 0 | 1) {
    stopProgression()
    setSet(next)
    setPick(0)
  }

  function changePos(i: number) {
    stopProgression()
    setPick(i)
  }

  return (
    <div className="mt-3 space-y-3">
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Kind of shapes">
        <Chip active={set === 0} onClick={() => changeSet(0)} className="min-h-10 text-sm">Everyday shapes</Chip>
        <Chip active={set === 1} onClick={() => changeSet(1)} className="min-h-10 text-sm">Fuller and sus shapes</Chip>
      </div>
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Where on the neck">
        {positions.map((p, i) => (
          <Chip key={`${set}-${p.index}`} active={i === safe} onClick={() => changePos(i)} className="min-h-10 text-sm">{p.label}</Chip>
        ))}
      </div>

      {position ? (
        <>
          <div className="grid grid-cols-2 justify-items-center gap-3 min-[560px]:grid-cols-4">
            {position.chords.map((c, i) => (
              <div key={i} className={`rounded-xl p-1 ${now === i ? "bg-amber-400/25 ring-2 ring-amber-400" : ""}`}>
                <ChordDiagram chordName={`${c.name}  (${c.roman})`} fingers={c.fingers} size="small" playable={false} />
              </div>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggle}
              aria-pressed={playing}
              className={`flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl px-3 text-base font-bold active:scale-[0.98] ${
                playing ? "bg-red-500/80 text-white" : "bg-amber-400 text-slate-950"
              }`}
            >
              <span aria-hidden>{playing ? "■" : "▶"}</span>
              {playing ? "Stop" : "Hear these shapes"}
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="How to play it">
            {PLAYBACK_STYLES.map(s => (
              <Chip key={s.id} active={style === s.id} onClick={() => setStyle(s.id)} className="min-h-10 text-sm">{s.label}</Chip>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor={`bpm-${classic.id}`} className="text-sm font-semibold text-purple-200">Tempo</label>
            <input
              id={`bpm-${classic.id}`}
              type="range"
              min={40}
              max={200}
              value={bpm}
              onChange={e => setBpm(parseInt(e.target.value, 10))}
              className="h-10 min-w-0 flex-1 accent-amber-400"
            />
            <span className="w-16 text-right text-sm font-bold tabular-nums text-white">{bpm} bpm</span>
          </div>
        </>
      ) : (
        <p className="text-sm text-purple-200">No shapes stored for this key.</p>
      )}

      {assigned.length > 1 && (
        <div className="rounded-xl border border-purple-300/30 bg-purple-400/10 p-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-purple-300">Where each guitar plays</h3>
          <ul className="mt-2 space-y-2 text-sm text-white/90">
            {assigned.map(a => (
              <li key={a.who}>
                <span className="font-bold text-amber-300">{a.who}:</span>{" "}
                {a.position.set === 1 ? "fuller and sus shapes" : "everyday shapes"}, {a.position.label.toLowerCase()} ({a.position.chords.map(c => c.name).join(" ")}). {a.why}
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-white/60">Tap the chips above to see any of these. Change who is playing with the button at the top of the screen.</p>
        </div>
      )}
    </div>
  )
}

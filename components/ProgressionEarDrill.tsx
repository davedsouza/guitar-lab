"use client"

import { useEffect, useState } from "react"
import { CLASSICS, classicPositions, type Classic } from "@/lib/jam/classics"
import { playShapes, stopProgression } from "@/lib/jam/playback"
import { noteName } from "@/lib/jam/theory"

const KEYS = [0, 2, 4, 7, 9, 5]

type Level = "four" | "all"

interface Round {
  classic: Classic
  key: number
  options: Classic[]
}

function shuffle<T>(xs: T[]): T[] {
  const a = [...xs]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function newRound(level: Level, previous?: string): Round {
  const pool = CLASSICS.filter(c => c.id !== previous)
  const classic = pool[Math.floor(Math.random() * pool.length)]
  const key = KEYS[Math.floor(Math.random() * KEYS.length)]
  const others = shuffle(CLASSICS.filter(c => c.id !== classic.id))
  const options = level === "all" ? CLASSICS : shuffle([classic, ...others.slice(0, 3)])
  return { classic, key, options }
}

export default function ProgressionEarDrill() {
  const [level, setLevel] = useState<Level>("four")
  const [round, setRound] = useState<Round | null>(null)
  const [picked, setPicked] = useState<string | null>(null)
  const [score, setScore] = useState({ right: 0, total: 0 })
  const [playing, setPlaying] = useState(false)
  useEffect(() => () => stopProgression(), [])

  function play(r: Round) {
    const position = classicPositions(r.classic, r.key, 0)[0]
    if (!position) return
    stopProgression()
    setPlaying(true)
    playShapes(position.chords.map(c => c.fingers), {
      bpm: 76,
      style: "strum",
      loop: true,
      onEnd: () => setPlaying(false),
    })
  }

  function next(l: Level = level) {
    const r = newRound(l, round?.classic.id)
    setRound(r)
    setPicked(null)
    play(r)
  }

  function stop() {
    stopProgression()
    setPlaying(false)
  }

  function answer(id: string) {
    if (!round || picked) return
    setPicked(id)
    setScore(s => ({ right: s.right + (id === round.classic.id ? 1 : 0), total: s.total + 1 }))
  }

  function changeLevel(l: Level) {
    stop()
    setLevel(l)
    setRound(null)
    setPicked(null)
  }

  const correct = round && picked === round.classic.id

  return (
    <div>
      <h2 className="text-xl font-bold text-white mb-2">Progression Trainer</h2>
      <p className="text-purple-200 text-sm leading-relaxed mb-4">
        You will hear a four-bar loop on guitar, over and over. Name the classic progression. Listen for where it feels
        settled, where it leans forward, and whether it climbs, falls or circles back.
      </p>

      <div className="flex flex-wrap gap-2 mb-4" role="group" aria-label="Difficulty">
        <button
          type="button"
          onClick={() => changeLevel("four")}
          aria-pressed={level === "four"}
          className={`min-h-11 px-4 rounded-xl text-sm font-semibold ${level === "four" ? "bg-amber-500 text-slate-950" : "bg-white/10 text-purple-200 hover:bg-white/20"}`}
        >
          Pick from 4
        </button>
        <button
          type="button"
          onClick={() => changeLevel("all")}
          aria-pressed={level === "all"}
          className={`min-h-11 px-4 rounded-xl text-sm font-semibold ${level === "all" ? "bg-amber-500 text-slate-950" : "bg-white/10 text-purple-200 hover:bg-white/20"}`}
        >
          All 9 loops
        </button>
        <span className="ml-auto self-center text-sm font-bold tabular-nums text-white" aria-live="polite">
          Score {score.right} / {score.total}
        </span>
      </div>

      {!round ? (
        <button
          type="button"
          onClick={() => next()}
          className="min-h-12 w-full rounded-xl bg-amber-400 px-4 text-base font-bold text-slate-950 active:scale-[0.98]"
        >
          Play a loop
        </button>
      ) : (
        <>
          <div className="flex gap-2 mb-4">
            <button
              type="button"
              onClick={() => (playing ? stop() : play(round))}
              aria-pressed={playing}
              className={`min-h-12 flex-1 rounded-xl px-4 text-base font-bold active:scale-[0.98] ${playing ? "bg-red-500/80 text-white" : "bg-amber-400 text-slate-950"}`}
            >
              {playing ? "Stop" : "Hear it again"}
            </button>
          </div>

          <div className="grid gap-2 min-[560px]:grid-cols-2" role="group" aria-label="Which progression was it?">
            {round.options.map(o => {
              const isAnswer = o.id === round.classic.id
              const isPick = o.id === picked
              const state = !picked
                ? "bg-white/10 text-white hover:bg-white/20"
                : isAnswer
                  ? "bg-green-500/25 text-white ring-2 ring-green-400"
                  : isPick
                    ? "bg-red-500/25 text-white ring-2 ring-red-400"
                    : "bg-white/5 text-white/50"
              return (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => answer(o.id)}
                  disabled={!!picked}
                  className={`min-h-14 rounded-xl px-3 py-2 text-left ${state}`}
                >
                  <span className="block text-sm font-bold">{o.name}</span>
                  <span className="block text-xs text-purple-200">{o.roman.join(" – ")}</span>
                </button>
              )
            })}
          </div>

          {picked && (
            <div className="mt-4 rounded-xl border border-purple-300/30 bg-purple-400/10 p-3" aria-live="polite">
              <p className="text-sm font-bold text-white">
                {correct ? "Yes." : "Not this time."} That was the {round.classic.name} in {noteName(round.key, false)}.
              </p>
              <p className="mt-1 text-sm text-purple-200">{round.classic.summary}</p>
              <button
                type="button"
                onClick={() => next()}
                className="mt-3 min-h-12 w-full rounded-xl bg-amber-400 px-4 text-base font-bold text-slate-950 active:scale-[0.98]"
              >
                Next loop
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}

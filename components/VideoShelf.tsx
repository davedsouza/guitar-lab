"use client"

import { useState } from "react"
import { VIDEOS, type Video } from "@/lib/videos"
import { useLocalState } from "@/lib/jam/storage"

const parseOpen = (raw: unknown): boolean | null => (typeof raw === "boolean" ? raw : null)

const thumb = (id: string) => `https://i.ytimg.com/vi/${id}/mqdefault.jpg`

function PlayBadge() {
  return (
    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-purple-900 shadow-lg shadow-black/40 transition-transform group-hover:scale-110">
      <svg viewBox="0 0 24 24" className="ml-0.5 h-5 w-5" fill="currentColor" aria-hidden>
        <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" />
      </svg>
    </span>
  )
}

function Card({ v, tag, hiddenOnWide }: { v: Video; tag: string | null; hiddenOnWide: boolean }) {
  return (
    <li className={`w-[78%] shrink-0 snap-start sm:w-auto sm:shrink ${hiddenOnWide ? "sm:hidden" : ""}`}>
      <a
        href={`https://www.youtube.com/watch?v=${v.id}`}
        target="_blank"
        rel="noopener noreferrer"
        className="group block rounded-2xl outline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-400"
      >
        <span className="relative flex aspect-video items-center justify-center overflow-hidden rounded-xl border border-white/15 bg-gradient-to-br from-purple-700/60 to-slate-800">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={thumb(v.id)}
            alt=""
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
          <span className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" aria-hidden />
          <span className="relative"><PlayBadge /></span>
          {tag && (
            <span
              className={`absolute left-2 top-2 rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide ${
                tag === "Start here" ? "bg-amber-400 text-slate-950" : "bg-slate-950/70 text-purple-100 backdrop-blur"
              }`}
            >
              {tag}
            </span>
          )}
        </span>
        <span className="mt-2 block line-clamp-2 text-sm font-semibold leading-snug text-white group-hover:text-amber-200">
          {v.title}
        </span>
        <span className="mt-0.5 block truncate text-xs text-purple-300">
          {v.channel ? `${v.channel} · ` : ""}YouTube <span aria-hidden>↗</span>
          <span className="sr-only"> (opens in a new tab)</span>
        </span>
      </a>
    </li>
  )
}

export default function VideoShelf({
  slug, groups, label = "Watch & learn", className = "mb-8",
}: {
  slug: string
  groups?: string[]
  label?: string
  className?: string
}) {
  const [open, setOpen] = useLocalState<boolean>("guitar.videos.open.v1", false, parseOpen)
  const [all, setAll] = useState(false)
  const list = (VIDEOS[slug] ?? []).filter(v => !groups || (v.group !== undefined && groups.includes(v.group)))
  if (list.length === 0) return null

  const ordered = [...list.filter(v => v.kind !== "deeper"), ...list.filter(v => v.kind === "deeper")]
  const firstDeeper = ordered.findIndex(v => v.kind === "deeper")
  const panelId = `videos-${slug}${groups ? "-" + groups.join("-") : ""}`
  const n = ordered.length

  return (
    <section aria-label={label} className={className}>
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        aria-expanded={open}
        aria-controls={panelId}
        className="group flex min-h-16 w-full items-center gap-3 rounded-2xl border border-white/15 bg-white/[0.07] px-3 py-2 text-left backdrop-blur-lg transition-colors hover:bg-white/[0.11] focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-400"
      >
        <span className="relative block h-9 w-[5.75rem] shrink-0 sm:w-32" aria-hidden>
          {ordered.slice(0, 3).map((v, i) => (
            <span
              key={v.id}
              className={`absolute top-0 h-9 w-14 overflow-hidden rounded-lg border-2 border-slate-900 bg-purple-800 shadow-md ${i === 2 ? "hidden sm:block" : "block"}`}
              style={{ left: `${i * 2.25}rem`, zIndex: 3 - i }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={thumb(v.id)} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
            </span>
          ))}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-base font-bold text-white">{label}</span>
          <span className="block truncate text-sm text-purple-200">
            {n} {n === 1 ? "video" : "videos"}<span className="hidden sm:inline"> that go with this {groups ? "section" : "module"}</span>
          </span>
        </span>
        <span
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-purple-100 transition-transform ${open ? "rotate-180" : ""}`}
          aria-hidden
        >
          <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m5 8 5 5 5-5" />
          </svg>
        </span>
      </button>

      <div id={panelId} hidden={!open} className="pt-4">
        {open && (
          <>
            <ul className="relative -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-x-4 sm:gap-y-5 sm:overflow-visible sm:px-0 lg:grid-cols-3">
              {ordered.map((v, i) => (
                <Card
                  key={v.id}
                  v={v}
                  tag={i === 0 && v.kind !== "deeper" ? "Start here" : i === firstDeeper ? "Go deeper" : null}
                  hiddenOnWide={!all && i >= 3}
                />
              ))}
            </ul>
            {n > 3 && (
              <button
                type="button"
                onClick={() => setAll(a => !a)}
                className="mt-3 hidden min-h-11 rounded-xl border border-white/20 bg-white/10 px-4 text-sm font-bold text-white hover:bg-white/15 sm:inline-flex sm:items-center"
              >
                {all ? "Show fewer" : `Show all ${n} videos`}
              </button>
            )}
            <p className="mt-2 text-xs text-white/50">Videos open on YouTube in a new tab.</p>
          </>
        )}
      </div>
    </section>
  )
}

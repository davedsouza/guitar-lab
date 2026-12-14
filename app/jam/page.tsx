"use client"

import Link from "next/link"
import VideoShelf from "@/components/VideoShelf"
import GuitarTonePicker from "@/components/GuitarTonePicker"
import BackupPanel from "@/components/jam/BackupPanel"
import BandPicker from "@/components/jam/BandPicker"
import { BackupReminder, ResumePanel, TourAgain, TourCard, ToolGuide, usePins } from "@/components/jam/HubPanels"
import JamSearch from "@/components/jam/JamSearch"
import OfflineSetup from "@/components/jam/OfflineSetup"
import { Panel } from "@/components/jam/ui"
import { JAM_MODULES, type JamModule } from "@/lib/jam/modules"

function Tile({ m, pinned, onPin }: { m: JamModule; pinned: boolean; onPin: () => void }) {
  return (
    <div className="relative">
      <Link
        href={m.href}
        className="flex min-h-28 flex-col justify-between rounded-2xl border border-white/15 bg-white/[0.07] p-4 pr-14 active:scale-[0.97] active:bg-white/15"
      >
        <span className="text-xl font-bold text-white">{m.title}</span>
        <span className="text-sm text-purple-200">{m.sub}</span>
      </Link>
      <button
        type="button"
        onClick={onPin}
        aria-pressed={pinned}
        aria-label={pinned ? `Unpin ${m.title}` : `Pin ${m.title} to the top`}
        className={`absolute right-1 top-1 flex h-12 w-12 items-center justify-center rounded-xl text-2xl ${pinned ? "text-amber-300" : "text-white/70"} active:bg-white/10`}
      >
        <span aria-hidden>{pinned ? "★" : "☆"}</span>
      </button>
    </div>
  )
}

const MORE = ["/jam/circle", "/jam/patterns", "/harmonica"]

export default function JamHub() {
  const [pins, setPins] = usePins()
  const toggle = (href: string) => setPins(prev => (prev.includes(href) ? prev.filter(p => p !== href) : [...prev, href]))
  const pinned = pins.map(h => JAM_MODULES.find(m => m.href === h)).filter((m): m is JamModule => !!m)
  const rest = JAM_MODULES.filter(m => !pinned.includes(m) && !MORE.includes(m.href))
  const more = JAM_MODULES.filter(m => !pinned.includes(m) && MORE.includes(m.href))

  return (
    <div className="space-y-5">
      <Panel title="Who is playing?">
        <BandPicker />
        <p className="mt-3 text-sm text-purple-200">Your picks tailor the tips on the Ideas, Chart, Nashville and Patterns screens.</p>
      </Panel>
      <Panel title="Guitar sound">
        <GuitarTonePicker />
        <p className="mt-3 text-sm text-purple-200">Used wherever you tap Play: chord diagrams, scales, the Chord Identifier and progression playback.</p>
      </Panel>
      <TourCard />
      <BackupReminder />
      <JamSearch />
      <ResumePanel />
      {pinned.length > 0 && (
        <section aria-label="Pinned tools">
          <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-purple-300">Pinned</h2>
          <div className="grid grid-cols-2 gap-3">
            {pinned.map(m => <Tile key={m.href} m={m} pinned onPin={() => toggle(m.href)} />)}
          </div>
        </section>
      )}
      <section aria-label="All tools">
        {pinned.length > 0 && <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-purple-300">All tools</h2>}
        <div className="grid grid-cols-2 gap-3">
          {rest.map((m, i) => (
            <div key={m.href} className={i === rest.length - 1 && rest.length % 2 === 1 ? "col-span-2" : ""}>
              <Tile m={m} pinned={false} onPin={() => toggle(m.href)} />
            </div>
          ))}
        </div>
        {more.length > 0 && (
          <details className="group mt-3 rounded-2xl border border-white/15 bg-white/[0.04]">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-4 py-2 [&::-webkit-details-marker]:hidden">
              <span className="min-w-0">
                <span className="block text-base font-bold text-white">More tools</span>
                <span className="block text-sm text-purple-200">{more.map(m => m.title).join(", ")}</span>
              </span>
              <span aria-hidden className="shrink-0 text-xl text-purple-300 transition-transform group-open:rotate-90">›</span>
            </summary>
            <div className="grid grid-cols-2 gap-3 px-3 pb-3">
              {more.map((m, i) => (
                <div key={m.href} className={i === more.length - 1 && more.length % 2 === 1 ? "col-span-2" : ""}>
                  <Tile m={m} pinned={false} onPin={() => toggle(m.href)} />
                </div>
              ))}
            </div>
          </details>
        )}
        <p className="mt-2 text-sm text-purple-200">Tap the star on a tool to keep it at the top.</p>
      </section>
      <ToolGuide />
      <VideoShelf slug="jam" label="Jam tracks & tips" className="" />
      <Panel title="Use it without signal">
        <OfflineSetup />
      </Panel>
      <Panel title="Back up and move">
        <BackupPanel />
      </Panel>
      <TourAgain />
    </div>
  )
}

"use client"

import { useEffect, useState, useSyncExternalStore } from "react"
import { OFFLINE_KEY, parseTime } from "@/lib/jam/hub"
import { getGuitarKind, preloadGuitar } from "@/lib/jam/guitarAudio"
import { JAM_MODULES } from "@/lib/jam/modules"
import { useLocalState } from "@/lib/jam/storage"

const ROUTES = ["/jam", ...JAM_MODULES.map(m => m.href)]

function subscribeOnline(cb: () => void) {
  window.addEventListener("online", cb)
  window.addEventListener("offline", cb)
  return () => {
    window.removeEventListener("online", cb)
    window.removeEventListener("offline", cb)
  }
}

export function useOnline(): boolean {
  return useSyncExternalStore(subscribeOnline, () => navigator.onLine, () => true)
}

/** Registers the offline helper in production builds only. */
export function useOfflineWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return
    navigator.serviceWorker.register("/sw.js").catch(() => {})
  }, [])
}

const STATIC_FILE = /(?:\/_next\/)?static\/[\w\-./%~]+?\.(?:js|css)/g

async function saveEverything(onProgress: (done: number, total: number) => void): Promise<boolean> {
  const reg = await navigator.serviceWorker.ready
  if (!reg.active) return false
  const assets = new Set<string>()
  let done = 0
  const total = ROUTES.length + 1
  for (const route of ROUTES) {
    try {
      const res = await fetch(route, { headers: { Accept: "text/html" } })
      const html = res.ok ? await res.text() : ""
      for (const m of html.matchAll(STATIC_FILE)) assets.add(m[0].startsWith("/_next/") ? m[0] : `/_next/${m[0]}`)
    } catch {
      // a page that will not load stays out of the offline set
    }
    done++
    onProgress(done, total + assets.size)
  }
  let n = 0
  for (const a of assets) {
    try { await fetch(a) } catch { /* skip */ }
    n++
    if (n % 10 === 0) onProgress(ROUTES.length + n, ROUTES.length + 1 + assets.size)
  }
  preloadGuitar(getGuitarKind())
  await new Promise(r => setTimeout(r, 2500))
  onProgress(1, 1)
  return true
}

export default function OfflineSetup() {
  const online = useOnline()
  const [saved, setSaved] = useLocalState<number | null>(OFFLINE_KEY, null, parseTime)
  const [busy, setBusy] = useState(false)
  const [pct, setPct] = useState(0)
  const [msg, setMsg] = useState("")
  const mounted = useSyncExternalStore(() => () => {}, () => true, () => false)
  const supported = mounted && "serviceWorker" in navigator && process.env.NODE_ENV === "production"

  async function save() {
    setBusy(true)
    setMsg("")
    try {
      const ok = await saveEverything((d, t) => setPct(Math.min(100, Math.round((d / t) * 100))))
      if (ok) { setSaved(Date.now()); setMsg("Saved. The Jam screens and your guitar sound now open without signal.") }
      else setMsg("The offline helper is not ready yet. Reload the page and try again.")
    } catch {
      setMsg("Something went wrong while saving. Check your signal and try again.")
    }
    setBusy(false)
  }

  return (
    <div>
      <p className="text-sm text-purple-200">
        {online ? "You are online." : "You are offline right now."} Save the Jam screens and your guitar sound to this device so they keep working in a basement, a barn or a bar with no signal. Your charts and setlist are always stored on the phone.
      </p>
      {supported ? (
        <>
          <button
            type="button"
            onClick={save}
            disabled={busy || !online}
            className="mt-3 min-h-12 rounded-xl border border-white/20 bg-white/10 px-4 text-base font-semibold text-white active:bg-white/20 disabled:opacity-50"
          >
            {busy ? `Saving... ${pct}%` : saved ? "Refresh the offline copy" : "Save for offline"}
          </button>
          <p role="status" aria-live="polite" className="mt-2 text-sm font-semibold text-amber-300">
            {msg || (saved ? `Last saved ${new Date(saved).toLocaleDateString()}. Saved for the guitar sound you had selected.` : "")}
          </p>
        </>
      ) : (
        <p className="mt-2 text-sm text-white/70">Offline saving is switched on in the published app, not in the test version running on a computer.</p>
      )}
    </div>
  )
}

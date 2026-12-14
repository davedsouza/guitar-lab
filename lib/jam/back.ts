import { JAM_MODULE_BY_HREF } from "./modules"

/** Link to a chart that remembers the screen it was sent from. */
export function chartLink(id: string, hash = ""): string {
  if (typeof window === "undefined") return `/jam/chart?id=${id}`
  const here = window.location.pathname + window.location.search + hash
  return `/jam/chart?id=${id}&back=${encodeURIComponent(here)}`
}

export function parseBack(raw: string | null): { href: string; label: string } | null {
  if (!raw || raw.startsWith("//") || raw.includes("\\")) return null
  const path = raw.split(/[?#]/)[0]
  if (path === "/jam/chart" || !(path.startsWith("/jam/") || path === "/chord-bible")) return null
  const title = JAM_MODULE_BY_HREF[path]?.title
  return { href: raw, label: title ? `Back to ${title}` : "Back" }
}

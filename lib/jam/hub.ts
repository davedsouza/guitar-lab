import { JAM_MODULE_BY_HREF } from "./modules"
import { readJSON, writeJSON, type Parser } from "./storage"

export const PINS_KEY = "jam.pins.v1"
export const PIN_CHORDS_KEY = "jam.pinChords.v1"
export const RECENT_KEY = "jam.recent.v1"
export const TOUR_KEY = "jam.tour.v1"
export const BACKUP_LAST_KEY = "jam.backupLast.v1"
export const BACKUP_SNOOZE_KEY = "jam.backupSnooze.v1"
export const OFFLINE_KEY = "jam.offline.v1"

export const BACKUP_EVERY_DAYS = 14
export const DAY = 24 * 60 * 60 * 1000

export const parseStrings: Parser<string[]> = raw =>
  Array.isArray(raw) ? raw.filter((x): x is string => typeof x === "string") : null

export const parseTime: Parser<number> = raw => (typeof raw === "number" && Number.isFinite(raw) ? raw : null)

export const parseFlag: Parser<boolean> = raw => (typeof raw === "boolean" ? raw : null)

export function recordVisit(path: string) {
  if (!JAM_MODULE_BY_HREF[path]) return
  const recent = readJSON<string[]>(RECENT_KEY, [], parseStrings).filter(p => p !== path)
  writeJSON(RECENT_KEY, [path, ...recent].slice(0, 6))
}

export function backupDue(hasData: boolean, last: number | null, snoozeUntil: number | null, now: number): boolean {
  if (!hasData) return false
  if (snoozeUntil !== null && snoozeUntil > now) return false
  return last === null || now - last > BACKUP_EVERY_DAYS * DAY
}

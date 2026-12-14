import { BANK } from "@/lib/progressionBank"
import type { GenreId } from "./genres"
import { POPULAR_ACOUSTIC } from "./songs"
import { fromNashville, isMinorSuffix, noteName, parseChord, prefersFlats, type KeyRef } from "./theory"

export type ClassicId =
  | "turnaround" | "singalong" | "three-chord" | "jazz-turn" | "lift" | "rock-roll" | "falling" | "climb" | "stairs"

export type ClassicPart = "riff" | "verse" | "chorus" | "bridge"

/** Chords are Nashville tokens. Turn them into names with fromNashville. */
export interface Variation { label: string; chords: string[]; note: string }

export interface Classic {
  id: ClassicId
  /** Row in the shape bank. */
  bank: number
  name: string
  /** Chord numbers as Nashville tokens, relative to the major key. */
  nash: string[]
  roman: string[]
  /** Semitones above the key for each chord. */
  steps: number[]
  mood: string
  feel: string
  bpm: [number, number]
  genres: GenreId[]
  /** 0-3: how well it suits each song part. */
  fit: Record<ClassicPart, number>
  summary: string
  why: string
  lead: string
  pairs: ClassicId[]
  variations: Variation[]
}

export const CLASSICS: Classic[] = [
  {
    id: "turnaround", bank: 0, name: "Classic turnaround", nash: ["1", "6m", "4", "5"], roman: ["I", "vi", "IV", "V"], steps: [0, 9, 5, 7],
    mood: "Warm, nostalgic, a little wistful", feel: "Easy swing or slow 8ths", bpm: [70, 110], genres: ["pop", "gospel", "folk", "country"],
    fit: { riff: 1, verse: 3, chorus: 2, bridge: 1 },
    summary: "Home, then the sad relative, then a step away, then a push back home. The V at the end pulls hard toward the I, so it loops with no effort.",
    why: "The vi shades the home chord with a minor color, the IV opens the sound back up, and the V sets up the return.",
    lead: "Major pentatonic of the key works the whole way. On the vi chord, lean on the minor third of that chord to make it sound sad, then go back to the bright notes on IV.",
    pairs: ["singalong", "lift"],
    variations: [
      { label: "Sevenths", chords: ["1maj7", "6m7", "4maj7", "57"], note: "Soften it. Good for a late-night or jazzier feel." },
      { label: "Slow double time", chords: ["1", "1", "6m", "6m", "4", "4", "5", "5"], note: "Two bars per chord for a ballad." },
    ],
  },
  {
    id: "singalong", bank: 1, name: "Singalong four", nash: ["1", "5", "6m", "4"], roman: ["I", "V", "vi", "IV"], steps: [0, 7, 9, 5],
    mood: "Big, hopeful, anthem-like", feel: "Driving 8ths, strong backbeat", bpm: [80, 130], genres: ["pop", "rock", "alternative", "folk"],
    fit: { riff: 2, verse: 2, chorus: 3, bridge: 0 },
    summary: "The most used four-chord loop in modern songwriting. It never settles on the I after the first bar, so it keeps moving and works under almost any melody.",
    why: "It starts on home, leaps to the V, dips into the minor vi, and ends on the open-sounding IV instead of resolving. That unresolved ending is why it loops so well.",
    lead: "Because the IV is the last chord, melodies often hang on the 5th or 6th of the key. Major pentatonic is safe. Try starting phrases on the third beat.",
    pairs: ["turnaround", "falling"],
    variations: [
      { label: "Start on the minor", chords: ["6m", "4", "1", "5"], note: "Same four chords, starting on the vi. Moodier, more serious." },
      { label: "Sus color", chords: ["1", "5sus4", "6m7", "4add9"], note: "Add sus and add9 shapes. Works well with a capo and two guitars." },
    ],
  },
  {
    id: "three-chord", bank: 2, name: "Three-chord song", nash: ["1", "4", "5"], roman: ["I", "IV", "V"], steps: [0, 5, 7],
    mood: "Plain, strong, happy", feel: "Straight 8ths or shuffle", bpm: [90, 150], genres: ["rock", "country", "blues", "folk"],
    fit: { riff: 3, verse: 3, chorus: 2, bridge: 1 },
    summary: "The oldest home base in guitar music. Everything in the key you need is in these three chords, and every other chord is a variation on them.",
    why: "I is rest, IV is a gentle step away, V is tension that wants to resolve. Three moods are enough to carry a whole song.",
    lead: "Play the major pentatonic of the key, or the minor pentatonic for a bluesier sound. Over the 5 chord, aim for the notes in that chord.",
    pairs: ["rock-roll", "stairs"],
    variations: [
      { label: "Dominant sevenths", chords: ["17", "47", "57"], note: "Blues. Every chord gets a 7th." },
      { label: "Four-bar loop", chords: ["1", "1", "4", "5"], note: "Stay on the I for two bars, then IV and V." },
    ],
  },
  {
    id: "jazz-turn", bank: 3, name: "Turnaround with a ii", nash: ["1", "6m", "2m", "5"], roman: ["I", "vi", "ii", "V"], steps: [0, 9, 2, 7],
    mood: "Smooth, vintage, a bit romantic", feel: "Swing, light and bouncy", bpm: [90, 160], genres: ["jazz", "gospel", "pop"],
    fit: { riff: 1, verse: 2, chorus: 2, bridge: 3 },
    summary: "The turnaround with the ii in the third spot. The roots step down by fifths: vi to ii to V to I. That pattern is the engine of jazz.",
    why: "Each chord resolves to the next one by moving the root down a fifth, which is the strongest pull in tonal music.",
    lead: "Switch scales with the chords if you want a jazz sound. Otherwise play chord tones: the 3rd and 7th of each chord make the changes audible.",
    pairs: ["turnaround", "climb"],
    variations: [
      { label: "All sevenths", chords: ["1maj7", "6m7", "2m7", "57"], note: "The usual jazz way to play it." },
      { label: "Dominant on the vi", chords: ["1", "67", "2m", "57"], note: "Make the vi a dominant 7th for a stronger pull into the ii." },
    ],
  },
  {
    id: "lift", bank: 4, name: "Lift", nash: ["1", "4", "6m", "5"], roman: ["I", "IV", "vi", "V"], steps: [0, 5, 9, 7],
    mood: "Rising, hopeful, bittersweet", feel: "Medium tempo, building dynamics", bpm: [80, 125], genres: ["pop", "rock", "country", "folk"],
    fit: { riff: 1, verse: 2, chorus: 3, bridge: 2 },
    summary: "Moves up in two steps, dips to the relative minor, and finishes on the V. Good when a chorus needs to feel like it's opening up.",
    why: "The IV gives a first lift, the vi adds a touch of sorrow, and the V pushes back home so the next verse feels like a return.",
    lead: "Outline the roots in the melody: tonic, 4th, 6th, then 5th. Major pentatonic works, but add the 6th note of the scale over the vi.",
    pairs: ["singalong", "turnaround"],
    variations: [
      { label: "Hold the V", chords: ["1", "4", "6m", "5", "5"], note: "Add an extra bar on V for a stop-and-hit ending." },
      { label: "Sus on five", chords: ["1", "4", "6m", "5sus4"], note: "Keep the last chord hanging. Resolve it only on the next pass." },
    ],
  },
  {
    id: "rock-roll", bank: 5, name: "Rock and roll loop", nash: ["1", "4", "1", "5"], roman: ["I", "IV", "I", "V"], steps: [0, 5, 0, 7],
    mood: "Raw, punchy, danceable", feel: "Straight 8ths with a heavy backbeat", bpm: [110, 170], genres: ["rock", "country", "blues"],
    fit: { riff: 3, verse: 3, chorus: 1, bridge: 0 },
    summary: "Back and forth between home and the IV, then a V to finish. The home chord shows up twice, which gives the groove time to settle.",
    why: "Returning to the I in the middle makes the loop feel anchored, so the V at the end hits as the biggest moment.",
    lead: "Think riffs, not scales. Boogie patterns on each chord (root, fifth, sixth) work well, then use minor pentatonic over the top.",
    pairs: ["three-chord", "stairs"],
    variations: [
      { label: "Power chords", chords: ["15", "45", "15", "55"], note: "Play only the root and fifth. Great with overdrive." },
      { label: "Stop on the V", chords: ["1", "4", "1", "5", "5"], note: "Hold the V for an extra bar and hit it hard, then drop out." },
    ],
  },
  {
    id: "falling", bank: 6, name: "Falling steps", nash: ["1", "5", "6m", "3m"], roman: ["I", "V", "vi", "iii"], steps: [0, 7, 9, 4],
    mood: "Dreamy, bittersweet, drifting", feel: "Slow arpeggios or soft strumming", bpm: [60, 100], genres: ["pop", "alternative", "folk"],
    fit: { riff: 1, verse: 3, chorus: 1, bridge: 2 },
    summary: "Starts like the singalong loop, then goes to a third minor chord instead of finishing on IV. The ending feels less sure, which is why it fits wistful lyrics.",
    why: "The iii shares most of its notes with the I, so it sounds like home from a different angle. It is a soft landing.",
    lead: "Keep melodies simple and let notes ring. The 3rd and 5th of the key do most of the work. Avoid heavy pentatonic runs.",
    pairs: ["singalong", "stairs"],
    variations: [
      { label: "Finish on IV", chords: ["1", "5", "6m", "3m", "4"], note: "Add a fifth bar on IV to complete the descent." },
      { label: "Add9 shapes", chords: ["1add9", "5", "6m7", "3m7"], note: "Brighter, more open color." },
    ],
  },
  {
    id: "climb", bank: 7, name: "Climb to the V", nash: ["1", "4", "2m", "5"], roman: ["I", "IV", "ii", "V"], steps: [0, 5, 2, 7],
    mood: "Optimistic, building, theatrical", feel: "Steady and growing", bpm: [80, 130], genres: ["pop", "gospel", "rock", "country"],
    fit: { riff: 0, verse: 1, chorus: 2, bridge: 3 },
    summary: "A run of chords that all lead toward the V. The ii and IV do the same job: they set up the V and make it feel earned.",
    why: "IV and ii are both pre-dominant chords. Playing them in a row stacks up tension before the V pays it off.",
    lead: "Use the major scale rather than pentatonic so you can land on the 4th and 6th. Slow, held notes over the ii and V bring out the lift.",
    pairs: ["jazz-turn", "turnaround"],
    variations: [
      { label: "Sevenths", chords: ["1maj7", "4maj7", "2m7", "57"], note: "Polished and warm." },
      { label: "Gospel ending", chords: ["1", "4", "2m", "5sus4", "5"], note: "Hang the sus chord, then resolve it for the last bar." },
    ],
  },
  {
    id: "stairs", bank: 8, name: "Stair steps", nash: ["1", "3m", "4", "5"], roman: ["I", "iii", "IV", "V"], steps: [0, 4, 5, 7],
    mood: "Gentle, rising, tender", feel: "Medium ballad", bpm: [65, 105], genres: ["pop", "folk", "country", "gospel"],
    fit: { riff: 0, verse: 2, chorus: 2, bridge: 2 },
    summary: "The roots walk straight up the scale: 1, 3, 4, 5. It feels like a staircase, and the last step sends you back to the top of the loop.",
    why: "Because the roots rise by step, the bass line alone tells the story. The iii adds a mild minor shade between the I and IV.",
    lead: "Let the bass climb and keep the melody on top calm. Over the iii, hold the 5th of the chord and move to the 4th when the IV lands.",
    pairs: ["three-chord", "falling"],
    variations: [
      { label: "Slash-chord bass walk", chords: ["1", "1/3", "4", "5"], note: "Make the iii chord a I with 3rd in the bass. Smoother on one guitar." },
      { label: "Long finish", chords: ["1", "3m", "4", "5", "1"], note: "Resolve to I on the fifth bar for an ending." },
    ],
  },
]

export const CLASSIC_BY_ID: Record<string, Classic> = Object.fromEntries(CLASSICS.map(c => [c.id, c]))

export function getClassic(id: string): Classic | undefined {
  return CLASSIC_BY_ID[id]
}

// ─── Shapes ──────────────────────────────────────────────────────────────────

const QUALITY: Record<string, { suffix: string; label: string }> = {
  M: { suffix: "", label: "major" },
  m: { suffix: "m", label: "minor" },
  p: { suffix: "5", label: "power chord" },
  "2": { suffix: "sus2", label: "sus2" },
  "4": { suffix: "sus4", label: "sus4" },
  a: { suffix: "add9", label: "add9" },
  j: { suffix: "maj7", label: "major 7" },
  "7": { suffix: "7", label: "dominant 7" },
  n: { suffix: "m7", label: "minor 7" },
  k: { suffix: "maj9", label: "major 9" },
  "9": { suffix: "9", label: "9th" },
  o: { suffix: "m9", label: "minor 9" },
  e: { suffix: "m11", label: "minor 11" },
}

export interface ShapeChord {
  name: string
  /** Low E to high e. Muted strings are "x". */
  fingers: (number | string)[]
  quality: string
  /** Nashville-style chord number, for display. */
  roman: string
}

export interface ClassicPosition {
  set: 0 | 1
  index: number
  chords: ShapeChord[]
  /** Lowest fret used, ignoring open strings. */
  low: number
  label: string
  open: boolean
}

function median(xs: number[]): number {
  const s = [...xs].sort((a, b) => a - b)
  return s[Math.floor((s.length - 1) / 2)]
}

function decodeToken(tok: string, rootPc: number, flats: boolean, roman: string): ShapeChord | null {
  if (tok === "-" || tok.length < 7) return null
  const frets = tok.slice(0, 6)
  const q = QUALITY[tok[6]]
  if (!q) return null
  const fingers = [...frets].map(ch => (ch === "x" ? "x" : parseInt(ch, 36)))
  return { name: noteName(rootPc, flats) + q.suffix, fingers, quality: q.label, roman }
}

function positionLabel(chords: ShapeChord[]): { low: number; label: string; open: boolean } {
  const mins = chords.map(c => {
    const n = c.fingers.filter((f): f is number => typeof f === "number" && f > 0)
    return n.length ? Math.min(...n) : 0
  })
  const med = median(mins)
  const open = chords.some(c => c.fingers.some(f => f === 0)) && med <= 3
  const low = Math.min(...mins.filter(m => m > 0), 99)
  return { low: low === 99 ? 0 : low, label: open ? "Open position" : `Around fret ${med}`, open }
}

/** Positions for one set of shapes, sorted from the nut up the neck. Positions with a missing chord are skipped. */
export function classicPositions(classic: Classic, key: number, set: 0 | 1): ClassicPosition[] {
  const flats = prefersFlats({ root: key, minor: false })
  const row = BANK[classic.bank]?.[((key % 12) + 12) % 12]?.[set] ?? []
  const out: ClassicPosition[] = []
  row.forEach((cell, index) => {
    const toks = cell.split(" ")
    if (toks.length !== classic.steps.length) return
    const chords: ShapeChord[] = []
    for (let i = 0; i < toks.length; i++) {
      const c = decodeToken(toks[i], (key + classic.steps[i]) % 12, flats, classic.roman[i])
      if (!c) return
      chords.push(c)
    }
    const { low, label, open } = positionLabel(chords)
    out.push({ set, index, chords, low, label, open })
  })
  out.sort((a, b) => a.low - b.low)
  return out
}

export function classicChordNames(classic: Classic, key: KeyRef): string[] {
  const flats = prefersFlats({ root: key.root, minor: false })
  return classic.nash.map(t => fromNashville(t, key.root, flats))
}

export interface GuitarAssignment {
  who: string
  position: ClassicPosition
  why: string
}

/** Gives each guitarist a different part of the neck so they do not blur together. */
export function assignGuitars(classic: Classic, key: number, guitars: 1 | 2 | 3): GuitarAssignment[] {
  const plain = classicPositions(classic, key, 0)
  const alt = classicPositions(classic, key, 1)
  const out: GuitarAssignment[] = []
  const first = plain[0] ?? alt[0]
  if (!first) return out
  out.push({
    who: guitars === 1 ? "Guitar" : "Guitar 1",
    position: first,
    why: guitars === 1 ? "The lowest, fullest shapes. Play it like this and sing or lead over it." : "Rhythm anchor. Lowest shapes and the fullest sound.",
  })
  if (guitars >= 2) {
    const upper = alt.filter(p => p.low >= Math.max(first.low + 3, 5))
    const pick = upper[0] ?? alt[alt.length - 1] ?? plain[plain.length - 1]
    if (pick && pick !== first) {
      out.push({ who: "Guitar 2", position: pick, why: "Smaller, higher shapes. These sit above Guitar 1 so the two do not fight for the same notes." })
    }
  }
  if (guitars === 3) {
    const used = out.map(o => o.position)
    const rest = [...plain, ...alt].filter(p => !used.includes(p) && p.low > (out[out.length - 1]?.position.low ?? 0))
    const pick = rest[rest.length - 1] ?? [...plain, ...alt].find(p => !used.includes(p))
    if (pick) out.push({ who: "Guitar 3", position: pick, why: "Highest shapes. Play only the top strings, or pick the chord notes one at a time." })
  }
  return out
}

// ─── What the others play ────────────────────────────────────────────────────

export function chordTones(sym: string, flats: boolean): string[] | null {
  const c = parseChord(sym)
  if (!c) return null
  const minor = isMinorSuffix(c.suffix)
  return [noteName(c.root, flats), noteName(c.root + (minor ? 3 : 4), flats), noteName(c.root + 7, flats)]
}

export interface Support {
  bass: string
  piano: string
  harmonica: string
  lead: string
}

export function supportFor(classic: Classic, key: KeyRef): Support {
  const flats = prefersFlats({ root: key.root, minor: false })
  const names = classicChordNames(classic, key)
  const roots = names.map(n => parseChord(n)?.root ?? 0)
  const leading = noteName(key.root + 11, flats)
  const harpSecond = noteName(key.root + 5, flats)
  const thirds = names.map(n => {
    const t = chordTones(n, flats)
    return t ? `${n}: ${t[1]}` : n
  })
  const last = roots[roots.length - 1]
  const lastName = noteName(last, flats)
  const climbs = classic.steps.every((s, i, a) => i === 0 || s > a[i - 1])
  return {
    bass: `Roots: ${roots.map(r => noteName(r, flats)).join(" · ")}. ${
      climbs ? "The roots climb, so keep it simple and let the line do the work." : "Land the root on beat 1 of each bar."
    } Into the repeat, play ${lastName}, then ${leading}, then ${noteName(key.root, flats)} as a walk-up.`,
    piano: `Right hand: triads close together, moving as little as possible between chords. Left hand: the root. ${names.map(n => `${n} (${(chordTones(n, flats) ?? []).join("-")})`).join(", ")}.`,
    harmonica: `Cross harp (second position): bring a ${harpSecond} harmonica for the bluesy sound. For a sweeter, melody-led sound on the major chords, a ${noteName(key.root, flats)} harp in first position works.`,
    lead: `Target notes: ${thirds.join(", ")}. Land on each chord's third when it arrives, and the line will sound like it belongs.`,
  }
}

// ─── Recognition ─────────────────────────────────────────────────────────────

export interface ClassicMatch {
  classic: Classic
  key: number
  /** 0 when the list starts on the first chord of the pattern. Otherwise the same chords start somewhere else in the loop. */
  rotation: number
  keyName: string
  startsOn: string
}

function reduceLoop(chords: string[]): string[] {
  const dedup = chords.filter((c, i) => i === 0 || c !== chords[i - 1])
  if (dedup.length > 1 && dedup[0] === dedup[dedup.length - 1]) {
    // a loop that ends where it began, like C G Am F C, is one trip around
    const trimmed = dedup.slice(0, -1)
    if (trimmed.length >= 3) return reduceLoop(trimmed)
  }
  const n = dedup.length
  for (let p = 3; p < n; p++) {
    if (n % p !== 0) continue
    if (dedup.every((c, i) => c === dedup[i % p])) return dedup.slice(0, p)
  }
  return dedup
}

const MAJOR_STEPS_SET = new Set([0, 5, 7])

function fits(chord: string, tonic: number, step: number): boolean {
  const c = parseChord(chord)
  if (!c) return false
  if ((((c.root - tonic) % 12) + 12) % 12 !== step) return false
  const minor = isMinorSuffix(c.suffix)
  return MAJOR_STEPS_SET.has(step) ? !minor : minor
}

/** Finds a classic that the chord list is a trip around, in any key and starting on any chord of the loop. */
export function detectClassics(input: string[]): ClassicMatch[] {
  const list = reduceLoop(input.filter(c => parseChord(c)))
  if (list.length < 3 || list.length > 4) return []
  const found: ClassicMatch[] = []
  for (const classic of CLASSICS) {
    if (classic.steps.length !== list.length) continue
    for (let key = 0; key < 12; key++) {
      for (let rot = 0; rot < list.length; rot++) {
        const ok = list.every((c, i) => fits(c, key, classic.steps[(i + rot) % list.length]))
        if (!ok) continue
        const flats = prefersFlats({ root: key, minor: false })
        found.push({ classic, key, rotation: rot, keyName: noteName(key, flats), startsOn: classic.roman[rot % classic.roman.length] })
      }
    }
  }
  // Exact starts first, then the loop that starts on the tonic or a chord the player would call home
  found.sort((a, b) => a.rotation - b.rotation)
  return found
}

export function detectClassic(input: string[]): ClassicMatch | null {
  return detectClassics(input)[0] ?? null
}

// ─── Songs from the library that use one ─────────────────────────────────────

export interface SongUse { title: string; artist: string; key: string; section: string }

let cachedUses: Map<ClassicId, SongUse[]> | null = null

export function songsUsing(id: ClassicId): SongUse[] {
  if (!cachedUses) {
    cachedUses = new Map()
    for (const song of POPULAR_ACOUSTIC) {
      let section = "Whole song"
      for (const line of song.body.split("\n")) {
        if (!line.startsWith("|")) { section = line; continue }
        const bars = line.split("|").map(s => s.trim()).filter(Boolean)
        const m = detectClassics(bars).find(x => x.rotation === 0)
        if (m) {
          const arr = cachedUses.get(m.classic.id) ?? []
          if (!arr.some(a => a.title === song.title)) arr.push({ title: song.title, artist: song.artist, key: m.keyName, section })
          cachedUses.set(m.classic.id, arr)
        }
      }
    }
  }
  return cachedUses.get(id) ?? []
}

// ─── Recommendations ─────────────────────────────────────────────────────────

export function recommendClassics(opts: { genre?: GenreId | "general" | GenreId[]; part?: ClassicPart; exclude?: ClassicId[] }): Classic[] {
  const { genre, part, exclude = [] } = opts
  const wanted = (Array.isArray(genre) ? genre : genre && genre !== "general" ? [genre] : [])
  return CLASSICS
    .filter(c => !exclude.includes(c.id))
    .map(c => {
      let score = 0
      let hits = 0
      for (const g of wanted) {
        const i = c.genres.indexOf(g)
        if (i !== -1) { score += 4 - i; hits++ }
      }
      if (wanted.length > 1 && hits === wanted.length) score += 3
      if (part) score += c.fit[part] * 2
      return { c, score }
    })
    .sort((a, b) => b.score - a.score)
    .map(x => x.c)
}

import { GENRES, type GenreId, type JamProgression } from "./genres"
import { chordOptions } from "./swap"
import type { KeyRef } from "./theory"

/** The rhythm and attitude that makes each style sound like itself. */
export const GROOVE: Record<GenreId, string> = {
  funk: "Tight 16th-note strums with muted scratches between the chords. Short chords, lots of space.",
  alternative: "Open ringing strums that build. Let chords sustain and keep the rhythm simple.",
  jazz: "Swung 8ths, light touch, chords placed on the off-beats. Keep the voicings small.",
  blues: "A shuffle: long-short triplet feel. Bends and slides in the gaps.",
  country: "Boom-chick: bass note on 1 and 3, strum on 2 and 4. Bright and steady.",
  pop: "Straight, even 8ths with a clear accent on 2 and 4. Chords change right on the beat.",
  folk: "Easy down strums or a steady fingerpicked pattern. Nothing fancy, always singable.",
  reggae: "The off-beat chop: short muted chords on the 'and' of each beat. Leave beat one empty.",
  gospel: "Sustained, building chords with passing notes. Think call and response.",
  rock: "Driving 8ths with the backbeat on 2 and 4. Power chords or open chords with some bite.",
}

export interface Recipe extends JamProgression {
  /** Short reason these two styles work together here. */
  why?: string
}

interface Blend {
  blurb: string
  recipes: Recipe[]
}

const pair = (a: GenreId, b: GenreId) => [a, b].sort().join("+")

const BLENDS: Record<string, Blend> = {
  [pair("blues", "funk")]: {
    blurb: "Keep the blues form and let the funk rhythm and 9th chords do the talking. Play short, leave space, and swap the shuffle for straight 16ths.",
    recipes: [
      { name: "Funky 12-bar", chords: ["19", "19", "19", "19", "49", "49", "19", "19", "59", "49", "19", "19"], bpm: [90, 110], feel: "Straight 16ths, no shuffle", note: "The 12-bar blues dressed in 9th chords. Chop each chord short and let the bass and drums fill the gaps." },
      { name: "Minor blues-funk", chords: ["1m7", "1m7", "4m7", "4m7", "1m7", "1m7", "57", "57"], minor: true, bpm: [85, 100], feel: "Syncopated 16ths", note: "An eight-bar minor blues with a funk pocket. The 5 chord at the end pulls you back to the top." },
      { name: "Ninth-chord rocker", chords: ["19", "49", "19", "19"], bpm: [95, 115], feel: "Accent the 'and' of 2", note: "Two 9th chords trading places. All the groove is in where you place the hits." },
    ],
  },
  [pair("blues", "rock")]: {
    blurb: "Blues chords with rock's weight. Keep the 7th chords but play them louder, straighter and with more drive.",
    recipes: [
      { name: "Blues-rock eight", chords: ["17", "47", "17", "17", "b7", "47", "17", "57"], bpm: [100, 130], feel: "Driving shuffle or straight 8ths", note: "The b7 chord (a whole step below the 5) is a rock move dropped into a blues form." },
      { name: "Dorian stomp", chords: ["1m7", "b7", "47", "1m7"], minor: true, bpm: [95, 125], feel: "Heavy and swaggering", note: "Minor home chord with a major b7 and a dominant 4. Minor pentatonic over the top." },
      { name: "Minor pentatonic power", chords: ["1", "b3", "4", "5"], bpm: [100, 130], feel: "Riff rock", note: "Chords taken straight from the minor pentatonic shape. A classic blues-rock lift." },
    ],
  },
  [pair("blues", "country")]: {
    blurb: "Country keeps the blues form but plays it with plain major chords and a steady boom-chick instead of a shuffle.",
    recipes: [
      { name: "Country 12-bar", chords: ["1", "1", "1", "1", "4", "4", "1", "1", "5", "4", "1", "5"], bpm: [90, 130], feel: "Boom-chick", note: "The same twelve bars with no 7ths. Alternate bass notes and you are in Nashville." },
      { name: "Eight with sevenths", chords: ["17", "17", "47", "47", "17", "57", "17", "57"], bpm: [90, 120], feel: "Train beat", note: "Keep the 7ths from the blues and put a steady chugging strum under them." },
    ],
  },
  [pair("blues", "jazz")]: {
    blurb: "Jazz players love the blues form. Keep the twelve bars and add a ii-V to speed up the turn.",
    recipes: [
      { name: "Blues with a ii-V turn", chords: ["17", "47", "17", "17", "47", "47", "17", "17", "2m7", "57", "17", "57"], bpm: [100, 150], feel: "Swing", note: "Quick-change blues with bars 9-10 replaced by 2m7 to 5 7. That ii-V is the one thing jazz adds." },
      { name: "Minor blues with a ii-V", chords: ["1m7", "1m7", "1m7", "1m7", "4m7", "4m7", "1m7", "1m7", "2m7b5", "57", "1m7", "57"], minor: true, bpm: [90, 140], feel: "Swing or slow swing", note: "The minor ii-V in bars 9-10 gives the classic dark jazz-blues sound." },
    ],
  },
  [pair("country", "rock")]: {
    blurb: "Country chords with rock's edge. Use the simple chords and add a b7 chord, a louder backbeat and some overdrive.",
    recipes: [
      { name: "Southern lift", chords: ["1", "1", "b7", "4"], bpm: [100, 135], feel: "Rolling, steady", note: "Stay home for two bars, then climb through b7 into 4. Southern rock in four chords." },
      { name: "Twang and crunch", chords: ["1", "4", "b7", "4"], bpm: [100, 135], feel: "Backbeat strum", note: "A country I-IV with a rock b7 stepping in between." },
      { name: "Slow burn", chords: ["1", "3m", "4", "b7"], bpm: [80, 110], feel: "Open ringing strums", note: "A gentle country climb that ends on a rock chord for a bigger chorus." },
    ],
  },
  [pair("jazz", "pop")]: {
    blurb: "Pop loops with jazz colors. Keep the rhythm straight and add 7ths and 9ths so the chords feel richer.",
    recipes: [
      { name: "Pop loop with sevenths", chords: ["1maj7", "5", "6m7", "4maj7"], bpm: [90, 120], feel: "Straight 8ths", note: "The most common pop loop with a 7th on three of the chords. Immediately smoother." },
      { name: "Smooth ii-V loop", chords: ["2m7", "57", "1maj7", "6m7"], bpm: [90, 110], feel: "Straight, not swung", note: "A jazz turnaround played with a pop feel. Easy to sing over." },
      { name: "Soft descent", chords: ["4maj7", "3m7", "2m7", "1maj7"], bpm: [80, 95], feel: "Laid back 8ths", note: "Four chords stepping down the scale. Warm, soulful and very easy to play." },
    ],
  },
  [pair("folk", "gospel")]: {
    blurb: "Folk simplicity with gospel's lift. Keep the open chords and add walking bass notes and a plagal 'amen' ending.",
    recipes: [
      { name: "Hymn walk-up", chords: ["1", "1/3", "4", "5"], bpm: [65, 100], feel: "Gentle, building", note: "Slash chords climb the bass line from 1 to 3 to 4 to 5. Great under a singalong." },
      { name: "Porch hymn", chords: ["1", "4", "1", "1", "4", "1", "5", "1"], bpm: [70, 105], feel: "Easy down strums", note: "A simple hymn form. Finish by going 4 to 1 for the amen." },
      { name: "Soft amen", chords: ["1", "4", "4m", "1"], bpm: [60, 90], feel: "Slow fingerpicking", note: "The 4m in the third bar is the gospel color. A little bittersweet." },
    ],
  },
  [pair("reggae", "rock")]: {
    blurb: "Rock loops played with reggae's off-beat chop. Leave beat one empty and let the bass carry the weight.",
    recipes: [
      { name: "Skank rocker", chords: ["1", "b7", "4", "1"], bpm: [80, 105], feel: "Off-beat chops", note: "A classic rock loop with the strum moved to the off-beat. Instantly sounds different." },
      { name: "Dub minor drive", chords: ["1m", "b7", "b6", "b7"], minor: true, bpm: [75, 100], feel: "Muted off-beat chops", note: "Dark and heavy. Drums play the one drop and the guitar stays short." },
      { name: "Island anthem", chords: ["1", "5", "b7", "4"], bpm: [80, 110], feel: "Bouncy, open", note: "The big rock chorus loop slowed down with a reggae bounce." },
    ],
  },
  [pair("funk", "jazz")]: {
    blurb: "Jazz harmony in a funk pocket. Use 9th, 11th and 13th chords, keep them short and let the drummer drive.",
    recipes: [
      { name: "Smooth funk turnaround", chords: ["2m9", "59", "1maj9", "1maj9"], bpm: [90, 110], feel: "Behind the beat 16ths", note: "ii-V-I with extended chords. Play them as small three-string grips." },
      { name: "Minor 11 hang", chords: ["1m11", "1m11", "49", "1m11"], minor: true, bpm: [85, 100], feel: "Laid back pocket", note: "A Dorian vamp: minor 11 home, dominant 9 up on the 4. Very few notes, a lot of feel." },
      { name: "Thirteenth vamp", chords: ["113", "113", "413", "113"], bpm: [90, 105], feel: "Syncopated stabs", note: "Two 13th chords. Jazzy color, funk rhythm." },
    ],
  },
  [pair("funk", "rock")]: {
    blurb: "Rock's weight with funk's rhythm. Keep the chords simple and make the strumming tight and syncopated.",
    recipes: [
      { name: "Two-chord stomp", chords: ["19", "b7", "19", "b7"], bpm: [95, 120], feel: "Tight 16ths with a heavy backbeat", note: "A 9th chord against a plain b7 chord. Funk on top, rock underneath." },
      { name: "Pocket and crunch", chords: ["1m7", "1m7", "b7", "47"], minor: true, bpm: [90, 115], feel: "Syncopated, then driving", note: "Two funky bars, then crunch into the b7 and 4." },
      { name: "Slap and stomp", chords: ["17", "47", "b7", "47"], bpm: [95, 120], feel: "Choppy 16ths", note: "Dominant chords with a rock b7 added. Mute the strings between hits." },
    ],
  },
}

export interface BlendItem {
  p: Recipe
  from: GenreId | "blend"
  /** The other style, used by "Dress it in...". */
  dressIn?: GenreId
}

export interface BlendView {
  label: string
  blurb: string
  curated: boolean
  items: BlendItem[]
}

export function genreLabel(id: GenreId): string {
  return GENRES.find(g => g.id === id)?.label ?? id
}

export function blendView(a: GenreId, b: GenreId): BlendView {
  const A = GENRES.find(g => g.id === a)!
  const B = GENRES.find(g => g.id === b)!
  const found = BLENDS[pair(a, b)]
  const items: BlendItem[] = []
  for (const p of found?.recipes ?? []) items.push({ p, from: "blend" })
  const n = Math.max(A.progressions.length, B.progressions.length)
  for (let i = 0; i < n; i++) {
    if (A.progressions[i]) items.push({ p: A.progressions[i], from: a, dressIn: b })
    if (B.progressions[i]) items.push({ p: B.progressions[i], from: b, dressIn: a })
  }
  return {
    label: `${A.label} + ${B.label}`,
    blurb: found?.blurb ?? `${A.blurb} ${B.blurb} Take the chords from one and the groove from the other. Tap "Dress it in" on any card to try the other style's chords.`,
    curated: !!found,
    items,
  }
}

/** Swaps that give a progression another style's chord colors. */
export function dressChords(written: string[], genre: GenreId, key: KeyRef): Record<string, string> {
  const swaps: Record<string, string> = {}
  for (const c of new Set(written)) {
    const best = chordOptions(c, genre, key).find(o => o.best)
    if (best && best.chord !== c) swaps[c] = best.chord
  }
  return swaps
}

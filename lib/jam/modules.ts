export interface JamModule {
  href: string
  title: string
  /** Short line shown on the hub tile. */
  sub: string
  /** What it is, in one or two sentences. */
  what: string
  /** Why you would use it. */
  why: string
  /** A real moment when you would reach for it. */
  when: string
  /** Extra words the search box should match. */
  keywords: string
}

export const JAM_MODULES: JamModule[] = [
  {
    href: "/jam/chords",
    title: "Chords",
    sub: "Diagram, tab, voicings",
    what: "A fast chord lookup. Type a chord or pick it, and you get one big diagram with tab and a few other ways to play it.",
    why: "It is the quickest way to answer \"how do I play this chord?\" with a shape that is easy to read at arm's length.",
    when: "Someone calls out Bm7 and you need the shape right now.",
    keywords: "chord finder shape fingering diagram tab voicing lookup",
  },
  {
    href: "/chord-bible",
    title: "Chord Bible",
    sub: "Every chord, 9ths to 13ths",
    what: "The full reference: more than two thousand shapes for 12 roots and 21 chord types, sorted by where they sit on the neck and what kind of voicing they are.",
    why: "It lets you compare many shapes at once, find a shell or drop 2 voicing, and see the notes inside a chord.",
    when: "You want a richer or higher version of a chord, or you are writing and want to hear what a maj9 or 13 can do.",
    keywords: "chord library reference voicings drop 2 shell jazz 9th 11th 13th extended",
  },
  {
    href: "/jam/nashville",
    title: "Nashville",
    sub: "Numbers cheat sheet",
    what: "A cheat sheet for the number system. For any key it shows what each number means and the common number patterns.",
    why: "Numbers work in every key, so a chart written as 1 4 5 can be played by anyone, whatever key the singer needs.",
    when: "A bandmate says \"it's a 1, 6, 4, 5 in A\" and you want to know the chords right away.",
    keywords: "numbers number system 1 4 5 roman numerals cheat sheet calling chords",
  },
  {
    href: "/jam/builder",
    title: "Song Builder",
    sub: "Add chords, see what is next",
    what: "Build a progression one chord at a time. It guesses your key, suggests what could come next with the reason, and can plan a whole verse, chorus or bridge in a chosen style.",
    why: "It turns \"what chord goes here?\" into a short list of good options you can hear straight away.",
    when: "You have two chords and a feeling, and you want to finish the section.",
    keywords: "write songwriting compose progression builder plan a part next chord suggest",
  },
  {
    href: "/jam/progressions",
    title: "Ideas",
    sub: "Classic loops and style ideas",
    what: "Two ways in. Classic loops are nine chord patterns found in thousands of songs, with shapes at five places on the neck. Style ideas are progressions grouped by genre.",
    why: "Proven patterns save time. You get who plays what, shapes so two guitars do not play the same thing, and ways to change each loop for a new section.",
    when: "You need something to play for a verse or chorus, or you are rehearsing and the guitars keep doubling each other.",
    keywords: "classic loops progressions ideas genre style blues pop country rock jazz funk singalong turnaround what to play",
  },
  {
    href: "/jam/identify",
    title: "Chord Identifier",
    sub: "Tap or type notes, get the name",
    what: "Tap the frets you are holding, or type the notes, and it tells you the chord name.",
    why: "It names the shape under your fingers, including unusual ones, so you can write it down or call it to the band.",
    when: "You stumbled onto a nice sound and want to know what it is.",
    keywords: "name that chord what chord is this notes frets fingers identify",
  },
  {
    href: "/jam/transpose",
    title: "Transpose",
    sub: "Keys and capo",
    what: "Move chords or a whole chart to another key, and see capo spots that turn hard shapes into easy ones.",
    why: "Singers have a range. This moves the song to fit them and keeps the shapes comfortable for you.",
    when: "The song is too high for the singer, so you drop it three steps and need to know where to put the capo.",
    keywords: "key change capo up down semitone singer range",
  },
  {
    href: "/jam/setlist",
    title: "Setlist",
    sub: "Key, tempo, capo",
    what: "A song list with the key, capo and tempo for each one. It has a big one-song-at-a-time view for the stage.",
    why: "Everything you need between songs sits in one place, so you are not hunting through your phone.",
    when: "You are on stage and the next song is about to start.",
    keywords: "set list gig show order songs stage",
  },
  {
    href: "/jam/key-finder",
    title: "Key Finder",
    sub: "What key are we in?",
    what: "Add the chords you hear and it guesses the key, shows other possible keys and lists the chords that will fit.",
    why: "Knowing the key tells you which scales to solo with and which chords are safe to add.",
    when: "You are learning a song by ear and want to know where home is.",
    keywords: "what key find key by ear detect",
  },
  {
    href: "/jam/chart",
    title: "Chart",
    sub: "Big lyrics and chords",
    what: "Your song sheets with large type. Write chords inside the lyrics, transpose them, listen back, reharmonize them, import text and share. It also holds a library of popular chord-only song charts.",
    why: "One place for the songs you play, readable on a music stand or across a room, and it moves into any key.",
    when: "You are playing a song you do not know by heart.",
    keywords: "lyrics sheet songs tabs chord chart songbook share import",
  },
  {
    href: "/jam/scales",
    title: "Scales",
    sub: "What to play over a key",
    what: "Pick a key and a scale to see it on the neck, hear it and see the matching positions for harmonica.",
    why: "It answers \"what notes are safe here?\" and describes how each scale feels.",
    when: "It is your turn to take a solo and you want to know where to start.",
    keywords: "pentatonic blues major minor modes dorian mixolydian solo notes fretboard harmonica positions",
  },
  {
    href: "/jam/solo",
    title: "Solo Over Changes",
    sub: "Land on the chord changes",
    what: "Loops a chord progression and shows the best notes for each chord, with a cue for what is coming next bar.",
    why: "Good solos land on the chord notes. This trains you to hear and play them as the chords change.",
    when: "You can play the scale but your solo sounds like it ignores the band.",
    keywords: "improvise improvisation lead guide tones chord tones practice",
  },
  {
    href: "/jam/circle",
    title: "Circle of 5ths",
    sub: "Keys and what fits",
    what: "A tappable circle. Pick a key and it shows the chords that belong, the common progressions and the relative minor or major.",
    why: "It shows how keys relate, which makes key changes and borrowed chords easy to plan.",
    when: "You want to modulate for the last chorus, or you are not sure which chords belong together.",
    keywords: "circle of fifths relative minor key signature theory",
  },
  {
    href: "/jam/patterns",
    title: "Patterns",
    sub: "Strums, endings, blues",
    what: "Strum patterns, the 12-bar blues in numbers, and turnarounds and endings to finish a song cleanly.",
    why: "The strum and the ending are what make a song feel finished and together.",
    when: "The band is lost at the end of a tune, or your strumming feels stiff.",
    keywords: "strumming rhythm 12 bar blues turnaround ending intro",
  },
  {
    href: "/jam/tools",
    title: "Tuner & Tempo",
    sub: "Mic tuner, tap tempo",
    what: "A tuner that listens through the phone's microphone, reference tones to tune by ear, tap tempo and a metronome.",
    why: "Everything before the first note: in tune and in time.",
    when: "Right before you start, and every time someone says \"slower\" or \"faster\".",
    keywords: "tuner tune metronome click bpm tap tempo",
  },
  {
    href: "/harmonica",
    title: "Harmonica",
    sub: "Lessons and key finder",
    what: "Harmonica lessons, plus a finder that shows which harp to grab for a song's key.",
    why: "The wrong harmonica is the quickest way to ruin a jam. This tells you which one fits.",
    when: "The band is in D and you are standing there with a case of harps.",
    keywords: "harp blues harmonica key cross position",
  },
]

export const JAM_MODULE_BY_HREF: Record<string, JamModule> = Object.fromEntries(JAM_MODULES.map(m => [m.href, m]))

const files = import.meta.glob('./*.{wav,ogg,mp3}', {
  eager: true,
  import: 'default',
  query: '?url&no-inline',
})

// If a sound has several files, the type listed last wins. That way your own .mp3 takes
// over from the .wav that comes with the site.
const TYPES = ['wav', 'ogg', 'mp3']

const urlFor = (name) =>
  TYPES.map((type) => files[`./${name}.${type}`]).findLast(Boolean)

const VOLUME = 0.6

let context
const sounds = new Map()

async function load(name) {
  const url = urlFor(name)
  if (!url) return
  try {
    const response = await fetch(url)
    sounds.set(name, await context.decodeAudioData(await response.arrayBuffer()))
  } catch (error) {
    console.warn(`The sound ${name} can't be played.`, error)
  }
}

// Browsers only allow sound after a click, so call this from one. Loads the sounds the
// first time.
export function prepareSounds() {
  if (!window.AudioContext) return
  if (!context) {
    context = new AudioContext()
    load('reel_tick')
    load('reel_land')
  }
  context.resume().catch(() => {})
}

// Does nothing if the sound isn't ready, so a missing sound never holds up the page.
export function playSound(name) {
  const buffer = sounds.get(name)
  if (!buffer || context.state !== 'running') return
  const source = context.createBufferSource()
  const volume = context.createGain()
  source.buffer = buffer
  volume.gain.value = VOLUME
  source.connect(volume).connect(context.destination)
  source.start()
}

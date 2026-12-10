// Recorded cat meows, one per category. Sources and licences are in public/meows/CREDITS.md.
let current: HTMLAudioElement | null = null
let finishCurrent: (() => void) | null = null
const cache: Record<string, HTMLAudioElement> = {}

function clip(kind: string) {
  cache[kind] ??= new Audio(`${import.meta.env.BASE_URL}meows/${kind}.mp3`)
  return cache[kind]
}

export function playMeow(kind: string, onEnd?: () => void) {
  stopMeow()
  const audio = clip(kind)
  let done = false
  const finish = () => {
    if (done) return
    done = true
    audio.removeEventListener('ended', finish)
    audio.removeEventListener('error', finish)
    if (current === audio) {
      current = null
      finishCurrent = null
    }
    onEnd?.()
  }
  current = audio
  finishCurrent = finish
  audio.addEventListener('ended', finish)
  audio.addEventListener('error', finish)
  audio.currentTime = 0
  audio.play().catch(finish)
}

export function stopMeow() {
  if (!current) return
  current.pause()
  finishCurrent?.()
}

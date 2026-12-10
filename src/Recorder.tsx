import { useEffect, useMemo, useRef, useState } from 'react'
import { Cat, Paw } from './art'
import { sfx } from './bencho/sounds'

type Phase = 'ready' | 'listening' | 'cancel'

const MIN_HOLD_MS = 500
const CANCEL_DISTANCE = 120

function buzz(pattern: number | number[]) {
  try {
    navigator.vibrate?.(pattern)
  } catch {
    /* vibration is optional */
  }
}

export function Recorder({
  catName,
  readyHeadline,
  readySub,
  onDone,
  onQuiet,
  onBusy,
  demo,
}: {
  catName: string
  readyHeadline: string
  readySub: string
  onDone: (seconds: number) => void
  onQuiet: () => void
  onBusy: (busy: boolean) => void
  /** shows the listening state without a press, for still previews */
  demo?: boolean
}) {
  const [phase, setPhase] = useState<Phase>(demo ? 'listening' : 'ready')
  const [elapsed, setElapsed] = useState(0)
  const [drag, setDrag] = useState({ x: 0, y: 0 })
  const start = useRef({ t: 0, x: 0, y: 0 })
  const phaseRef = useRef<Phase>(demo ? 'listening' : 'ready')
  // the ref is written together with the state so pointer handlers never read a stale phase
  const go = (p: Phase) => {
    phaseRef.current = p
    setPhase(p)
  }

  const ticks = useMemo(
    () => Array.from({ length: 48 }, (_, i) => ({ angle: i * 7.5, dur: 0.45 + ((i * 37) % 11) / 16, delay: -((i * 53) % 17) / 10 })),
    [],
  )

  useEffect(() => {
    if (phase === 'ready') return
    if (demo) {
      setElapsed(3000)
      onBusy(true)
      return
    }
    const id = window.setInterval(() => setElapsed(Date.now() - start.current.t), 100)
    return () => window.clearInterval(id)
  }, [phase, demo, onBusy])

  useEffect(() => () => onBusy(false), [onBusy])

  const begin = (x: number, y: number) => {
    start.current = { t: Date.now(), x, y }
    setElapsed(0)
    setDrag({ x: 0, y: 0 })
    go('listening')
    onBusy(true)
    buzz(12)
    sfx('plop')
  }

  const move = (x: number, y: number) => {
    if (phaseRef.current === 'ready') return
    const dx = x - start.current.x
    const dy = y - start.current.y
    setDrag({ x: dx, y: dy })
    const far = Math.hypot(dx, dy) > CANCEL_DISTANCE
    if (far && phaseRef.current === 'listening') {
      go('cancel')
      buzz(8)
    } else if (!far && phaseRef.current === 'cancel') {
      go('listening')
    }
  }

  const end = () => {
    const was = phaseRef.current
    if (was === 'ready') return
    const held = Date.now() - start.current.t
    go('ready')
    setDrag({ x: 0, y: 0 })
    onBusy(false)
    if (was === 'cancel') return sfx('toss')
    if (held < MIN_HOLD_MS) onQuiet()
    else {
      buzz([10, 40, 10])
      onDone(Math.max(1, Math.round(held / 1000)))
    }
  }

  const seconds = Math.floor(elapsed / 1000)
  const listening = phase !== 'ready'
  // the paw follows the finger a little, so sliding away feels like pulling off the pad
  const pull = { transform: `translate(${drag.x * 0.22}px, ${drag.y * 0.22}px)` }

  return (
    <div className={`recorder recorder-${phase}`}>
      <div className="headline">
        <h1>{listening ? 'I’m all ears.' : readyHeadline}</h1>
        <p aria-live="polite">
          {phase === 'ready' && readySub}
          {phase === 'listening' && `Listening to ${catName}… 0:${String(seconds).padStart(2, '0')}`}
          {phase === 'cancel' && 'Let go to cancel.'}
        </p>
      </div>

      <div className="stage">
        <Cat mood={listening ? 'listening' : 'idle'} size={170} className="peek" />
        <svg className="voice-ring" viewBox="0 0 260 260" aria-hidden="true">
          {ticks.map((t) => (
            <g key={t.angle} transform={`rotate(${t.angle} 130 130)`}>
              <rect x="128.5" y="4" width="3" height="16" rx="1.5" style={{ animationDuration: `${t.dur}s`, animationDelay: `${t.delay}s` }} />
            </g>
          ))}
        </svg>
        <button
          className="paw-button"
          style={pull}
          aria-label={`Hold to record ${catName}`}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId)
            begin(e.clientX, e.clientY)
          }}
          onPointerMove={(e) => move(e.clientX, e.clientY)}
          onPointerUp={end}
          onPointerCancel={() => {
            phaseRef.current = 'cancel'
            end()
          }}
          onContextMenu={(e) => e.preventDefault()}
          onKeyDown={(e) => {
            if ((e.key === ' ' || e.key === 'Enter') && !e.repeat && phaseRef.current === 'ready') {
              e.preventDefault()
              begin(0, 0)
            }
            if (e.key === 'Escape' && phaseRef.current !== 'ready') {
              phaseRef.current = 'cancel'
              end()
            }
          }}
          onKeyUp={(e) => {
            if (e.key === ' ' || e.key === 'Enter') end()
          }}
        >
          <span className="cushion">
            <Paw size={96} />
          </span>
        </button>
      </div>

      <div className="hints">
        {phase === 'cancel' ? (
          <p>Slide back to keep listening.</p>
        ) : listening ? (
          <>
            <p>Release to finish.</p>
            <p>Slide away to cancel.</p>
          </>
        ) : (
          <>
            <p>Hold the paw to listen.</p>
            <p>Let go when the meow is done.</p>
          </>
        )}
      </div>
    </div>
  )
}

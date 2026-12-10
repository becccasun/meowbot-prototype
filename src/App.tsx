import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Cat, CategoryArt, Fish, Heart, Icon, Paw, Star, StatusGlyphs, ToyMouse, Yarn, type Category, type Mood } from './art'
import { Recorder } from './Recorder'
import { JellyTabs } from './bencho/JellyTabs'
import { sfx, type Sfx } from './bencho/sounds'
import { playMeow, stopMeow } from './sound'

type Scene = Category
type Meow = { id: string; scene: Scene; title: string; seconds: number; at: number; kept: boolean; rating?: number }
type Profile = { name: string; age: string; mood: string }
type Theme = 'light' | 'dark'

type Screen =
  | { s: 'home' }
  | { s: 'offline' }
  | { s: 'quiet' }
  | { s: 'scene'; seconds: number }
  | { s: 'thinking'; seconds: number; scene: Scene }
  | { s: 'clue'; id: string }
  | { s: 'saving'; id: string }
  | { s: 'saved'; id: string }
  | { s: 'meows' }
  | { s: 'recording'; id: string }
  | { s: 'cat' }
  | { s: 'editName' }
  | { s: 'profileSaved' }
  | { s: 'settings' }
  | { s: 'appearance' }
  | { s: 'tips' }

const SCENES: Record<Scene, { category: string; label: string; title: string; headline: string; tip: (name: string) => string }> = {
  company: { category: 'Company', label: 'Near me', title: 'Kitchen chat', headline: 'Company,\nmaybe?', tip: (n) => `Try giving ${n} some attention.` },
  food: { category: 'Food', label: 'By the bowl', title: 'Bowl-side meow', headline: 'Snack time,\nmaybe?', tip: () => 'Take a look at the bowl.' },
  play: { category: 'Play', label: 'Ready to play', title: 'An invitation to play', headline: 'Playtime,\nmaybe?', tip: () => 'Bring out a favorite toy.' },
  outside: { category: 'Outside', label: 'At the door', title: 'Door-side meow', headline: 'Going out,\nmaybe?', tip: () => 'Check the door or the window.' },
  sleep: { category: 'Sleep', label: 'Settling down', title: 'Bedtime chatter', headline: 'Sleepy,\nmaybe?', tip: () => 'Dim the lights and keep things quiet.' },
}
const SCENE_KEYS = Object.keys(SCENES) as Scene[]
const MOODS = ['Curious', 'Calm', 'Playful']
const STORE = 'meowbot-prototype-v2'
const HOUR = 3600_000

function startOfDay(t: number) {
  const d = new Date(t)
  d.setHours(0, 0, 0, 0)
  return d.getTime()
}

function seed() {
  const today = startOfDay(Date.now())
  const at = (daysAgo: number, h: number, m: number) => today - daysAgo * 24 * HOUR + h * HOUR + m * 60_000
  const meows: Meow[] = [
    { id: 'a', scene: 'company', title: 'Kitchen chat', seconds: 8, at: at(0, 9, 41), kept: true },
    { id: 'b', scene: 'food', title: 'Bowl-side meow', seconds: 6, at: at(0, 8, 10), kept: false },
    { id: 'c', scene: 'play', title: 'An invitation to play', seconds: 10, at: at(1, 18, 20), kept: true },
    { id: 'd', scene: 'outside', title: 'Window watch', seconds: 5, at: at(1, 16, 5), kept: true },
    { id: 'e', scene: 'food', title: 'Breakfast reminder', seconds: 7, at: at(1, 7, 2), kept: true },
    { id: 'f', scene: 'sleep', title: 'Bedtime chatter', seconds: 4, at: at(2, 22, 30), kept: true },
    { id: 'g', scene: 'company', title: 'Lap request', seconds: 6, at: at(2, 20, 15), kept: false },
    { id: 'h', scene: 'play', title: 'Zoomies warning', seconds: 3, at: at(3, 23, 40), kept: false },
  ]
  const profile: Profile = { name: 'Mochi', age: '3 years', mood: 'Curious' }
  return { meows, profile }
}

function load(): { meows: Meow[]; profile: Profile; theme: Theme } {
  const systemDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches
  const fallback = { ...seed(), theme: (systemDark ? 'dark' : 'light') as Theme }
  try {
    const raw = localStorage.getItem(STORE)
    return raw ? { ...fallback, ...JSON.parse(raw) } : fallback
  } catch {
    return fallback
  }
}

function dayLabel(at: number) {
  const days = Math.round((startOfDay(Date.now()) - startOfDay(at)) / (24 * HOUR))
  if (days <= 0) return 'Today'
  if (days === 1) return 'Yesterday'
  return new Date(at).toLocaleDateString(undefined, { month: 'long', day: 'numeric' })
}
const clock = (at: number) => new Date(at).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
const secondsLabel = (n: number) => `${n} second${n === 1 ? '' : 's'}`
const mmss = (n: number) => `00:${String(Math.floor(n)).padStart(2, '0')}`

// ?screen=clue (and so on) opens the app on one screen with the sample data, for the Figma file and the slide deck
const PREVIEW = new URLSearchParams(location.search).get('screen')
const PREVIEWS: Record<string, Screen[]> = {
  home: [{ s: 'home' }],
  listening: [{ s: 'home' }],
  scene: [{ s: 'home' }, { s: 'scene', seconds: 8 }],
  thinking: [{ s: 'home' }, { s: 'thinking', seconds: 8, scene: 'food' }],
  clue: [{ s: 'home' }, { s: 'clue', id: 'b' }],
  saved: [{ s: 'home' }, { s: 'saved', id: 'b' }],
  history: [{ s: 'meows' }],
  meow: [{ s: 'meows' }, { s: 'recording', id: 'c' }],
  cat: [{ s: 'cat' }],
  notes: [{ s: 'cat' }, { s: 'tips' }],
  settings: [{ s: 'cat' }, { s: 'settings' }],
  appearance: [{ s: 'cat' }, { s: 'settings' }, { s: 'appearance' }],
  error: [{ s: 'home' }, { s: 'offline' }],
}

export default function App() {
  const initial = useMemo(() => (PREVIEW ? { ...seed(), theme: (new URLSearchParams(location.search).get('theme') === 'dark' ? 'dark' : 'light') as Theme } : load()), [])
  const [meows, setMeows] = useState(initial.meows)
  const [profile, setProfile] = useState(initial.profile)
  const [theme, setTheme] = useState<Theme>(initial.theme)
  const [draft, setDraft] = useState(initial.profile)
  const [stack, setStack] = useState<Screen[]>((PREVIEW && PREVIEWS[PREVIEW]) || [{ s: 'home' }])
  const [busy, setBusy] = useState(false)
  const [dir, setDir] = useState<'forward' | 'back' | 'tab'>('tab')
  const [keptOnly, setKeptOnly] = useState(false)
  const [filter, setFilter] = useState<Scene | null>(null)
  const [sounding, setSounding] = useState<string | null>(null)
  const scale = useFit()
  const quickPlay = (m: Meow) => {
    if (sounding === m.id) {
      stopMeow()
      setSounding(null)
      return
    }
    setSounding(m.id)
    playMeow(m.scene, () => setSounding((id) => (id === m.id ? null : id)))
  }
  const openKeepers = () => {
    sfx('whisk')
    setKeptOnly(true)
    setFilter(null)
    setDir('forward')
    setStack([{ s: 'meows' }])
  }

  useEffect(() => {
    if (PREVIEW) return
    localStorage.setItem(STORE, JSON.stringify({ meows, profile, theme }))
  }, [meows, profile, theme])
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', theme === 'dark' ? '#180f0d' : '#ffffff')
  }, [theme])

  const screen = stack[stack.length - 1]
  // Each move plays one Bencho sound; pass null where the caller plays a more specific one.
  const push = (next: Screen, sound: Sfx | null = 'whisk') => (sound && sfx(sound), setDir('forward'), setStack((st) => [...st, next]))
  const replace = (next: Screen, sound: Sfx | null = null) => (sound && sfx(sound), setDir('forward'), setStack((st) => [...st.slice(0, -1), next]))
  const back = () => (sfx('step'), setDir('back'), setStack((st) => (st.length > 1 ? st.slice(0, -1) : st)))
  const tab = (next: Screen, sound: Sfx | null = 'tick') => (sound && sfx(sound), setDir('tab'), setStack([next]))
  const root = (...next: Screen[]) => (setDir('forward'), setStack(next))

  const name = profile.name.trim() || 'your cat'
  const find = (id: string) => meows.find((m) => m.id === id)

  const header = (title = '', action?: ReactNode, showBack = stack.length > 1) => (
    <header className="bar">
      <div className="slot">
        {showBack && (
          <button className="icon-button" onClick={back} aria-label="Back">
            <Icon name="back" />
          </button>
        )}
      </div>
      <div className="bar-title">{title}</div>
      <div className="slot">{action}</div>
    </header>
  )

  const row = (m: Meow, sub: string) => (
    <div key={m.id} className="row">
      <button className="row-main" onClick={() => push({ s: 'recording', id: m.id })}>
        <CategoryArt cat={m.scene} size={44} />
        <span className="row-copy">
          <strong>{m.title}</strong>
          <span>{sub}</span>
        </span>
      </button>
      <button
        className={`icon-button row-play ${sounding === m.id ? 'sounding' : ''}`}
        onClick={() => quickPlay(m)}
        aria-label={sounding === m.id ? `Stop ${m.title}` : `Play ${m.title}`}
      >
        <Icon name="volume" size={24} />
      </button>
    </div>
  )

  let body: ReactNode = null
  let nav: 'home' | 'history' | 'cat' | null = null

  switch (screen.s) {
    case 'home': {
      nav = 'home'
      body = (
        <>
          {header('Meowbot', undefined, false)}
          <main className="content">
            <Recorder
              catName={name}
              readyHeadline={'Hi, little\nfriend.'}
              readySub="Record a meow to get a clue."
              demo={PREVIEW === 'listening'}
              onBusy={setBusy}
              onQuiet={() => push({ s: 'quiet' }, 'bump')}
              onDone={(seconds) => push({ s: 'scene', seconds })}
            />
          </main>
        </>
      )
      break
    }
    case 'quiet':
      body = (
        <>
          {header()}
          <main className="content">
            <div className="headline">
              <h1>{'A shy\nmeow.'}</h1>
            </div>
            <div className="art">
              <Cat mood="shy" />
            </div>
            <p className="note">That meow was too quiet. Hold the paw down for as long as {name} is meowing.</p>
            <div className="grow" />
            <button className="primary" onClick={back}>
              Try again
            </button>
          </main>
        </>
      )
      break
    // Shown in the design file as the error state. Nothing in the prototype leads here; open ?screen=error to see it.
    case 'offline':
      body = (
        <>
          {header('', undefined, false)}
          <main className="content">
            <div className="headline">
              <h1>{'Lost the\nsignal.'}</h1>
            </div>
            <div className="art">
              <Cat mood="shy" />
            </div>
            <p className="note">Meowbot can’t connect right now. Check your connection and try again.</p>
            <div className="grow" />
            <button className="primary" onClick={back}>
              Try again
            </button>
            <button className="text-button" onClick={() => tab({ s: 'home' })}>
              Back home
            </button>
          </main>
        </>
      )
      break
    case 'scene':
      body = (
        <>
          {header()}
          <main className="content">
            <div className="headline">
              <h1>What’s the scene?</h1>
              <p>Pick the closest match.</p>
            </div>
            <div className="grow" />
            <div className="choices tight">
              {SCENE_KEYS.map((k) => (
                <button key={k} className="choice warm" onClick={() => replace({ s: 'thinking', seconds: screen.seconds, scene: k }, 'glint')}>
                  <CategoryArt cat={k} size={40} />
                  <span>{SCENES[k].label}</span>
                  <Icon name="next" />
                </button>
              ))}
            </div>
            <div className="grow" />
            <button className="text-button" onClick={back}>
              Cancel
            </button>
            <Steps at={1} of={3} />
          </main>
        </>
      )
      break
    case 'thinking':
      body = (
        <Thinking
          scene={screen.scene}
          seconds={screen.seconds}
          frozen={!!PREVIEW}
          earlier={meows.filter((m) => m.scene === screen.scene).length}
          onDone={() => {
            const id = String(Date.now())
            setMeows((ms) => [{ id, scene: screen.scene, title: SCENES[screen.scene].title, seconds: screen.seconds, at: Date.now(), kept: false }, ...ms])
            replace({ s: 'clue', id }, 'pip')
          }}
        />
      )
      break
    case 'clue': {
      const m = find(screen.id)
      if (!m) break
      const tip = SCENES[m.scene].tip(name)
      body = (
        <>
          {header()}
          <main className="content">
            <div className="headline">
              <h1>{SCENES[m.scene].headline}</h1>
            </div>
            <div className="art">
              <SceneArt scene={m.scene} />
            </div>
            <p className="note">{tip}</p>
            <Rating
              value={m.rating ?? 0}
              onRate={(n) => (sfx(n >= 4 ? 'glint' : 'pip'), setMeows((ms) => ms.map((x) => (x.id === m.id ? { ...x, rating: n } : x))))}
            />
            <div className="grow" />
            {m.kept ? (
              <button className="warm-button" onClick={openKeepers}>
                See my keepers
              </button>
            ) : (
              <button className="warm-button" onClick={() => replace({ s: 'saving', id: m.id }, 'plop')}>
                Keep this meow
              </button>
            )}
            <button
              className="text-button"
              onClick={() => {
                const fromHistory = stack.some((x) => x.s === 'recording')
                setMeows((ms) => ms.filter((x) => x.id !== m.id))
                tab(fromHistory ? { s: 'meows' } : { s: 'home' }, 'toss')
              }}
            >
              Discard this meow
            </button>
          </main>
        </>
      )
      break
    }
    case 'saving':
      body = (
        <Saving
          onDone={() => {
            setMeows((ms) => ms.map((m) => (m.id === screen.id ? { ...m, kept: true } : m)))
            replace({ s: 'saved', id: screen.id }, 'landed')
          }}
        />
      )
      break
    case 'saved':
      body = (
        <>
          {header('', undefined, false)}
          <main className="content">
            <div className="headline">
              <h1>Boop, saved.</h1>
            </div>
            <div className="grow" />
            <div className="art">
              <Cat mood="happy" />
            </div>
            <p className="note">This meow is in your keepers.</p>
            <div className="grow" />
            <button className="warm-button" onClick={openKeepers}>
              See my keepers
            </button>
            <button className="text-button" onClick={() => tab({ s: 'home' })}>
              Back home
            </button>
          </main>
        </>
      )
      break
    case 'meows': {
      nav = 'history'
      const pool = keptOnly ? meows.filter((m) => m.kept) : meows
      const shown = filter ? pool.filter((m) => m.scene === filter) : pool
      const groups: [string, Meow[]][] = []
      for (const m of shown) {
        const label = dayLabel(m.at)
        const g = groups.find((x) => x[0] === label)
        g ? g[1].push(m) : groups.push([label, [m]])
      }
      body = (
        <>
          <main className="content top">
            <div className="headline">
              <h1>{keptOnly ? 'The keepers.' : 'My meows.'}</h1>
            </div>
            {meows.length === 0 ? (
              <>
                <div className="art">
                  <Cat mood="idle" />
                </div>
                <p className="note">Meows you record will show up here.</p>
                <div className="grow" />
                <button className="primary" onClick={() => tab({ s: 'home' })}>
                  Catch the first one
                </button>
              </>
            ) : (
              <>
                <JellyTabs label="Show" options={['All meows', 'Keepers']} value={keptOnly ? 1 : 0} onChange={(i) => (sfx('tick'), setKeptOnly(i === 1))} />
                <div className="tiles" role="group" aria-label="Categories">
                  {SCENE_KEYS.map((k) => {
                    const count = pool.filter((m) => m.scene === k).length
                    return (
                      <button
                        key={k}
                        className={`tile ${filter === k ? 'on' : ''}`}
                        aria-pressed={filter === k}
                        disabled={count === 0}
                        onClick={() => (sfx('tick'), setFilter(filter === k ? null : k))}
                      >
                        <CategoryArt cat={k} size={44} />
                        <strong>{SCENES[k].category}</strong>
                        <span>{count}</span>
                      </button>
                    )
                  })}
                </div>
                <div className="list">
                  {groups.map(([label, items]) => (
                    <section key={label}>
                      <h2>{label}</h2>
                      {items.map((m) => row(m, `${clock(m.at)}, ${secondsLabel(m.seconds)}`))}
                    </section>
                  ))}
                  {shown.length === 0 && (
                    <p className="note">
                      {filter ? `No ${SCENES[filter].category.toLowerCase()} meows here yet.` : 'Meows you keep will show up here.'}
                    </p>
                  )}
                </div>
              </>
            )}
          </main>
        </>
      )
      break
    }
    case 'recording': {
      const m = find(screen.id)
      if (!m) break
      body = (
        <>
          {header(
            '',
            <button
              className="icon-button"
              onClick={() => (sfx(m.kept ? 'tick' : 'pip'), setMeows((ms) => ms.map((x) => (x.id === m.id ? { ...x, kept: !x.kept } : x))))}
              aria-label={m.kept ? 'Remove from keepers' : 'Keep this meow'}
              aria-pressed={m.kept}
            >
              <Icon name={m.kept ? 'bookmarkOn' : 'bookmark'} />
            </button>,
          )}
          <Playback key={m.id} meow={m} onClue={() => push({ s: 'clue', id: m.id })} />
        </>
      )
      break
    }
    case 'cat':
      nav = 'cat'
      body = (
        <>
          {header(
            '',
            <button className="icon-button" onClick={() => push({ s: 'settings' })} aria-label="Settings">
              <Icon name="more" />
            </button>,
            false,
          )}
          <main className="content cat-page">
            <div className="grow" />
            <PetCat name={name} />
            <div className="headline profile">
              <h1>{name}</h1>
              <p>{profile.mood}</p>
              <p>{profile.age}</p>
            </div>
            <div className="grow" />
            <button
              className="warm-button"
              onClick={() => {
                setDraft(profile)
                push({ s: 'editName' })
              }}
            >
              About {name}
            </button>
            <button className="choice quiet" onClick={() => push({ s: 'tips' })}>
              <span>Care notes</span>
              <Icon name="next" />
            </button>
          </main>
        </>
      )
      break
    case 'editName': {
      const ready = draft.name.trim() && draft.age.trim()
      body = (
        <>
          {header(`About ${profile.name}`)}
          <form
            className="content about"
            onSubmit={(e) => {
              e.preventDefault()
              if (!ready) return
              setProfile({ name: draft.name.trim(), age: draft.age.trim(), mood: draft.mood })
              sfx('landed')
              root({ s: 'cat' }, { s: 'profileSaved' })
            }}
          >
            <label className="field">
              <span>What do you call your cat?</span>
              <input
                value={draft.name}
                maxLength={16}
                autoCapitalize="words"
                autoComplete="off"
                enterKeyHint="next"
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              />
            </label>
            <label className="field">
              <span>How old is {draft.name.trim() || 'your cat'}?</span>
              <input
                value={draft.age}
                maxLength={20}
                autoComplete="off"
                enterKeyHint="done"
                onChange={(e) => setDraft({ ...draft, age: e.target.value })}
              />
            </label>
            <div className="field" role="radiogroup" aria-label="Personality">
              <span>What is {draft.name.trim() || 'your cat'} like?</span>
              <div className="moods">
                {MOODS.map((mood) => (
                  <button
                    key={mood}
                    type="button"
                    role="radio"
                    aria-checked={draft.mood === mood}
                    className={draft.mood === mood ? 'mood on' : 'mood'}
                    onClick={() => (sfx('tick'), setDraft({ ...draft, mood }))}
                  >
                    {mood}
                  </button>
                ))}
              </div>
            </div>
            <div className="grow" />
            <button className="primary" type="submit" disabled={!ready}>
              Save these details
            </button>
          </form>
        </>
      )
      break
    }
    case 'profileSaved':
      body = (
        <>
          {header('', undefined, false)}
          <main className="content">
            <div className="headline">
              <h1>{`Looking good,\n${name}.`}</h1>
            </div>
            <div className="grow" />
            <div className="art">
              <Cat mood="happy" />
            </div>
            <div className="grow" />
            <button className="warm-button" onClick={back}>
              Back to {name}
            </button>
          </main>
        </>
      )
      break
    case 'settings':
      body = (
        <>
          {header()}
          <main className="content">
            <div className="headline">
              <h1>Settings.</h1>
            </div>
            <div className="grow" />
            <div className="choices">
              <button className="choice quiet" onClick={() => push({ s: 'appearance' })}>
                <span>Appearance</span>
                <em>{theme === 'dark' ? 'Dark' : 'Light'}</em>
                <Icon name="next" />
              </button>
              <button className="choice quiet" onClick={() => push({ s: 'tips' })}>
                <span>Care notes</span>
                <Icon name="next" />
              </button>
              <button
                className="choice quiet"
                onClick={() => {
                  const fresh = seed()
                  setMeows(fresh.meows)
                  setProfile(fresh.profile)
                  tab({ s: 'home' }, 'toss')
                }}
              >
                <span>Reset the sample meows</span>
              </button>
            </div>
            <div className="grow" />
            <p className="note small">Meowbot, a student concept</p>
          </main>
        </>
      )
      break
    case 'appearance':
      body = (
        <>
          {header()}
          <main className="content">
            <div className="headline">
              <h1>{'Light or\nafter dark?'}</h1>
            </div>
            <div className="grow" />
            <div className="choices" role="radiogroup" aria-label="Appearance">
              {(['light', 'dark'] as Theme[]).map((t) => (
                <button key={t} role="radio" aria-checked={theme === t} className={`choice ${theme === t ? 'selected' : 'quiet'}`} onClick={() => (sfx('tick'), setTheme(t))}>
                  <span>{t === 'light' ? 'Light' : 'Dark'}</span>
                  {theme === t && <Icon name="check" />}
                </button>
              ))}
            </div>
            <div className="grow" />
          </main>
        </>
      )
      break
    case 'tips':
      body = (
        <>
          {header()}
          <Tips name={name} meows={meows} onTry={() => tab({ s: 'home' })} />
        </>
      )
      break
  }

  if (!body) {
    // a recording was removed (for example by a reset) while its screen was open
    body = (
      <>
        {header()}
        <main className="content">
          <div className="headline">
            <h1>{'That meow\nis gone.'}</h1>
          </div>
          <div className="grow" />
          <button className="primary" onClick={() => tab({ s: 'meows' })}>
            Back to my meows
          </button>
        </main>
      </>
    )
  }

  const key = stack.length + screen.s + ('id' in screen ? screen.id : '')
  return (
    <div className="desk">
      <div className="device" style={{ zoom: PREVIEW ? 1 : scale }}>
      <div className="phone">
        <div className="status" aria-hidden="true">
          <strong>9:41</strong>
          <i className="island" />
          <StatusGlyphs />
        </div>
        <div key={key} className={`screen enter-${dir}`}>
          {body}
        </div>
        {nav && (
          <nav className={`tabs ${busy ? 'tabs-hidden' : ''}`} aria-label="Main">
            {(
              [
                ['home', 'Home', 'home', { s: 'home' }],
                ['history', 'History', 'history', { s: 'meows' }],
                ['cat', 'My cat', 'paw', { s: 'cat' }],
              ] as const
            ).map(([id, label, icon, target]) => (
              <button key={id} className={nav === id ? 'on' : ''} aria-current={nav === id ? 'page' : undefined} onClick={() => tab(target)}>
                <span className="tab-icon">
                  <Icon name={icon} />
                </span>
                {label}
              </button>
            ))}
          </nav>
        )}
        <i className="home-indicator" aria-hidden="true" />
      </div>
      </div>
    </div>
  )
}

/** On a laptop the iPhone frame is 852px tall; shrink it to fit shorter windows. */
function useFit() {
  const [scale, setScale] = useState(1)
  useEffect(() => {
    const fit = () => setScale(window.innerWidth < 520 ? 1 : Math.min(1, (window.innerHeight - 24) / 876))
    fit()
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [])
  return scale
}

function Steps({ at, of }: { at: number; of: number }) {
  return (
    <div className="steps" role="img" aria-label={`Step ${at + 1} of ${of}`}>
      {Array.from({ length: of }, (_, i) => (
        <i key={i} className={i === at ? 'on' : ''} />
      ))}
    </div>
  )
}

function SceneArt({ scene }: { scene: Scene }) {
  const mood: Mood = scene === 'play' || scene === 'outside' ? 'listening' : scene === 'sleep' ? 'happy' : 'idle'
  return (
    <div className={`scene-art scene-${scene}`}>
      <Cat mood={mood} size={150} />
      <span className="prop">
        <CategoryArt cat={scene} size={scene === 'food' ? 84 : 64} />
      </span>
    </div>
  )
}

const SOUND_READ: Record<Scene, string> = {
  company: 'Soft, rising pitch',
  food: 'Loud and repeated',
  play: 'Short, chirpy bursts',
  outside: 'Long and drawn out',
  sleep: 'Low and quiet',
}
const STEP_MS = 620

function Thinking({ scene, seconds, earlier, frozen, onDone }: { scene: Scene; seconds: number; earlier: number; frozen?: boolean; onDone: () => void }) {
  const done = useRef(onDone)
  done.current = onDone
  const hour = new Date().getHours()
  const part = hour >= 5 && hour < 12 ? 'Morning' : hour >= 12 && hour < 17 ? 'Afternoon' : hour >= 17 && hour < 22 ? 'Evening' : 'Late night'
  const category = SCENES[scene].category.toLowerCase()
  const steps = [
    `Heard a ${seconds} second meow`,
    SOUND_READ[scene],
    `Scene: ${SCENES[scene].label.toLowerCase()}`,
    `${part}, ${earlier} earlier ${category} ${earlier === 1 ? 'meow' : 'meows'}`,
    `Closest match: ${category}`,
  ]
  const [shown, setShown] = useState(frozen ? 5 : 1)
  useEffect(() => {
    if (!frozen) sfx('murmur', 1.6)
  }, [frozen])
  useEffect(() => {
    if (frozen) return
    if (shown > 1) sfx('pip', 0.35)
    const last = shown >= steps.length
    const id = window.setTimeout(() => (last ? done.current() : setShown((n) => n + 1)), last ? STEP_MS + 250 : STEP_MS)
    return () => window.clearTimeout(id)
  }, [shown, steps.length, frozen])
  return (
    <>
      <header className="bar" />
      <main className="content">
        <div className="headline">
          <h1>{'Thinking cat\nthoughts…'}</h1>
        </div>
        <div className="art small">
          <Cat mood="thinking" size={112} />
        </div>
        <ol className="thoughts" aria-live="polite">
          {steps.slice(0, shown).map((text, i) => (
            <li key={text} className={i === shown - 1 ? 'now' : ''}>
              {i === shown - 1 ? <i className="spin" /> : <Icon name="check" />}
              <span>{text}</span>
            </li>
          ))}
        </ol>
        <div className="grow" />
        <Steps at={2} of={3} />
      </main>
    </>
  )
}

function Saving({ onDone }: { onDone: () => void }) {
  const done = useRef(onDone)
  done.current = onDone
  useEffect(() => {
    try {
      navigator.vibrate?.([0, 380, 30])
    } catch {
      /* optional */
    }
    const id = window.setTimeout(() => done.current(), 1100)
    return () => window.clearTimeout(id)
  }, [])
  return (
    <>
      <header className="bar" />
      <main className="content">
        <div className="grow" />
        <div className="stamp" aria-label="Saving">
          <span className="stamp-print">
            <Paw size={120} />
          </span>
          <span className="stamp-paw">
            <Paw size={120} />
          </span>
        </div>
        <div className="grow" />
      </main>
    </>
  )
}

function Playback({ meow, onClue }: { meow: Meow; onClue: () => void }) {
  const [playing, setPlaying] = useState(false)
  const [t, setT] = useState(0)
  const wave = useRef<HTMLDivElement>(null)
  const bars = useMemo(() => {
    let x = meow.id.split('').reduce((a, c) => a + c.charCodeAt(0), 7)
    return Array.from({ length: 36 }, (_, i) => {
      x = (x * 9301 + 49297) % 233280
      const envelope = Math.sin((i / 35) * Math.PI) * 0.7 + 0.3
      return 0.18 + (x / 233280) * 0.82 * envelope
    })
  }, [meow.id])

  useEffect(() => {
    if (!playing) return
    let last = performance.now()
    let raf = 0
    const step = (now: number) => {
      const dt = (now - last) / 1000
      last = now
      setT((v) => {
        const next = v + dt
        if (next >= meow.seconds) {
          setPlaying(false)
          return 0
        }
        return next
      })
      raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [playing, meow.seconds])

  const scrub = (clientX: number) => {
    const r = wave.current!.getBoundingClientRect()
    setT(Math.min(0.999, Math.max(0, (clientX - r.left) / r.width)) * meow.seconds)
  }
  const progress = t / meow.seconds
  const started = playing || t > 0

  return (
    <main className="content">
      <div className="art small">
        <CategoryArt cat={meow.scene} size={72} />
      </div>
      <div className="headline">
        <h1>{meow.title}</h1>
        <p>{started ? `${mmss(t)} / ${mmss(meow.seconds)}` : `${dayLabel(meow.at)}, ${secondsLabel(meow.seconds)}`}</p>
      </div>
      <div className="grow" />
      <div
        ref={wave}
        className="wave"
        role="slider"
        tabIndex={0}
        aria-label="Position in the recording"
        aria-valuemin={0}
        aria-valuemax={meow.seconds}
        aria-valuenow={Math.round(t)}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          scrub(e.clientX)
        }}
        onPointerMove={(e) => e.buttons > 0 && scrub(e.clientX)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') setT((v) => Math.min(meow.seconds - 0.01, v + 1))
          if (e.key === 'ArrowLeft') setT((v) => Math.max(0, v - 1))
        }}
      >
        {bars.map((h, i) => (
          <i key={i} className={i / bars.length < progress ? 'played' : ''} style={{ height: `${h * 100}%` }} />
        ))}
      </div>
      <div className="grow" />
      <button
        className="primary"
        onClick={() => {
          playing ? stopMeow() : playMeow(meow.scene)
          setPlaying((p) => !p)
        }}
      >
        <Icon name={playing ? 'pause' : 'play'} />
        {playing ? 'Pause' : 'Play this meow'}
      </button>
      <button className="text-button" onClick={onClue}>
        See the clue
      </button>
    </main>
  )
}

const CONFETTI_COLORS = ['var(--primary)', 'var(--cat-accent)', 'var(--error)', 'var(--ring)', 'var(--scene-border)']

type Piece = { kind: number; color: string; dx: number; dy: number; fall: number; rot: number; size: number; delay: number }

function burst(): Piece[] {
  return Array.from({ length: 26 }, (_, i) => {
    // spread around the full circle, biased upward so pieces arc over the photo
    const angle = (i / 26) * Math.PI * 2 + Math.random() * 0.4
    const reach = 96 + Math.random() * 70
    return {
      kind: i % 5,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      dx: Math.cos(angle) * reach,
      dy: Math.sin(angle) * reach * 0.8 - 46,
      fall: 60 + Math.random() * 60,
      rot: (Math.random() - 0.5) * 540,
      size: 12 + Math.random() * 8,
      delay: Math.random() * 60,
    }
  })
}

function ConfettiShape({ kind, color, size }: { kind: number; color: string; size: number }) {
  if (kind === 0) return <Paw size={size + 4} color={color} />
  if (kind === 1) return <Star size={size + 2} color={color} />
  if (kind === 2)
    return (
      <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
        <path d="M20 34 C4 22 6 8 14 8 c4 0 6 3 6 5 c0 -2 2 -5 6 -5 c8 0 10 14 -6 26z" fill={color} />
      </svg>
    )
  if (kind === 3) return <i style={{ width: size * 0.6, height: size * 0.6, borderRadius: '50%', background: color }} />
  return <i style={{ width: size * 0.45, height: size, borderRadius: 3, background: color }} />
}

function PetCat({ name }: { name: string }) {
  const [bursts, setBursts] = useState<{ id: number; pieces: Piece[] }[]>([])
  const next = useRef(0)
  const timers = useRef<number[]>([])
  const pop = () => {
    const id = next.current++
    sfx('plop')
    sfx('pip')
    try {
      navigator.vibrate?.(15)
    } catch {
      /* optional */
    }
    // keep at most three bursts on screen so fast tapping stays light
    setBursts((b) => [...b.slice(-2), { id, pieces: burst() }])
    timers.current.push(window.setTimeout(() => setBursts((b) => b.filter((x) => x.id !== id)), 1300))
  }
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), [])
  return (
    <div className="pet-scene">
      <span className="deco d-yarn">
        <Yarn size={44} />
      </span>
      <span className="deco d-fish">
        <Fish size={46} />
      </span>
      <span className="deco d-mouse">
        <ToyMouse size={52} />
      </span>
      <span className="deco d-paw1">
        <Paw size={26} color="var(--border)" />
      </span>
      <span className="deco d-paw2">
        <Paw size={20} color="var(--border)" />
      </span>
      <span className="deco d-paw3">
        <Paw size={24} color="var(--border)" />
      </span>
      <span className="deco d-star1">
        <Star size={22} />
      </span>
      <span className="deco d-star2">
        <Star size={14} color="var(--ring)" />
      </span>
      <span className="deco d-star3">
        <Star size={16} />
      </span>
      <button className="pet" aria-label={`Celebrate ${name}`} onClick={pop}>
        <img src={`${import.meta.env.BASE_URL}mochi.jpg`} alt="" draggable={false} />
      </button>
      <span className="confetti" aria-hidden="true">
        {bursts.map((b) =>
          b.pieces.map((c, i) => (
            <span
              key={`${b.id}-${i}`}
              style={{ '--dx': `${c.dx}px`, '--dy': `${c.dy}px`, '--fall': `${c.fall}px`, '--rot': `${c.rot}deg`, animationDelay: `${c.delay}ms` } as CSSProperties}
            >
              <ConfettiShape kind={c.kind} color={c.color} size={c.size} />
            </span>
          )),
        )}
      </span>
    </div>
  )
}

const TRAITS: Record<Scene, { trait: string; about: (n: string) => string }> = {
  company: { trait: 'A shadow', about: (n) => `${n} meows most when you are close by. Those meows are usually a request for attention, and a few minutes of fuss tends to settle them.` },
  food: { trait: 'A mealtime announcer', about: (n) => `${n} meows most around the bowl. Regular feeding times usually make these meows shorter and less frequent.` },
  play: { trait: 'A playmate', about: (n) => `${n} meows most when there is energy to burn. Two short play sessions a day suit a cat like this better than one long one.` },
  outside: { trait: 'A window watcher', about: (n) => `${n} meows most at doors and windows. A perch with a view gives ${n} somewhere to watch from.` },
  sleep: { trait: 'A bedtime talker', about: (n) => `${n} meows most while settling down. A steady evening routine helps the chatter wind down sooner.` },
}

function Tips({ name, meows, onTry }: { name: string; meows: Meow[]; onTry: () => void }) {
  const counts = SCENE_KEYS.map((k) => ({ k, n: meows.filter((m) => m.scene === k).length })).sort((a, b) => b.n - a.n)
  const total = meows.length
  if (!total) {
    return (
      <main className="content">
        <div className="headline">
          <h1>{'No notes\nyet.'}</h1>
          <p>{`Record a few meows and notes about ${name} will show up here.`}</p>
        </div>
        <div className="grow" />
        <button className="primary" onClick={onTry}>
          Record a meow
        </button>
      </main>
    )
  }
  const top = counts[0]
  const days = Math.max(1, Math.round((startOfDay(Date.now()) - startOfDay(Math.min(...meows.map((m) => m.at)))) / (24 * HOUR)) + 1)
  const parts = [
    { label: 'Mornings', n: 0 },
    { label: 'Afternoons', n: 0 },
    { label: 'Evenings', n: 0 },
    { label: 'Nights', n: 0 },
  ]
  for (const m of meows) {
    const h = new Date(m.at).getHours()
    parts[h >= 5 && h < 12 ? 0 : h < 17 && h >= 12 ? 1 : h >= 17 && h < 22 ? 2 : 3].n++
  }
  const busiest = [...parts].sort((a, b) => b.n - a.n)[0]
  const usual = Math.round(meows.reduce((sum, m) => sum + m.seconds, 0) / total)
  const longest = [...meows].sort((a, b) => b.seconds - a.seconds)[0]
  const kept = meows.filter((m) => m.kept).length
  return (
    <main className="content notes">
      <div className="notes-head">
        <img src={`${import.meta.env.BASE_URL}mochi.jpg`} alt="" />
        <div>
          <h1>{`${name}'s notes`}</h1>
          <p>{`From ${total} ${total === 1 ? 'meow' : 'meows'} over ${days} ${days === 1 ? 'day' : 'days'}`}</p>
        </div>
      </div>

      <section>
        <h2>Personality</h2>
        <p className="trait">{TRAITS[top.k].trait}</p>
        <p>{TRAITS[top.k].about(name)}</p>
      </section>

      <section>
        <h2>{`What ${name} asks for`}</h2>
        <ul className="bars">
          {counts.map(({ k, n }) => (
            <li key={k}>
              <CategoryArt cat={k} size={28} />
              <span className="bar-name">{SCENES[k].category}</span>
              <span className="bar-track">
                <i style={{ width: `${(n / top.n) * 100}%` }} />
              </span>
              <span className="bar-count">{n}</span>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2>Habits</h2>
        <dl className="facts">
          <div>
            <dt>Most talkative</dt>
            <dd>{busiest.label}</dd>
          </div>
          <div>
            <dt>Usual meow</dt>
            <dd>{`${usual} seconds`}</dd>
          </div>
          <div>
            <dt>Longest meow</dt>
            <dd>{`${longest.seconds} seconds`}</dd>
          </div>
          <div>
            <dt>Keepers</dt>
            <dd>{`${kept} of ${total}`}</dd>
          </div>
        </dl>
      </section>

      <section>
        <h2>Breed</h2>
        <dl className="facts">
          <div>
            <dt>Best guess</dt>
            <dd>Domestic shorthair</dd>
          </div>
          <div>
            <dt>Coat</dt>
            <dd>Black and white</dd>
          </div>
        </dl>
        <p className="fine">{`A guess from ${name}'s photo. A vet can confirm the breed.`}</p>
      </section>

      <section>
        <h2>Try this</h2>
        <p>{SCENES[top.k].tip(name)}</p>
      </section>

      <button className="primary" onClick={onTry}>
        Record a meow
      </button>
    </main>
  )
}

const RATING_REPLY = ['', 'Way off. Noted.', 'Not quite. Noted.', 'Somewhat close. Noted.', 'Pretty close. Thanks.', 'Spot on. Thanks.']

function Rating({ value, onRate }: { value: number; onRate: (n: number) => void }) {
  const [burst, setBurst] = useState(0)
  return (
    <div className="rating">
      <h2>Did this translation seem accurate?</h2>
      <div className="stars" role="radiogroup" aria-label="Accuracy, 1 to 5 stars" key={`s${burst}`}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            role="radio"
            aria-checked={value === n}
            aria-label={`${n} star${n > 1 ? 's' : ''}`}
            className={n <= value ? 'star on' : 'star'}
            style={{ animationDelay: `${(n - 1) * 55}ms` }}
            onClick={() => (onRate(n), setBurst((b) => b + 1))}
          >
            <svg width="34" height="34" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 2.6l2.8 5.9 6.4.8-4.7 4.5 1.2 6.4L12 17.1l-5.7 3.1 1.2-6.4L2.8 9.3l6.4-.8z" strokeLinejoin="round" strokeWidth="1.8" />
            </svg>
          </button>
        ))}
      </div>
      <p className="rating-reply" key={`r${value}`}>{value ? RATING_REPLY[value] : 'Rate after you try the tip.'}</p>
    </div>
  )
}

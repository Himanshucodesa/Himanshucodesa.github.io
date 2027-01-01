import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { usePreferences } from '../context/Preferences.jsx'
import { resolveSrc } from '../content/resolveSrc.js'

// One "shot": the focus square hunts, locks on the face, then the shutter fires.
const LOCK_AT_MS = 1500
const SHOOT_AT_MS = 4200
const FLASH_MS = 260
// Where the subject's face should sit on screen (fractions of width/height):
// right of centre, so the brand name on the left stays clear.
const FACE_TARGET = { x: 0.64, y: 0.42 }
const FACE_TARGET_NARROW = { x: 0.5, y: 0.36 }

// For object-fit: cover, work out the object-position that places the face
// at the target point, and where the face then lands on screen (px).
function frame(photo, width, height) {
  const target = width < 720 ? FACE_TARGET_NARROW : FACE_TARGET
  const scale = Math.max(width / photo.width, height / photo.height)
  const rw = photo.width * scale
  const rh = photo.height * scale
  const [fx, fy] = photo.face
  const solve = (size, rendered, face, goal) => {
    if (Math.abs(size - rendered) < 1) return 0.5
    return Math.min(1, Math.max(0, (goal * size - face * rendered) / (size - rendered)))
  }
  const px = solve(width, rw, fx, target.x)
  const py = solve(height, rh, fy, target.y)
  return {
    position: `${(px * 100).toFixed(2)}% ${(py * 100).toFixed(2)}%`,
    faceX: (width - rw) * px + fx * rw,
    faceY: (height - rh) * py + fy * rh,
    boxSize: Math.max(64, Math.min(132, rh * 0.11)),
  }
}

export default function ViewfinderHero({ photos, title, subtitle, headingLevel = 'h2' }) {
  const { t } = usePreferences()
  const Heading = headingLevel
  const stage = useRef(null)
  const [size, setSize] = useState({ width: 0, height: 0 })
  const [shot, setShot] = useState(0)
  const [phase, setPhase] = useState('hunting') // hunting → locked → (flash) → next shot
  const [flash, setFlash] = useState(false)
  const [start, setStart] = useState({ dx: -0.18, dy: 0.12 })
  const [remaining, setRemaining] = useState(842)
  const reducedMotion = useRef(false)

  const photo = photos[shot]
  const next = photos[(shot + 1) % photos.length]

  useLayoutEffect(() => {
    const element = stage.current
    if (!element) return
    const measure = () => setSize({ width: element.clientWidth, height: element.clientHeight })
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    reducedMotion.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  }, [])

  const advance = useCallback(() => {
    setShot((current) => (current + 1) % photos.length)
    setRemaining((count) => (count > 1 ? count - 1 : 842))
    // Each new shot starts the focus square from a different spot.
    const angle = Math.random() * Math.PI * 2
    setStart({ dx: Math.cos(angle) * 0.2, dy: Math.sin(angle) * 0.14 })
    setPhase('hunting')
  }, [photos.length])

  // The shot sequence: hunt → lock → shutter → next photo.
  useEffect(() => {
    if (photos.length === 0) return
    const timers = []
    const paused = () => document.hidden
    if (reducedMotion.current) {
      setPhase('locked')
      timers.push(setTimeout(() => { if (!paused()) advance() }, 6000))
    } else {
      timers.push(setTimeout(() => setPhase('locked'), LOCK_AT_MS))
      timers.push(setTimeout(() => {
        if (paused()) { advance(); return }
        setFlash(true)
        timers.push(setTimeout(advance, FLASH_MS / 2))
      }, SHOOT_AT_MS))
    }
    return () => timers.forEach(clearTimeout)
  }, [shot, advance, photos.length])

  // The flash has its own timer, so changing photos mid-flash can't leave it on.
  useEffect(() => {
    if (!flash) return
    const timer = setTimeout(() => setFlash(false), FLASH_MS)
    return () => clearTimeout(timer)
  }, [flash])

  if (!photo) return null
  const placed = size.width ? frame(photo, size.width, size.height) : null
  const locked = phase === 'locked'
  const box = placed && {
    width: placed.boxSize,
    height: placed.boxSize,
    transform: locked
      ? `translate(${placed.faceX - placed.boxSize / 2}px, ${placed.faceY - placed.boxSize / 2}px)`
      : `translate(${placed.faceX - placed.boxSize / 2 + start.dx * size.width}px, ${placed.faceY - placed.boxSize / 2 + start.dy * size.height}px)`,
  }

  return (
    <section className={`hero viewfinder ${locked ? 'is-locked' : 'is-hunting'}`} ref={stage}>
      <img key={photo.src} className="viewfinder__photo" src={resolveSrc(photo.src)} alt={t(photo.alt ?? photo.title)}
        style={{ objectPosition: placed?.position }} decoding="async" fetchPriority={shot === 0 ? 'high' : 'auto'} />
      {/* Preload the next shot so it is ready when the shutter fires. */}
      {next && next !== photo && <link rel="preload" as="image" href={resolveSrc(next.src)} />}
      <div className="hero__overlay" />

      <div className="viewfinder__ui" aria-hidden="true">
        <div className="viewfinder__grid" />
        <span className="viewfinder__corner viewfinder__corner--tl" />
        <span className="viewfinder__corner viewfinder__corner--tr" />
        <span className="viewfinder__corner viewfinder__corner--bl" />
        <span className="viewfinder__corner viewfinder__corner--br" />
        <div className="viewfinder__top">
          <span className="viewfinder__af"><i />{locked ? 'AF-S · LOCK' : 'AF-S'}</span>
          <span>RAW</span>
        </div>
        {box && <div className="viewfinder__focus" style={box}><span /><span /><span /><span /></div>}
        <div className="viewfinder__readout">
          <span>{photo.settings?.aperture}</span>
          <span>{photo.settings?.shutter}</span>
          <span>{photo.settings?.iso}</span>
          <span className="viewfinder__meter">−2 · · <b>|</b> · · +2</span>
          <span>[{remaining}]</span>
        </div>
      </div>
      <div className={`viewfinder__flash ${flash ? 'is-on' : ''}`} aria-hidden="true" />

      <div className="hero__text">
        <Heading>{title}</Heading>
        {subtitle && <p>{subtitle}</p>}
      </div>
    </section>
  )
}

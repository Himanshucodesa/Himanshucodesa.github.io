import { useCallback, useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { useLocation, useNavigate } from 'react-router-dom'
import { usePreferences } from '../context/Preferences.jsx'
import { site } from '../content/site.js'
import { photoChapters, heroPhoto, viewfinderPhotos } from '../content/photos.js'
import Aperture from './Aperture.jsx'
import ViewfinderHero from './ViewfinderHero.jsx'
import PhotoStrip from './PhotoStrip.jsx'
import Services from '../pages/Services.jsx'
import About from '../pages/About.jsx'
import Contact from '../pages/Contact.jsx'
import { shutterFrame } from '../utils/shutterTimeline.js'
import { useShutterSound } from '../hooks/useShutterSound.js'
import { resolveSrc } from '../content/resolveSrc.js'
import SoundIcon from '@icons/SoundIcon.jsx'

// The whole site as one story: opening → portfolio chapters → pages.
// The shutter closes between every scene.
const pages = { services: Services, about: About, contact: Contact }
const scenes = [
  { kind: 'cover', path: '/' },
  ...photoChapters.map((chapter) => ({ kind: 'chapter', chapter, path: '/portfolio' })),
  { kind: 'page', page: 'services', path: '/services' },
  { kind: 'page', page: 'about', path: '/about' },
  { kind: 'page', page: 'contact', path: '/contact' },
]
export const storyPaths = [...new Set(scenes.map((scene) => scene.path))]
const sceneForPath = (path) => Math.max(0, scenes.findIndex((scene) => scene.path === path))

// Glide time constant (ms): how quickly the shutter catches up with input.
const GLIDE_MS = 110
// After input stops, a half-closed iris settles on the nearest scene.
const SETTLE_DELAY_MS = 180
// How far into a transition counts as intent to move on.
const COMMIT = 0.15
// After scrolling a page's own content, wait this long before the same
// gesture may move on to the next scene (stops momentum from skipping ahead).
const EDGE_HOLD_MS = 250
const lastScene = scenes.length - 1
const clamp = (value) => Math.max(0, Math.min(lastScene, value))

// Can this page scene still scroll its own content in the given direction?
function canScroll(element, delta) {
  if (!element) return false
  return delta > 0
    ? element.scrollTop + element.clientHeight < element.scrollHeight - 2
    : element.scrollTop > 1
}

function preloadScene(scene) {
  if (!scene) return
  const sources = scene.kind === 'cover' ? [heroPhoto.src] : scene.kind === 'chapter' ? scene.chapter.photos.slice(0, 4).map((photo) => photo.src) : []
  for (const src of sources) {
    const image = new Image()
    image.decoding = 'async'
    image.src = resolveSrc(src)
  }
}

export default function ShutterSequence() {
  const { t } = usePreferences()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { enabled: soundEnabled, supported: soundSupported, prime, play, toggle: toggleSound } = useShutterSound()
  const initialScene = useRef(sceneForPath(pathname)).current
  const [position, setPosition] = useState(initialScene)
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const stageRef = useRef(null)
  const apertureRef = useRef(null)
  const frameRef = useRef(0)
  const lastFrame = useRef(0)
  const targetRef = useRef(initialScene)
  const direction = useRef(1)
  const settleTimer = useRef(0)
  const lightboxRef = useRef(false)
  const reducedMotion = useRef(false)
  const pendingPosition = useRef(initialScene)
  const touch = useRef(null)
  const innerScrollAt = useRef(0)
  const current = shutterFrame(position, scenes.length)
  const { index } = current
  const busy = current.open < 0.98
  const scene = scenes[index]
  lightboxRef.current = lightboxOpen

  // Renders one shutter position. Input never calls this directly; it sets a
  // target and the glide loop below eases toward it, frame by frame.
  const renderAt = useCallback((value) => {
    const next = shutterFrame(value, scenes.length)
    const previous = shutterFrame(pendingPosition.current, scenes.length)
    pendingPosition.current = next.progress
    if (previous.index !== next.index) {
      apertureRef.current?.setOpen(0)
      play()
    }
    flushSync(() => setPosition(next.progress))
    apertureRef.current?.setOpen(next.open)
  }, [play])

  const stopGlide = useCallback(() => {
    cancelAnimationFrame(frameRef.current)
    frameRef.current = 0
    lastFrame.current = 0
  }, [])

  const glide = useCallback((now) => {
    const from = pendingPosition.current
    const to = targetRef.current
    if (lightboxRef.current) {
      targetRef.current = from
      stopGlide()
      return
    }
    const elapsed = lastFrame.current ? Math.min(64, now - lastFrame.current) : 16
    lastFrame.current = now
    const diff = to - from
    if (reducedMotion.current || Math.abs(diff) < 0.0008) {
      stopGlide()
      renderAt(to)
      return
    }
    renderAt(from + diff * (1 - Math.exp(-elapsed / GLIDE_MS)))
    frameRef.current = requestAnimationFrame(glide)
  }, [renderAt, stopGlide])

  const glideTo = useCallback((value) => {
    if (lightboxRef.current) return
    targetRef.current = clamp(value)
    if (!frameRef.current) frameRef.current = requestAnimationFrame(glide)
  }, [glide])

  // Jump straight to a distant scene (menu links): close the iris once,
  // swap the scene, and open again — no flicking through every scene between.
  const jumpTo = useCallback((target) => {
    clearTimeout(settleTimer.current)
    stopGlide()
    const from = pendingPosition.current
    if (Math.abs(from - target) < 0.001) return
    direction.current = target > from ? 1 : -1
    const nearlyClosed = target === 0 ? 0.49 : target === lastScene ? lastScene - 0.49 : target - 0.49 * direction.current
    renderAt(nearlyClosed)
    glideTo(target)
  }, [glideTo, renderAt, stopGlide])

  // Never leave the iris half-closed: once input pauses, finish the movement
  // the visitor started, or fall back to the scene they were on.
  const scheduleSettle = useCallback(() => {
    clearTimeout(settleTimer.current)
    settleTimer.current = setTimeout(() => {
      const target = targetRef.current
      if (shutterFrame(target, scenes.length).open >= 1) return
      const base = Math.floor(target)
      const fraction = target - base
      const forward = direction.current > 0 ? fraction > COMMIT : fraction > 1 - COMMIT
      glideTo(forward ? base + 1 : base)
    }, SETTLE_DELAY_MS)
  }, [glideTo])

  const scrubBy = useCallback((delta) => {
    if (!delta) return
    direction.current = Math.sign(delta)
    glideTo(targetRef.current + delta)
    scheduleSettle()
  }, [glideTo, scheduleSettle])

  // Keys move exactly one scene, with the full shutter animation.
  const stepScene = useCallback((step) => {
    clearTimeout(settleTimer.current)
    direction.current = step
    const target = targetRef.current
    glideTo(step > 0 ? Math.floor(target + 0.001) + 1 : Math.ceil(target - 0.001) - 1)
  }, [glideTo])

  // Keep the address bar (and the active menu item) in step with the story.
  useEffect(() => {
    if (busy) return
    if (scene.path !== pathname) navigate(scene.path, { replace: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, busy])

  // A menu click changes the path: travel there with one shutter close.
  useEffect(() => {
    if (scenes[Math.round(targetRef.current)]?.path === pathname) return
    jumpTo(sceneForPath(pathname))
  }, [pathname, jumpTo])

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => { reducedMotion.current = media.matches }
    update()
    media.addEventListener('change', update)
    const resize = () => apertureRef.current?.setOpen(shutterFrame(pendingPosition.current, scenes.length).open)
    resize()
    window.addEventListener('resize', resize)
    return () => {
      stopGlide()
      clearTimeout(settleTimer.current)
      media.removeEventListener('change', update)
      window.removeEventListener('resize', resize)
    }
  }, [stopGlide])

  // Warm the neighbouring scenes so a photo is ready before the iris reopens.
  useEffect(() => {
    preloadScene(scenes[index + 1])
    preloadScene(scenes[index - 1])
  }, [index])

  useEffect(() => {
    const stage = stageRef.current
    const wheel = (event) => {
      if (event.ctrlKey || lightboxOpen) return
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY
      // Inside a page scene, scroll its content first; move on only at the edge.
      const page = event.target.closest?.('.shutter-sequence__page')
      if (page && Math.abs(event.deltaY) >= Math.abs(event.deltaX) && canScroll(page, event.deltaY)) {
        innerScrollAt.current = performance.now()
        return
      }
      event.preventDefault()
      // Measured from the last real content scroll only, so continued
      // scrolling at the edge moves on after this short beat.
      if (page && performance.now() - innerScrollAt.current < EDGE_HOLD_MS) return
      const pixels = delta * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? stage.clientHeight : 1)
      // A full close/reopen takes roughly one viewport of scrolling.
      // Bound each event so a coarse mouse wheel cannot skip a whole scene.
      scrubBy(Math.max(-0.12, Math.min(0.12, pixels / Math.max(600, stage.clientHeight))))
    }
    stage.addEventListener('wheel', wheel, { passive: false })
    return () => stage.removeEventListener('wheel', wheel)
  }, [scrubBy, lightboxOpen])

  // Arriving at a page from below? Start at its end so scrolling up reads naturally.
  const placePage = useCallback((element) => {
    if (element && direction.current < 0) element.scrollTop = element.scrollHeight
  }, [])

  const chapterNumber = scene.kind === 'chapter' ? String(index).padStart(2, '0') : ''
  const PageComponent = scene.kind === 'page' ? pages[scene.page] : null

  return (
    <section className="shutter-sequence" ref={stageRef} tabIndex={0} aria-label={t('Portfolio')}
      onPointerDownCapture={prime} onKeyDownCapture={prime} onTouchStartCapture={prime}
      onKeyDown={(event) => {
        if (lightboxOpen || event.target !== event.currentTarget) return
        if (['ArrowRight', 'ArrowDown', 'PageDown', ' '].includes(event.key)) { event.preventDefault(); stepScene(event.shiftKey ? -1 : 1) }
        if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(event.key)) { event.preventDefault(); stepScene(-1) }
        if (event.key === 'Home') { event.preventDefault(); glideTo(0) }
        if (event.key === 'End') { event.preventDefault(); glideTo(lastScene) }
      }}
      onTouchStart={(event) => {
        if (lightboxOpen || event.touches.length !== 1 || event.target.closest('select, input, textarea')) return
        touch.current = { x: event.touches[0].clientX, y: event.touches[0].clientY, moved: false }
      }}
      onTouchMove={(event) => {
        const previous = touch.current
        if (!previous || event.touches.length !== 1) { touch.current = null; return }
        const { clientX: x, clientY: y } = event.touches[0]
        const dx = previous.x - x
        const dy = previous.y - y
        if (!previous.moved && Math.hypot(dx, dy) < 6) return
        const page = event.target.closest('.shutter-sequence__page')
        if (page && (canScroll(page, dy) || performance.now() - innerScrollAt.current < EDGE_HOLD_MS)) {
          // Let the page scroll natively; only its edge hands over to the shutter.
          if (canScroll(page, dy)) innerScrollAt.current = performance.now()
          touch.current = { x, y, moved: false }
          return
        }
        touch.current = { x, y, moved: true }
        scrubBy((Math.abs(dx) > Math.abs(dy) ? dx : dy) / Math.max(320, stageRef.current.clientHeight * 0.7))
      }}
      onTouchEnd={(event) => {
        if (touch.current?.moved) event.preventDefault()
        touch.current = null
        scheduleSettle()
      }} onTouchCancel={() => { touch.current = null }}>
      <h1 className="sr-only">{site.brand}</h1>
      <div className="shutter-sequence__scene" inert={busy}>
        {scene.kind === 'cover' && (
          <ViewfinderHero photos={viewfinderPhotos} headingLevel="h2"
            title={
              <span className="hero__wordmark" aria-label={site.brand}>
                <span aria-hidden="true">{site.brandWords[0]}</span>
                <span className="hero__wordmark-bottom" aria-hidden="true"><i>{site.brandWords[1]}</i> {site.brandWords[2]}</span>
              </span>
            }
            subtitle={t(site.tagline)} />
        )}
        {scene.kind === 'chapter' && (
          <div className="shutter-sequence__collection">
            <div className="shutter-sequence__heading">
              <span className="eyebrow">{chapterNumber} / {String(photoChapters.length).padStart(2, '0')} · {t('Portfolio')}</span>
              <h2>{t(scene.chapter.category)}<span className="muted"> {t(scene.chapter.heading)}</span></h2>
            </div>
            {scene.chapter.photos.length === 0
              ? <div className="shutter-sequence__empty"><p className="muted">{t(scene.chapter.introduction)}</p><p className="muted">{t(site.gallery.emptyMessage)}</p></div>
              : <PhotoStrip key={scene.chapter.category} photos={scene.chapter.photos} onLightboxChange={setLightboxOpen} />}
          </div>
        )}
        {PageComponent && (
          <div key={index} className="shutter-sequence__page" ref={placePage}>
            <PageComponent />
          </div>
        )}
      </div>
      <Aperture ref={apertureRef} />
      <button type="button" className="shutter-sequence__sound" onClick={toggleSound}
        disabled={!soundSupported} aria-pressed={soundEnabled} aria-label={t('Shutter sound')}
        title={t(soundEnabled ? 'Mute shutter sound' : 'Enable shutter sound')}>
        <SoundIcon muted={!soundEnabled} />
      </button>
    </section>
  )
}

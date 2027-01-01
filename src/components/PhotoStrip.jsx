import { useCallback, useEffect, useRef, useState } from 'react'
import { usePreferences } from '../context/Preferences.jsx'
import { resolveSrc } from '../content/resolveSrc.js'
import Lightbox from './Lightbox.jsx'

// Auto-scroll speed in pixels per second.
const SPEED = 40
// How long a button press takes to glide one photo along (ms).
const STEP_MS = 550
const ease = (x) => 1 - Math.pow(1 - x, 3)

// A continuously scrolling row of photos with previous/next buttons.
// The list is rendered twice so the row can loop seamlessly; hover or focus pauses it.
export default function PhotoStrip({ photos, onLightboxChange }) {
  const { t } = usePreferences()
  const [index, setIndex] = useState(null)
  const isOpen = index !== null
  const track = useRef(null)
  const offset = useRef(0)
  const step = useRef(null)
  const paused = useRef(false)
  const reducedMotion = useRef(false)

  useEffect(() => {
    onLightboxChange?.(isOpen)
    return () => onLightboxChange?.(false)
  }, [isOpen, onLightboxChange])

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    reducedMotion.current = media.matches
    let frame = 0
    let last = 0
    const tick = (now) => {
      const element = track.current
      const elapsed = last ? Math.min(64, now - last) : 16
      last = now
      if (element) {
        // Width of one copy of the list (half the track, gap included).
        const loop = element.scrollWidth / 2
        if (step.current) {
          const { from, to, start } = step.current
          const progress = Math.min(1, (now - start) / STEP_MS)
          offset.current = from + (to - from) * ease(progress)
          if (progress === 1) step.current = null
        } else if (!paused.current && !reducedMotion.current && !isOpen) {
          offset.current += (SPEED * elapsed) / 1000
        }
        const wrapped = loop ? ((offset.current % loop) + loop) % loop : 0
        element.style.transform = `translate3d(${-wrapped}px, 0, 0)`
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [isOpen])

  // Move by exactly one photo (card width + gap), from wherever the row is now.
  const move = useCallback((direction) => {
    const element = track.current
    const card = element?.firstElementChild
    if (!card) return
    const gap = parseFloat(getComputedStyle(element).columnGap) || 0
    const distance = card.getBoundingClientRect().width + gap
    const from = offset.current
    const base = step.current ? step.current.to : from
    step.current = { from, to: base + direction * distance, start: performance.now() }
  }, [])

  const loop = [...photos, ...photos]

  return (
    <>
      <div className="photo-strip"
        onPointerEnter={() => { paused.current = true }} onPointerLeave={() => { paused.current = false }}
        onFocus={() => { paused.current = true }} onBlur={() => { paused.current = false }}>
        <div className="photo-strip__viewport">
          <div className="photo-strip__track" ref={track}>
            {loop.map((photo, i) => {
              const copy = i >= photos.length
              return (
                <button key={`${photo.id}-${i}`} type="button" className="photo-strip__card"
                  onClick={() => setIndex(i % photos.length)} tabIndex={copy ? -1 : 0} aria-hidden={copy || undefined}
                  aria-label={`${t('View photograph')}: ${t(photo.title)}`}>
                  <img src={resolveSrc(photo.src)} alt={copy ? '' : t(photo.alt ?? photo.title)} draggable="false"
                    loading={i < 4 ? 'eager' : 'lazy'} decoding="async" style={{ objectPosition: photo.objectPosition }} />
                </button>
              )
            })}
          </div>
        </div>
        <button type="button" className="photo-strip__nav photo-strip__nav--prev" onClick={() => move(-1)} aria-label={t('Previous')}>
          <span aria-hidden="true">←</span>
        </button>
        <button type="button" className="photo-strip__nav photo-strip__nav--next" onClick={() => move(1)} aria-label={t('Next')}>
          <span aria-hidden="true">→</span>
        </button>
      </div>
      {isOpen && <Lightbox photos={photos} index={index} onChange={setIndex} onClose={() => setIndex(null)} />}
    </>
  )
}

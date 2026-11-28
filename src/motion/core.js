/* ------------------------------------------------------------------ */
/*  Quantum Motion: core (no React components here).                     */
/*                                                                      */
/*  - motion mode: 'full' | 'reduce' | 'off', read from                 */
/*    <html data-motion> (Settings → Motion) or the OS preference.       */
/*  - helpers: replay/animateClass, tween, spring easing (CSS linear()), */
/*    in-view, scroll parents, view transitions.                         */
/* ------------------------------------------------------------------ */
import { useEffect, useRef, useState, useSyncExternalStore, useCallback } from 'react'

const isBrowser = typeof window !== 'undefined' && typeof document !== 'undefined'

/* ---------------- motion mode ---------------- */

/** Current motion mode. Honours Settings → Motion (data-motion on <html>), else the OS "reduce motion" preference. */
export function getMotionMode() {
  if (!isBrowser) return 'full'
  const m = document.documentElement.dataset.motion
  if (m === 'full' || m === 'reduce' || m === 'off') return m
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'reduce' : 'full'
}

/** Duration multiplier from Settings → Motion → Speed (CSS var --motion-scale). */
export function getMotionScale() {
  if (!isBrowser) return 1
  const v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--motion-scale'))
  return Number.isFinite(v) && v > 0 ? v : 1
}

const listeners = new Set()
let snapshot = { mode: 'full', scale: 1 }
let observing = false
function refresh() {
  const next = { mode: getMotionMode(), scale: getMotionScale() }
  if (next.mode !== snapshot.mode || next.scale !== snapshot.scale) {
    snapshot = next
    listeners.forEach((l) => l())
  }
}
function subscribe(cb) {
  listeners.add(cb)
  if (!observing && isBrowser) {
    observing = true
    snapshot = { mode: getMotionMode(), scale: getMotionScale() }
    new MutationObserver(refresh).observe(document.documentElement, { attributes: true, attributeFilter: ['data-motion', 'style'] })
    window.matchMedia?.('(prefers-reduced-motion: reduce)').addEventListener?.('change', refresh)
  }
  return () => listeners.delete(cb)
}
// must return the same object until something changes (useSyncExternalStore compares by identity)
function getSnapshot() {
  if (observing || !isBrowser) return snapshot
  const mode = getMotionMode(), scale = getMotionScale()
  if (mode !== snapshot.mode || scale !== snapshot.scale) snapshot = { mode, scale }
  return snapshot
}

/** { mode, full, reduced, off, scale }: re-renders when the user changes motion settings. */
export function useMotion() {
  const s = useSyncExternalStore(subscribe, getSnapshot, () => snapshot)
  return { mode: s.mode, scale: s.scale, full: s.mode === 'full', reduced: s.mode !== 'full', off: s.mode === 'off' }
}
/** true when movement should be avoided (Reduced or Off). */
export const useReducedMotion = () => useMotion().reduced

/** Pointer capabilities: hover effects (magnetic, tilt, spotlight) only run with a fine pointer. */
export function useFinePointer() {
  const q = '(hover: hover) and (pointer: fine)'
  const [fine, setFine] = useState(() => isBrowser && window.matchMedia?.(q).matches)
  useEffect(() => {
    const mq = window.matchMedia?.(q)
    if (!mq) return
    const fn = () => setFine(mq.matches)
    mq.addEventListener('change', fn)
    return () => mq.removeEventListener('change', fn)
  }, [])
  return fine
}

/* ---------------- class-based animation helpers ---------------- */

const reflow = (el) => void el.offsetWidth

/**
 * Run a preset class on an element and resolve when it ends.
 *   await animateClass(el, 'shake-x')
 *   animateClass(el, 'fade-out', { duration: 200, keep: true })   // keep the end state (exits)
 * Options: duration (ms), delay (ms), ease (CSS easing), iterations, keep (leave the class on).
 */
export function animateClass(el, preset, { duration, delay, ease, iterations, keep = false } = {}) {
  if (!el) return Promise.resolve()
  const cls = preset.startsWith('qm-') ? preset : `qm-${preset}`
  return new Promise((resolve) => {
    const mode = getMotionMode()
    const prev = { d: el.style.getPropertyValue('--qm-duration'), l: el.style.getPropertyValue('--qm-delay'), e: el.style.getPropertyValue('--qm-ease'), i: el.style.getPropertyValue('--qm-iterations') }
    if (duration != null) el.style.setProperty('--qm-duration', `${duration * getMotionScale()}ms`)
    if (delay != null) el.style.setProperty('--qm-delay', `${delay}ms`)
    if (ease) el.style.setProperty('--qm-ease', ease)
    if (iterations != null) el.style.setProperty('--qm-iterations', String(iterations))
    el.classList.remove(cls)
    reflow(el)
    el.classList.add(cls)
    let done = false
    const finish = () => {
      if (done) return
      done = true
      el.removeEventListener('animationend', onEnd)
      clearTimeout(timer)
      if (!keep) {
        el.classList.remove(cls)
        el.style.setProperty('--qm-duration', prev.d); el.style.setProperty('--qm-delay', prev.l)
        el.style.setProperty('--qm-ease', prev.e); el.style.setProperty('--qm-iterations', prev.i)
      }
      resolve()
    }
    const onEnd = (e) => { if (e.target === el) finish() }
    el.addEventListener('animationend', onEnd)
    const timer = setTimeout(finish, mode === 'off' ? 50 : ((duration || 1200) + (delay || 0)) * getMotionScale() + 400)
  })
}

/** Restart a preset class that is already on the element (e.g. "replay" buttons). */
export function replay(el, preset) {
  if (!el) return
  const cls = preset ? (preset.startsWith('qm-') ? preset : `qm-${preset}`) : null
  if (cls) el.classList.remove(cls)
  el.style.animation = 'none'
  reflow(el)
  el.style.animation = ''
  if (cls) el.classList.add(cls)
}

/** [ref, trigger()] for one-shot feedback: const [ref, shake] = useAnimate('shake-x'); onError={() => shake()} */
export function useAnimate(preset, options) {
  const ref = useRef(null)
  const run = useCallback((override) => animateClass(ref.current, override || preset, options), [preset, options])
  return [ref, run]
}

/* ---------------- tween & easing (JS) ---------------- */

export const EASINGS = {
  linear: (t) => t,
  outCubic: (t) => 1 - Math.pow(1 - t, 3),
  outQuart: (t) => 1 - Math.pow(1 - t, 4),
  outExpo: (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t)),
  inOutCubic: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  outBack: (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2) },
  outBounce: (t) => {
    const n = 7.5625, d = 2.75
    if (t < 1 / d) return n * t * t
    if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75
    if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375
    return n * (t -= 2.625 / d) * t + 0.984375
  }
}

/**
 * requestAnimationFrame tween. Returns cancel().
 *   tween(0, 100, { duration: 600, ease: 'outCubic', onUpdate: (v) => … , onDone })
 * Respects motion settings: Off jumps straight to the end; the speed setting scales the duration.
 */
export function tween(from, to, { duration = 600, ease = 'outCubic', onUpdate, onDone } = {}) {
  const fn = typeof ease === 'function' ? ease : EASINGS[ease] || EASINGS.outCubic
  const mode = getMotionMode()
  const total = mode === 'off' ? 0 : duration * getMotionScale() * (mode === 'reduce' ? 0.5 : 1)
  if (!isBrowser || total <= 0) { onUpdate?.(to); onDone?.(); return () => {} }
  const start = performance.now()
  let raf = 0
  const step = (now) => {
    const t = Math.min(1, (now - start) / total)
    onUpdate?.(from + (to - from) * fn(t))
    if (t < 1) raf = requestAnimationFrame(step)
    else onDone?.()
  }
  raf = requestAnimationFrame(step)
  return () => cancelAnimationFrame(raf)
}

/* ---------------- springs ---------------- */

/** Position of a damped spring from 0 → 1 at time t (seconds). */
export function springAt(t, { stiffness = 170, damping = 26, mass = 1, velocity = 0 } = {}) {
  const w0 = Math.sqrt(stiffness / mass)
  const zeta = damping / (2 * Math.sqrt(stiffness * mass))
  const v0 = -velocity
  if (zeta < 1) {
    const wd = w0 * Math.sqrt(1 - zeta * zeta)
    return 1 - Math.exp(-zeta * w0 * t) * (Math.cos(wd * t) + ((zeta * w0 - v0) / wd) * Math.sin(wd * t))
  }
  if (zeta === 1) return 1 - Math.exp(-w0 * t) * (1 + (w0 - v0) * t)
  const s = w0 * Math.sqrt(zeta * zeta - 1)
  const r1 = -zeta * w0 + s, r2 = -zeta * w0 - s
  const c2 = (v0 - r1) / (r2 - r1), c1 = 1 - c2
  return 1 - (c1 * Math.exp(r1 * t) + c2 * Math.exp(r2 * t))
}

/** Seconds until the spring stays within `precision` of rest. */
export function springDuration(config = {}, precision = 0.001) {
  let settled = 0
  for (let t = 0; t < 10; t += 1 / 240) {
    if (Math.abs(1 - springAt(t, config)) > precision) settled = t
    else if (t - settled > 0.12) return Math.max(0.1, settled)
  }
  return 10
}

const fmt = (n, d = 3) => String(Math.round(n * 10 ** d) / 10 ** d)

/**
 * Physically based spring as a CSS easing: { easing: 'linear(…)', duration: ms }.
 *   const s = springEasing({ stiffness: 260, damping: 20 })
 *   el.style.transition = `transform ${s.duration}ms ${s.easing}`
 */
export function springEasing(config = {}, { points = 48 } = {}) {
  const dur = springDuration(config)
  const out = []
  for (let i = 0; i <= points; i++) out.push(fmt(springAt((dur * i) / points, config)))
  out[out.length - 1] = '1'
  return { easing: `linear(${out.join(', ')})`, duration: Math.round(dur * 1000) }
}

/** Any JS easing function sampled to CSS linear(). */
export function easingToLinear(fn, points = 40) {
  const out = []
  for (let i = 0; i <= points; i++) out.push(fmt(fn(i / points)))
  return `linear(${out.join(', ')})`
}

export const SPRINGS = {
  snappy: { stiffness: 380, damping: 32 },
  default: { stiffness: 220, damping: 22 },
  bouncy: { stiffness: 240, damping: 13 },
  gentle: { stiffness: 120, damping: 20 },
  wobbly: { stiffness: 180, damping: 9 }
}

/**
 * Animate a number with spring physics (rAF). Returns the current value.
 *   const x = useSpringValue(hovered ? 1 : 0, SPRINGS.bouncy)
 */
export function useSpringValue(target, config = SPRINGS.default) {
  const [value, setValue] = useState(target)
  const state = useRef({ x: target, v: 0, raf: 0 })
  const { off } = useMotion()
  useEffect(() => {
    const s = state.current
    cancelAnimationFrame(s.raf)
    if (off) { s.x = target; s.v = 0; setValue(target); return }
    const { stiffness = 170, damping = 26, mass = 1 } = config
    let last = performance.now()
    const step = (now) => {
      const dt = Math.min(0.064, (now - last) / 1000)
      last = now
      const f = -stiffness * (s.x - target) - damping * s.v
      s.v += (f / mass) * dt
      s.x += s.v * dt
      if (Math.abs(s.v) < 0.001 && Math.abs(s.x - target) < 0.0005) { s.x = target; s.v = 0; setValue(target); return }
      setValue(s.x)
      s.raf = requestAnimationFrame(step)
    }
    s.raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(s.raf)
  }, [target, off, config.stiffness, config.damping, config.mass]) // eslint-disable-line react-hooks/exhaustive-deps
  return value
}

/* ---------------- viewport & scrolling ---------------- */

/**
 * true once the element enters the viewport (or every time, with once: false).
 *   const [ref, inView] = useInView({ once: true, amount: 0.2 })
 */
export function useInView({ once = true, amount = 0.15, margin = '0px 0px -8% 0px', root = null, enabled = true } = {}) {
  const ref = useRef(null)
  const [inView, setInView] = useState(false)
  useEffect(() => {
    if (!enabled) return
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') { setInView(true); return }
    let done = false
    const timers = []
    const cleanup = () => { io.disconnect(); timers.forEach(clearTimeout); cancelAnimationFrame(raf); window.removeEventListener('resize', check) }
    const show = () => { setInView(true); if (once) { done = true; cleanup() } }
    const io = new IntersectionObserver(([entry]) => {
      // Tall elements may never reach `amount` of themselves; also accept covering `amount` of the viewport.
      const vh = entry.rootBounds?.height || window.innerHeight
      const seen = entry.isIntersecting && (entry.intersectionRatio >= amount - 0.001 || entry.intersectionRect.height >= vh * amount)
      if (seen) show()
      else if (!once && !entry.isIntersecting) setInView(false)
    }, { threshold: [0, amount, 0.5, 1], rootMargin: margin, root })
    // Fallback: Chromium can deliver a stale "not intersecting" first entry while the page is still laying out
    // or transitioning, then never re-notify. Re-measure geometrically a few times after mount (and on resize).
    function check() {
      if (done || !el.isConnected) return
      if (isVisible(el, root, amount)) show()
    }
    io.observe(el)
    const raf = requestAnimationFrame(check)
    timers.push(setTimeout(check, 300), setTimeout(check, 900))
    window.addEventListener('resize', check, { passive: true })
    return cleanup
  }, [once, amount, margin, root, enabled])
  return [ref, inView]
}

/** Geometric visibility: share of `el` inside the viewport (or `root`) after clipping by overflow ancestors. */
function isVisible(el, root, amount) {
  const r = el.getBoundingClientRect()
  if (r.width <= 0 || r.height <= 0) return false
  let top = 0, left = 0, bottom = window.innerHeight, right = window.innerWidth
  const clipTo = (b) => { top = Math.max(top, b.top); left = Math.max(left, b.left); bottom = Math.min(bottom, b.bottom); right = Math.min(right, b.right) }
  if (root) clipTo(root.getBoundingClientRect())
  for (let p = el.parentElement; p && p !== document.body && p !== root; p = p.parentElement) {
    const s = getComputedStyle(p)
    if (s.display === 'none' || s.visibility === 'hidden') return false
    if (s.overflowX !== 'visible' || s.overflowY !== 'visible') clipTo(p.getBoundingClientRect())
  }
  const h = Math.min(r.bottom, bottom) - Math.max(r.top, top)
  const w = Math.min(r.right, right) - Math.max(r.left, left)
  if (h <= 0 || w <= 0) return false
  return (h * w) / (r.width * r.height) >= amount - 0.001 || h >= (bottom - top) * amount
}

/** Nearest scrolling ancestor (the app shell scrolls .main, the website scrolls the window). */
export function getScrollParent(el) {
  // Explicit containers first (content may not overflow yet at mount time), then any overflowing ancestor.
  const explicit = el?.closest?.('[data-scroll-container], .main')
  let p = el?.parentElement
  while (p && p !== document.body && p !== explicit) {
    const s = getComputedStyle(p)
    if (/(auto|scroll|overlay)/.test(s.overflowY) && p.scrollHeight > p.clientHeight + 1) return p
    p = p.parentElement
  }
  return explicit || window
}

/* ---------------- view transitions ---------------- */

export const supportsViewTransitions = () => isBrowser && typeof document.startViewTransition === 'function'

/**
 * Run a DOM update inside a View Transition when supported and motion is Full; otherwise just run it.
 *   withViewTransition(() => flushSync(() => setState(x)))
 */
export function withViewTransition(update, { types } = {}) {
  if (!supportsViewTransitions() || getMotionMode() !== 'full') { update(); return null }
  try { return document.startViewTransition(types ? { update, types } : update) } catch { return document.startViewTransition(update) }
}

/**
 * Circular reveal from a point (theme switches, "go dark"). `apply` must change the DOM synchronously.
 *   circleReveal(event, () => { flushSync(() => update({ mode: 'dark' })) })
 */
export function circleReveal(eventOrPoint, apply, { duration = 520 } = {}) {
  const x = eventOrPoint?.clientX ?? eventOrPoint?.x ?? window.innerWidth / 2
  const y = eventOrPoint?.clientY ?? eventOrPoint?.y ?? 0
  if (!supportsViewTransitions() || getMotionMode() !== 'full') { apply(); return }
  const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))
  document.documentElement.dataset.vt = 'reveal'
  const vt = document.startViewTransition(apply)
  vt.ready.then(() => {
    document.documentElement.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
      { duration: duration * getMotionScale(), easing: 'cubic-bezier(.4,0,.2,1)', pseudoElement: '::view-transition-new(root)' }
    )
  }).catch(() => {})
  vt.finished.finally(() => { delete document.documentElement.dataset.vt })
}

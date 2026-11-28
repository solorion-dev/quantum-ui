/* ------------------------------------------------------------------ */
/*  Quantum Motion: React components.                                    */
/*  All components respect Settings → Motion (full / reduce / off) and   */
/*  the speed setting. Hover effects only run with a fine pointer, so    */
/*  phones never get "stuck" hover states.                               */
/* ------------------------------------------------------------------ */
import { Children, Fragment, cloneElement, forwardRef, isValidElement, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { EXIT_FOR } from './presets'
import { useMotion, useInView, animateClass, replay, tween, getMotionMode, getMotionScale, useFinePointer, getScrollParent, springEasing, SPRINGS } from './core'

const cx = (...a) => a.filter(Boolean).join(' ')
const easeVar = (e) => (/^(cubic|linear|steps|var\()/.test(e) ? e : `var(--ease-${e})`)
const timeVar = (v) => (typeof v === 'number' ? `calc(${v}ms * var(--motion-scale, 1))` : v)

/** Inline CSS variables for the per-element knobs of a preset. */
export function motionVars({ duration, delay, ease, iterations, direction, distance } = {}) {
  const s = {}
  if (duration != null) s['--qm-duration'] = timeVar(duration)
  if (delay != null) s['--qm-delay'] = timeVar(delay)
  if (ease) s['--qm-ease'] = easeVar(ease)
  if (iterations != null) s['--qm-iterations'] = String(iterations)
  if (direction) s['--qm-direction'] = direction
  if (distance != null) s['--qm-distance'] = typeof distance === 'number' ? `${distance}px` : distance
  return s
}

function useMergedRef(...refs) {
  return useCallback((el) => {
    for (const r of refs) { if (typeof r === 'function') r(el); else if (r) r.current = el }
  }, refs) // eslint-disable-line react-hooks/exhaustive-deps
}

/* ================================================================== */
/*  Motion: apply any preset with a trigger                            */
/* ================================================================== */
/**
 * <Motion preset="fade-up">…</Motion>
 * trigger: 'mount' (default) | 'view' (first time it scrolls into view) | 'hover' | 'tap' | 'manual' (play={bool|counter})
 * Knobs: duration, delay (ms), ease ('out', 'spring', 'cubic-bezier(…)'), iterations, direction, distance (px)
 */
export const Motion = forwardRef(function Motion({
  as: Tag = 'div', preset = 'fade-up', trigger = 'mount', play, once = true, amount = 0.2,
  duration, delay, ease, iterations, direction, distance, className, style, onDone, children, ...rest
}, fwd) {
  const local = useRef(null)
  const [viewRef, inView] = useInView({ once, amount, enabled: trigger === 'view' })
  const ref = useMergedRef(local, viewRef, fwd)
  const first = useRef(true)
  useEffect(() => {
    if (trigger !== 'manual') return
    if (first.current) { first.current = false; return }
    if (play) replay(local.current, preset)
  }, [play]) // eslint-disable-line react-hooks/exhaustive-deps

  const active = trigger === 'mount' || (trigger === 'view' && inView) || (trigger === 'manual' && !!play)
  const pending = trigger === 'view' && !inView
  const handlers = {}
  if (trigger === 'hover') handlers.onPointerEnter = (e) => { animateClass(local.current, preset); rest.onPointerEnter?.(e) }
  if (trigger === 'tap') handlers.onClick = (e) => { animateClass(local.current, preset); rest.onClick?.(e) }
  return (
    <Tag ref={ref} className={cx(className, active && `qm-${preset}`, pending && 'qm-pending')}
      style={{ ...motionVars({ duration, delay, ease, iterations, direction, distance }), ...style }}
      onAnimationEnd={onDone ? (e) => { if (e.target === e.currentTarget) onDone(e) } : undefined}
      {...rest} {...handlers}>
      {children}
    </Tag>
  )
})

/** Reveal on scroll: <Reveal preset="blur-up" delay={100}>…</Reveal> */
export const Reveal = forwardRef(function Reveal(props, ref) {
  return <Motion ref={ref} trigger="view" preset="fade-up" {...props} />
})

/* ================================================================== */
/*  Stagger: children animate one after another                         */
/* ================================================================== */
/**
 * <Stagger preset="fade-up" interval={60} trigger="view" className="grid c3">{cards}</Stagger>
 * Each direct child receives the preset class and its own delay (children must accept className + style).
 */
export function Stagger({ as: Tag = 'div', preset = 'fade-up', interval = 60, delay = 0, trigger = 'mount', once = true, amount = 0.1, duration, ease, distance, max = 14, className, style, children, ...rest }) {
  const [ref, inView] = useInView({ once, amount, enabled: trigger === 'view' })
  const active = trigger !== 'view' || inView
  let i = 0
  return (
    <Tag ref={ref} className={className} style={style} {...rest}>
      {Children.map(children, (child) => {
        if (!isValidElement(child)) return child
        const d = delay + Math.min(i++, max) * interval
        return cloneElement(child, {
          className: cx(child.props.className, active ? `qm-${preset}` : 'qm-pending'),
          style: { ...motionVars({ duration, ease, distance, delay: d }), ...child.props.style }
        })
      })}
    </Tag>
  )
}

/* ================================================================== */
/*  Presence: animate mount AND unmount                                 */
/* ================================================================== */
/**
 * <Presence show={open} enter="fade-up" exit="fade-out-down">…</Presence>
 * Keeps children rendered until the exit animation finishes. exit defaults to the pair of `enter`.
 */
export function Presence({ show, enter = 'fade-up', exit, appear = true, as: Tag = 'div', duration, exitDuration, onExited, className, style, children, ...rest }) {
  const [render, setRender] = useState(!!show)
  const [leaving, setLeaving] = useState(false)
  const mounted = useRef(false)
  useEffect(() => { mounted.current = true }, [])
  const done = useCallback(() => { setRender(false); setLeaving(false); onExited?.() }, [onExited])
  useEffect(() => {
    if (show) { setRender(true); setLeaving(false) }
    else if (render) { if (getMotionMode() === 'off') done(); else setLeaving(true) }
  }, [show]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!leaving) return
    const t = setTimeout(done, 1600 * getMotionScale())
    return () => clearTimeout(t)
  }, [leaving, done])
  if (!render) return null
  const out = exit || EXIT_FOR[enter] || 'fade-out'
  const anim = leaving ? out : (appear || mounted.current ? enter : null)
  return (
    <Tag className={cx(className, anim && `qm-${anim}`)} style={{ ...motionVars({ duration: leaving ? exitDuration : duration }), ...style }}
      onAnimationEnd={(e) => { if (e.target === e.currentTarget && leaving) done() }} {...rest}>
      {children}
    </Tag>
  )
}

/* ================================================================== */
/*  Swap: cross-fade when a key changes (text, icons, panels)           */
/* ================================================================== */
let swapId = 0
/**
 * <Swap swapKey={status}>{label}</Swap>: old content exits while new content enters, in the same spot.
 * mode: 'sync' (overlap, default) | 'wait' (new enters after old leaves)
 */
export function Swap({ swapKey, enter = 'fade-up', exit = 'fade-out-up', mode = 'sync', duration, exitDuration, distance = 8, as: Tag = 'span', block, className, style, children, ...rest }) {
  const [items, setItems] = useState(() => [{ id: ++swapId, key: swapKey, node: children, state: 'idle' }])
  const [prevKey, setPrevKey] = useState(swapKey)
  if (swapKey !== prevKey) {
    setPrevKey(swapKey)
    setItems((list) => [...list.filter((i) => i.state !== 'out').map((i) => ({ ...i, state: 'out' })), { id: ++swapId, key: swapKey, node: children, state: mode === 'wait' ? 'waiting' : 'in' }])
  }
  const remove = useCallback((id) => setItems((list) => {
    const next = list.filter((i) => i.id !== id)
    return next.some((i) => i.state === 'out') ? next : next.map((i) => (i.state === 'waiting' ? { ...i, state: 'in' } : i))
  }), [])
  useEffect(() => {
    const outs = items.filter((i) => i.state === 'out')
    if (!outs.length) return
    const t = setTimeout(() => outs.forEach((o) => remove(o.id)), 1200 * getMotionScale())
    return () => clearTimeout(t)
  }, [items, remove])
  return (
    <Tag className={cx('qm-swap', block && 'block', className)} style={style} {...rest}>
      {items.map((it) => it.state === 'waiting' ? null : (
        <span key={it.id} aria-hidden={it.state === 'out' || undefined}
          className={cx(it.state === 'in' && `qm-${enter}`, it.state === 'out' && `qm-${exit} qm-swap-out`)}
          style={motionVars({ duration: it.state === 'out' ? exitDuration : duration, distance })}
          onAnimationEnd={(e) => { if (e.target === e.currentTarget && it.state === 'out') remove(it.id) }}>
          {it.key === swapKey ? children : it.node}
        </span>
      ))}
    </Tag>
  )
}

/** Cycle through words: <WordRotate words={['faster', 'private', 'yours']} /> */
export function WordRotate({ words = [], interval = 2400, enter = 'blur-up', exit = 'blur-out', className, ...rest }) {
  const [i, setI] = useState(0)
  const { reduced } = useMotion()
  useEffect(() => {
    if (words.length < 2) return
    const t = setInterval(() => setI((n) => (n + 1) % words.length), interval * (reduced ? 1.5 : 1))
    return () => clearInterval(t)
  }, [words.length, interval, reduced])
  return <Swap swapKey={i} enter={enter} exit={exit} className={className} aria-live="polite" {...rest}>{words[i]}</Swap>
}

/** Icon morph: <IconSwap active={open} from={Menu} to={X} /> */
export function IconSwap({ active, from: A, to: B, size = 18, variant = 'rotate', className }) {
  const pair = { rotate: ['rotate-in', 'rotate-out'], scale: ['pop-in', 'zoom-out'], flip: ['flip-in-y', 'flip-out-y'], fade: ['fade-in', 'fade-out'] }[variant] || ['rotate-in', 'rotate-out']
  const I = active ? B : A
  return <Swap swapKey={!!active} enter={pair[0]} exit={pair[1]} duration={260} exitDuration={160} className={className}><I style={{ width: size, height: size, display: 'block' }} /></Swap>
}

/* ================================================================== */
/*  Collapse: open/close to auto height                                 */
/* ================================================================== */
/** <Collapse open={expanded}>…</Collapse>: animates height with CSS grid rows; closed content is inert. */
export function Collapse({ open, className, children, ...rest }) {
  return (
    <div className={cx('qm-collapse', open && 'is-open', className)} inert={!open || undefined} {...rest}>
      <div className="qm-collapse-inner">{children}</div>
    </div>
  )
}

/* ================================================================== */
/*  AnimatedList: enter, exit and FLIP reordering                       */
/* ================================================================== */
function mergeEntries(prev, items, getKey) {
  const prevByKey = new Map(prev.map((e) => [e.key, e]))
  const nextKeys = new Set(items.map(getKey))
  const result = items.map((item) => {
    const key = getKey(item)
    const old = prevByKey.get(key)
    return { key, item, state: !old || old.state === 'out' ? 'in' : old.state }
  })
  prev.forEach((e, idx) => {
    if (nextKeys.has(e.key)) return
    let at = 0
    for (let j = idx - 1; j >= 0; j--) {
      const pos = result.findIndex((r) => r.key === prev[j].key)
      if (pos !== -1) { at = pos + 1; break }
    }
    result.splice(at, 0, { ...e, state: 'out' })
  })
  return result
}

const FLIP_EASE = (() => { try { return springEasing(SPRINGS.default) } catch { return { easing: 'cubic-bezier(.2,0,0,1)', duration: 400 } } })()

/**
 * <AnimatedList items={todos} getKey={(t) => t.id} renderItem={(t) => <Row t={t} />} />
 * New items enter, removed items exit in place, and moved items glide to their new position (FLIP).
 */
export function AnimatedList({ items, getKey = (x) => x.id ?? x.key ?? x, renderItem, as: Tag = 'div', itemAs: ItemTag = 'div', enter = 'fade-up', exit = 'scale-out', className, itemClassName, ...rest }) {
  const [entries, setEntries] = useState(() => items.map((item) => ({ key: getKey(item), item, state: 'idle' })))
  const [prevItems, setPrevItems] = useState(items)
  if (items !== prevItems) {
    setPrevItems(items)
    setEntries((prev) => mergeEntries(prev, items, getKey))
  }
  const container = useRef(null)
  const nodes = useRef(new Map())
  const rects = useRef(new Map())
  const { full } = useMotion()

  useLayoutEffect(() => {
    const c = container.current
    if (!c) return
    const base = c.getBoundingClientRect()
    const next = new Map()
    nodes.current.forEach((el, key) => {
      if (!el.isConnected) return
      const r = el.getBoundingClientRect()
      const pos = { x: r.left - base.left, y: r.top - base.top }
      next.set(key, pos)
      const old = rects.current.get(key)
      const entry = entries.find((e) => e.key === key)
      if (full && old && entry && entry.state !== 'in' && entry.state !== 'out') {
        const dx = old.x - pos.x, dy = old.y - pos.y
        if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) {
          el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'translate(0, 0)' }], { duration: FLIP_EASE.duration * getMotionScale(), easing: FLIP_EASE.easing })
        }
      }
    })
    rects.current = next
  }, [entries, full])

  const removeEntry = (key) => setEntries((list) => list.filter((e) => !(e.key === key && e.state === 'out')))
  useEffect(() => {
    const outs = entries.filter((e) => e.state === 'out')
    if (!outs.length) return
    const t = setTimeout(() => setEntries((list) => list.filter((e) => e.state !== 'out')), 1200 * getMotionScale())
    return () => clearTimeout(t)
  }, [entries])

  return (
    <Tag ref={container} className={className} {...rest}>
      {entries.map((e, i) => (
        <ItemTag key={e.key} ref={(el) => { if (el) nodes.current.set(e.key, el); else nodes.current.delete(e.key) }}
          className={cx(itemClassName, e.state === 'in' && `qm-${enter}`, e.state === 'out' && `qm-${exit}`)}
          style={e.state === 'out' ? { pointerEvents: 'none' } : undefined}
          aria-hidden={e.state === 'out' || undefined}
          onAnimationEnd={(ev) => { if (ev.target !== ev.currentTarget) return; if (e.state === 'out') removeEntry(e.key) }}>
          {renderItem(e.item, i)}
        </ItemTag>
      ))}
    </Tag>
  )
}

/* ================================================================== */
/*  Numbers                                                              */
/* ================================================================== */
/**
 * Count to a value when it scrolls into view, and tween on every change.
 *   <AnimatedNumber value={3482} />   <AnimatedNumber value={61.8} decimals={1} suffix=" t/s" />
 */
export function AnimatedNumber({ value = 0, from = 0, duration = 1100, ease = 'outExpo', decimals, locale, format, prefix = '', suffix = '', className, ...rest }) {
  const dec = decimals ?? (Number.isInteger(value) ? 0 : Math.min(3, (String(value).split('.')[1] || '').length))
  const fmt = useMemo(() => format || ((n) => new Intl.NumberFormat(locale, { minimumFractionDigits: dec, maximumFractionDigits: dec }).format(n)), [format, locale, dec])
  const [ref, inView] = useInView({ once: true, amount: 0.3 })
  const cur = useRef(from)
  const [display, setDisplay] = useState(from)
  useEffect(() => {
    if (!inView) return
    return tween(cur.current, value, { duration, ease, onUpdate: (v) => { cur.current = v; setDisplay(v) } })
  }, [value, inView, duration, ease])
  return (
    <span ref={ref} className={cx('qm-number', className)} aria-label={`${prefix}${fmt(value)}${suffix}`} {...rest}>
      <span aria-hidden="true">{prefix}{fmt(display)}{suffix}</span>
    </span>
  )
}

const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9']
/** Odometer-style rolling digits: <RollingNumber value={1284} /> */
export function RollingNumber({ value = 0, format, locale, duration, className, ...rest }) {
  const text = format ? format(value) : new Intl.NumberFormat(locale).format(value)
  const [ref, inView] = useInView({ once: true, amount: 0.3 })
  const [ready, setReady] = useState(false)
  useEffect(() => {
    if (!inView) return
    const r = requestAnimationFrame(() => requestAnimationFrame(() => setReady(true)))
    return () => cancelAnimationFrame(r)
  }, [inView])
  const chars = text.split('')
  return (
    <span ref={ref} className={cx('qm-roll', className)} aria-label={text} style={duration ? { '--qm-roll-dur': `calc(${duration}ms * var(--motion-scale, 1))` } : undefined} {...rest}>
      {chars.map((ch, i) => {
        const k = chars.length - i
        return /\d/.test(ch)
          ? <span key={`d${k}`} className="qm-roll-digit" aria-hidden="true"><span className="qm-roll-strip" style={{ transform: `translateY(${-(ready ? Number(ch) : 0) * 10}%)`, transitionDelay: `calc(${(chars.length - i) * 40}ms * var(--motion-scale, 1))` }}>{DIGITS.map((d) => <span key={d}>{d}</span>)}</span></span>
          : <span key={`s${k}`} className="qm-roll-static" aria-hidden="true">{ch}</span>
      })}
    </span>
  )
}

/** Replays a preset whenever `value` changes (e.g. highlight a table cell or a total): <FlashOnChange value={total}>{total}</FlashOnChange> */
export function FlashOnChange({ value, preset = 'highlight', as: Tag = 'span', className, children, ...rest }) {
  const ref = useRef(null)
  const first = useRef(true)
  useEffect(() => {
    if (first.current) { first.current = false; return }
    animateClass(ref.current, preset)
  }, [value]) // eslint-disable-line react-hooks/exhaustive-deps
  return <Tag ref={ref} className={className} {...rest}>{children}</Tag>
}

/* ================================================================== */
/*  Text                                                                 */
/* ================================================================== */
/**
 * Split text and animate each word, character or line.
 *   <TextReveal text="Light, from home." by="word" preset="blur-up" />
 *   <TextReveal text={'Line one\nLine two'} by="line" preset="clip-up" />
 */
export function TextReveal({ text = '', by = 'word', preset = 'fade-up', interval, delay = 0, duration, distance, trigger = 'view', once = true, as: Tag = 'span', className, ...rest }) {
  const [ref, inView] = useInView({ once, amount: 0.3, enabled: trigger === 'view' })
  const active = trigger === 'mount' || inView
  const step = interval ?? (by === 'char' ? 24 : by === 'line' ? 120 : 60)
  let i = 0
  const unit = (content, key) => (
    <span key={key} className={cx('qm-split-unit', active ? `qm-${preset}` : 'qm-pending')} style={motionVars({ delay: delay + i++ * step, duration, distance })}>{content}</span>
  )
  let body
  if (by === 'line') body = String(text).split('\n').map((l, k) => <span key={k} className="qm-split-line">{unit(l || ' ', 'u')}</span>)
  else {
    body = String(text).split(/(\s+)/).map((tok, k) => {
      if (!tok) return null
      if (/^\s+$/.test(tok)) return <Fragment key={k}>{tok}</Fragment>
      if (by === 'char') return <span key={k} className="qm-split-word">{Array.from(tok).map((c, j) => unit(c, j))}</span>
      return unit(tok, k)
    })
  }
  return <Tag ref={ref} className={cx('qm-split', className)} aria-label={text} {...rest}><span aria-hidden="true">{body}</span></Tag>
}

/**
 * Typewriter: types one text, or cycles through several (deleting between them).
 *   <Typewriter texts={['Ask Quantum anything', 'Summarise my week']} />
 */
export function Typewriter({ text, texts, speed = 40, deleteSpeed = 22, pause = 1700, loop = true, caret = true, startDelay = 250, trigger = 'view', reserve = false, onDone, as: Tag = 'span', className }) {
  const list = useMemo(() => (texts?.length ? texts : [text || '']), [texts, text])
  const { reduced } = useMotion()
  const [ref, inView] = useInView({ once: true, enabled: trigger === 'view' })
  const [st, setSt] = useState({ idx: 0, len: 0, deleting: false })
  useEffect(() => {
    if (reduced || (trigger === 'view' && !inView)) return
    const full = list[st.idx]
    let t
    if (!st.deleting && st.len < full.length) t = setTimeout(() => setSt((s) => ({ ...s, len: s.len + 1 })), (st.len === 0 ? startDelay : 0) + speed * (0.55 + Math.random() * 0.9))
    else if (!st.deleting) {
      if (list.length > 1 && (loop || st.idx < list.length - 1)) t = setTimeout(() => setSt((s) => ({ ...s, deleting: true })), pause)
      else onDone?.()
    } else if (st.len > 0) t = setTimeout(() => setSt((s) => ({ ...s, len: s.len - 1 })), deleteSpeed)
    else setSt((s) => ({ idx: (s.idx + 1) % list.length, len: 0, deleting: false }))
    return () => clearTimeout(t)
  }, [st, inView, reduced, list]) // eslint-disable-line react-hooks/exhaustive-deps
  const shown = reduced ? list[0] : list[st.idx].slice(0, st.len)
  const longest = list.reduce((a, b) => (b.length > a.length ? b : a), '')
  const visible = <span aria-hidden="true">{shown}{caret && <span className="qm-caret qm-essential" />}</span>
  return (
    <Tag ref={ref} className={cx(reserve && 'qm-swap', className)} aria-label={list.join(' · ')}>
      {reserve ? <><span aria-hidden="true" style={{ visibility: 'hidden' }}>{longest}{caret && <span className="qm-caret" />}</span><span>{visible}</span></> : visible}
    </Tag>
  )
}

/** Decode / scramble effect: <ScrambleText text="QUANTUM ONLINE" /> (use a monospace font for a steady width) */
export function ScrambleText({ text = '', duration = 900, chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+=/<>', trigger = 'view', replayKey, as: Tag = 'span', className, ...rest }) {
  const [ref, inView] = useInView({ once: true, enabled: trigger === 'view' })
  const { reduced } = useMotion()
  const [out, setOut] = useState(trigger === 'view' ? '' : text)
  useEffect(() => {
    if (reduced || (trigger === 'view' && !inView)) { if (reduced) setOut(text); return }
    const total = duration * getMotionScale()
    const start = performance.now()
    let raf = 0
    const step = (now) => {
      const p = Math.min(1, (now - start) / total)
      const settled = Math.floor(p * text.length)
      setOut(Array.from(text).map((c, i) => (i < settled || c === ' ' ? c : chars[(Math.random() * chars.length) | 0])).join(''))
      if (p < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [text, inView, reduced, replayKey]) // eslint-disable-line react-hooks/exhaustive-deps
  return <Tag ref={ref} className={className} aria-label={text} {...rest}><span aria-hidden="true">{out || '\u00a0'}</span></Tag>
}

/* ================================================================== */
/*  Pointer & press                                                      */
/* ================================================================== */
/** onPointerDown handler that adds a material-style ripple to e.currentTarget (which needs .qm-ripple-host). */
export function useRipple({ color, disabled } = {}) {
  return useCallback((e) => {
    if (disabled || getMotionMode() !== 'full') return
    const host = e.currentTarget
    const r = host.getBoundingClientRect()
    const size = Math.hypot(r.width, r.height) * 2
    const s = document.createElement('span')
    s.className = 'qm-ripple'
    s.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px${color ? `;background:${color}` : ''}`
    host.appendChild(s)
    const kill = () => s.remove()
    s.addEventListener('animationend', kill)
    setTimeout(kill, 1500)
  }, [color, disabled])
}

/** <Ripple as="button" className="btn primary">Save</Ripple> */
export const Ripple = forwardRef(function Ripple({ as: Tag = 'div', color, className, onPointerDown, children, ...rest }, ref) {
  const ripple = useRipple({ color })
  return <Tag ref={ref} className={cx('qm-ripple-host', className)} onPointerDown={(e) => { ripple(e); onPointerDown?.(e) }} {...rest}>{children}</Tag>
})

/** Pulls toward the pointer (desktop only): <Magnetic><Button>Start</Button></Magnetic> */
export function Magnetic({ strength = 0.3, as: Tag = 'span', className, children, ...rest }) {
  const ref = useRef(null)
  const fine = useFinePointer()
  const { full } = useMotion()
  const on = fine && full
  return (
    <Tag ref={ref} className={cx('qm-magnetic', className)} {...rest}
      onPointerMove={on ? (e) => {
        const el = ref.current, r = el.getBoundingClientRect()
        el.classList.add('is-active')
        el.style.transform = `translate3d(${(e.clientX - (r.left + r.width / 2)) * strength}px, ${(e.clientY - (r.top + r.height / 2)) * strength}px, 0)`
      } : undefined}
      onPointerLeave={on ? () => { const el = ref.current; el.classList.remove('is-active'); el.style.transform = '' } : undefined}>
      {children}
    </Tag>
  )
}

/** 3D tilt toward the pointer with an optional glare (desktop only). */
export function Tilt({ max = 8, scale = 1.02, perspective = 900, glare = true, as: Tag = 'div', className, children, ...rest }) {
  const ref = useRef(null)
  const fine = useFinePointer()
  const { full } = useMotion()
  const on = fine && full
  return (
    <Tag ref={ref} className={cx('qm-tilt', className)} {...rest}
      onPointerMove={on ? (e) => {
        const el = ref.current, r = el.getBoundingClientRect()
        const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height
        el.classList.add('is-active')
        el.style.transform = `perspective(${perspective}px) rotateX(${((0.5 - py) * max * 2).toFixed(2)}deg) rotateY(${((px - 0.5) * max * 2).toFixed(2)}deg) scale(${scale})`
        el.style.setProperty('--qm-gx', `${(px * 100).toFixed(1)}%`)
        el.style.setProperty('--qm-gy', `${(py * 100).toFixed(1)}%`)
      } : undefined}
      onPointerLeave={on ? () => { const el = ref.current; el.classList.remove('is-active'); el.style.transform = '' } : undefined}>
      {children}
      {glare && on && <span className="qm-tilt-glare" aria-hidden="true" />}
    </Tag>
  )
}

/** Soft light that follows the pointer across a surface (desktop only). */
export function Spotlight({ size = 280, as: Tag = 'div', className, style, children, ...rest }) {
  const ref = useRef(null)
  const fine = useFinePointer()
  const { reduced } = useMotion()
  const on = fine && !reduced
  return (
    <Tag ref={ref} className={cx('qm-spotlight', className)} style={{ '--qm-spot-size': `${size}px`, ...style }} {...rest}
      onPointerMove={on ? (e) => {
        const el = ref.current, r = el.getBoundingClientRect()
        el.style.setProperty('--qm-mx', `${e.clientX - r.left}px`)
        el.style.setProperty('--qm-my', `${e.clientY - r.top}px`)
        el.classList.add('is-active')
      } : undefined}
      onPointerLeave={on ? () => ref.current.classList.remove('is-active') : undefined}>
      {children}
    </Tag>
  )
}

/** Light travelling around the border: <BorderBeam className="card">…</BorderBeam> */
export function BorderBeam({ duration = 5, color, width = 1.5, as: Tag = 'div', className, style, children, ...rest }) {
  return (
    <Tag className={cx('qm-beam', className)} style={{ '--qm-beam-dur': `calc(${duration}s * var(--motion-scale, 1))`, '--qm-beam-width': `${width}px`, ...(color ? { '--qm-beam-color': color } : null), ...style }} {...rest}>
      {children}
    </Tag>
  )
}

/** Particle burst from a point, element or event (Full motion only). Returns a promise. */
export function burst(origin, { count = 16, spread = 360, angle = -90, distance = [36, 84], shapes = ['dot', 'line', 'ring', 'square'], colors, duration = 750, gravity = 18 } = {}) {
  if (typeof document === 'undefined' || getMotionMode() !== 'full') return Promise.resolve()
  let x = window.innerWidth / 2, y = window.innerHeight / 2
  if (origin?.clientX != null) { x = origin.clientX; y = origin.clientY }
  else if (origin?.currentTarget?.getBoundingClientRect || origin?.getBoundingClientRect) {
    const r = (origin.currentTarget || origin).getBoundingClientRect(); x = r.left + r.width / 2; y = r.top + r.height / 2
  } else if (origin?.x != null) { x = origin.x; y = origin.y }
  const layer = document.createElement('div')
  layer.className = 'qm-burst-layer'
  document.body.appendChild(layer)
  const scale = getMotionScale()
  const anims = []
  for (let i = 0; i < count; i++) {
    const shape = shapes[i % shapes.length]
    const p = document.createElement('span')
    p.className = `qm-particle ${shape}`
    p.style.left = `${x}px`; p.style.top = `${y}px`
    if (colors?.length) p.style.setProperty('--qm-particle', colors[i % colors.length])
    layer.appendChild(p)
    const a = spread >= 360 ? (i / count) * Math.PI * 2 + Math.random() * 0.5 : ((angle - spread / 2 + Math.random() * spread) * Math.PI) / 180
    const d = distance[0] + Math.random() * (distance[1] - distance[0])
    const dx = Math.cos(a) * d, dy = Math.sin(a) * d
    const rot = shape === 'line' ? a + Math.PI / 2 : Math.random() * 6
    anims.push(p.animate([
      { transform: `translate(0px, 0px) rotate(${rot}rad) scale(1)`, opacity: 1 },
      { transform: `translate(${dx * 0.8}px, ${dy * 0.8}px) rotate(${rot}rad) scale(1)`, opacity: 1, offset: 0.55 },
      { transform: `translate(${dx}px, ${dy + gravity}px) rotate(${rot}rad) scale(.3)`, opacity: 0 }
    ], { duration: duration * scale * (0.75 + Math.random() * 0.5), easing: 'cubic-bezier(.16,1,.3,1)', fill: 'forwards' }))
  }
  return Promise.all(anims.map((an) => an.finished)).catch(() => {}).finally(() => layer.remove())
}
export const useBurst = (options) => useCallback((e) => burst(e, options), [options])

/* ================================================================== */
/*  Scroll                                                               */
/* ================================================================== */
/** Moves slower/faster than the scroll (Full motion only): <Parallax speed={0.2}><img …/></Parallax> */
export function Parallax({ speed = 0.15, axis = 'y', as: Tag = 'div', className, style, children, ...rest }) {
  const ref = useRef(null)
  const { full } = useMotion()
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (!full) { el.style.transform = ''; return }
    const sp = getScrollParent(el)
    let raf = 0, cur = 0
    const update = () => {
      raf = 0
      const r = el.getBoundingClientRect()
      const center = r.top - (axis === 'y' ? cur : 0) + r.height / 2 - window.innerHeight / 2
      cur = Math.max(-240, Math.min(240, -center * speed))
      el.style.transform = axis === 'y' ? `translate3d(0, ${cur.toFixed(1)}px, 0)` : `translate3d(${cur.toFixed(1)}px, 0, 0)`
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update) }
    update()
    sp.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => { sp.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); cancelAnimationFrame(raf); el.style.transform = '' }
  }, [speed, full, axis])
  return <Tag ref={ref} data-qm-parallax="" className={className} style={{ willChange: full ? 'transform' : undefined, ...style }} {...rest}>{children}</Tag>
}

/** Reading-progress bar for the nearest scroll container (or `target` ref). */
export function ScrollProgress({ target, fixed = false, className, style }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    const sp = target?.current || getScrollParent(el)
    let raf = 0
    const update = () => {
      raf = 0
      const s = sp === window ? document.documentElement : sp
      const max = s.scrollHeight - s.clientHeight
      const top = sp === window ? window.scrollY : sp.scrollTop
      el.style.setProperty('--qm-progress', max > 0 ? (top / max).toFixed(4) : '0')
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(update) }
    update()
    sp.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    return () => { sp.removeEventListener('scroll', on); window.removeEventListener('resize', on); cancelAnimationFrame(raf) }
  }, [target])
  return <div ref={ref} className={cx('qm-scroll-progress', fixed && 'fixed', className)} style={style} aria-hidden="true" />
}

/** Infinite ticker. Content is duplicated for a seamless loop; Reduced/Off turn it into a swipeable row. */
export function Marquee({ speed = 40, direction = 'left', pauseOnHover = true, fade = true, gap = 40, className, style, children }) {
  const track = useRef(null)
  const [dur, setDur] = useState(30)
  const vertical = direction === 'up' || direction === 'down'
  useLayoutEffect(() => {
    const el = track.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(() => setDur(Math.max(4, (vertical ? el.offsetHeight : el.offsetWidth) / speed)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [speed, vertical])
  return (
    <div className={cx('qm-marquee', vertical && 'vertical', (direction === 'right' || direction === 'down') && 'reverse', pauseOnHover && 'pause-hover', fade && 'fade', className)}
      style={{ '--qm-gap': `${gap}px`, '--qm-marquee-dur': `calc(${dur.toFixed(2)}s * var(--motion-scale, 1))`, ...style }}>
      <div className="qm-marquee-track" ref={track}>{children}</div>
      <div className="qm-marquee-track" aria-hidden="true">{children}</div>
    </div>
  )
}

/* ================================================================== */
/*  Loaders                                                              */
/* ================================================================== */
const LOADER_PARTS = { ring: 0, dual: 0, arc: 0, dots: 3, 'pulse-dots': 3, typing: 3, bars: 4, wave: 5, pulse: 0, ripple: 3, orbit: 2, square: 1, grid: 9, line: 1, horizon: 1, clock: 2, infinity: 'svg', progress: 'svg' }
export const LOADERS = Object.keys(LOADER_PARTS)
const INF = 'M24 12c-3.6-5.4-7.2-8-10.8-8a8 8 0 0 0 0 16c3.6 0 7.2-2.6 10.8-8s7.2-8 10.8-8a8 8 0 0 1 0 16c-3.6 0-7.2-2.6-10.8-8z'

/** <Loader variant="dots" size="lg" />: 18 variants, all currentColor. size: 'sm' | 'lg' | 'xl' | px number. */
export function Loader({ variant = 'ring', size, label = 'Loading', value, className, style }) {
  const parts = LOADER_PARTS[variant] ?? 0
  return (
    <span role="status" aria-label={label}
      className={cx('qm-loader', `qm-loader-${variant}`, typeof size === 'string' && size, variant === 'progress' && value == null && 'indeterminate', className)}
      style={{ ...(typeof size === 'number' ? { '--qm-size': `${size}px` } : null), ...style }}>
      {typeof parts === 'number' && Array.from({ length: parts }, (_, i) => <i key={i} />)}
      {variant === 'infinity' && <svg viewBox="0 0 48 24" aria-hidden="true"><path className="track" d={INF} pathLength="1" /><path d={INF} pathLength="1" /></svg>}
      {variant === 'progress' && (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle className="track" cx="12" cy="12" r="10" />
          <circle className="bar" cx="12" cy="12" r="10" pathLength="1" style={{ strokeDashoffset: value == null ? 0.72 : 1 - Math.max(0, Math.min(100, value)) / 100 }} />
        </svg>
      )}
    </span>
  )
}

/* ================================================================== */
/*  SVG drawing & status icons                                           */
/* ================================================================== */
/**
 * Draws the strokes of any SVG, including every Lucide icon.
 *   <Draw><Check /></Draw>   <Draw stagger duration={1200}><svg>…</svg></Draw>
 */
export function Draw({ duration = 900, delay = 0, step = 150, stagger = false, trigger = 'view', replayKey, as: Tag = 'span', className, style, children, ...rest }) {
  const local = useRef(null)
  const [vref, inView] = useInView({ once: true, enabled: trigger === 'view' })
  const ref = useMergedRef(local, vref)
  useLayoutEffect(() => {
    local.current?.querySelectorAll('path, line, polyline, polygon, circle, rect, ellipse').forEach((el) => el.setAttribute('pathLength', '1'))
  })
  const active = trigger !== 'view' || inView
  return (
    <Tag ref={ref} key={replayKey} className={cx(active ? 'qm-draw' : 'qm-draw-pending', stagger && 'stagger', className)}
      style={{ display: 'inline-flex', '--qm-draw-dur': `${duration}ms`, '--qm-draw-delay': `${delay}ms`, '--qm-draw-step': `${step}ms`, ...style }} {...rest}>
      {children}
    </Tag>
  )
}

/** Animated status mark: idle → loading → success | error | warning (draws itself; errors shake). */
export function StatusIcon({ status = 'idle', size = 40, label, className }) {
  const drawn = status === 'success' || status === 'error' || status === 'warning'
  return (
    <span className={cx('qm-status', status, status === 'error' && 'qm-shake-x', className)} role="img" aria-label={label || status}
      style={{ '--qm-status-size': `${size}px`, ...(status === 'error' ? motionVars({ delay: 520 }) : null) }}>
      <svg key={status} viewBox="0 0 24 24" className={drawn ? 'qm-draw stagger' : undefined} style={{ '--qm-draw-dur': '420ms', '--qm-draw-step': '260ms', '--qm-draw-ease': 'var(--ease-out)' }} aria-hidden="true">
        <circle className="ring" cx="12" cy="12" r="10" pathLength="1" style={status === 'idle' ? { opacity: 0.25 } : undefined} />
        {status === 'success' && <path className="mark" pathLength="1" d="M7.6 12.4l3 3 5.8-6.6" />}
        {status === 'error' && <><path className="mark" pathLength="1" d="M9 9l6 6" /><path className="mark" pathLength="1" d="M15 9l-6 6" /></>}
        {status === 'warning' && <><path className="mark" pathLength="1" d="M12 7.2v6" /><path className="mark" pathLength="1" d="M12 16.6v.2" /></>}
      </svg>
    </span>
  )
}

/* ================================================================== */
/*  Page transitions & sliding indicators                                */
/* ================================================================== */
/** Wrap route content; a new `transitionKey` (e.g. pathname) plays the page transition from Settings → Motion. */
export function PageTransition({ transitionKey, className, children }) {
  return <div key={transitionKey} className={cx('qm-page', 'qm-page-enter', className)}>{children}</div>
}

/**
 * Measures the active child of a container and returns styles for a sliding indicator.
 *   const ind = useIndicator(listRef, '[data-state="active"]', [value])
 *   <span className={cx('qm-indicator', ind.instant && 'no-anim')} style={ind.style} />
 * Watches data-state/aria changes, so it also follows uncontrolled Radix components.
 */
export function useIndicator(containerRef, selector, deps = []) {
  const [style, setStyle] = useState(null)
  const [instant, setInstant] = useState(true)
  useLayoutEffect(() => {
    const c = containerRef.current
    if (!c) return
    let raf = 0
    const measure = () => {
      raf = 0
      const a = c.querySelector(selector)
      if (!a) { setStyle((s) => (s ? { ...s, opacity: 0 } : s)); return }
      setStyle((s) => {
        const next = { transform: `translate3d(${a.offsetLeft}px, ${a.offsetTop}px, 0)`, width: a.offsetWidth, height: a.offsetHeight, opacity: 1 }
        return s && s.transform === next.transform && s.width === next.width && s.height === next.height && s.opacity === 1 ? s : next
      })
    }
    const schedule = () => { if (!raf) raf = requestAnimationFrame(measure) }
    measure()
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(schedule) : null
    ro?.observe(c)
    Array.from(c.children).forEach((ch) => ro?.observe(ch))
    const mo = new MutationObserver(schedule)
    mo.observe(c, { attributes: true, subtree: true, attributeFilter: ['data-state', 'aria-selected', 'aria-checked', 'aria-current'] })
    document.fonts?.ready?.then(schedule)
    return () => { ro?.disconnect(); mo.disconnect(); cancelAnimationFrame(raf) }
  }, deps) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!style || !instant) return
    const r = requestAnimationFrame(() => setInstant(false))
    return () => cancelAnimationFrame(r)
  }, [style, instant])
  return { style: style || { opacity: 0 }, instant }
}

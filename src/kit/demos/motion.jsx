/* Demos for Quantum Motion: presets gallery, tokens & springs, scroll, presence, text, numbers, interaction, effects, loaders, transitions. */
import { useEffect, useMemo, useRef, useState } from 'react'
import { toast } from 'sonner'
import { Play, RotateCcw, Search, Plus, Trash2, Shuffle, Heart, Menu, X, Sparkles, ArrowRight, Check, Bell, Moon, Sun, Zap, Shield, Cpu, Cloud, Lock, Server } from 'lucide-react'
import { Demo } from '../Demo'
import '../motion-kit.css'
import { Button, Card, CardBody, Badge, Input, InputGroup, Field, Segmented, Select, Slider, Switch, Skeleton, Alert, cx } from '../../components/ui'
import { useSettings } from '../../lib/settings'
import {
  PRESETS, GROUPS, PRESET_MAP, EXIT_FOR, DURATIONS, EASES, presetCSS, SPRINGS, springEasing, useMotion, animateClass, useAnimate,
  Reveal, Stagger, Presence, Swap, WordRotate, IconSwap, Collapse, AnimatedList,
  AnimatedNumber, RollingNumber, FlashOnChange, TextReveal, Typewriter, ScrambleText,
  Ripple, Magnetic, Tilt, Spotlight, BorderBeam, burst, Parallax, ScrollProgress, Marquee,
  Loader, LOADERS, Draw, StatusIcon, motionVars
} from '../../motion'

const title = (s) => s.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(' ')

/* ------------------------------------------------------------------ */
/*  Shared: mode banner + replay                                        */
/* ------------------------------------------------------------------ */
function ModeNote() {
  const { mode, scale } = useMotion()
  if (mode === 'full' && scale === 1) return null
  return (
    <Alert tone="info" title={mode === 'full' ? `Speed ${scale}×` : mode === 'reduce' ? 'Reduced motion is on' : 'Motion is off'} className="motion-mode-note">
      {mode === 'reduce' ? 'Moving animations play as fades here, exactly as your users with reduced motion will see them. ' : mode === 'off' ? 'Animations finish instantly; loaders keep moving. ' : ''}
      Change it in Settings → Motion.
    </Alert>
  )
}
const ReplayButton = ({ onClick, label = 'Replay' }) => <Button variant="outline" size="sm" onClick={onClick}><RotateCcw />{label}</Button>

/* ------------------------------------------------------------------ */
/*  Presets gallery                                                     */
/* ------------------------------------------------------------------ */
function PresetTile({ p, playKey, selected, onSelect, vars }) {
  const ref = useRef(null)
  const play = () => {
    animateClass(ref.current, p.name, { keep: p.group === 'exit' || p.group === 'loop' }).then(() => {
      if (p.group === 'exit') setTimeout(() => ref.current?.classList.remove(`qm-${p.name}`), 500)
    })
  }
  const first = useRef(true)
  useEffect(() => {
    if (first.current && p.group !== 'loop') { first.current = false; return }
    first.current = false
    play()
  }, [playKey]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <button type="button" className={cx('preset-tile', selected && 'selected')} aria-pressed={selected}
      onClick={() => { onSelect(p.name); play() }} onPointerEnter={(e) => { if (e.pointerType === 'mouse' && p.group !== 'loop') play() }}>
      <span className="preset-stage" aria-hidden="true">
        <span ref={ref} className={cx('preset-specimen')} style={vars}>
          {p.name === 'caret' ? <span className="preset-caret" /> : null}
        </span>
      </span>
      <span className="preset-name mono">{p.name}</span>
    </button>
  )
}

export function MotionPresetsDemo() {
  const [group, setGroup] = useState('all')
  const [q, setQ] = useState('')
  const [sel, setSel] = useState('horizon')
  const [playKey, setPlayKey] = useState(0)
  const [duration, setDuration] = useState(0)
  const [ease, setEase] = useState('default')
  const list = useMemo(() => PRESETS.filter((p) => (group === 'all' || p.group === group) && (!q || `${p.name} ${p.label} ${p.hint || ''}`.toLowerCase().includes(q.toLowerCase()))), [group, q])
  const p = PRESET_MAP[sel] || PRESETS[0]
  const vars = motionVars({ duration: duration || undefined, ease: ease === 'default' ? undefined : ease })
  const counts = Object.fromEntries(GROUPS.map((g) => [g.id, PRESETS.filter((x) => x.group === g.id).length]))
  const jsx = p.group === 'enter'
    ? `<Motion preset="${p.name}">…</Motion>\n<Reveal preset="${p.name}">…</Reveal>            // when scrolled into view\n<Presence show={open} enter="${p.name}"${EXIT_FOR[p.name] ? ` exit="${EXIT_FOR[p.name]}"` : ''}>…</Presence>`
    : p.group === 'exit'
      ? `await animateClass(el, '${p.name}', { keep: true })   // then remove the element\n<Presence show={open} exit="${p.name}">…</Presence>`
      : p.group === 'attention'
        ? `const [ref, play] = useAnimate('${p.name}')\n<Button ref={ref} onClick={() => play()}>…</Button>\n\n// or on hover (desktop only)\n<div className="qm-hover-${p.name}">…</div>`
        : `<span className="qm-${p.name}" />                  // loops forever`
  return (
    <>
      <ModeNote />
      <Demo title={`${PRESETS.length} animation presets`} description="Every preset is a class: qm-<name>. Tap a tile to replay it and see its code. Hover replays on desktop."
        controls={
          <>
            <Segmented value={group} onValueChange={setGroup} aria-label="Group"
              options={[{ value: 'all', label: `All ${PRESETS.length}` }, ...GROUPS.map((g) => ({ value: g.id, label: `${g.label} ${counts[g.id]}` }))]} />
            <div style={{ flex: '1 1 180px', minWidth: 0 }}><InputGroup icon={Search}><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search presets…" aria-label="Search presets" /></InputGroup></div>
            <Field label={`Duration ${duration ? `${duration} ms` : '(preset)'}`}><Slider value={duration} min={0} max={2000} step={50} onValueChange={setDuration} aria-label="Duration" /></Field>
            <Field label="Easing"><Select value={ease} onValueChange={setEase} options={[{ value: 'default', label: 'Preset default' }, ...EASES.map((e) => ({ value: e.token, label: e.token }))]} /></Field>
            <Button variant="outline" onClick={() => setPlayKey((k) => k + 1)}><Play />Play all</Button>
          </>
        }
        stage="col plain tight">
        {list.length ? (
          <div className="preset-grid">
            {list.map((x) => <PresetTile key={x.name} p={x} playKey={playKey} selected={x.name === sel} onSelect={setSel} vars={vars} />)}
          </div>
        ) : <div className="subtle center" style={{ padding: 32 }}>No presets match “{q}”.</div>}
      </Demo>
      <Demo title={<span className="row" style={{ gap: 8 }}><span className="mono">{p.name}</span><Badge>{GROUPS.find((g) => g.id === p.group)?.label}</Badge>{p.essential && <Badge variant="outline">essential</Badge>}</span>}
        description={p.hint || p.label} stage="col tight" defaultCode
        code={`${jsx}\n\n/* generated CSS */\n${presetCSS(p).replace('}\n.', '}\n\n.')}`}>
        <div className="preset-hero"><span key={`${sel}-${playKey}-${duration}-${ease}`} className={cx('preset-specimen lg', `qm-${p.name}`)} style={vars} /></div>
      </Demo>
    </>
  )
}

/* ------------------------------------------------------------------ */
/*  Tokens, easing & springs                                            */
/* ------------------------------------------------------------------ */
export function MotionTokensDemo() {
  const [run, setRun] = useState(false)
  const [k, setK] = useState(0)
  const go = () => { setRun(false); setK((n) => n + 1); requestAnimationFrame(() => requestAnimationFrame(() => setRun(true))) }
  useEffect(() => { go() }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const [cfg, setCfg] = useState({ stiffness: 220, damping: 22, mass: 1 })
  const spring = useMemo(() => springEasing(cfg), [cfg])
  const [springOn, setSpringOn] = useState(false)
  const preset = Object.entries(SPRINGS).find(([, v]) => v.stiffness === cfg.stiffness && v.damping === cfg.damping && cfg.mass === 1)?.[0]
  return (
    <>
      <ModeNote />
      <Demo title="Durations" description="Every duration is multiplied by --motion-scale (Settings → Motion → Speed)." controls={<ReplayButton onClick={go} />} stage="col plain"
        code={DURATIONS.map((d) => `var(--dur-${d.token})  /* ${d.ms} ms · ${d.use} */`).join('\n')}>
        <div className="token-list">
          {DURATIONS.map((d) => (
            <div key={d.token} className="token-line">
              <span className="mono">--dur-{d.token}</span>
              <span className="track"><span key={k} className="runner" style={{ transition: `transform var(--dur-${d.token}) var(--ease-standard)`, transform: run ? 'translateX(calc(var(--track-w) - 100%))' : 'none' }} /></span>
              <span className="subtle mono">{d.ms} ms</span>
              <span className="subtle use">{d.use}</span>
            </div>
          ))}
        </div>
      </Demo>
      <Demo title="Easing" description="Same distance and duration, different easing. Springs use CSS linear() with a cubic-bezier fallback." controls={<ReplayButton onClick={go} />} stage="col plain"
        code={EASES.map((e) => `var(--ease-${e.token})  /* ${e.use} */`).join('\n')}>
        <div className="token-list">
          {EASES.map((e) => (
            <div key={e.token} className="token-line">
              <span className="mono">--ease-{e.token}</span>
              <span className="track"><span key={k} className="runner dot" style={{ transition: `transform calc(1100ms * var(--motion-scale)) var(--ease-${e.token})`, transform: run ? 'translateX(calc(var(--track-w) - 100%))' : 'none' }} /></span>
              <span className="subtle use" style={{ gridColumn: 'span 2' }}>{e.use}</span>
            </div>
          ))}
        </div>
      </Demo>
      <Demo title="Spring designer" description="Physically based springs, compiled to a CSS linear() easing you can paste anywhere."
        controls={
          <>
            <Segmented value={preset || ''} onValueChange={(v) => setCfg({ ...SPRINGS[v], mass: 1 })} aria-label="Spring preset" options={Object.keys(SPRINGS).map((n) => ({ value: n, label: title(n) }))} />
            <Field label={`Stiffness ${cfg.stiffness}`}><Slider value={cfg.stiffness} min={40} max={600} step={10} onValueChange={(v) => setCfg((c) => ({ ...c, stiffness: v }))} aria-label="Stiffness" /></Field>
            <Field label={`Damping ${cfg.damping}`}><Slider value={cfg.damping} min={4} max={60} step={1} onValueChange={(v) => setCfg((c) => ({ ...c, damping: v }))} aria-label="Damping" /></Field>
            <Field label={`Mass ${cfg.mass}`}><Slider value={cfg.mass} min={0.5} max={4} step={0.1} onValueChange={(v) => setCfg((c) => ({ ...c, mass: Math.round(v * 10) / 10 }))} aria-label="Mass" /></Field>
          </>
        }
        stage="col"
        code={`/* ${spring.duration} ms */\ntransition: transform ${spring.duration}ms ${spring.easing};\n\n// in JS\nimport { springEasing } from './motion'\nconst s = springEasing({ stiffness: ${cfg.stiffness}, damping: ${cfg.damping}, mass: ${cfg.mass} })\nel.style.transition = \`transform \${s.duration}ms \${s.easing}\``}>
        <div className="spring-stage" onClick={() => setSpringOn((v) => !v)}>
          <span className="spring-ball" style={{ transition: `transform calc(${spring.duration}ms * var(--motion-scale)) ${spring.easing}`, transform: springOn ? 'translateX(calc(var(--spring-w) - 100%))' : 'none' }} />
        </div>
        <div className="row between" style={{ gap: 12, flexWrap: 'wrap' }}>
          <span className="subtle" style={{ fontSize: 'var(--fs-sm)' }}>Settles in <strong className="mono">{spring.duration} ms</strong></span>
          <Button variant="primary" size="sm" onClick={() => setSpringOn((v) => !v)}><Play />Toggle</Button>
        </div>
      </Demo>
    </>
  )
}

/* ------------------------------------------------------------------ */
/*  Scroll: Reveal, Stagger, Parallax, ScrollProgress                   */
/* ------------------------------------------------------------------ */
const FEATURES = [
  { icon: Shield, t: 'Private by default', d: 'Runs on Tritium. Nothing leaves your network.' },
  { icon: Zap, t: 'Instant', d: 'Streaming responses with sub-second first token.' },
  { icon: Cpu, t: 'Local models', d: 'Llama, Qwen, Mistral and more.' },
  { icon: Cloud, t: 'Works offline', d: 'Installable PWA with cached assets.' },
  { icon: Lock, t: 'Role-based access', d: 'Owner, admin, member and viewer.' },
  { icon: Server, t: 'MCP tools', d: 'Connect Quantum Hub tools.' }
]
export function MotionScrollDemo() {
  const [k, setK] = useState(0)
  const [preset, setPreset] = useState('fade-up')
  const box = useRef(null)
  return (
    <>
      <ModeNote />
      <Demo title="Reveal on scroll" description="Content animates the first time it scrolls into view. Works in the app's scrolling main area and on window-scrolled pages."
        controls={<><Field label="Preset"><Select value={preset} onValueChange={setPreset} options={['fade-up', 'blur-up', 'rise', 'zoom-in-up', 'clip-up', 'horizon', 'flip-in-x', 'slide-up'].map((v) => ({ value: v, label: v }))} /></Field><ReplayButton onClick={() => setK((n) => n + 1)} /></>}
        stage="col plain"
        code={`<Reveal preset="${preset}">\n  <Card>…</Card>\n</Reveal>\n\n// options: delay, duration, distance, once={false}, amount={0.2}, as="section"`}>
        <div key={k} className="reveal-grid">
          {FEATURES.slice(0, 3).map((f, i) => (
            <Reveal key={f.t} preset={preset} delay={i * 80}><FeatureCard f={f} /></Reveal>
          ))}
        </div>
      </Demo>
      <Demo title="Stagger" description="Children enter one after another. Delays cap after 14 items so long lists never feel slow."
        controls={<ReplayButton onClick={() => setK((n) => n + 1)} />} stage="col plain"
        code={`<Stagger preset="fade-up" interval={60} trigger="view" className="grid">\n  {features.map((f) => <FeatureCard key={f.id} f={f} />)}\n</Stagger>\n\n// CSS only: <div className="qm-stagger"> <div className="qm-fade-up" /> … </div>`}>
        <Stagger key={k} preset="fade-up" interval={70} trigger="view" className="reveal-grid">
          {FEATURES.map((f) => <FeatureCard key={f.t} f={f} />)}
        </Stagger>
      </Demo>
      <Demo title="Scroll progress & parallax" description="Progress follows the nearest scroll container. Parallax only runs with Full motion." stage="col plain"
        code={`<ScrollProgress />                 // page reading progress\n<ScrollProgress target={boxRef} />  // a specific container\n<Parallax speed={0.2}>…</Parallax>`}>
        <div className="scroll-box" ref={box}>
          <div className="scroll-box-bar"><ScrollProgress target={box} /></div>
          <div className="scroll-box-inner">
            <p className="subtle">Scroll inside this box.</p>
            {[0.35, -0.2, 0.15].map((s, i) => (
              <div key={i} className="parallax-row">
                <Parallax speed={s}><div className="parallax-chip">speed {s}</div></Parallax>
              </div>
            ))}
            <Reveal preset="blur-up"><p style={{ marginTop: 24 }}>You reached the end.</p></Reveal>
          </div>
        </div>
      </Demo>
    </>
  )
}
function FeatureCard({ f }) {
  return (
    <Card className="feature-card"><CardBody>
      <span className="feature-icon"><f.icon /></span>
      <div style={{ fontWeight: 600, marginTop: 10 }}>{f.t}</div>
      <div className="subtle" style={{ fontSize: 'var(--fs-sm)', marginTop: 2 }}>{f.d}</div>
    </CardBody></Card>
  )
}

/* ------------------------------------------------------------------ */
/*  Presence, Swap, Collapse, AnimatedList                              */
/* ------------------------------------------------------------------ */
let nextId = 5
/** Fisher–Yates, retried until the order actually changes. */
function shuffle(list) {
  if (list.length < 2) return list
  let out
  do {
    out = [...list]
    for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [out[i], out[j]] = [out[j], out[i]] }
  } while (out.every((x, i) => x === list[i]))
  return out
}
export function MotionPresenceDemo() {
  const [show, setShow] = useState(true)
  const [enter, setEnter] = useState('spring-in')
  const [status, setStatus] = useState(0)
  const [open, setOpen] = useState(false)
  const [menu, setMenu] = useState(false)
  const [items, setItems] = useState([{ id: 1, t: 'Summarise inbox' }, { id: 2, t: 'Draft weekly update' }, { id: 3, t: 'Back up red-drive' }, { id: 4, t: 'Review MCP logs' }])
  const STATUS = ['Save changes', 'Saving…', 'Saved']
  return (
    <>
      <ModeNote />
      <Demo title="Presence" description="Animate mount and unmount. The exit defaults to the pair of the entrance."
        controls={<><Field label="Enter → exit"><Select value={enter} onValueChange={setEnter} options={['spring-in', 'fade-up', 'zoom-in', 'blur-in', 'slide-up', 'flip-in-x', 'drop-in', 'horizon'].map((v) => ({ value: v, label: `${v} → ${EXIT_FOR[v] || 'fade-out'}` }))} /></Field><Switch checked={show} onCheckedChange={setShow} aria-label="Show card" /></>}
        code={`<Presence show={open} enter="${enter}"${EXIT_FOR[enter] ? ` exit="${EXIT_FOR[enter]}"` : ''}>\n  <Card>…</Card>\n</Presence>`}>
        <div className="presence-slot">
          <Presence show={show} enter={enter}>
            <Card className="presence-card"><CardBody className="row" style={{ gap: 12 }}><span className="feature-icon"><Bell /></span><div><div style={{ fontWeight: 600 }}>Cooper</div><div className="subtle" style={{ fontSize: 'var(--fs-sm)' }}>Weekly summary is ready.</div></div></CardBody></Card>
          </Presence>
        </div>
      </Demo>
      <Demo title="Swap" description="Cross-fade content in place: button labels, status text, counters and icons."
        code={`<Button onClick={save}>\n  <Swap swapKey={state}>{label}</Swap>\n</Button>\n\n<IconSwap active={open} from={Menu} to={X} />\n<WordRotate words={['private', 'instant', 'yours']} />`}>
        <Button variant="primary" style={{ minWidth: 150 }} onClick={() => { setStatus(1); setTimeout(() => setStatus(2), 900); setTimeout(() => setStatus(0), 2400) }} disabled={status === 1}>
          <Swap swapKey={status}>{status === 1 ? <span className="row" style={{ gap: 8 }}><Loader variant="ring" size={14} />{STATUS[1]}</span> : status === 2 ? <span className="row" style={{ gap: 6 }}><Check />{STATUS[2]}</span> : STATUS[0]}</Swap>
        </Button>
        <Button variant="outline" icon aria-label="Menu" onClick={() => setMenu((v) => !v)}><IconSwap active={menu} from={Menu} to={X} size={16} /></Button>
        <span style={{ fontSize: 'var(--fs-lg)', fontWeight: 600 }}>Quantum is <WordRotate words={['private', 'instant', 'local', 'yours']} className="accent-text" /></span>
      </Demo>
      <Demo title="Collapse" description="Height to auto with CSS grid. Collapsed content is inert (not focusable)."
        code={`<Collapse open={open}>\n  <p>…</p>\n</Collapse>`} stage="col">
        <div className="motion-narrow">
          <Button variant="outline" block onClick={() => setOpen((v) => !v)}>{open ? 'Hide details' : 'Show details'}</Button>
          <Collapse open={open}>
            <div className="subtle" style={{ padding: '12px 2px', fontSize: 'var(--fs-sm)' }}>Quantum keeps every conversation on Tritium. Models load on demand and unload after 10 minutes of inactivity. Logs rotate weekly.</div>
          </Collapse>
        </div>
      </Demo>
      <Demo title="Animated list" description="New items enter, removed items exit in place, and reordered items glide to their new position."
        controls={<>
          <Button variant="outline" size="sm" onClick={() => setItems((l) => [{ id: nextId, t: `New task ${nextId++}` }, ...l])}><Plus />Add</Button>
          <Button variant="outline" size="sm" onClick={() => setItems(shuffle)}><Shuffle />Shuffle</Button>
        </>}
        code={`<AnimatedList items={tasks} getKey={(t) => t.id}\n  renderItem={(t) => <TaskRow task={t} />} />`} stage="col">
        <AnimatedList items={items} getKey={(t) => t.id} className="anim-list" itemClassName="anim-list-item"
          renderItem={(t) => (
            <div className="anim-row"><span>{t.t}</span><Button variant="ghost" size="sm" icon aria-label={`Remove ${t.t}`} onClick={() => setItems((l) => l.filter((x) => x.id !== t.id))}><Trash2 /></Button></div>
          )} />
        {!items.length && <div className="subtle center qm-fade-in" style={{ padding: 16 }}>All done.</div>}
      </Demo>
    </>
  )
}

/* ------------------------------------------------------------------ */
/*  Text                                                                */
/* ------------------------------------------------------------------ */
export function MotionTextDemo() {
  const [k, setK] = useState(0)
  const [by, setBy] = useState('word')
  const [preset, setPreset] = useState('blur-up')
  return (
    <>
      <ModeNote />
      <Demo title="Text reveal" description="Split by word, character or line. Screen readers get the plain sentence."
        controls={<><Segmented value={by} onValueChange={setBy} options={['word', 'char', 'line'].map((v) => ({ value: v, label: title(v) }))} /><Field label="Preset"><Select value={preset} onValueChange={setPreset} options={['blur-up', 'fade-up', 'clip-up', 'rise', 'flip-in-x', 'zoom-in', 'horizon'].map((v) => ({ value: v, label: v }))} /></Field><ReplayButton onClick={() => setK((n) => n + 1)} /></>}
        code={`<TextReveal as="h1" by="${by}" preset="${preset}"\n  text="${by === 'line' ? 'Light, from home.\\nIntelligence on your terms.' : 'Light, from home. Intelligence on your terms.'}" />`}>
        <TextReveal key={`${k}-${by}-${preset}`} as="div" className="display-text" by={by} preset={preset} trigger="mount"
          text={by === 'line' ? 'Light, from home.\nIntelligence on your terms.' : 'Light, from home. Intelligence on your terms.'} />
      </Demo>
      <Demo title="Typewriter" description="Types, pauses and deletes. Reduced motion shows the first phrase without typing."
        code={`<Typewriter texts={['Ask Quantum anything', 'Summarise my week', 'Draft a reply to Cooper']} />`}>
        <div className="type-demo"><span className="subtle">›</span> <Typewriter texts={['Ask Quantum anything', 'Summarise my week', 'Draft a reply to Cooper']} /></div>
      </Demo>
      <Demo title="Scramble" description="Decode effect for status lines and headings. Best with a monospace font." controls={<ReplayButton onClick={() => setK((n) => n + 1)} />}
        code={`<ScrambleText text="QUANTUM ONLINE" className="mono" />`}>
        <ScrambleText replayKey={k} text="QUANTUM ONLINE · TRITIUM" className="mono scramble-demo" trigger="mount" />
      </Demo>
      <Demo title="Text effects" description="CSS-only classes: underline and marker draw on hover, shimmer and gradient loop (stopped under Reduced)."
        code={`<a className="qm-underline">Underline</a>\n<mark className="qm-marker">Marker</mark>\n<span className="qm-text-shimmer">Thinking…</span>\n<span className="qm-text-gradient">Horizon</span>`}>
        <div className="row wrap" style={{ gap: 24, fontSize: 'var(--fs-lg)', fontWeight: 600 }}>
          <a href="#underline" className="qm-underline" onClick={(e) => e.preventDefault()}>Underline</a>
          <span className="qm-marker">Marker</span>
          <span className="qm-text-shimmer">Thinking…</span>
          <span className="qm-text-gradient">Horizon</span>
        </div>
      </Demo>
    </>
  )
}

/* ------------------------------------------------------------------ */
/*  Numbers                                                             */
/* ------------------------------------------------------------------ */
export function MotionNumbersDemo() {
  const [v, setV] = useState(1284)
  const bump = () => setV((n) => Math.max(0, n + Math.round((Math.random() - 0.3) * 900)))
  return (
    <>
      <ModeNote />
      <Demo title="Animated number" description="Counts up when it scrolls into view, then tweens on every change. Uses Intl formatting." controls={<Button variant="outline" size="sm" onClick={bump}><Shuffle />Change</Button>}
        code={`<AnimatedNumber value={${v}} />\n<AnimatedNumber value={61.8} decimals={1} suffix=" t/s" />\n<AnimatedNumber value={0.993} format={(n) => \`\${(n * 100).toFixed(1)}%\`} />`}>
        <div className="number-row">
          <div><div className="subtle">Requests</div><AnimatedNumber value={v} className="big-number" /></div>
          <div><div className="subtle">Tokens / s</div><AnimatedNumber value={v / 20.7} decimals={1} className="big-number" /></div>
          <div><div className="subtle">Uptime</div><AnimatedNumber value={99.93} decimals={2} suffix="%" className="big-number" /></div>
        </div>
      </Demo>
      <Demo title="Rolling digits" description="Odometer-style. Each digit rolls independently." controls={<Button variant="outline" size="sm" onClick={bump}><Shuffle />Change</Button>}
        code={`<RollingNumber value={${v}} />`}>
        <RollingNumber value={v} className="big-number" />
      </Demo>
      <Demo title="Flash on change" description="Highlight a value when it updates, e.g. live table cells or totals." controls={<Button variant="outline" size="sm" onClick={bump}><Shuffle />Change</Button>}
        code={`<FlashOnChange value={total}>{total}</FlashOnChange>`}>
        <FlashOnChange value={v} className="flash-cell mono">{v.toLocaleString()}</FlashOnChange>
      </Demo>
    </>
  )
}

/* ------------------------------------------------------------------ */
/*  Interaction: hover, press, feedback, pointer                        */
/* ------------------------------------------------------------------ */
const HOVERS = ['lift', 'grow', 'shrink', 'float-hover', 'glow-hover', 'tilt-hover', 'rotate-hover', 'border-hover', 'press']
export function MotionInteractionDemo() {
  const [shakeRef, shake] = useAnimate('shake-x')
  const [liked, setLiked] = useState(false)
  const [email, setEmail] = useState('')
  const [bad, setBad] = useState(false)
  return (
    <>
      <ModeNote />
      <Demo title="Hover & press utilities" description="Hover effects only run with a mouse or trackpad, so touch screens never get stuck states. Press feedback works everywhere."
        code={`<Card className="qm-lift">…</Card>\n<Button className="qm-press">…</Button>\n${HOVERS.map((h) => `.qm-${h}`).join(' ')}`}>
        <div className="hover-grid">
          {HOVERS.map((h) => <div key={h} className={cx('hover-tile', `qm-${h}`)} tabIndex={0}><span className="mono">qm-{h}</span></div>)}
        </div>
      </Demo>
      <Demo title="Feedback" description="One-shot animations from code: shake an invalid form, pop a like, burst on success."
        code={`const [ref, shake] = useAnimate('shake-x')\nif (!valid) shake()\n\nburst(event)          // particles from the click (Full motion only)\nanimateClass(el, 'tada')`}>
        <form ref={shakeRef} className="row" style={{ gap: 8, flexWrap: 'wrap', justifyContent: 'center' }} noValidate onSubmit={(e) => {
          e.preventDefault()
          if (!/^\S+@\S+\.\S+$/.test(email)) { setBad(true); shake() } else { setBad(false); toast.success('Invite sent'); burst(e.nativeEvent.submitter || e.currentTarget) }
        }}>
          <Input value={email} onChange={(e) => { setEmail(e.target.value); setBad(false) }} placeholder="name@solorion.dev" aria-invalid={bad || undefined} aria-label="Email" style={{ width: 220 }} />
          <Button variant="primary" type="submit">Invite</Button>
        </form>
        <Button variant="outline" aria-pressed={liked} onClick={(e) => { setLiked((v) => !v); if (!liked) { animateClass(e.currentTarget.querySelector('svg'), 'pop'); burst(e, { count: 10, distance: [18, 40], shapes: ['dot', 'line'] }) } }}>
          <Heart style={liked ? { fill: 'currentColor' } : undefined} />{liked ? 'Liked' : 'Like'}
        </Button>
        <Button variant="outline" onClick={(e) => animateClass(e.currentTarget, ['tada', 'jello', 'rubber-band', 'heartbeat', 'wobble', 'bounce'][Math.floor(Math.random() * 6)])}><Sparkles />Surprise me</Button>
      </Demo>
      <Demo title="Ripple" description="Optional ink ripple. Add ripple to any Button, or wrap anything in <Ripple>."
        code={`<Button variant="primary" ripple>Deploy</Button>\n<Ripple as="div" className="card">…</Ripple>`}>
        <Button variant="primary" ripple>Deploy</Button>
        <Button variant="secondary" ripple>Secondary</Button>
        <Ripple as="div" className="ripple-card" tabIndex={0}>Tap anywhere on this card</Ripple>
      </Demo>
      <Demo title="Pointer effects" description="Magnetic, tilt and spotlight follow the pointer on desktop. On touch and with Reduced motion they stay still."
        code={`<Magnetic><Button>Get started</Button></Magnetic>\n<Tilt className="card">…</Tilt>\n<Spotlight className="card">…</Spotlight>`}>
        <Magnetic strength={0.35}><Button variant="primary" size="lg">Get started<ArrowRight /></Button></Magnetic>
        <Tilt className="tilt-card"><div style={{ fontWeight: 600 }}>Tilt</div><div className="subtle" style={{ fontSize: 'var(--fs-sm)' }}>Move your pointer over me</div></Tilt>
        <Spotlight className="tilt-card spotlight-card"><div style={{ fontWeight: 600 }}>Spotlight</div><div className="subtle" style={{ fontSize: 'var(--fs-sm)' }}>A soft light follows you</div></Spotlight>
      </Demo>
    </>
  )
}

/* ------------------------------------------------------------------ */
/*  Effects: beam, sheen, marquee, draw                                 */
/* ------------------------------------------------------------------ */
export function MotionEffectsDemo() {
  const [k, setK] = useState(0)
  return (
    <>
      <ModeNote />
      <Demo title="Border beam" description="A light that travels around the edge. Use sparingly: one per screen, for the primary surface."
        code={`<BorderBeam className="card" duration={5}>…</BorderBeam>`}>
        <BorderBeam className="beam-card"><Sparkles /><div><div style={{ fontWeight: 600 }}>Quantum Pro</div><div className="subtle" style={{ fontSize: 'var(--fs-sm)' }}>Faster models on Tritium</div></div></BorderBeam>
      </Demo>
      <Demo title="Sheen" description="A glint across a surface: on hover (qm-sheen) or on a loop (qm-sheen-loop)."
        code={`<Button className="qm-sheen">Hover me</Button>\n<div className="qm-sheen-loop">…</div>`}>
        <Button variant="primary" className="qm-sheen">Hover me</Button>
        <div className="qm-sheen-loop sheen-card">New: voice mode</div>
      </Demo>
      <Demo title="Marquee" description="Seamless ticker; pauses on hover. Under Reduced or Off it becomes a swipeable row." stage="col plain"
        code={`<Marquee speed={40} pauseOnHover>\n  {logos}\n</Marquee>`}>
        <Marquee speed={36}>
          {['Ollama', 'Llama 3.1', 'Qwen 2.5', 'Mistral', 'Whisper', 'Piper', 'MCP', 'Tritium', 'Quantum Hub'].map((t) => <span key={t} className="marquee-chip">{t}</span>)}
        </Marquee>
        <Marquee speed={28} direction="right">
          {['Private', 'Offline-ready', 'Role-based', 'Streaming', 'Installable', 'Open source'].map((t) => <span key={t} className="marquee-chip subtle">{t}</span>)}
        </Marquee>
      </Demo>
      <Demo title="Draw" description="Draws the strokes of any SVG, including every Lucide icon." controls={<ReplayButton onClick={() => setK((n) => n + 1)} />}
        code={`<Draw><Check /></Draw>\n<Draw stagger duration={1200}><svg>…</svg></Draw>`}>
        <div className="row wrap" style={{ gap: 28 }} key={k}>
          {[Check, Heart, Bell, Shield, Cloud, Zap].map((I, i) => <Draw key={i} delay={i * 120} trigger="mount"><I style={{ width: 36, height: 36 }} strokeWidth={1.5} /></Draw>)}
          <Draw stagger duration={1100} trigger="mount">
            <svg viewBox="0 0 120 64" width="120" height="64" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
              <path d="M4 50h112" /><path d="M24 50a36 36 0 0 1 72 0" /><path d="M40 50a20 20 0 0 1 40 0" />
            </svg>
          </Draw>
        </div>
      </Demo>
    </>
  )
}

/* ------------------------------------------------------------------ */
/*  Loaders & status                                                    */
/* ------------------------------------------------------------------ */
export function MotionLoadersDemo() {
  const [size, setSize] = useState('md')
  const [status, setStatus] = useState('idle')
  const [loading, setLoading] = useState(true)
  const [pct, setPct] = useState(35)
  const runStatus = (end) => { setStatus('loading'); setTimeout(() => setStatus(end), 1200) }
  useEffect(() => { if (!loading) return; const t = setTimeout(() => setLoading(false), 1400); return () => clearTimeout(t) }, [loading])
  return (
    <>
      <ModeNote />
      <Demo title={`${LOADERS.length} loaders`} description="All draw in currentColor and keep moving when motion is Off, so people can tell work is in progress."
        controls={<Segmented value={size} onValueChange={setSize} options={[{ value: 'sm', label: 'Small' }, { value: 'md', label: 'Medium' }, { value: 'lg', label: 'Large' }, { value: 'xl', label: 'XL' }]} />}
        code={`<Loader variant="dots" />\n<Loader variant="horizon" size="lg" label="Loading models" />\n<Loader variant="progress" value={${pct}} />\n\n// variants: ${LOADERS.join(', ')}`}
        stage="plain">
        <div className="loader-grid">
          {LOADERS.map((v) => (
            <div key={v} className="loader-cell">
              <Loader variant={v} size={size === 'md' ? undefined : size} value={v === 'progress' ? pct : undefined} />
              <span className="mono subtle">{v}</span>
            </div>
          ))}
        </div>
      </Demo>
      <Demo title="Status icon" description="idle → loading → success, error or warning. The mark draws itself; errors shake once."
        controls={<><Button variant="outline" size="sm" onClick={() => runStatus('success')}>Success</Button><Button variant="outline" size="sm" onClick={() => runStatus('error')}>Error</Button><Button variant="outline" size="sm" onClick={() => runStatus('warning')}>Warning</Button></>}
        code={`<StatusIcon status="${status}" size={48} />`}>
        <StatusIcon status={status} size={56} />
        <Swap swapKey={status} className="subtle">{{ idle: 'Ready', loading: 'Deploying…', success: 'Deployed', error: 'Deploy failed', warning: 'Deployed with warnings' }[status]}</Swap>
      </Demo>
      <Demo title="Skeleton to content" description="Content cross-fades in over its skeleton instead of popping. Add qm-loaded to the real content."
        controls={<><Button variant="outline" size="sm" onClick={() => setLoading(true)}><RotateCcw />Reload</Button><Field label={`Progress ${pct}%`}><Slider value={pct} min={0} max={100} onValueChange={setPct} aria-label="Progress" /></Field></>}
        code={`{loading ? <Skeleton h={14} /> : <div className="qm-loaded">…</div>}`} stage="col">
        <Card className="motion-narrow">
          <CardBody>
            {loading ? (
              <div className="stack sm"><div className="row" style={{ gap: 12 }}><Skeleton w={40} h={40} r={999} /><div className="stack sm grow"><Skeleton w="50%" /><Skeleton w="30%" h={10} /></div></div><Skeleton h={10} /><Skeleton w="80%" h={10} /></div>
            ) : (
              <div className="stack sm qm-loaded"><div className="row" style={{ gap: 12 }}><span className="feature-icon"><Cpu /></span><div><div style={{ fontWeight: 600 }}>llama3.1:8b</div><div className="subtle" style={{ fontSize: 'var(--fs-xs)' }}>Loaded · 4.9 GB</div></div></div><p className="subtle" style={{ fontSize: 'var(--fs-sm)', margin: 0 }}>Ready on Tritium. Average 61.8 tokens per second over the last hour.</p></div>
            )}
          </CardBody>
        </Card>
      </Demo>
    </>
  )
}

/* ------------------------------------------------------------------ */
/*  Transitions: pages, theme reveal, component polish                  */
/* ------------------------------------------------------------------ */
export function MotionTransitionsDemo() {
  const { settings, update, setMode } = useSettings()
  const [k, setK] = useState(0)
  const pt = settings.pageTransition || 'rise'
  return (
    <>
      <ModeNote />
      <Demo title="Page transitions" description="Played on every route change by the app shell. Choose the style in Settings → Motion."
        controls={<><Segmented value={pt} onValueChange={(v) => { update({ pageTransition: v }); setK((n) => n + 1) }} options={['fade', 'rise', 'slide', 'scale', 'blur', 'none'].map((v) => ({ value: v, label: title(v) }))} /><ReplayButton onClick={() => setK((n) => n + 1)} /></>}
        code={`// AppShell already does this:\n<PageTransition transitionKey={pathname}><Outlet /></PageTransition>\n\n// settings.pageTransition → <html data-page-transition="${pt}">`} stage="col">
        <div className="page-preview">
          <div key={k} className="qm-page qm-page-enter page-preview-body">
            <div style={{ fontWeight: 600 }}>Dashboard</div>
            <div className="row" style={{ gap: 8 }}><Skeleton h={48} /><Skeleton h={48} /><Skeleton h={48} /></div>
            <Skeleton h={10} w="70%" /><Skeleton h={10} w="50%" />
          </div>
        </div>
      </Demo>
      <Demo title="Theme reveal" description="Switching light and dark expands a circle from the button (View Transitions; instant where unsupported or with Reduced motion)."
        code={`const { setMode } = useSettings()\n<Button onClick={(e) => setMode('dark', e)}>Dark</Button>\n\n// any DOM change\ncircleReveal(event, () => flushSync(() => setState(x)))`}>
        <Button variant="outline" onClick={(e) => setMode('light', e)}><Sun />Light</Button>
        <Button variant="outline" onClick={(e) => setMode('dark', e)}><Moon />Dark</Button>
      </Demo>
      <Demo title="Built into every component" description="No extra code: these come with the kit." stage="col plain">
        <ul className="polish-list">
          {[
            ['Menus, select, popover, hover card, tooltip', 'open from the trigger side, close with a matching exit'],
            ['Dialog, alert dialog, command palette', 'spring in, quick exit; overlay fades both ways'],
            ['Sheet', 'slides in and out; fades with Reduced motion'],
            ['Tabs and segmented controls', 'sliding indicator with a spring'],
            ['Checkbox, radio, switch', 'checkmark draws, dot pops, thumb stretches while pressed'],
            ['Buttons', 'springy press, icon nudges, optional ripple'],
            ['Accordion', 'height and opacity together, chevron spring'],
            ['Progress, meters, live badges', 'eased value changes and a soft live pulse'],
            ['Routes', 'page transition and a branded loader while a page loads']
          ].map(([a, b], i) => <li key={a} className="qm-fade-up" style={motionVars({ delay: i * 40 })}><strong>{a}</strong><span className="subtle"> · {b}</span></li>)}
        </ul>
      </Demo>
    </>
  )
}

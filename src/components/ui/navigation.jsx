import { Fragment } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Tabs as RTabs, Accordion as RAcc, ScrollArea as RScroll } from 'radix-ui'
import useEmblaCarousel from 'embla-carousel-react'
import { Panel, PanelGroup, PanelResizeHandle } from 'react-resizable-panels'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useIndicator } from '../../motion'
import { ChevronRight, ChevronLeft, Plus, Check, MoreHorizontal, GripVertical, GripHorizontal } from 'lucide-react'
import { Button, cx } from './core'

/* Bottom navigation ------------------------------------------------- */
/**
 * Mobile tab bar: 3–5 top-level destinations with a sliding indicator.
 *   <BottomNav items={[{ to: '/app', label: 'Home', icon: House, end: true }, …]} />          router links
 *   <BottomNav value={tab} onValueChange={setTab} items={[{ value: 'home', label: 'Home', icon: House }]} />
 * Item: { to | value | onClick, label, icon, badge (number|string), dot (bool), end, active (force), disabled }
 * labels: 'always' | 'active' | 'none' (icon-only keeps the label for screen readers)
 * variant: 'bar' (edge-to-edge, default) | 'floating' (rounded pill above the content)
 * position: 'fixed' (default, pinned to the viewport with safe-area padding) | 'static' (inside a container, e.g. demos)
 * hideOnScroll: slides away while scrolling down and returns on scroll up (pass a scroll element or true for .main/window)
 */
export function BottomNav({ items = [], value, onValueChange, labels = 'always', variant = 'bar', position = 'fixed', hideOnScroll = false, label = 'Primary', className, ...rest }) {
  const list = useRef(null)
  const hidden = useHideOnScroll(hideOnScroll, list)
  const sig = items.map((i) => `${i.to || i.value || i.label}:${i.active ? 1 : 0}`).join('|')
  const ind = useIndicator(list, "[aria-current='page'] .bottom-nav-icon", [value, sig, labels, variant])
  const badge = (it) => it.badge != null && it.badge !== 0 && it.badge !== ''
    ? <span className="bottom-nav-badge" aria-label={typeof it.badge === 'number' ? `${it.badge} new` : String(it.badge)}>{typeof it.badge === 'number' && it.badge > 99 ? '99+' : it.badge}</span>
    : it.dot ? <span className="bottom-nav-dot" aria-label="new" /> : null
  const inner = (it) => {
    const Icon = it.icon
    return (
      <>
        <span className="bottom-nav-icon">{Icon && <Icon aria-hidden="true" />}{badge(it)}</span>
        <span className={cx('bottom-nav-label', labels === 'none' && 'sr-only')}>{it.label}</span>
      </>
    )
  }
  return (
    <nav aria-label={label} className={cx('bottom-nav', `is-${variant}`, `is-${position}`, `labels-${labels}`, hidden && 'is-hidden', className)} {...rest}>
      <div ref={list} className="bottom-nav-list" style={{ '--bn-count': items.length }}>
        <span className={cx('qm-indicator bottom-nav-indicator', ind.instant && 'no-anim')} style={ind.style} aria-hidden="true" />
        {items.map((it) => {
          const key = it.to || it.value || it.label
          if (it.to && !it.onClick) {
            // explicit `active` (e.g. "More" covering several routes) overrides router matching
            if (typeof it.active === 'boolean') {
              return <Link key={key} to={it.to} className={cx('bottom-nav-item', it.active && 'active')} aria-current={it.active ? 'page' : undefined}>{inner(it)}</Link>
            }
            return <NavLink key={key} to={it.to} end={it.end} className={({ isActive }) => cx('bottom-nav-item', isActive && 'active')}>{inner(it)}</NavLink>
          }
          const on = it.active ?? (it.value != null && it.value === value)
          return (
            <button key={key} type="button" className={cx('bottom-nav-item', on && 'active')} aria-current={on ? 'page' : undefined} disabled={it.disabled}
              onClick={(e) => { it.onClick?.(e); if (it.value != null) onValueChange?.(it.value) }}>
              {inner(it)}
            </button>
          )
        })}
      </div>
    </nav>
  )
}
function useHideOnScroll(target, ref) {
  const [hidden, setHidden] = useState(false)
  useEffect(() => {
    if (!target) return
    const el = target === true ? (document.querySelector('.main') || window) : target
    let last = el === window ? window.scrollY : el.scrollTop
    let raf = 0
    const onScroll = () => {
      if (raf) return
      raf = requestAnimationFrame(() => {
        raf = 0
        const y = el === window ? window.scrollY : el.scrollTop
        const max = el === window ? document.documentElement.scrollHeight - innerHeight : el.scrollHeight - el.clientHeight
        if (y < 24 || y >= max - 4) setHidden(false)           // top of page, or bottom (no more content to reveal)
        else if (y > last + 6) setHidden(true)
        else if (y < last - 6) setHidden(false)
        last = y
      })
    }
    el.addEventListener('scroll', onScroll, { passive: true })
    // keyboard users: tabbing into a hidden bar brings it back
    const show = () => setHidden(false)
    ref.current?.addEventListener('focusin', show)
    const node = ref.current
    return () => { el.removeEventListener('scroll', onScroll); node?.removeEventListener('focusin', show); cancelAnimationFrame(raf) }
  }, [target]) // eslint-disable-line react-hooks/exhaustive-deps
  return hidden
}

/* Tabs ------------------------------------------------------------- */
export function Tabs({ value, onValueChange, defaultValue, tabs, variant, children, className }) {
  const list = useRef(null)
  const ind = useIndicator(list, "[data-state='active']", [value, tabs.length, variant])
  return (
    <RTabs.Root value={value} onValueChange={onValueChange} defaultValue={defaultValue || tabs[0]?.value} className={className}>
      <RTabs.List ref={list} className={cx('tabs-list', variant, 'has-indicator')}>
        <span className={cx('qm-indicator tabs-indicator', ind.instant && 'no-anim')} style={ind.style} aria-hidden="true" />
        {tabs.map((t) => (
          <RTabs.Trigger key={t.value} value={t.value} className="tabs-trigger" disabled={t.disabled}>
            {t.icon && <t.icon />}
            {t.label}
            {t.count != null && <span className="badge" style={{ height: 18, padding: '0 6px' }}>{t.count}</span>}
          </RTabs.Trigger>
        ))}
      </RTabs.List>
      {tabs.map((t) =>
        t.content !== undefined ? (
          <RTabs.Content key={t.value} value={t.value} className="tabs-content">{t.content}</RTabs.Content>
        ) : null
      )}
      {children}
    </RTabs.Root>
  )
}
export const TabsContent = ({ value, children }) => <RTabs.Content value={value} className="tabs-content">{children}</RTabs.Content>

/* Accordion -------------------------------------------------------- */
export function Accordion({ items, type = 'single', defaultValue }) {
  return (
    <RAcc.Root type={type} collapsible={type === 'single' ? true : undefined} defaultValue={defaultValue} className="accordion">
      {items.map((it, i) => (
        <RAcc.Item key={i} value={String(i)} className="acc-item">
          <RAcc.Header style={{ margin: 0 }}>
            <RAcc.Trigger className="acc-trigger">{it.title}<Plus /></RAcc.Trigger>
          </RAcc.Header>
          <RAcc.Content className="acc-content"><div>{it.content}</div></RAcc.Content>
        </RAcc.Item>
      ))}
    </RAcc.Root>
  )
}

/* Breadcrumb ------------------------------------------------------- */
export function Breadcrumb({ items }) {
  return (
    <nav aria-label="Breadcrumb" className="breadcrumb">
      {items.map((it, i) => (
        <Fragment key={i}>
          {i > 0 && <ChevronRight />}
          {i === items.length - 1 ? <span aria-current="page">{it.label}</span> : it.to ? <Link to={it.to}>{it.label}</Link> : <span>{it.label}</span>}
        </Fragment>
      ))}
    </nav>
  )
}

/* Pagination ------------------------------------------------------- */
function pageList(page, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)
  const out = [1]
  const s = Math.max(2, page - 1), e = Math.min(total - 1, page + 1)
  if (s > 2) out.push('…')
  for (let i = s; i <= e; i++) out.push(i)
  if (e < total - 1) out.push('…')
  out.push(total)
  return out
}
export function Pagination({ page, total, onChange }) {
  return (
    <nav className="pagination" aria-label="Pagination">
      <button className="page-btn" disabled={page <= 1} onClick={() => onChange(page - 1)}><ChevronLeft />Prev</button>
      {pageList(page, total).map((p, i) =>
        p === '…' ? <span key={i} className="page-btn" aria-hidden><MoreHorizontal /></span> : (
          <button key={i} className="page-btn" aria-current={p === page ? 'page' : undefined} onClick={() => onChange(p)}>{p}</button>
        )
      )}
      <button className="page-btn" disabled={page >= total} onClick={() => onChange(page + 1)}>Next<ChevronRight /></button>
    </nav>
  )
}

/* Stepper ---------------------------------------------------------- */
export function Stepper({ steps, current }) {
  return (
    <div className="stepper">
      {steps.map((s, i) => (
        <div key={i} className={cx('step', i < current && 'done', i === current && 'current')}>
          <div className="step-head">
            <div className="step-dot">{i < current ? <Check /> : i + 1}</div>
            {i < steps.length - 1 && <div className="step-line" />}
          </div>
          <div>
            <div className="step-label">{s.label}</div>
            {s.description && <div className="step-desc">{s.description}</div>}
          </div>
        </div>
      ))}
    </div>
  )
}

/* Scroll area ------------------------------------------------------ */
export function ScrollArea({ children, height = 240, className, style }) {
  return (
    <RScroll.Root className={cx('scroll-root', className)} style={{ height, ...style }}>
      <RScroll.Viewport className="scroll-viewport">{children}</RScroll.Viewport>
      <RScroll.Scrollbar className="scroll-bar" orientation="vertical"><RScroll.Thumb className="scroll-thumb" /></RScroll.Scrollbar>
      <RScroll.Scrollbar className="scroll-bar" orientation="horizontal"><RScroll.Thumb className="scroll-thumb" /></RScroll.Scrollbar>
      <RScroll.Corner />
    </RScroll.Root>
  )
}

/* Carousel (Embla) ------------------------------------------------- */
export function Carousel({ slides, slideBasis = '82%', loop = false }) {
  const [ref, api] = useEmblaCarousel({ loop, align: 'start' })
  const [idx, setIdx] = useState(0)
  const [snaps, setSnaps] = useState([])
  const onSelect = useCallback(() => api && setIdx(api.selectedScrollSnap()), [api])
  useEffect(() => {
    if (!api) return
    setSnaps(api.scrollSnapList())
    api.on('select', onSelect)
    api.on('reInit', () => setSnaps(api.scrollSnapList()))
    onSelect()
  }, [api, onSelect])
  return (
    <div className="carousel">
      <div className="carousel-viewport" ref={ref}>
        <div className="carousel-container">
          {slides.map((s, i) => <div className="carousel-slide" key={i} style={{ flexBasis: slideBasis }}>{s}</div>)}
        </div>
      </div>
      <div className="carousel-controls">
        <div className="carousel-dots">
          {snaps.map((_, i) => <button key={i} className={cx('carousel-dot', i === idx && 'active')} aria-label={`Slide ${i + 1}`} onClick={() => api?.scrollTo(i)} />)}
        </div>
        <div className="row" style={{ gap: 6 }}>
          <Button variant="outline" size="sm" icon aria-label="Previous" onClick={() => api?.scrollPrev()}><ChevronLeft /></Button>
          <Button variant="outline" size="sm" icon aria-label="Next" onClick={() => api?.scrollNext()}><ChevronRight /></Button>
        </div>
      </div>
    </div>
  )
}

/* Resizable panels ------------------------------------------------- */
export { Panel, PanelGroup }
export function ResizeHandle({ direction = 'horizontal' }) {
  return (
    <PanelResizeHandle className="resize-handle">
      <div className="grip">{direction === 'horizontal' ? <GripVertical /> : <GripHorizontal />}</div>
    </PanelResizeHandle>
  )
}

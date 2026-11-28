/* Core display primitives — hand-built, no dependencies beyond React + lucide. */
import { forwardRef, useState } from 'react'
import { Check, Copy, AlertCircle, CheckCircle2, Info, TriangleAlert, ArrowUpRight, ArrowDownRight } from 'lucide-react'
import { useRipple } from '../../motion'
import { Avatar as RAvatar, Progress as RProgress, Separator as RSeparator, Label as RLabel } from 'radix-ui'

export const cx = (...c) => c.filter(Boolean).join(' ')

/* Button ----------------------------------------------------------- */
export const Button = forwardRef(function Button(
  { variant = 'secondary', size, icon, block, pill, loading, ripple, className, children, onPointerDown, ...props },
  ref
) {
  const addRipple = useRipple({ disabled: !ripple })
  return (
    <button
      ref={ref}
      className={cx('btn', variant, size, icon && 'icon', block && 'block', pill && 'pill', ripple && 'qm-ripple-host', className)}
      data-loading={loading || undefined}
      disabled={props.disabled || loading}
      onPointerDown={ripple ? (e) => { addRipple(e); onPointerDown?.(e) } : onPointerDown}
      {...props}
    >
      {loading && <span className="spinner" aria-hidden />}
      {children}
    </button>
  )
})

/* Badge ------------------------------------------------------------ */
export function Badge({ tone, variant, dot, square, mono, className, children, ...p }) {
  return (
    <span className={cx('badge', tone, variant, square && 'square', mono && 'mono', className)} {...p}>
      {dot && <span className={cx('dot', dot === 'live' && 'live')} />}
      {children}
    </span>
  )
}

/* Card ------------------------------------------------------------- */
export function Card({ as: Tag = 'div', className, flat, subtle, interactive, ...p }) {
  return <Tag className={cx('card', flat && 'flat', subtle && 'subtle', interactive && 'interactive', Tag === 'button' && 'card-btn', className)} {...p} />
}
export function CardHeader({ title, description, action, children, className }) {
  return (
    <div className={cx('card-header', className)}>
      <div className="grow">
        {title && <div className="card-title">{title}</div>}
        {description && <div className="card-desc">{description}</div>}
        {children}
      </div>
      {action}
    </div>
  )
}
export const CardBody = ({ className, ...p }) => <div className={cx('card-body', className)} {...p} />
export const CardFooter = ({ className, ...p }) => <div className={cx('card-footer', className)} {...p} />

/* Form atoms ------------------------------------------------------- */
export const Label = ({ className, ...p }) => <RLabel.Root className={cx('label', className)} {...p} />

export function Field({ label, hint, error, htmlFor, children, className, extra }) {
  return (
    <div className={cx('field', className)}>
      {(label || extra) && (
        <div className="row between">
          {label && <Label htmlFor={htmlFor}>{label}</Label>}
          {extra}
        </div>
      )}
      {children}
      {error ? <span className="error">{error}</span> : hint ? <span className="hint">{hint}</span> : null}
    </div>
  )
}
export const Input = forwardRef(function Input({ className, size, ...p }, ref) {
  return <input ref={ref} className={cx('input', size, className)} {...p} />
})
export const Textarea = forwardRef(function Textarea({ className, ...p }, ref) {
  return <textarea ref={ref} className={cx('textarea', className)} {...p} />
})
export function InputGroup({ icon: Icon, right, children }) {
  return (
    <div className="input-group">
      {Icon && <Icon />}
      {children}
      {right && <div className="ig-right">{right}</div>}
    </div>
  )
}

/* Kbd / code ------------------------------------------------------- */
export const Kbd = ({ children }) => <kbd className="kbd">{children}</kbd>

function highlight(code) {
  // Tiny, dependency-free highlighter for JSX/JS snippets.
  const esc = code.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  return esc
    .replace(/(\/\/.*$)/gm, '<span class="tok-c">$1</span>')
    .replace(/('[^'\n]*'|"[^"\n]*"|`[^`]*`)/g, '<span class="tok-s">$1</span>')
    .replace(/\b(import|from|export|const|let|return|function|default|await|async|if|else|new)\b/g, '<span class="tok-k">$1</span>')
    .replace(/(&lt;\/?)([A-Z][\w.]*)/g, '$1<span class="tok-t">$2</span>')
}
export function CodeBlock({ code, lang = 'jsx', title }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try { await navigator.clipboard.writeText(code) } catch { /* ignore */ }
    setCopied(true)
    setTimeout(() => setCopied(false), 1400)
  }
  return (
    <div className="codeblock">
      <div className="codeblock-head">
        <span>{title || lang}</span>
        <Button variant="ghost" size="sm" icon onClick={copy} aria-label="Copy code">
          {copied ? <Check /> : <Copy />}
        </Button>
      </div>
      <pre><code dangerouslySetInnerHTML={{ __html: highlight(code.trim()) }} /></pre>
    </div>
  )
}

/* Avatar ----------------------------------------------------------- */
export function Avatar({ src, name = '', size = 36, square, status, className }) {
  const initials = name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase()
  const el = (
    <RAvatar.Root className={cx('avatar', square && 'square', className)} style={{ '--size': size + 'px' }}>
      {src && <RAvatar.Image src={src} alt={name} />}
      <RAvatar.Fallback delayMs={src ? 300 : 0}>{initials}</RAvatar.Fallback>
    </RAvatar.Root>
  )
  if (!status) return el
  return (
    <span className="avatar-wrap">
      {el}
      <span className={cx('avatar-status', status !== 'on' && status)} />
    </span>
  )
}

/* Progress / meters ------------------------------------------------ */
export function Progress({ value = 0, size, tone, striped, indeterminate, className }) {
  return (
    <RProgress.Root className={cx('progress', size, tone, striped && 'striped', indeterminate && 'indeterminate', className)} value={value}>
      <RProgress.Indicator className="progress-bar" style={{ width: `${value}%` }} />
    </RProgress.Root>
  )
}
export function RingMeter({ value = 0, size = 88, stroke = 7, label, sub, tone }) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const color = tone === 'danger' ? 'var(--danger)' : tone === 'warning' ? 'var(--warning)' : 'var(--accent)'
  return (
    <div className="ring-meter" style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--muted)" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c - (c * Math.min(value, 100)) / 100} style={{ transition: 'stroke-dashoffset 500ms var(--ease)' }} />
      </svg>
      <div className="ring-label">
        <div className="tnum" style={{ fontWeight: 600, fontSize: size > 70 ? 'var(--fs-lg)' : 'var(--fs-sm)' }}>{label ?? `${Math.round(value)}%`}</div>
        {sub && <div className="subtle" style={{ fontSize: 'var(--fs-xs)' }}>{sub}</div>}
      </div>
    </div>
  )
}
export const Skeleton = ({ w = '100%', h = 14, r, className, style }) => (
  <div className={cx('skeleton', className)} style={{ width: w, height: h, borderRadius: r, ...style }} />
)
export const Spinner = ({ size }) => <span className={cx('spinner', size)} role="status" aria-label="Loading" />
export const DotsLoader = () => <span className="dots-loader" aria-label="Loading"><span /><span /><span /></span>

/* Alert ------------------------------------------------------------ */
const ALERT_ICONS = { success: CheckCircle2, warning: TriangleAlert, danger: AlertCircle, info: Info }
export function Alert({ tone = 'info', title, children, icon, action, className }) {
  const Icon = icon || ALERT_ICONS[tone] || Info
  return (
    <div className={cx('alert', tone, className)} role="alert">
      <Icon />
      <div className="grow">
        {title && <div className="alert-title">{title}</div>}
        {children && <div className="alert-desc">{children}</div>}
      </div>
      {action}
    </div>
  )
}

/* Separator -------------------------------------------------------- */
export const Separator = ({ orientation = 'horizontal', label, style }) =>
  label ? <div className="sep-label">{label}</div> : <RSeparator.Root className="sep" orientation={orientation} style={style} />

/* Stat ------------------------------------------------------------- */
export function Stat({ label, value, delta, icon: Icon, hint, children }) {
  const up = typeof delta === 'number' ? delta >= 0 : null
  return (
    <Card>
      <CardBody>
        <div className="stat-label">{Icon && <Icon />}{label}</div>
        <div className="stat-value">{value}</div>
        <div className="row" style={{ marginTop: 6, gap: 6 }}>
          {delta != null && (
            <span className={cx('stat-delta', up ? 'up' : 'down')}>
              {up ? <ArrowUpRight /> : <ArrowDownRight />}
              {Math.abs(delta)}%
            </span>
          )}
          {hint && <span className="subtle" style={{ fontSize: 'var(--fs-xs)' }}>{hint}</span>}
        </div>
        {children}
      </CardBody>
    </Card>
  )
}

/* Empty state ------------------------------------------------------ */
export function EmptyState({ icon: Icon, title, children, action }) {
  return (
    <div className="empty">
      {Icon && <div className="empty-icon"><Icon /></div>}
      <h3>{title}</h3>
      {children && <p>{children}</p>}
      {action}
    </div>
  )
}

/* Description list ------------------------------------------------- */
export function DescriptionList({ items }) {
  return (
    <dl className="dl">
      {items.map(([k, v]) => (
        <FragmentPair key={k} k={k} v={v} />
      ))}
    </dl>
  )
}
const FragmentPair = ({ k, v }) => (<><dt>{k}</dt><dd>{v}</dd></>)

/* Timeline --------------------------------------------------------- */
export function Timeline({ items }) {
  return (
    <div className="timeline">
      {items.map((it, i) => {
        const Icon = it.icon
        return (
          <div className="tl-item" key={i}>
            <div className={cx('tl-dot', it.solid && 'solid')}>{Icon ? <Icon /> : <span className="dot" style={{ width: 6, height: 6 }} />}</div>
            <div>
              <div className="row between wrap" style={{ gap: 8 }}>
                <span className="tl-title">{it.title}</span>
                <span className="tl-meta">{it.time}</span>
              </div>
              {it.body && <div className="tl-body">{it.body}</div>}
            </div>
          </div>
        )
      })}
    </div>
  )
}

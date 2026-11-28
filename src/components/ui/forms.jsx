/* Form controls: Radix primitives, input-otp, react-day-picker, cmdk. */
import { useRef, useState } from 'react'
import { Select as RSelect, Checkbox as RCheckbox, RadioGroup as RRadio, Switch as RSwitch, Slider as RSlider, ToggleGroup as RToggleGroup, Toggle as RToggle } from 'radix-ui'
import { OTPInput } from 'input-otp'
import { DayPicker } from 'react-day-picker'
import { Command } from 'cmdk'
import { format } from 'date-fns'
import { Check, ChevronDown, ChevronsUpDown, Minus, Calendar as CalIcon, UploadCloud, FileText, X, Search } from 'lucide-react'
import { Button, cx } from './core'
import { Popover } from './overlays'
import { useIndicator } from '../../motion'

/* Select ----------------------------------------------------------- */
export function Select({ value, onValueChange, options = [], groups, placeholder = 'Select…', id, disabled, size, style, 'aria-label': ariaLabel }) {
  const renderOpt = (o) => (
    <RSelect.Item key={o.value} value={o.value} className="select-item" disabled={o.disabled}>
      <RSelect.ItemIndicator className="indicator"><Check /></RSelect.ItemIndicator>
      {o.icon && <o.icon />}
      <RSelect.ItemText>{o.label}</RSelect.ItemText>
      {o.hint && <span className="subtle" style={{ marginLeft: 'auto', fontSize: 'var(--fs-xs)' }}>{o.hint}</span>}
    </RSelect.Item>
  )
  return (
    <RSelect.Root value={value} onValueChange={onValueChange} disabled={disabled}>
      <RSelect.Trigger className={cx('select-trigger', size === 'sm' && 'input sm')} id={id} style={style} aria-label={ariaLabel}>
        <RSelect.Value placeholder={placeholder} />
        <RSelect.Icon><ChevronDown /></RSelect.Icon>
      </RSelect.Trigger>
      <RSelect.Portal>
        <RSelect.Content className="select-content" position="popper" sideOffset={6}>
          <RSelect.Viewport className="select-viewport">
            {groups
              ? groups.map((g, i) => (
                  <RSelect.Group key={g.label}>
                    {i > 0 && <RSelect.Separator className="select-sep" />}
                    <RSelect.Label className="select-label">{g.label}</RSelect.Label>
                    {g.options.map(renderOpt)}
                  </RSelect.Group>
                ))
              : options.map(renderOpt)}
          </RSelect.Viewport>
        </RSelect.Content>
      </RSelect.Portal>
    </RSelect.Root>
  )
}

/* Checkbox --------------------------------------------------------- */
export function Checkbox({ checked, onCheckedChange, id, disabled, label, description }) {
  const box = (
    <RCheckbox.Root className="checkbox" checked={checked} onCheckedChange={onCheckedChange} id={id} disabled={disabled}>
      <RCheckbox.Indicator>{checked === 'indeterminate' ? <Minus /> : <Check />}</RCheckbox.Indicator>
    </RCheckbox.Root>
  )
  if (!label) return box
  return (
    <label className="check-row" htmlFor={id}>
      {box}
      <span className="stack" style={{ gap: 2 }}>
        <span className="label">{label}</span>
        {description && <span className="desc">{description}</span>}
      </span>
    </label>
  )
}

/* Radio group ------------------------------------------------------ */
export function RadioGroup({ value, onValueChange, options, orientation = 'vertical', name }) {
  return (
    <RRadio.Root value={value} onValueChange={onValueChange} orientation={orientation} name={name}
      className={orientation === 'horizontal' ? 'row wrap' : 'stack'} style={{ gap: orientation === 'horizontal' ? 18 : 12 }}>
      {options.map((o) => {
        const id = `${name || 'r'}-${o.value}`
        return (
          <label key={o.value} className="check-row" htmlFor={id}>
            <RRadio.Item value={o.value} id={id} className="radio" disabled={o.disabled}>
              <RRadio.Indicator className="radio-dot" />
            </RRadio.Item>
            <span className="stack" style={{ gap: 2 }}>
              <span className="label">{o.label}</span>
              {o.description && <span className="desc">{o.description}</span>}
            </span>
          </label>
        )
      })}
    </RRadio.Root>
  )
}

/* Switch ----------------------------------------------------------- */
export function Switch({ checked, onCheckedChange, id, disabled, size, label, description, 'aria-label': al }) {
  const sw = (
    <RSwitch.Root className={cx('switch', size)} checked={checked} onCheckedChange={onCheckedChange} id={id} disabled={disabled} aria-label={al || (typeof label === 'string' ? label : undefined)}>
      <RSwitch.Thumb className="switch-thumb" />
    </RSwitch.Root>
  )
  if (!label) return sw
  return (
    <div className="row between top" style={{ gap: 16 }}>
      <label htmlFor={id} className="stack" style={{ gap: 2, cursor: 'pointer' }}>
        <span className="label">{label}</span>
        {description && <span className="subtle" style={{ fontSize: 'var(--fs-xs)' }}>{description}</span>}
      </label>
      {sw}
    </div>
  )
}

/* Slider ----------------------------------------------------------- */
export function Slider({ value, onValueChange, min = 0, max = 100, step = 1, id, 'aria-label': al }) {
  const arr = Array.isArray(value) ? value : [value]
  return (
    <RSlider.Root className="slider" value={arr} min={min} max={max} step={step} id={id}
      onValueChange={(v) => onValueChange?.(Array.isArray(value) ? v : v[0])}>
      <RSlider.Track className="slider-track"><RSlider.Range className="slider-range" /></RSlider.Track>
      {arr.map((_, i) => <RSlider.Thumb key={i} className="slider-thumb" aria-label={al || 'Value'} />)}
    </RSlider.Root>
  )
}

/* Segmented / toggle group ----------------------------------------- */
export function Segmented({ value, onValueChange, options, block, type = 'single', 'aria-label': al }) {
  const root = useRef(null)
  const single = type === 'single'
  const ind = useIndicator(root, "[data-state='on']", [value, options.length, single])
  return (
    <RToggleGroup.Root ref={root} type={type} value={value} aria-label={al}
      onValueChange={(v) => { if (type === 'multiple' || v) onValueChange(v) }}
      className={cx('segmented', block && 'block', single && 'has-indicator')}>
      {single && <span className={cx('qm-indicator segmented-indicator', ind.instant && 'no-anim')} style={ind.style} aria-hidden="true" />}
      {options.map((o) => (
        <RToggleGroup.Item key={o.value} value={o.value} className="segmented-item" aria-label={o.label}>
          {o.icon && <o.icon />}
          {!o.iconOnly && o.label}
        </RToggleGroup.Item>
      ))}
    </RToggleGroup.Root>
  )
}
export function Toggle({ pressed, onPressedChange, children, 'aria-label': al }) {
  return <RToggle.Root className="toggle" pressed={pressed} onPressedChange={onPressedChange} aria-label={al}>{children}</RToggle.Root>
}

/* OTP -------------------------------------------------------------- */
export function OtpInput({ value, onChange, length = 6, onComplete }) {
  const half = Math.ceil(length / 2)
  return (
    <OTPInput
      maxLength={length}
      value={value}
      onChange={onChange}
      onComplete={onComplete}
      containerClassName="otp"
      render={({ slots }) => (
        <>
          <div className="otp-group">{slots.slice(0, half).map((s, i) => <Slot key={i} {...s} />)}</div>
          <Minus style={{ width: 14, color: 'var(--fg-subtle)' }} />
          <div className="otp-group">{slots.slice(half).map((s, i) => <Slot key={i} {...s} />)}</div>
        </>
      )}
    />
  )
}
function Slot({ char, hasFakeCaret, isActive }) {
  return (
    <div className={cx('otp-slot', isActive && 'active')}>
      {char}
      {hasFakeCaret && <div className="otp-caret" />}
    </div>
  )
}

/* Calendar & date picker ------------------------------------------- */
export function Calendar(props) {
  return <DayPicker showOutsideDays {...props} />
}
export function DatePicker({ value, onChange, placeholder = 'Pick a date', mode = 'single' }) {
  const [open, setOpen] = useState(false)
  let text = placeholder
  if (mode === 'single' && value) text = format(value, 'PPP')
  if (mode === 'range' && value?.from) text = value.to ? `${format(value.from, 'LLL d')} – ${format(value.to, 'LLL d, y')}` : format(value.from, 'LLL d, y')
  return (
    <Popover open={open} onOpenChange={setOpen} width="auto" align="start"
      trigger={
        <button className="select-trigger" style={{ width: 'auto', minWidth: 240, color: (mode === 'single' ? value : value?.from) ? 'var(--fg)' : 'var(--fg-subtle)' }}>
          <span className="row" style={{ gap: 8 }}><CalIcon />{text}</span>
        </button>
      }>
      <Calendar mode={mode} selected={value} numberOfMonths={mode === 'range' ? 2 : 1}
        onSelect={(v) => { onChange(v); if (mode === 'single') setOpen(false) }} />
    </Popover>
  )
}

/* Combobox (cmdk inside popover) ----------------------------------- */
export function Combobox({ value, onChange, options, placeholder = 'Select…', searchPlaceholder = 'Search…', width = 260 }) {
  const [open, setOpen] = useState(false)
  const selected = options.find((o) => o.value === value)
  return (
    <Popover open={open} onOpenChange={setOpen} align="start" width={width}
      trigger={
        <button className="select-trigger" style={{ width }} role="combobox" aria-expanded={open}>
          <span className={selected ? '' : 'subtle'}>{selected ? selected.label : placeholder}</span>
          <ChevronsUpDown />
        </button>
      }>
      <Command className="cmdk" style={{ margin: -16 }}>
        <div className="cmdk-input-wrap" style={{ padding: '0 12px' }}>
          <Search />
          <Command.Input placeholder={searchPlaceholder} style={{ height: 42 }} />
        </div>
        <Command.List style={{ maxHeight: 260 }}>
          <Command.Empty>No results.</Command.Empty>
          {options.map((o) => (
            <Command.Item key={o.value} value={o.label} onSelect={() => { onChange(o.value === value ? '' : o.value); setOpen(false) }}>
              <Check style={{ opacity: o.value === value ? 1 : 0 }} />
              {o.label}
              {o.hint && <span className="shortcut subtle" style={{ fontSize: 'var(--fs-xs)' }}>{o.hint}</span>}
            </Command.Item>
          ))}
        </Command.List>
      </Command>
    </Popover>
  )
}

/* File drop -------------------------------------------------------- */
export function FileDrop({ onFiles, accept, multiple = true, hint = 'PDF, Markdown, TXT up to 20 MB' }) {
  const [drag, setDrag] = useState(false)
  const [files, setFiles] = useState([])
  const ref = useRef(null)
  const add = (list) => {
    const arr = Array.from(list || [])
    const next = multiple ? [...files, ...arr] : arr.slice(0, 1)
    setFiles(next)
    onFiles?.(next)
  }
  return (
    <div className="stack">
      <div
        className={cx('dropzone', drag && 'active')}
        onClick={() => ref.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDrag(true) }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); add(e.dataTransfer.files) }}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && ref.current?.click()}
      >
        <UploadCloud className="dz-icon" />
        <div style={{ fontWeight: 500 }}>Drop files here or <u>browse</u></div>
        <div className="subtle" style={{ fontSize: 'var(--fs-xs)', marginTop: 4 }}>{hint}</div>
        <input ref={ref} type="file" hidden accept={accept} multiple={multiple} onChange={(e) => add(e.target.files)} />
      </div>
      {files.map((f, i) => (
        <div key={i} className="file-row">
          <FileText />
          <div className="grow">
            <div className="truncate" style={{ fontSize: 'var(--fs-sm)', fontWeight: 500 }}>{f.name}</div>
            <div className="subtle" style={{ fontSize: 'var(--fs-xs)' }}>{(f.size / 1024).toFixed(1)} KB</div>
          </div>
          <Button variant="ghost" size="sm" icon aria-label="Remove" onClick={() => { const n = files.filter((_, j) => j !== i); setFiles(n); onFiles?.(n) }}><X /></Button>
        </div>
      ))}
    </div>
  )
}

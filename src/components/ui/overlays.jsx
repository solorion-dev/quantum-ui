/* Overlay components built on Radix UI primitives (MIT) and Vaul (MIT). */
import { Dialog as RDialog, AlertDialog as RAlert, Popover as RPopover, Tooltip as RTooltip, HoverCard as RHover, DropdownMenu as RMenu, ContextMenu as RCtx } from 'radix-ui'
import { Drawer as VDrawer } from 'vaul'
import { X, Check, ChevronRight, Circle } from 'lucide-react'
import { Button, cx } from './core'

/* Dialog ----------------------------------------------------------- */
export function Dialog({ open, onOpenChange, trigger, title, description, children, footer, size, hideClose }) {
  return (
    <RDialog.Root open={open} onOpenChange={onOpenChange}>
      {trigger && <RDialog.Trigger asChild>{trigger}</RDialog.Trigger>}
      <RDialog.Portal>
        <RDialog.Overlay className="overlay" />
        <RDialog.Content className={cx('dialog', size)} aria-describedby={description ? undefined : undefined}>
          {title && <RDialog.Title className="dialog-title">{title}</RDialog.Title>}
          {description ? <RDialog.Description className="dialog-desc">{description}</RDialog.Description> : <RDialog.Description className="sr-only">{title}</RDialog.Description>}
          {children && <div className="dialog-body">{children}</div>}
          {footer && <div className="dialog-footer">{footer}</div>}
          {!hideClose && (
            <RDialog.Close asChild>
              <Button variant="ghost" size="sm" icon className="dialog-close" aria-label="Close"><X /></Button>
            </RDialog.Close>
          )}
        </RDialog.Content>
      </RDialog.Portal>
    </RDialog.Root>
  )
}
export const DialogClose = RDialog.Close

/* Sheet (side panel) ----------------------------------------------- */
export function Sheet({ open, onOpenChange, trigger, title, description, side = 'right', children, footer }) {
  return (
    <RDialog.Root open={open} onOpenChange={onOpenChange}>
      {trigger && <RDialog.Trigger asChild>{trigger}</RDialog.Trigger>}
      <RDialog.Portal>
        <RDialog.Overlay className="overlay" />
        <RDialog.Content className={cx('sheet', side === 'left' && 'left')}>
          <div className="row between top">
            <div>
              <RDialog.Title className="dialog-title">{title}</RDialog.Title>
              <RDialog.Description className={description ? 'dialog-desc' : 'sr-only'}>{description || title}</RDialog.Description>
            </div>
            <RDialog.Close asChild><Button variant="ghost" size="sm" icon aria-label="Close"><X /></Button></RDialog.Close>
          </div>
          <div className="grow" style={{ marginTop: 24 }}>{children}</div>
          {footer && <div className="dialog-footer">{footer}</div>}
        </RDialog.Content>
      </RDialog.Portal>
    </RDialog.Root>
  )
}

/* Alert dialog ----------------------------------------------------- */
export function AlertDialog({ open, onOpenChange, trigger, title, description, confirmLabel = 'Continue', cancelLabel = 'Cancel', destructive, onConfirm }) {
  return (
    <RAlert.Root open={open} onOpenChange={onOpenChange}>
      {trigger && <RAlert.Trigger asChild>{trigger}</RAlert.Trigger>}
      <RAlert.Portal>
        <RAlert.Overlay className="overlay" />
        <RAlert.Content className="dialog" style={{ width: 'min(440px, calc(100vw - 32px))' }}>
          <RAlert.Title className="dialog-title">{title}</RAlert.Title>
          <RAlert.Description className="dialog-desc">{description}</RAlert.Description>
          <div className="dialog-footer">
            <RAlert.Cancel asChild><Button variant="secondary">{cancelLabel}</Button></RAlert.Cancel>
            <RAlert.Action asChild><Button variant={destructive ? 'danger' : 'primary'} onClick={onConfirm}>{confirmLabel}</Button></RAlert.Action>
          </div>
        </RAlert.Content>
      </RAlert.Portal>
    </RAlert.Root>
  )
}

/* Drawer (bottom sheet, Vaul) -------------------------------------- */
export function Drawer({ open, onOpenChange, trigger, title, description, children }) {
  return (
    <VDrawer.Root open={open} onOpenChange={onOpenChange}>
      {trigger && <VDrawer.Trigger asChild>{trigger}</VDrawer.Trigger>}
      <VDrawer.Portal>
        <VDrawer.Overlay className="overlay" />
        <VDrawer.Content className="drawer">
          <div className="drawer-handle" />
          <div className="drawer-inner">
            <VDrawer.Title className="dialog-title">{title}</VDrawer.Title>
            <VDrawer.Description className={description ? 'dialog-desc' : 'sr-only'}>{description || title}</VDrawer.Description>
            <div style={{ marginTop: 20 }}>{children}</div>
          </div>
        </VDrawer.Content>
      </VDrawer.Portal>
    </VDrawer.Root>
  )
}
export const DrawerClose = VDrawer.Close

/* Popover ---------------------------------------------------------- */
export function Popover({ trigger, children, side = 'bottom', align = 'center', width, open, onOpenChange, arrow = false }) {
  return (
    <RPopover.Root open={open} onOpenChange={onOpenChange}>
      <RPopover.Trigger asChild>{trigger}</RPopover.Trigger>
      <RPopover.Portal>
        <RPopover.Content className="popover" side={side} align={align} sideOffset={8} style={width ? { width } : undefined} collisionPadding={12}>
          {children}
          {arrow && <RPopover.Arrow className="popover-arrow" />}
        </RPopover.Content>
      </RPopover.Portal>
    </RPopover.Root>
  )
}
export const PopoverClose = RPopover.Close

/* Tooltip ---------------------------------------------------------- */
export const TooltipProvider = ({ children }) => <RTooltip.Provider delayDuration={250} skipDelayDuration={100}>{children}</RTooltip.Provider>
export function Tooltip({ content, children, side = 'top', kbd }) {
  if (!content) return children
  return (
    <RTooltip.Root>
      <RTooltip.Trigger asChild>{children}</RTooltip.Trigger>
      <RTooltip.Portal>
        <RTooltip.Content className="tooltip" side={side} sideOffset={6}>
          {content}
          {kbd && <kbd className="kbd">{kbd}</kbd>}
          <RTooltip.Arrow className="tooltip-arrow" />
        </RTooltip.Content>
      </RTooltip.Portal>
    </RTooltip.Root>
  )
}

/* Hover card ------------------------------------------------------- */
export function HoverCard({ trigger, children, side = 'bottom' }) {
  return (
    <RHover.Root openDelay={200} closeDelay={100}>
      <RHover.Trigger asChild>{trigger}</RHover.Trigger>
      <RHover.Portal>
        <RHover.Content className="hovercard" side={side} sideOffset={8}>{children}</RHover.Content>
      </RHover.Portal>
    </RHover.Root>
  )
}

/* Dropdown menu ---------------------------------------------------- */
/**
 * items: [{ label, icon, shortcut, onSelect, danger, disabled } | { type:'sep' } | { type:'label', label }
 *         | { type:'check', label, checked, onCheckedChange } | { type:'radio', value, onValueChange, options:[{value,label}] }
 *         | { type:'sub', label, icon, items:[...] }]
 */
function renderItems(items, M) {
  return items.map((it, i) => {
    if (it.type === 'sep') return <M.Separator key={i} className="menu-sep" />
    if (it.type === 'label') return <M.Label key={i} className="menu-label">{it.label}</M.Label>
    if (it.type === 'check')
      return (
        <M.CheckboxItem key={i} className="menu-item inset" checked={it.checked} onCheckedChange={it.onCheckedChange} onSelect={(e) => e.preventDefault()}>
          <M.ItemIndicator className="menu-indicator"><Check /></M.ItemIndicator>
          {it.label}
        </M.CheckboxItem>
      )
    if (it.type === 'radio')
      return (
        <M.RadioGroup key={i} value={it.value} onValueChange={it.onValueChange}>
          {it.options.map((o) => (
            <M.RadioItem key={o.value} value={o.value} className="menu-item inset" onSelect={(e) => e.preventDefault()}>
              <M.ItemIndicator className="menu-indicator"><Circle style={{ width: 7, height: 7, fill: 'currentColor' }} /></M.ItemIndicator>
              {o.label}
            </M.RadioItem>
          ))}
        </M.RadioGroup>
      )
    if (it.type === 'sub') {
      const Icon = it.icon
      return (
        <M.Sub key={i}>
          <M.SubTrigger className="menu-item">{Icon && <Icon />}{it.label}<ChevronRight style={{ marginLeft: 'auto' }} /></M.SubTrigger>
          <M.Portal>
            <M.SubContent className="menu" sideOffset={6}>{renderItems(it.items, M)}</M.SubContent>
          </M.Portal>
        </M.Sub>
      )
    }
    const Icon = it.icon
    return (
      <M.Item key={i} className={cx('menu-item', it.danger && 'danger')} onSelect={it.onSelect} disabled={it.disabled}>
        {Icon && <Icon />}
        {it.label}
        {it.shortcut && <span className="shortcut">{it.shortcut}</span>}
      </M.Item>
    )
  })
}
export function DropdownMenu({ trigger, items, align = 'end', side = 'bottom', width }) {
  return (
    <RMenu.Root>
      <RMenu.Trigger asChild>{trigger}</RMenu.Trigger>
      <RMenu.Portal>
        <RMenu.Content className="menu" align={align} side={side} sideOffset={6} style={width ? { width } : undefined} collisionPadding={12}>
          {renderItems(items, RMenu)}
        </RMenu.Content>
      </RMenu.Portal>
    </RMenu.Root>
  )
}
export function ContextMenu({ children, items }) {
  return (
    <RCtx.Root>
      <RCtx.Trigger asChild>{children}</RCtx.Trigger>
      <RCtx.Portal>
        <RCtx.Content className="menu">{renderItems(items, RCtx)}</RCtx.Content>
      </RCtx.Portal>
    </RCtx.Root>
  )
}

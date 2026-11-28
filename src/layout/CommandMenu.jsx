import { Command } from 'cmdk'
import { Dialog as RDialog } from 'radix-ui'
import { useNavigate } from 'react-router-dom'
import { Search, Sun, Moon, Monitor, RotateCcw, Component, Hash, CornerDownLeft, ArrowUp, ArrowDown, Contrast, Sparkles, Info } from 'lucide-react'
import { toast } from 'sonner'
import { useSettings, ACCENTS } from '../lib/settings'
import { WORKSPACE_NAV, PAGES_NAV, SETTINGS_NAV } from './nav'
import { COMPONENTS, CATEGORIES } from '../kit/meta'
import { Kbd } from '../components/ui/core'
import { useI18n } from '../lib/i18n'
import { FEATURES } from '../app.config'
import { BUILD, VERSION_CORE } from '../lib/version'

export function CommandMenu({ open, onOpenChange }) {
  const navigate = useNavigate()
  const { settings, update, reset, setMode } = useSettings()
  const { t } = useI18n()
  const L = (it) => (it.labelKey ? t(it.labelKey, { default: it.label }) : it.label)
  const go = (to) => { onOpenChange(false); navigate(to) }
  const run = (fn) => () => { onOpenChange(false); fn() }

  return (
    <RDialog.Root open={open} onOpenChange={onOpenChange}>
      <RDialog.Portal>
        <RDialog.Overlay className="overlay" />
        <RDialog.Content className="dialog cmdk-dialog" aria-label="Command palette">
          <RDialog.Title className="sr-only">Command palette</RDialog.Title>
          <RDialog.Description className="sr-only">Search pages, components and actions</RDialog.Description>
          <Command className="cmdk" loop>
            <div className="cmdk-input-wrap">
              <Search />
              <Command.Input autoFocus placeholder="Type a command or search…" />
              <Kbd>esc</Kbd>
            </div>
            <Command.List>
              <Command.Empty>No results found.</Command.Empty>
              <Command.Group heading="Workspace">
                {[...WORKSPACE_NAV, SETTINGS_NAV].map((it) => (
                  <Command.Item key={it.to} value={`go ${it.label} ${L(it)}`} onSelect={() => go(it.to)}>
                    <it.icon />{L(it)}
                  </Command.Item>
                ))}
              </Command.Group>
              <Command.Group heading="Theme">
                <Command.Item value="theme light mode" onSelect={run(() => setTimeout(() => setMode('light'), 160))}><Sun />Light mode</Command.Item>
                <Command.Item value="theme dark mode" onSelect={run(() => setTimeout(() => setMode('dark'), 160))}><Moon />Dark mode</Command.Item>
                <Command.Item value="theme system mode" onSelect={run(() => setTimeout(() => setMode('system'), 160))}><Monitor />Match system</Command.Item>
                <Command.Item value="toggle high contrast" onSelect={run(() => update({ contrast: settings.contrast === 'high' ? 'normal' : 'high' }))}><Contrast />Toggle high contrast</Command.Item>
                {Object.entries(ACCENTS).filter(([k]) => k !== 'custom').map(([k, a]) => (
                  <Command.Item key={k} value={`accent ${a.label}`} onSelect={run(() => update({ accent: k }))}>
                    <Sparkles />Accent: {a.label}
                    {settings.accent === k && <span className="shortcut subtle">current</span>}
                  </Command.Item>
                ))}
                <Command.Item value="reset all settings defaults" onSelect={run(() => { reset(); toast.success('Settings restored to defaults') })}><RotateCcw />Reset all settings</Command.Item>
              </Command.Group>
              {FEATURES.kit && CATEGORIES.map((cat) => (
                <Command.Group key={cat.id} heading={`Components · ${cat.label}`}>
                  {COMPONENTS.filter((c) => c.cat === cat.id).map((c) => (
                    <Command.Item key={c.slug} value={`component ${c.name} ${c.slug}`} onSelect={() => go(`/kit/${c.slug}`)}>
                      <Component />{c.name}
                    </Command.Item>
                  ))}
                </Command.Group>
              ))}
              <Command.Group heading="Pages">
                {PAGES_NAV.map((it) => (
                  <Command.Item key={it.to} value={`page ${it.label} ${L(it)}`} onSelect={() => go(it.to)}><it.icon />{L(it)}</Command.Item>
                ))}
                <Command.Item value="settings server connection" onSelect={() => go('/settings?tab=server')}><Hash />Server connection</Command.Item>
                <Command.Item value="settings access roles permissions sign in" onSelect={() => go('/settings?tab=access')}><Hash />Account & access</Command.Item>
                <Command.Item value="settings language region locale translate" onSelect={() => go('/settings?tab=region')}><Hash />Language & region</Command.Item>
                <Command.Item value={`about version release build update ${BUILD.version} ${BUILD.build}`} onSelect={() => go('/settings?tab=about')}><Info />About {settings.brand.app}<span className="cmdk-hint mono">{VERSION_CORE} · {BUILD.channel}</span></Command.Item>
              </Command.Group>
            </Command.List>
            <div className="cmdk-footer">
              <span className="row" style={{ gap: 4 }}><Kbd><ArrowUp style={{ width: 10 }} /></Kbd><Kbd><ArrowDown style={{ width: 10 }} /></Kbd> navigate</span>
              <span className="row" style={{ gap: 4 }}><Kbd><CornerDownLeft style={{ width: 10 }} /></Kbd> select</span>
              <span className="grow" />
              <span>{settings.brand.app} · {settings.brand.org}</span>
            </div>
          </Command>
        </RDialog.Content>
      </RDialog.Portal>
    </RDialog.Root>
  )
}

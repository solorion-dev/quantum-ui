import { Link } from 'react-router-dom'
import { ArrowRight, Lock, Cpu, BrainCircuit, Bot, Plug, Smartphone, Check, Github, Sun, Moon } from 'lucide-react'
import { useSettings, resolveTheme } from '../lib/settings'
import { Lockup, HorizonMark, Wordmark } from '../components/brand/Logo'
import { Button, Badge, Card, Accordion, Avatar } from '../components/ui'
import { AppVersion } from '../components/system/AppVersion'

const FEATURES = [
  { icon: Lock, t: 'Private by default', d: 'Models, memory and files never leave the machine at home.' },
  { icon: Cpu, t: 'Built for Tritium', d: 'Routes work across the RTX GPU, the Radeon iGPU and the XDNA NPU.' },
  { icon: BrainCircuit, t: 'The Hive', d: 'Shared, durable memory that every agent can read and write.' },
  { icon: Bot, t: 'Team Quantum', d: 'A fleet of specialized agents coordinated through one hub.' },
  { icon: Plug, t: 'OpenAI-compatible', d: 'Point any client at Quantum — or point Quantum at any server.' },
  { icon: Smartphone, t: 'Installable', d: 'A Progressive Web App that works offline on desktop and phone.' }
]

export default function Website() {
  const { settings, update } = useSettings()
  const theme = resolveTheme(settings.mode)
  return (
    <div className="site">
      <header className="site-nav">
        <div className="site-container">
          <Link to="/" style={{ color: 'inherit', textDecoration: 'none' }}><Lockup size={26} /></Link>
          <nav className="site-links" aria-label="Sections">
            <a className="link" href="#features">Platform</a>
            <a className="link" href="#how">How it works</a>
            <a className="link" href="#faq">FAQ</a>
            <Link className="link" to="/kit">UI kit</Link>
          </nav>
          <div className="grow" />
          <Button variant="ghost" icon aria-label="Toggle theme" onClick={() => update({ mode: theme === 'dark' ? 'light' : 'dark' })}>{theme === 'dark' ? <Sun /> : <Moon />}</Button>
          <Link to="/signin" className="btn ghost site-signin">Sign in</Link>
          <Link to="/app" className="btn primary site-open">Open<span className="site-open-name">{settings.brand.app}</span></Link>
        </div>
      </header>

      <section className="hero">
        <div className="site-container" style={{ position: 'relative' }}>
          <Badge variant="outline" style={{ background: 'var(--surface)' }}><span className="dot live" style={{ color: 'var(--success)' }} />{settings.brand.app} is online on {settings.brand.host}</Badge>
          <h1>{settings.brand.tagline || 'Light, from home.'}</h1>
          <p>{settings.brand.org} builds private, local-first AI. {settings.brand.app} is the server — models, memory and agents — running on hardware you own.</p>
          <div className="row" style={{ justifyContent: 'center', marginTop: 34 }}>
            <Link to="/app/chat" className="btn primary lg">Talk to {settings.brand.app}<ArrowRight /></Link>
            <Link to="/kit" className="btn outline lg">Explore the UI kit</Link>
          </div>
          <div style={{ marginTop: 72, display: 'grid', placeItems: 'center', position: 'relative' }}>
            <div className="hero-horizon" />
            <HorizonMark size={180} style={{ position: 'relative' }} />
          </div>
        </div>
      </section>

      <section id="features" className="site-section">
        <div className="site-container">
          <div className="eyebrow">Platform</div>
          <h2 style={{ fontSize: 'var(--fs-3xl)', margin: '10px 0 40px', maxWidth: '18ch', letterSpacing: '-0.025em' }}>Everything an AI lab needs, in one quiet machine.</h2>
          <div className="grid c3">
            {FEATURES.map((f) => (
              <Card key={f.t} className="feature">
                <div className="feature-icon"><f.icon /></div>
                <div style={{ fontWeight: 600 }}>{f.t}</div>
                <p className="muted" style={{ margin: '6px 0 0', fontSize: 'var(--fs-sm)' }}>{f.d}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section id="how" className="site-section" style={{ background: 'var(--bg-subtle)' }}>
        <div className="site-container grid c3" style={{ gap: 40 }}>
          {[
            ['01', settings.brand.org, 'The organization. Sol + Orion — home, and the stars beyond it.'],
            ['02', settings.brand.app, 'The AI server: hub, model runtime, memory and agent fleet.'],
            ['03', settings.brand.host, 'The physical machine. A workstation at home that runs it all.']
          ].map(([n, t, d]) => (
            <div key={n}>
              <div className="mono subtle">{n}</div>
              <div style={{ fontSize: 'var(--fs-2xl)', fontFamily: 'var(--font-heading)', fontWeight: 600, margin: '10px 0 8px' }}>{t}</div>
              <p className="muted" style={{ margin: 0 }}>{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="site-section">
        <div className="site-container grid c2" style={{ alignItems: 'center', gap: 56 }}>
          <div>
            <div className="eyebrow">Open by design</div>
            <h2 style={{ fontSize: 'var(--fs-3xl)', margin: '10px 0 16px', letterSpacing: '-0.025em' }}>Bring your own models.</h2>
            <div className="stack">
              {['Ollama, LM Studio, llama.cpp, vLLM', 'Streaming chat with markdown & code', 'Agents with MCP tool access', 'Installable, offline-capable PWA'].map((x) => (
                <div key={x} className="row"><Check style={{ width: 16 }} />{x}</div>
              ))}
            </div>
          </div>
          <Card>
            <div style={{ padding: 22 }} className="stack">
              <div className="row"><Avatar name="Scott Venable" size={30} /><div className="msg-body user" style={{ background: 'var(--muted)', padding: '8px 12px', borderRadius: 12 }}>How’s Tritium doing?</div></div>
              <div className="row top"><div className="msg-avatar"><HorizonMark size={16} /></div><div style={{ fontSize: 'var(--fs-sm)', lineHeight: 1.6 }}>Healthy. CPU 34%, qwen2.5:14b warm on the RTX. <strong>/mnt/red-drive</strong> is at 87% — want me to prune old outputs?</div></div>
            </div>
          </Card>
        </div>
      </section>

      <section id="faq" className="site-section">
        <div className="site-container" style={{ maxWidth: 760 }}>
          <h2 style={{ fontSize: 'var(--fs-2xl)', marginBottom: 24 }}>Questions</h2>
          <Accordion items={[
            { title: 'Does anything leave my network?', content: 'Not unless you choose a remote model. Quantum runs entirely on Tritium by default.' },
            { title: 'Which hardware is supported?', content: 'Any Linux box with a GPU works; Tritium pairs an RTX GPU with a Ryzen AI iGPU and NPU.' },
            { title: 'Can I re-skin this?', content: 'Yes — every color, font, radius and size is a variable. Open Settings to try it live.' }
          ]} defaultValue="0" />
        </div>
      </section>

      <footer className="site-footer">
        <div className="site-container site-footer-inner">
          <div className="row" style={{ gap: 12 }}><HorizonMark size={20} /><Wordmark size={12}>{settings.brand.org.toUpperCase()}</Wordmark><span>© 2026</span></div>
          <div className="site-footer-links"><span className="mono">solorion.dev</span><AppVersion variant="footer" as={Link} to="/settings?tab=about" showName={false} /><Link to="/kit" className="subtle">UI kit</Link><Link to="/settings" className="subtle">Settings</Link></div>
        </div>
      </footer>
    </div>
  )
}

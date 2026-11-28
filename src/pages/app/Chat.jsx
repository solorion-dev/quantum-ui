import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { toast } from 'sonner'
import { ArrowUp, Square, Copy, RotateCcw, ThumbsUp, ThumbsDown, Paperclip, Plus, Settings2, User, Trash2, MessageSquare, Sparkles, Server, FlaskConical } from 'lucide-react'
import { useSettings } from '../../lib/settings'
import { CHAT_SEED, DEMO_REPLIES, MODELS, streamChat, streamDemo } from '../../lib/quantum'
import { HorizonMark } from '../../components/brand/Logo'
import { Button, Badge, Select, Tooltip, Popover, Slider, Switch, Field, Textarea, Kbd, cx, DotsLoader } from '../../components/ui'

const CONVERSATIONS = [
  { id: 'c1', title: 'Tritium health summary', when: 'Today' },
  { id: 'c2', title: 'Plan the dsect → solorion cutover', when: 'Today' },
  { id: 'c3', title: 'Compare 8B vs 14B for tool use', when: 'Yesterday' },
  { id: 'c4', title: 'Draft Nebula release notes', when: 'Yesterday' },
  { id: 'c5', title: 'Hive memory schema questions', when: 'Last week' },
  { id: 'c6', title: 'ComfyUI pruning script', when: 'Last week' }
]
const SUGGESTIONS = [
  { t: 'Summarize Tritium health', d: 'CPU, GPU, storage and services' },
  { t: 'Explain the release naming', d: 'AppName-vX.x-status' },
  { t: 'Write a curl request', d: 'to the local OpenAI-compatible API' },
  { t: 'What should I prune tonight?', d: 'Storage over the 85% line' }
]

function Message({ m, streaming, onCopy, onRegenerate, isLast }) {
  const isUser = m.role === 'user'
  return (
    <div className={cx('msg', isUser && 'user')}>
      <div className="msg-avatar">{isUser ? <User /> : <HorizonMark size={16} />}</div>
      <div className="msg-body">
        {isUser ? (
          <div style={{ whiteSpace: 'pre-wrap' }}>{m.content}</div>
        ) : (
          <>
            {m.content ? (
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{m.content}</ReactMarkdown>
            ) : (
              <DotsLoader />
            )}
            {streaming && m.content && <span className="caret" />}
            {m.error && <div className="alert danger" style={{ marginTop: 8 }}><div className="alert-desc">{m.error}</div></div>}
            {!streaming && m.content && (
              <div className="msg-actions">
                <Tooltip content="Copy"><Button variant="ghost" size="sm" icon onClick={() => onCopy(m.content)} aria-label="Copy"><Copy /></Button></Tooltip>
                {isLast && <Tooltip content="Regenerate"><Button variant="ghost" size="sm" icon onClick={onRegenerate} aria-label="Regenerate"><RotateCcw /></Button></Tooltip>}
                <Tooltip content="Good response"><Button variant="ghost" size="sm" icon aria-label="Good" onClick={() => toast('Thanks for the feedback')}><ThumbsUp /></Button></Tooltip>
                <Tooltip content="Bad response"><Button variant="ghost" size="sm" icon aria-label="Bad" onClick={() => toast('Feedback noted')}><ThumbsDown /></Button></Tooltip>
                {m.meta && <span className="subtle mono" style={{ fontSize: 11, alignSelf: 'center', marginLeft: 6 }}>{m.meta}</span>}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

export default function Chat() {
  const { settings, update } = useSettings()
  const s = settings.server
  const [messages, setMessages] = useState(CHAT_SEED)
  const [input, setInput] = useState('')
  const [streaming, setStreaming] = useState(false)
  const [conv, setConv] = useState('c1')
  const abortRef = useRef(null)
  const logRef = useRef(null)
  const taRef = useRef(null)
  const replyIdx = useRef(0)

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: streaming ? 'auto' : 'smooth' })
  }, [messages, streaming])

  useEffect(() => {
    const ta = taRef.current
    if (!ta) return
    ta.style.height = 'auto'
    ta.style.height = Math.min(ta.scrollHeight, 220) + 'px'
  }, [input])

  async function run(history) {
    setStreaming(true)
    const ctrl = new AbortController()
    abortRef.current = ctrl
    const started = performance.now()
    let count = 0
    setMessages([...history, { role: 'assistant', content: '' }])
    const onToken = (tok) => {
      count++
      setMessages((prev) => {
        const next = prev.slice()
        const last = next[next.length - 1]
        next[next.length - 1] = { ...last, content: last.content + tok }
        return next
      })
    }
    try {
      if (s.demoMode) {
        await new Promise((r) => setTimeout(r, 450))
        const text = DEMO_REPLIES[replyIdx.current++ % DEMO_REPLIES.length]
        await streamDemo(text, { onToken, signal: ctrl.signal })
      } else {
        await streamChat(s, history.map(({ role, content }) => ({ role, content })), { onToken, signal: ctrl.signal })
      }
      const secs = (performance.now() - started) / 1000
      setMessages((prev) => {
        const next = prev.slice()
        next[next.length - 1] = { ...next[next.length - 1], meta: `${s.demoMode ? 'demo' : s.model} · ${secs.toFixed(1)}s · ~${Math.round(count / secs)} tok/s` }
        return next
      })
    } catch (e) {
      if (e.name !== 'AbortError') {
        setMessages((prev) => {
          const next = prev.slice()
          next[next.length - 1] = { ...next[next.length - 1], error: `Couldn't reach ${s.baseUrl} — ${e.message}. Check Settings → Server or enable demo mode.` }
          return next
        })
        toast.error('Connection failed', { description: e.message })
      }
    } finally {
      setStreaming(false)
      abortRef.current = null
    }
  }

  function send(text = input) {
    const t = text.trim()
    if (!t || streaming) return
    setInput('')
    run([...messages, { role: 'user', content: t }])
  }
  const stop = () => abortRef.current?.abort()
  const regenerate = () => run(messages.slice(0, -1))
  const copy = async (t) => { try { await navigator.clipboard.writeText(t) } catch { /* noop */ } toast.success('Copied to clipboard') }
  const newChat = () => { stop(); setMessages([]); setConv(null) }

  const modelOptions = MODELS.filter((m) => !m.tags.includes('embedding')).map((m) => ({ value: m.id, label: m.id, hint: m.device }))

  return (
    <div className="chat">
      <aside className="chat-side">
        <div style={{ padding: 12 }}>
          <Button block variant="outline" onClick={newChat}><Plus />New chat</Button>
        </div>
        <div className="grow" style={{ overflowY: 'auto', padding: '0 8px 12px' }}>
          {['Today', 'Yesterday', 'Last week'].map((g) => (
            <div key={g} style={{ marginBottom: 10 }}>
              <div className="nav-label">{g}</div>
              {CONVERSATIONS.filter((c) => c.when === g).map((c) => (
                <button key={c.id} className="conv-item truncate" aria-current={conv === c.id} onClick={() => { setConv(c.id); setMessages(c.id === 'c1' ? CHAT_SEED : [{ role: 'user', content: c.title }, { role: 'assistant', content: `_(Archived conversation: **${c.title}**)_\n\nConversation history will load from Quantum Hub once storage is connected.` }]) }}>
                  {c.title}
                </button>
              ))}
            </div>
          ))}
        </div>
        <div style={{ padding: 12, borderTop: 'var(--border-w) solid var(--border)' }}>
          <Link to="/settings?tab=server" className="server-pill">
            {s.demoMode ? <FlaskConical style={{ width: 15 }} /> : <Server style={{ width: 15 }} />}
            <div className="grow" style={{ minWidth: 0 }}>
              <div style={{ fontWeight: 500 }}>{s.demoMode ? 'Demo mode' : 'Live server'}</div>
              <div className="subtle mono truncate" style={{ fontSize: 11 }}>{s.baseUrl.replace(/^https?:\/\//, '')}</div>
            </div>
          </Link>
        </div>
      </aside>

      <section className="chat-main">
        <div className="chat-head">
          <Select value={s.model} onValueChange={(v) => update({ server: { model: v } })} options={modelOptions} style={{ width: 210 }} aria-label="Model" />
          {s.demoMode ? <Badge tone="warning" variant="outline" dot>Demo</Badge> : <Badge tone="success" variant="outline" dot="live">Live</Badge>}
          <div className="grow" />
          <Popover align="end" width={300} trigger={<Button variant="ghost" icon aria-label="Chat settings"><Settings2 /></Button>}>
            <div className="stack" style={{ gap: 16 }}>
              <strong style={{ fontSize: 'var(--fs-sm)' }}>Generation</strong>
              <Field label="Temperature" extra={<span className="mono subtle" style={{ fontSize: 'var(--fs-xs)' }}>{Number(s.temperature).toFixed(2)}</span>}>
                <Slider value={s.temperature} min={0} max={2} step={0.05} onValueChange={(v) => update({ server: { temperature: v } })} aria-label="Temperature" />
              </Field>
              <Switch id="stream" label="Stream tokens" checked={s.stream} onCheckedChange={(v) => update({ server: { stream: v } })} />
              <Switch id="demo" label="Demo mode" description="Simulated replies, no server needed" checked={s.demoMode} onCheckedChange={(v) => update({ server: { demoMode: v } })} />
              <Field label="System prompt">
                <Textarea rows={3} value={s.systemPrompt} onChange={(e) => update({ server: { systemPrompt: e.target.value } })} />
              </Field>
            </div>
          </Popover>
          <Tooltip content="Clear conversation"><Button variant="ghost" icon aria-label="Clear" onClick={newChat}><Trash2 /></Button></Tooltip>
        </div>

        <div className="chat-log" ref={logRef}>
          <div className="chat-inner">
            {messages.length === 0 ? (
              <div className="stack" style={{ alignItems: 'center', textAlign: 'center', paddingTop: '8vh', gap: 18 }}>
                <HorizonMark size={52} />
                <div>
                  <h2 style={{ margin: 0 }}>How can {settings.brand.app} help?</h2>
                  <p className="muted" style={{ margin: '8px 0 0' }}>Running {s.demoMode ? 'in demo mode' : <span className="mono">{s.model}</span>} on {settings.brand.host}.</p>
                </div>
                <div className="grid c2 w-full" style={{ maxWidth: 560, marginTop: 10 }}>
                  {SUGGESTIONS.map((x) => (
                    <button key={x.t} className="card interactive suggest" onClick={() => send(x.t)}>
                      <div style={{ fontWeight: 550, fontSize: 'var(--fs-sm)' }}>{x.t}</div>
                      <div className="subtle" style={{ fontSize: 'var(--fs-xs)', marginTop: 2 }}>{x.d}</div>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((m, i) => (
                <Message key={i} m={m} streaming={streaming && i === messages.length - 1} isLast={i === messages.length - 1} onCopy={copy} onRegenerate={regenerate} />
              ))
            )}
          </div>
        </div>

        <div className="composer">
          <div className="composer-box">
            <textarea
              ref={taRef}
              rows={1}
              value={input}
              placeholder={`Message ${settings.brand.app}…`}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } }}
              aria-label="Message"
            />
            <div className="composer-bar">
              <Tooltip content="Attach file"><Button variant="ghost" size="sm" icon aria-label="Attach" onClick={() => toast('Attachments are routed to The Hive once connected')}><Paperclip /></Button></Tooltip>
              <Tooltip content="Use a prompt"><Button variant="ghost" size="sm" icon aria-label="Prompts" onClick={() => setInput('Summarize Tritium health')}><Sparkles /></Button></Tooltip>
              <span className="grow subtle" style={{ fontSize: 11 }}><Kbd>Enter</Kbd> send · <Kbd>Shift</Kbd>+<Kbd>Enter</Kbd> newline</span>
              {streaming ? (
                <Button variant="secondary" size="sm" icon aria-label="Stop" onClick={stop}><Square style={{ fill: 'currentColor', width: 11 }} /></Button>
              ) : (
                <Button variant="primary" size="sm" icon aria-label="Send" disabled={!input.trim()} onClick={() => send()}><ArrowUp /></Button>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

/* =====================================================================
   Mock data for the Quantum control surface + a tiny client for an
   OpenAI-compatible local server (Ollama, LM Studio, llama.cpp, vLLM…).
   Replace the mock exports with real API calls as Quantum grows.
   ===================================================================== */

export const HOST = {
  name: 'Tritium',
  role: 'Physical host for the Quantum server',
  cpu: 'AMD Ryzen AI 9 HX PRO 370',
  cores: '12 cores / 24 threads',
  igpu: 'Radeon 890M (iGPU)',
  gpu: 'NVIDIA RTX (discrete)',
  npu: 'XDNA 2 NPU',
  os: 'Ubuntu Server 24.04 LTS',
  uptime: '18d 6h 41m',
  ip: '192.168.1.40',
  hostname: 'tritium.local'
}

// Thresholds from the Tritium storage policy: warn 85, urgent 90, hard stop 95.
export const DISK_THRESHOLDS = { warn: 85, urgent: 90, stop: 95 }
export const DISKS = [
  { mount: '/', label: 'Root (boot)', size: 1000, used: 712, fs: 'ext4' },
  { mount: '/mnt/fast', label: 'Fast NVMe', size: 2000, used: 1244, fs: 'ext4' },
  { mount: '/mnt/red-drive', label: 'WD Red', size: 4000, used: 3488, fs: 'xfs' },
  { mount: '/mnt/ssd', label: 'SATA SSD', size: 1000, used: 418, fs: 'ext4' }
]

export const SERVICES = [
  { id: 'hub', name: 'Quantum Hub', desc: 'Gateway, auth & service registry', port: 8780, status: 'online', latency: 12, version: 'QuantumHub-v2.4-stable' },
  { id: 'mcp', name: 'MCP Gateway', desc: 'Model Context Protocol tools', port: 8790, status: 'online', latency: 18, version: 'MCP-v1.6-stable' },
  { id: 'hive', name: 'Quantum Memory', desc: '"The Hive" — shared fleet memory', port: 8785, status: 'degraded', latency: 140, version: 'Hive-v1.3-experimental' },
  { id: 'llm', name: 'Inference', desc: 'Local LLM runtime (OpenAI-compatible)', port: 11434, status: 'online', latency: 31, version: 'Inference-v0.9-stable' },
  { id: 'comfy', name: 'ComfyUI', desc: 'Image generation (RTX + iGPU)', port: 8188, status: 'online', latency: 22, version: 'ComfyUI-v0.3-stable' },
  { id: 'finance', name: 'Quantum Finance', desc: 'Quantum Credits (QC) ledger', port: 8794, status: 'online', latency: 9, version: 'Finance-v1.1-experimental' },
  { id: 'nebula', name: 'Nebula', desc: 'Studio & creative tools', port: 8801, status: 'online', latency: 27, version: 'NebulaStudio-v3.1-experimental' },
  { id: 'eclipse', name: 'Eclipse', desc: 'Web portal', port: 8810, status: 'maintenance', latency: null, version: 'Eclipse-v1.2-stable' }
]

export const AGENTS = [
  { id: 'cooper', name: 'Cooper', role: 'Chief of Staff', team: 'Executive', model: 'claude-class (remote)', status: 'active', tasks: 14, color: 0 },
  { id: 'qubit', name: 'Qubit', role: 'Orchestrator', team: 'Team Quantum', model: 'qwen2.5:14b', status: 'active', tasks: 9 },
  { id: 'ion', name: 'Ion', role: 'Research', team: 'Team Quantum', model: 'llama3.1:8b', status: 'idle', tasks: 3 },
  { id: 'quark', name: 'Quark', role: 'On-device assistant', team: 'Team Quantum', model: 'phi-3.5-mini', status: 'active', tasks: 6 },
  { id: 'axiom', name: 'Axiom', role: 'Reasoning & review', team: 'Team Quantum', model: 'deepseek-r1:14b', status: 'busy', tasks: 11 },
  { id: 'pulsar', name: 'Pulsar', role: 'Monitoring & alerts', team: 'Team Quantum', model: 'llama3.2:3b', status: 'active', tasks: 22 },
  { id: 'zipper', name: 'Zipper', role: 'Files & archives', team: 'Team Quantum', model: 'mistral:7b', status: 'idle', tasks: 2 },
  { id: 'neutrino', name: 'Neutrino', role: 'Lightweight utility', team: 'Team Quantum', model: 'gemma2:2b', status: 'offline', tasks: 0 }
]

export const MODELS = [
  { id: 'llama3.1:8b', family: 'Llama 3.1', params: '8B', quant: 'Q4_K_M', size: 4.9, ctx: 131072, loaded: true, device: 'RTX', tags: ['chat', 'general'] },
  { id: 'qwen2.5:14b', family: 'Qwen 2.5', params: '14B', quant: 'Q4_K_M', size: 9.0, ctx: 32768, loaded: true, device: 'RTX', tags: ['chat', 'tools'] },
  { id: 'deepseek-r1:14b', family: 'DeepSeek R1', params: '14B', quant: 'Q4_K_M', size: 9.0, ctx: 65536, loaded: false, device: 'RTX', tags: ['reasoning'] },
  { id: 'qwen2.5-coder:7b', family: 'Qwen 2.5 Coder', params: '7B', quant: 'Q5_K_M', size: 5.4, ctx: 32768, loaded: false, device: 'RTX', tags: ['code'] },
  { id: 'mistral:7b', family: 'Mistral', params: '7B', quant: 'Q4_0', size: 4.1, ctx: 32768, loaded: false, device: 'iGPU', tags: ['chat'] },
  { id: 'llama3.2:3b', family: 'Llama 3.2', params: '3B', quant: 'Q4_K_M', size: 2.0, ctx: 131072, loaded: true, device: 'iGPU', tags: ['fast', 'edge'] },
  { id: 'phi-3.5-mini', family: 'Phi 3.5', params: '3.8B', quant: 'Q4_K_M', size: 2.4, ctx: 131072, loaded: false, device: 'NPU', tags: ['edge'] },
  { id: 'gemma2:2b', family: 'Gemma 2', params: '2B', quant: 'Q4_K_M', size: 1.6, ctx: 8192, loaded: false, device: 'NPU', tags: ['fast'] },
  { id: 'nomic-embed-text', family: 'Nomic Embed', params: '137M', quant: 'F16', size: 0.27, ctx: 8192, loaded: true, device: 'iGPU', tags: ['embedding'] }
]

const KINDS = ['decision', 'event', 'fact', 'note', 'infrastructure', 'correction']
const AGENT_IDS = ['cooper', 'qubit', 'axiom', 'pulsar', 'ion', 'zipper']
const SUBJECTS = [
  'Solorion org name decided (Sol + Orion)', 'solorion.dev DNS + wildcard cert live', 'Horizon Disc mark traced to SVG',
  'Tritium /mnt/red-drive crossed 85% warning', 'MCP gateway key TTL capped at 90 days', 'Inference runtime upgraded',
  'Hive embedder restarted after OOM', 'Quantum Finance rename approved', 'Release naming: AppName-vX.x-status',
  'Branch channels: stable / experimental / development', 'ComfyUI queue moved to RTX backend', 'Nightly pruning freed 41 GB',
  'Eclipse redirect to solorion.dev verified', 'Quantum Android app phasing agreed', 'Pulsar alert routing updated',
  'Backups verified on /mnt/ssd', 'Model library refresh', 'New agent onboarding checklist'
]
export const MEMORIES = Array.from({ length: 42 }, (_, i) => {
  const d = new Date(2026, 10, 28 - Math.floor(i * 1.4), 23 - (i % 20), (i * 17) % 60)
  return {
    id: 2700 - i * 7,
    title: SUBJECTS[i % SUBJECTS.length],
    kind: KINDS[i % KINDS.length],
    agent: AGENT_IDS[i % AGENT_IDS.length],
    importance: Math.round((0.35 + ((i * 37) % 60) / 100) * 100) / 100,
    tier: i % 3 === 0 ? 'durable' : 'project',
    created: d.toISOString()
  }
})

export const TASKS = [
  { id: 'TRK-0712', title: 'Stand up mcp.solorion.dev before retiring mcp.dsect.net', status: 'progress', priority: 'high', owner: 'cooper', tag: 'infra' },
  { id: 'TRK-0705', title: 'Favicon-only Horizon Disc variant (thicker band)', status: 'todo', priority: 'medium', owner: 'cooper', tag: 'brand' },
  { id: 'TRK-0699', title: 'Hive embedder health check + auto-restart', status: 'progress', priority: 'high', owner: 'pulsar', tag: 'memory' },
  { id: 'TRK-0687', title: 'Quantum Finance rename pass (UI + bounty text)', status: 'review', priority: 'medium', owner: 'qubit', tag: 'finance' },
  { id: 'TRK-0674', title: 'Prune ComfyUI outputs on /mnt/red-drive', status: 'todo', priority: 'high', owner: 'zipper', tag: 'storage' },
  { id: 'TRK-0661', title: 'Quantum PWA: settings sync to Hub profile', status: 'todo', priority: 'low', owner: 'qubit', tag: 'app' },
  { id: 'TRK-0650', title: 'Benchmark qwen2.5:14b vs llama3.1:8b on RTX', status: 'review', priority: 'low', owner: 'axiom', tag: 'models' },
  { id: 'TRK-0642', title: 'Solorion mail @solorion.dev migration', status: 'done', priority: 'high', owner: 'cooper', tag: 'infra' },
  { id: 'TRK-0630', title: 'Wildcard TLS for *.solorion.dev', status: 'done', priority: 'medium', owner: 'cooper', tag: 'infra' },
  { id: 'TRK-0611', title: 'Agent roster page in Quantum app', status: 'done', priority: 'low', owner: 'ion', tag: 'app' }
]

export const ACTIVITY = [
  { title: 'Model loaded: qwen2.5:14b', time: '07:12', body: 'RTX · 9.0 GB VRAM · warm in 4.1s', kind: 'model' },
  { title: 'Pulsar raised a storage warning', time: '06:58', body: '/mnt/red-drive at 87% — above the 85% warning line', kind: 'alert' },
  { title: 'Hive write queue flushed', time: '06:40', body: '128 memories imported after embedder restart', kind: 'memory' },
  { title: 'Release published', time: '05:03', body: 'QuantumHub-v2.4-stable promoted from experimental', kind: 'release' },
  { title: 'Nightly pruning complete', time: '03:30', body: 'Freed 41.2 GB of stale caches on /mnt/fast', kind: 'ops' }
]

// 24 h of host telemetry
export const TELEMETRY = Array.from({ length: 24 }, (_, i) => {
  const t = (i + 8) % 24
  const wave = Math.sin((i / 24) * Math.PI * 2)
  return {
    t: `${String(t).padStart(2, '0')}:00`,
    cpu: Math.round(28 + wave * 14 + ((i * 13) % 9)),
    gpu: Math.round(42 + Math.cos(i / 3) * 22 + ((i * 7) % 11)),
    ram: Math.round(58 + wave * 6 + (i % 4)),
    tokens: Math.round(820 + Math.cos(i / 4) * 340 + ((i * 31) % 120)),
    requests: Math.round(140 + wave * 60 + ((i * 11) % 40))
  }
})

export const USAGE_BY_MODEL = [
  { model: 'llama3.1:8b', tokens: 412 },
  { model: 'qwen2.5:14b', tokens: 336 },
  { model: 'llama3.2:3b', tokens: 198 },
  { model: 'deepseek-r1', tokens: 121 },
  { model: 'embed', tokens: 88 }
]

export const CHAT_SEED = [
  { role: 'user', content: 'Give me a quick health summary of Tritium.' },
  {
    role: 'assistant',
    content:
      "**Tritium is healthy overall.**\n\n- CPU averaging **34%**, GPU **51%** (qwen2.5:14b warm on the RTX)\n- 7 of 8 services online; **Quantum Memory** is degraded (embedder latency 140 ms)\n- `/mnt/red-drive` is at **87%** — past the 85% warning line\n\nWant me to queue a pruning job for old ComfyUI outputs?"
  }
]

export const DEMO_REPLIES = [
  "Here's what I can see from the Quantum Hub right now:\n\n| Service | Status |\n|---|---|\n| Quantum Hub | online |\n| MCP Gateway | online |\n| Quantum Memory | degraded |\n\nThe Hive's embedder is slow — restarting it usually clears the queue in under a minute.",
  "Sure. A minimal call to the local server looks like this:\n\n```bash\ncurl http://tritium.local:11434/v1/chat/completions \\\n  -H 'Content-Type: application/json' \\\n  -d '{\"model\":\"llama3.1:8b\",\"messages\":[{\"role\":\"user\",\"content\":\"Hello\"}]}'\n```\n\nSwitch off **Demo mode** in Settings → Server to talk to your real endpoint.",
  "Three things worth doing tonight:\n\n1. Prune ComfyUI outputs on `/mnt/red-drive` (≈ 120 GB reclaimable)\n2. Promote `Hive-v1.3-experimental` only after the embedder soak test passes\n3. Unload `deepseek-r1:14b` when idle to free 9 GB of VRAM",
  "I'm running in **demo mode**, so this reply is simulated. Everything else — streaming, markdown, code blocks, copy, regenerate — behaves exactly as it will with a live model on Tritium."
]

/* ------------------------------------------------------------------ */
/*  OpenAI-compatible client                                           */
/* ------------------------------------------------------------------ */

export async function testConnection(server) {
  const started = performance.now()
  const res = await fetch(`${server.baseUrl.replace(/\/$/, '')}/models`, {
    headers: server.apiKey ? { Authorization: `Bearer ${server.apiKey}` } : {}
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const json = await res.json()
  return { ms: Math.round(performance.now() - started), models: (json.data || []).map((m) => m.id) }
}

/** Streams a chat completion. Calls onToken(text) for each delta. */
export async function streamChat(server, messages, { onToken, signal }) {
  const res = await fetch(`${server.baseUrl.replace(/\/$/, '')}/chat/completions`, {
    method: 'POST',
    signal,
    headers: { 'Content-Type': 'application/json', ...(server.apiKey ? { Authorization: `Bearer ${server.apiKey}` } : {}) },
    body: JSON.stringify({
      model: server.model,
      temperature: Number(server.temperature),
      stream: server.stream,
      messages: [{ role: 'system', content: server.systemPrompt }, ...messages]
    })
  })
  if (!res.ok) throw new Error(`Server responded ${res.status}`)
  if (!server.stream) {
    const json = await res.json()
    onToken(json.choices?.[0]?.message?.content || '')
    return
  }
  const reader = res.body.getReader()
  const dec = new TextDecoder()
  let buf = ''
  for (;;) {
    const { value, done } = await reader.read()
    if (done) break
    buf += dec.decode(value, { stream: true })
    const lines = buf.split('\n')
    buf = lines.pop()
    for (const line of lines) {
      const l = line.trim()
      if (!l.startsWith('data:')) continue
      const data = l.slice(5).trim()
      if (data === '[DONE]') return
      try {
        const delta = JSON.parse(data).choices?.[0]?.delta?.content
        if (delta) onToken(delta)
      } catch { /* partial line */ }
    }
  }
}

/** Simulated streaming for demo mode. */
export async function streamDemo(text, { onToken, signal, speed = 14 }) {
  const parts = text.match(/\S+\s*|\s+/g) || []
  for (const p of parts) {
    if (signal?.aborted) return
    await new Promise((r) => setTimeout(r, speed + Math.random() * 30))
    onToken(p)
  }
}

export const agentById = (id) => AGENTS.find((a) => a.id === id)

export const statusTone = (s) => ({ online: 'success', active: 'success', degraded: 'warning', busy: 'info', maintenance: 'warning', idle: undefined, offline: 'danger' }[s])
export const diskTone = (pct) => (pct >= DISK_THRESHOLDS.urgent ? 'danger' : pct >= DISK_THRESHOLDS.warn ? 'warn' : undefined)

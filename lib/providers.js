// Multi-Provider Engine — ElPrince CP Translate v2.2
// Supports 14 providers with automatic key sanitization, accurate detection, and failover.

export const PROVIDERS = {
  gemini: {
    id: 'gemini',
    label: 'Google Gemini',
    badge: 'Free',
    keyUrl: 'https://aistudio.google.com/app/apikey',
    defaultModel: 'gemini-2.5-flash',
    models: ['gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-2.5-pro', 'gemini-2.0-flash'],
  },
  groq: {
    id: 'groq',
    label: 'Groq',
    badge: 'Free',
    keyUrl: 'https://console.groq.com/keys',
    baseUrl: 'https://api.groq.com/openai/v1',
    defaultModel: 'llama-3.3-70b-versatile',
    models: ['llama-3.3-70b-versatile', 'qwen/qwen3-32b', 'openai/gpt-oss-120b', 'llama-3.1-8b-instant'],
  },
  openrouter: {
    id: 'openrouter',
    label: 'OpenRouter',
    badge: 'Free',
    keyUrl: 'https://openrouter.ai/keys',
    baseUrl: 'https://openrouter.ai/api/v1',
    defaultModel: 'deepseek/deepseek-chat-v3-0324:free',
    models: [
      'deepseek/deepseek-chat-v3-0324:free',
      'meta-llama/llama-3.3-70b-instruct:free',
      'google/gemma-3-27b-it:free',
      'qwen/qwen3-235b-a22b:free',
    ],
  },
  cerebras: {
    id: 'cerebras',
    label: 'Cerebras',
    badge: 'Free',
    keyUrl: 'https://cloud.cerebras.ai/',
    baseUrl: 'https://api.cerebras.ai/v1',
    defaultModel: 'llama-3.3-70b',
    models: ['llama-3.3-70b', 'qwen-3-32b', 'llama3.1-8b'],
  },
  nvidia: {
    id: 'nvidia',
    label: 'NVIDIA NIM',
    badge: 'Free',
    keyUrl: 'https://build.nvidia.com/',
    baseUrl: 'https://integrate.api.nvidia.com/v1',
    defaultModel: 'meta/llama-3.3-70b-instruct',
    models: ['meta/llama-3.3-70b-instruct', 'deepseek-ai/deepseek-v3.2', 'qwen/qwen3-235b-a22b'],
  },
  github: {
    id: 'github',
    label: 'GitHub Models',
    badge: 'Free',
    keyUrl: 'https://github.com/settings/tokens',
    baseUrl: 'https://models.inference.ai.azure.com',
    defaultModel: 'gpt-4o-mini',
    models: ['gpt-4o-mini', 'gpt-4o', 'Meta-Llama-3.3-70B-Instruct', 'DeepSeek-V3'],
  },
  deepseek: {
    id: 'deepseek',
    label: 'DeepSeek',
    badge: 'API',
    keyUrl: 'https://platform.deepseek.com/api_keys',
    baseUrl: 'https://api.deepseek.com/v1',
    defaultModel: 'deepseek-chat',
    models: ['deepseek-chat', 'deepseek-reasoner'],
  },
  openai: {
    id: 'openai',
    label: 'OpenAI',
    badge: 'API',
    keyUrl: 'https://platform.openai.com/api-keys',
    baseUrl: 'https://api.openai.com/v1',
    defaultModel: 'gpt-4o-mini',
    models: ['gpt-4o-mini', 'gpt-4.1-mini', 'gpt-4o', 'gpt-4.1'],
  },
  anthropic: {
    id: 'anthropic',
    label: 'Anthropic',
    badge: 'API',
    keyUrl: 'https://console.anthropic.com/settings/keys',
    baseUrl: 'https://api.anthropic.com/v1',
    defaultModel: 'claude-3-5-haiku-latest',
    models: ['claude-3-5-haiku-latest', 'claude-sonnet-4-20250514', 'claude-3-5-sonnet-latest'],
  },
  mistral: {
    id: 'mistral',
    label: 'Mistral AI',
    badge: 'Free',
    keyUrl: 'https://console.mistral.ai/api-keys',
    baseUrl: 'https://api.mistral.ai/v1',
    defaultModel: 'mistral-small-latest',
    models: ['mistral-small-latest', 'mistral-large-latest', 'open-mistral-nemo'],
  },
  xai: {
    id: 'xai',
    label: 'xAI Grok',
    badge: 'API',
    keyUrl: 'https://console.x.ai/',
    baseUrl: 'https://api.x.ai/v1',
    defaultModel: 'grok-3-mini',
    models: ['grok-3-mini', 'grok-3', 'grok-2-latest'],
  },
  agentrouter: {
    id: 'agentrouter',
    label: 'AgentRouter',
    badge: 'Proxy',
    keyUrl: 'https://agentrouter.org/console/token',
    baseUrl: 'https://agentrouter.org/v1',
    defaultModel: 'gpt-4o-mini',
    models: ['gpt-4o-mini', 'gpt-5.5', 'gpt-5.6', 'glm-5.2', 'claude-opus-4-6'],
  },
  justwoker: {
    id: 'justwoker',
    label: 'JustWoker',
    badge: 'Proxy',
    keyUrl: 'https://api.justwoker.icu',
    baseUrl: 'https://api.justwoker.icu/v1',
    defaultModel: 'gpt-4o-mini',
    models: ['gpt-4o-mini', 'gpt-4o', 'deepseek-chat', 'claude-3-5-sonnet-20241022'],
  },
  custom: {
    id: 'custom',
    label: 'Custom API',
    badge: 'OpenAI',
    keyUrl: '',
    baseUrl: '',
    editableBaseUrl: true,
    defaultModel: '',
    models: [],
  },
}

export const PROVIDER_IDS = Object.keys(PROVIDERS)

export const DEFAULT_SETTINGS = {
  provider: 'gemini',
  models: Object.fromEntries(PROVIDER_IDS.map((id) => [id, PROVIDERS[id].defaultModel || ''])),
  keys: Object.fromEntries(PROVIDER_IDS.map((id) => [id, ''])),
  baseUrls: Object.fromEntries(PROVIDER_IDS.map((id) => [id, PROVIDERS[id].baseUrl || ''])),
  style: 'msa',
  autoTranslate: false,
  autoFailover: true,
  pushPage: true,
  fontSize: 17,
  panelWidth: 460,
}

export function mergeSettings(raw = {}) {
  const s = raw && typeof raw === 'object' ? raw : {}
  const provider = PROVIDERS[s.provider] ? s.provider : DEFAULT_SETTINGS.provider
  return {
    ...DEFAULT_SETTINGS,
    ...s,
    provider,
    keys: { ...DEFAULT_SETTINGS.keys, ...(s.keys || {}) },
    models: { ...DEFAULT_SETTINGS.models, ...(s.models || {}) },
    baseUrls: { ...DEFAULT_SETTINGS.baseUrls, ...(s.baseUrls || {}) },
  }
}

export const OPENAI_COMPAT = {
  groq: 'https://api.groq.com/openai/v1',
  openrouter: 'https://openrouter.ai/api/v1',
  cerebras: 'https://api.cerebras.ai/v1',
  nvidia: 'https://integrate.api.nvidia.com/v1',
  github: 'https://models.inference.ai.azure.com',
  deepseek: 'https://api.deepseek.com/v1',
  openai: 'https://api.openai.com/v1',
  mistral: 'https://api.mistral.ai/v1',
  xai: 'https://api.x.ai/v1',
  agentrouter: 'https://agentrouter.org/v1',
  justwoker: 'https://api.justwoker.icu/v1',
  custom: '',
}

export const PROBE_MODELS = {
  gemini: ['gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-2.0-flash'],
  groq: ['llama-3.3-70b-versatile', 'llama-3.1-8b-instant'],
  openrouter: [
    'deepseek/deepseek-chat-v3-0324:free',
    'meta-llama/llama-3.3-70b-instruct:free',
    'google/gemma-3-27b-it:free',
  ],
  cerebras: ['llama-3.3-70b', 'llama3.1-8b'],
  nvidia: ['meta/llama-3.3-70b-instruct', 'deepseek-ai/deepseek-v3.2'],
  github: ['gpt-4o-mini', 'gpt-4o', 'Meta-Llama-3.3-70B-Instruct'],
  deepseek: ['deepseek-chat'],
  openai: ['gpt-4o-mini', 'gpt-4.1-mini', 'gpt-4o'],
  anthropic: ['claude-3-5-haiku-latest', 'claude-sonnet-4-20250514', 'claude-3-5-sonnet-20241022'],
  mistral: ['mistral-small-latest', 'open-mistral-nemo'],
  xai: ['grok-3-mini', 'grok-3', 'grok-2-latest'],
  agentrouter: ['gpt-4o-mini', 'gpt-5.5', 'gpt-5.6', 'glm-5.2', 'claude-opus-4-6'],
  justwoker: ['gpt-4o-mini', 'gpt-4.1-mini', 'gpt-4o', 'deepseek-chat', 'gpt-3.5-turbo'],
  custom: ['gpt-4o-mini', 'llama3.2', 'deepseek-chat', 'gpt-3.5-turbo'],
}

/** Strips accidental "Bearer ", quotes, env prefixes (API_KEY=...), and whitespace/newlines */
export function sanitizeKey(raw) {
  let k = String(raw || '').trim()
  k = k.replace(/^export\s+/i, '')
  k = k.replace(/^[A-Z0-9_]+(?:KEY|TOKEN)\s*=\s*/i, '')
  k = k.replace(/^Bearer\s+/i, '')
  k = k.replace(/^["'`]+|["'`]+$/g, '')
  k = k.replace(/\s+/g, '')
  return k.trim()
}

export function normalizeBaseUrl(raw) {
  let u = String(raw || '').trim()
  if (!u) return ''
  u = u.replace(/\/+$/, '')
  u = u.replace(/\/chat\/completions$/i, '')
  u = u.replace(/\/messages$/i, '')
  u = u.replace(/\/models$/i, '')
  return u.replace(/\/+$/, '')
}

export function detectCandidates(rawKey) {
  const key = sanitizeKey(rawKey)
  if (!key) return []
  if (/^AIza[\w-]{16,}$/.test(key)) return ['gemini']
  if (/^gsk_[\w-]{16,}$/.test(key)) return ['groq']
  if (/^csk-[\w-]{16,}$/.test(key)) return ['cerebras']
  if (/^nvapi-[\w-]{16,}$/i.test(key)) return ['nvidia']
  if (/^(ghp_|github_pat_)[\w-]{16,}$/.test(key)) return ['github']
  if (/^xai-[\w-]{16,}$/i.test(key)) return ['xai']
  if (/^sk-or-/i.test(key)) return ['openrouter']
  if (/^sk-ant-/i.test(key)) return ['anthropic', 'agentrouter', 'justwoker', 'custom']
  if (/^sk-proj-/i.test(key)) return ['openai', 'agentrouter', 'justwoker', 'custom']
  if (/^sk-/i.test(key)) return ['openai', 'deepseek', 'agentrouter', 'justwoker', 'openrouter', 'custom']
  // Fallback for keys without standard prefix (e.g., Mistral, proxies, tokens with dots/colons)
  return ['mistral', 'agentrouter', 'justwoker', 'groq', 'openrouter', 'gemini', 'custom']
}

export function resolveBaseUrl(provider, baseUrls = {}) {
  const custom = normalizeBaseUrl(baseUrls?.[provider])
  if (custom) return custom
  if (provider === 'anthropic') return 'https://api.anthropic.com/v1'
  return OPENAI_COMPAT[provider] || ''
}

const MODEL_SCORE = [
  [/gemini-2\.5-flash$/i, 102],
  [/deepseek.*(v3|chat)/i, 100],
  [/llama-3\.3-70b/i, 95],
  [/claude-(sonnet-4|3[.-]5-sonnet|3[.-]5-haiku)/i, 92],
  [/qwen3?-(235b|72b|32b)/i, 90],
  [/gpt-4\.1(-mini)?$/i, 89],
  [/gpt-4o(-mini)?$/i, 88],
  [/gemini-2\.5-flash-lite/i, 85],
  [/grok-3(-mini)?$/i, 84],
  [/gemini-2\.0-flash$/i, 82],
  [/gemma-3-27b/i, 74],
  [/mistral-(small|large)-latest/i, 72],
  [/gpt-oss-120b/i, 68],
  [/mistral|mixtral/i, 55],
]

const MODEL_BAN =
  /whisper|tts|audio|embed|embedding|rerank|moderation|vision-only|dall-e|image|guard|sora|veo|realtime|transcribe|babbage|davinci|omni-moderation|computer-use/i

export function rankModels(ids, providerDefault = '') {
  const usable = (ids || []).filter((id) => id && !MODEL_BAN.test(id))
  if (!usable.length) return providerDefault ? [providerDefault] : []
  const free = usable.filter((id) => /:free$/i.test(id))
  const pool = free.length ? free : usable
  const scored = pool.map((id) => {
    let score = 0
    for (const [re, value] of MODEL_SCORE) {
      if (re.test(id)) {
        score = value
        break
      }
    }
    return { id, score }
  })
  scored.sort((a, b) => b.score - a.score)
  return scored.map((s) => s.id)
}

export function pickBestModel(ids, providerDefault = '') {
  const ranked = rankModels(ids, providerDefault)
  return ranked[0] || providerDefault
}

async function readJson(res) {
  const text = await res.text()
  const head = text.trim().slice(0, 320).toLowerCase()
  if (
    head.startsWith('<!doctype') ||
    head.startsWith('<html') ||
    /aliyun_waf|captcha|cf-browser-verification|just a moment/.test(head)
  ) {
    throw Object.assign(new Error('WAF / CAPTCHA challenge returned by provider.'), {
      status: res.status,
      code: 'blocked',
    })
  }
  try {
    return JSON.parse(text)
  } catch {
    throw Object.assign(new Error('Invalid JSON response from provider.'), { status: res.status, code: 'badjson' })
  }
}

export async function listModels({ provider, key, baseUrls = {}, signal }) {
  const cleanKey = sanitizeKey(key)
  if (provider === 'gemini') {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(cleanKey)}`,
      { signal },
    )
    if (!res.ok) throw Object.assign(new Error(`HTTP ${res.status}`), { status: res.status })
    const json = await readJson(res)
    return (json?.models || [])
      .filter((m) => (m.supportedGenerationMethods || []).includes('generateContent'))
      .map((m) => String(m.name || '').replace(/^models\//, ''))
  }

  if (provider === 'anthropic') {
    const base = resolveBaseUrl('anthropic', baseUrls)
    const res = await fetch(`${base}/models`, {
      headers: {
        'x-api-key': cleanKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
        Accept: 'application/json',
      },
      signal,
    })
    if (!res.ok) throw Object.assign(new Error(`HTTP ${res.status}`), { status: res.status })
    const json = await readJson(res)
    const rows = json?.data || []
    return rows.map((m) => String(m?.id || '')).filter(Boolean)
  }

  const base = resolveBaseUrl(provider, baseUrls)
  if (!base) throw Object.assign(new Error('Base URL is missing.'), { status: 0, code: 'baseurl' })
  const headers = { Accept: 'application/json' }
  if (cleanKey) headers.Authorization = `Bearer ${cleanKey}`
  const res = await fetch(`${base}/models`, { headers, signal })
  if (!res.ok) throw Object.assign(new Error(`HTTP ${res.status}`), { status: res.status })
  const json = await readJson(res)
  const rows = json?.data || json?.models || []
  return rows.map((m) => String(m?.id || m?.name || '')).filter(Boolean)
}

function geminiRequest({ model, key, system, user, stream = true, maxTokens }) {
  const cleanKey = sanitizeKey(key)
  const tail = stream ? 'streamGenerateContent?alt=sse&' : 'generateContent?'
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model,
  )}:${tail}key=${encodeURIComponent(cleanKey)}`
  return {
    url,
    init: {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: 'user', parts: [{ text: user }] }],
        generationConfig: {
          temperature: 0.25,
          topP: 0.9,
          maxOutputTokens: maxTokens || 8192,
        },
      }),
    },
    pick: (json) => {
      const parts = json?.candidates?.[0]?.content?.parts
      if (!Array.isArray(parts)) return ''
      return parts
        .filter((p) => !p?.thought && typeof p?.text === 'string')
        .map((p) => p.text)
        .join('')
    },
  }
}

function anthropicRequest({ model, key, system, user, baseUrls, stream = true, maxTokens }) {
  const cleanKey = sanitizeKey(key)
  const base = resolveBaseUrl('anthropic', baseUrls)
  return {
    url: `${base}/messages`,
    init: {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': cleanKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model,
        max_tokens: maxTokens || 8192,
        temperature: 0.25,
        stream,
        system,
        messages: [{ role: 'user', content: user }],
      }),
    },
    pick: (json) => {
      if (json?.type === 'content_block_delta' && json?.delta?.type === 'text_delta') {
        return json.delta.text || ''
      }
      if (Array.isArray(json?.content)) {
        return json.content
          .filter((b) => b?.type === 'text' && typeof b?.text === 'string')
          .map((b) => b.text)
          .join('')
      }
      return ''
    },
  }
}

function isReasoningModel(model) {
  return /^(o1|o3|o4|gpt-5)/i.test(String(model || '').trim())
}

function openAiCompatRequest(providerId, extraHeaders = {}) {
  return ({ model, key, system, user, baseUrls, stream = true, maxTokens }) => {
    const cleanKey = sanitizeKey(key)
    const reasoning = providerId === 'openai' && isReasoningModel(model)
    const body = {
      model,
      stream,
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: user },
      ],
    }
    if (!reasoning) body.temperature = 0.25
    if (maxTokens) {
      if (reasoning) body.max_completion_tokens = Math.max(maxTokens, 256)
      else body.max_tokens = maxTokens
    }
    const headers = {
      'Content-Type': 'application/json',
      Accept: stream ? 'text/event-stream' : 'application/json',
      ...extraHeaders,
    }
    if (cleanKey) headers.Authorization = `Bearer ${cleanKey}`

    return {
      url: `${resolveBaseUrl(providerId, baseUrls)}/chat/completions`,
      init: {
        method: 'POST',
        headers,
        body: JSON.stringify(body),
      },
      pick: (json) => {
        const c = json?.choices?.[0]
        const raw = c?.delta?.content ?? c?.message?.content ?? c?.text ?? ''
        if (typeof raw === 'string') return raw
        if (Array.isArray(raw)) return raw.map((p) => p?.text || '').join('')
        return ''
      },
    }
  }
}

const REFERER_HEADERS = {
  'HTTP-Referer': 'https://elprince-cp-translate.local',
  'X-Title': 'ElPrince CP Translate',
}

const BUILDERS = {
  gemini: geminiRequest,
  groq: openAiCompatRequest('groq'),
  openrouter: openAiCompatRequest('openrouter', REFERER_HEADERS),
  cerebras: openAiCompatRequest('cerebras'),
  nvidia: openAiCompatRequest('nvidia'),
  github: openAiCompatRequest('github'),
  deepseek: openAiCompatRequest('deepseek'),
  openai: openAiCompatRequest('openai'),
  anthropic: anthropicRequest,
  mistral: openAiCompatRequest('mistral'),
  xai: openAiCompatRequest('xai'),
  agentrouter: openAiCompatRequest('agentrouter', REFERER_HEADERS),
  justwoker: openAiCompatRequest('justwoker', REFERER_HEADERS),
  custom: openAiCompatRequest('custom'),
}

function friendlyError(status, raw) {
  const text = String(raw || '').slice(0, 260)
  if (/^\s*<(!doctype|html)/i.test(text) || /aliyun_waf|captcha|cf-browser-verification/i.test(text)) {
    return { code: 'blocked', message: 'WAF / CAPTCHA challenge. Open provider site to verify, or switch provider.' }
  }
  if (status === 401 || status === 403) {
    return { code: 'key', message: 'Invalid or unauthorized API key.' }
  }
  if (status === 400 && /api[ _-]?key|invalid.*key|authentication/i.test(text)) {
    return { code: 'key', message: 'Invalid API key.' }
  }
  if (status === 404 || /model.*(not found|does not exist|no such|unavailable|decommissioned)/i.test(text)) {
    return { code: 'model', message: 'Model not available for this key.' }
  }
  if (status === 429 || /rate[ _-]?limit|quota|insufficient_quota/i.test(text)) {
    return { code: 'quota', message: 'Rate limit or quota exceeded.' }
  }
  if (status >= 500) {
    return { code: 'server', message: 'Provider server error. Try again shortly.' }
  }
  return { code: 'http', message: `Request failed (${status}). ${text}` }
}

function createThinkFilter(onEmit) {
  let inThink = false
  let pending = ''
  const OPEN = '<think>'
  const CLOSE = '</think>'

  return {
    push(chunk) {
      pending += chunk
      while (pending.length) {
        if (inThink) {
          const endIdx = pending.indexOf(CLOSE)
          if (endIdx === -1) {
            if (pending.length > CLOSE.length) pending = pending.slice(-CLOSE.length)
            return
          }
          pending = pending.slice(endIdx + CLOSE.length)
          inThink = false
        } else {
          const startIdx = pending.indexOf(OPEN)
          if (startIdx === -1) {
            let keep = 0
            for (let k = Math.min(OPEN.length - 1, pending.length); k >= 1; k--) {
              if (pending.endsWith(OPEN.slice(0, k))) {
                keep = k
                break
              }
            }
            const safe = keep ? pending.slice(0, -keep) : pending
            if (safe) onEmit(safe)
            pending = keep ? pending.slice(-keep) : ''
            return
          }
          if (startIdx > 0) onEmit(pending.slice(0, startIdx))
          pending = pending.slice(startIdx + OPEN.length)
          inThink = true
        }
      }
    },
    flush() {
      if (!inThink && pending) {
        onEmit(pending)
        pending = ''
      }
    },
  }
}

export async function probeChat({ provider, model, key, baseUrls = {}, signal }) {
  const builder = BUILDERS[provider]
  if (!builder) throw Object.assign(new Error('Unknown provider.'), { code: 'provider' })
  const { url, init, pick } = builder({
    model,
    key,
    baseUrls,
    stream: false,
    maxTokens: 64,
    system: 'Reply with one word only.',
    user: 'Say: OK',
  })
  if (!/^https?:\/\//.test(url)) {
    throw Object.assign(new Error('Invalid Base URL.'), { code: 'baseurl' })
  }

  let res
  try {
    res = await fetch(url, { ...init, signal })
  } catch (e) {
    if (e?.name === 'AbortError' && signal?.aborted) throw e
    throw Object.assign(new Error('Network timeout or error reaching provider.'), { code: 'network' })
  }
  if (!res.ok) {
    const raw = await res.text().catch(() => '')
    const { code, message } = friendlyError(res.status, raw)
    throw Object.assign(new Error(message), { code, status: res.status })
  }
  const json = await readJson(res)
  const apiError = json?.error?.message
  if (apiError) {
    const { code, message } = friendlyError(400, apiError)
    throw Object.assign(new Error(message), { code })
  }
  const text = String(pick(json) || '')
    .replace(/<think>[\s\S]*?<\/think>/gi, '')
    .trim()
  if (!text) throw Object.assign(new Error('Empty response from model.'), { code: 'model' })
  return text
}

async function readSse(res, pick, onDelta) {
  const reader = res.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  let full = ''

  const filter = createThinkFilter((clean) => {
    full += clean
    onDelta?.(clean)
  })

  const handleLine = (rawLine) => {
    const line = rawLine.trim()
    if (!line.startsWith('data:')) return
    const payload = line.slice(5).trim()
    if (!payload || payload === '[DONE]') return
    let json
    try {
      json = JSON.parse(payload)
    } catch {
      return
    }
    if (json?.error?.message) {
      const { code, message } = friendlyError(400, json.error.message)
      throw Object.assign(new Error(message), { code })
    }
    const piece = pick(json)
    if (piece) filter.push(piece)
  }

  while (true) {
    const { done, value } = await reader.read()
    if (done) {
      buffer += decoder.decode()
      break
    }
    buffer += decoder.decode(value, { stream: true })

    let idx
    while ((idx = buffer.indexOf('\n')) !== -1) {
      const line = buffer.slice(0, idx)
      buffer = buffer.slice(idx + 1)
      handleLine(line)
    }
  }

  if (buffer.trim()) handleLine(buffer)
  filter.flush()
  return full
}

export async function streamTranslate({ provider, model, key, system, user, signal, onDelta, baseUrls }) {
  const builder = BUILDERS[provider]
  if (!builder) throw Object.assign(new Error('Unknown provider.'), { code: 'provider' })

  const attempt = async (stream) => {
    const { url, init, pick } = builder({ model, key, system, user, baseUrls, stream })
    if (!/^https?:\/\//.test(url)) {
      throw Object.assign(new Error('Invalid Base URL.'), { code: 'baseurl' })
    }

    let res
    try {
      res = await fetch(url, { ...init, signal })
    } catch (e) {
      if (e?.name === 'AbortError') throw e
      throw Object.assign(new Error('Network error reaching provider.'), { code: 'network' })
    }

    if (!res.ok) {
      const raw = await res.text().catch(() => '')
      const { code, message } = friendlyError(res.status, raw)
      throw Object.assign(new Error(message), { code, status: res.status })
    }

    const ctype = (res.headers.get('content-type') || '').toLowerCase()
    if (!ctype.includes('event-stream')) {
      const json = await readJson(res)
      const apiError = json?.error?.message
      if (apiError) {
        const { code, message } = friendlyError(400, apiError)
        throw Object.assign(new Error(message), { code })
      }
      const rows = Array.isArray(json) ? json : [json]
      let full = ''
      for (const row of rows) {
        const piece = String(pick(row) || '').replace(/<think>[\s\S]*?<\/think>/gi, '')
        if (piece) {
          full += piece
          onDelta?.(piece)
        }
      }
      return full
    }

    return readSse(res, pick, onDelta)
  }

  let full = ''
  try {
    full = await attempt(true)
  } catch (e) {
    if (e?.name === 'AbortError') throw e
    if (e?.code === 'http' || e?.code === 'badjson' || e?.status === 400 || e?.status === 422) {
      full = await attempt(false)
    } else {
      throw e
    }
  }

  if (!String(full).trim()) full = await attempt(false).catch(() => '')
  if (!String(full).trim()) {
    throw Object.assign(new Error('Empty response from model.'), { code: 'empty' })
  }
  return full.trim()
}

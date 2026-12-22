import {
  PROVIDERS,
  PROBE_MODELS,
  mergeSettings,
  sanitizeKey,
  normalizeBaseUrl,
  streamTranslate,
  probeChat,
  detectCandidates,
  listModels,
  rankModels,
  resolveBaseUrl,
} from './lib/providers.js'
import { buildMessages, PROMPT_VERSION } from './lib/prompt.js'

function withTimeout(ms = 10000) {
  return typeof AbortSignal !== 'undefined' && AbortSignal.timeout ? AbortSignal.timeout(ms) : undefined
}

async function getSettings() {
  const stored = await chrome.storage.local.get('settings')
  return mergeSettings(stored.settings)
}

async function hash(str) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str))
  return Array.from(new Uint8Array(buf))
    .slice(0, 16)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

async function readCache(key) {
  const got = await chrome.storage.local.get(key)
  return got[key]
}

/** Unlimited permanent cache (powered by unlimitedStorage, ~3 KB/problem on disk, ~0 MB idle RAM) */
async function writeCache(key, value) {
  const { cacheIndex = [] } = await chrome.storage.local.get('cacheIndex')
  const next = cacheIndex.includes(key) ? cacheIndex : [key, ...cacheIndex]
  await chrome.storage.local.set({ [key]: value, cacheIndex: next })
}

async function autoModel({ provider, key, baseUrls, exclude = [] }) {
  const providerDefault = PROVIDERS[provider]?.defaultModel || ''
  let listed = []
  try {
    listed = await listModels({ provider, key, baseUrls, signal: withTimeout(8000) })
  } catch {
    listed = []
  }
  const order = [
    ...new Set([...rankModels(listed, providerDefault), ...(PROBE_MODELS[provider] || []), providerDefault]),
  ].filter((m) => m && !exclude.includes(m))
  return order[0] || ''
}

function providerSite(provider, baseUrls = {}) {
  const base = resolveBaseUrl(provider, baseUrls) || PROVIDERS[provider]?.keyUrl || ''
  try {
    return new URL(base).origin
  } catch {
    return ''
  }
}

async function saveModel(provider, model) {
  const settings = await getSettings()
  settings.models = { ...settings.models, [provider]: model }
  await chrome.storage.local.set({ settings })
}

chrome.runtime.onInstalled.addListener(async () => {
  const stored = await chrome.storage.local.get('settings')
  await chrome.storage.local.set({ settings: mergeSettings(stored.settings) })
})

chrome.commands.onCommand.addListener(async (command) => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
  if (!tab?.id) return
  const type = command === 'translate-now' ? 'cpt:translate-now' : 'cpt:toggle-panel'
  chrome.tabs.sendMessage(tab.id, { type }).catch(() => {})
})

function isProviderReady(id, settings) {
  const key = sanitizeKey(settings.keys?.[id])
  if (key) return true
  if (id === 'custom') {
    const base = normalizeBaseUrl(settings.baseUrls?.custom)
    return /^http:\/\/(localhost|127\.0\.0\.1)/i.test(base)
  }
  return false
}

chrome.runtime.onConnect.addListener((port) => {
  if (port.name !== 'cpt-translate') return

  let controller = null
  port.onDisconnect.addListener(() => controller?.abort())

  port.onMessage.addListener(async (msg) => {
    if (msg?.type === 'cancel') {
      controller?.abort()
      return
    }
    if (msg?.type !== 'translate') return

    const settings = await getSettings()
    let provider = msg.provider && PROVIDERS[msg.provider] ? msg.provider : settings.provider
    const style = msg.style || settings.style || 'msa'
    const baseUrls = settings.baseUrls || {}

    const post = (payload) => {
      try {
        port.postMessage(payload)
      } catch {}
    }

    const readyProviders = Object.keys(PROVIDERS).filter((p) => isProviderReady(p, settings))
    if (!readyProviders.length) {
      post({
        type: 'error',
        code: 'nokey',
        message: 'No API key configured. Open Settings to add a provider key.',
      })
      return
    }

    if (!readyProviders.includes(provider)) provider = readyProviders[0]
    const chain = settings.autoFailover
      ? [provider, ...readyProviders.filter((p) => p !== provider)]
      : [provider]

    const problem = msg.problem
    const cacheKey = `t:${await hash([PROMPT_VERSION, style, problem.body].join('|'))}`

    if (!msg.force) {
      const cached = await readCache(cacheKey)
      if (cached?.text) {
        post({
          type: 'meta',
          provider: cached.provider || provider,
          label: PROVIDERS[cached.provider || provider]?.label || provider,
          model: cached.model || settings.models?.[provider] || '',
          cached: true,
          providerUrl: providerSite(provider, baseUrls),
        })
        post({ type: 'done', text: cached.text, cached: true })
        return
      }
    }

    const { system, user } = buildMessages(problem, style)
    controller = new AbortController()

    const run = (useProvider, useModel, useKey) =>
      streamTranslate({
        provider: useProvider,
        model: useModel,
        key: useKey,
        system,
        user,
        baseUrls,
        signal: controller.signal,
        onDelta: (delta) => post({ type: 'delta', text: delta }),
      })

    let lastError = null
    let lastProvider = chain[0]

    for (let i = 0; i < chain.length; i++) {
      const p = chain[i]
      lastProvider = p
      const pKey = sanitizeKey(settings.keys?.[p])
      let pModel = String(settings.models?.[p] || '').trim() || PROVIDERS[p]?.defaultModel || ''

      if (!pModel) {
        pModel = await autoModel({ provider: p, key: pKey, baseUrls })
        if (pModel) await saveModel(p, pModel)
      }
      if (!pModel) continue

      if (i > 0) post({ type: 'reset' })

      post({
        type: 'meta',
        provider: p,
        label: PROVIDERS[p]?.label || p,
        model: pModel,
        cached: false,
        switched: i > 0,
        providerUrl: providerSite(p, baseUrls),
      })

      try {
        let text
        try {
          text = await run(p, pModel, pKey)
        } catch (e) {
          if (e?.code !== 'model' || e?.name === 'AbortError') throw e
          const alt = await autoModel({ provider: p, key: pKey, baseUrls, exclude: [pModel] })
          if (!alt || alt === pModel) throw e
          await saveModel(p, alt)
          post({ type: 'reset' })
          post({
            type: 'meta',
            provider: p,
            label: PROVIDERS[p]?.label || p,
            model: alt,
            cached: false,
            switched: true,
            providerUrl: providerSite(p, baseUrls),
          })
          text = await run(p, alt, pKey)
          pModel = alt
        }

        await writeCache(cacheKey, {
          text,
          provider: p,
          model: pModel,
          at: Date.now(),
          title: problem.title || '',
          url: msg.url || '',
        })
        post({ type: 'done', text })
        return
      } catch (e) {
        if (e?.name === 'AbortError') {
          post({ type: 'aborted' })
          return
        }
        lastError = e
      }
    }

    post({
      type: 'error',
      code: lastError?.code || 'unknown',
      message: lastError?.message || 'Unexpected error.',
      providerUrl: providerSite(lastProvider, baseUrls),
    })
  })
})

/** Try opening the native extension popup in-place; never opens a new tab */
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg?.type !== 'cpt:open-settings') return
  ;(async () => {
    try {
      if (typeof chrome.action?.openPopup === 'function') {
        const winId = sender?.tab?.windowId
        await chrome.action.openPopup(winId ? { windowId: winId } : undefined)
        sendResponse({ ok: true, mode: 'popup' })
        return
      }
    } catch {
      // Fallback: panel opens its built-in Obsidian Settings view in-place
    }
    sendResponse({ ok: false, mode: 'inline' })
  })()
  return true
})

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg?.type !== 'cpt:get-settings-state') return
  ;(async () => {
    const settings = await getSettings()
    const providers = Object.values(PROVIDERS).map((p) => ({
      id: p.id,
      label: p.label,
      badge: p.badge || '',
      editableBaseUrl: !!p.editableBaseUrl,
      defaultModel: p.defaultModel || '',
      ready: isProviderReady(p.id, settings),
    }))
    sendResponse({ ok: true, settings, providers })
  })()
  return true
})

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg?.type !== 'cpt:save-settings') return
  ;(async () => {
    const cur = await getSettings()
    const next = mergeSettings({
      ...cur,
      ...(msg.patch || {}),
      keys: { ...cur.keys, ...(msg.patch?.keys || {}) },
      models: { ...cur.models, ...(msg.patch?.models || {}) },
      baseUrls: { ...cur.baseUrls, ...(msg.patch?.baseUrls || {}) },
    })
    await chrome.storage.local.set({ settings: next })
    sendResponse({ ok: true, settings: next })
  })()
  return true
})

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg?.type !== 'cpt:test-key') return
  ;(async () => {
    try {
      const settings = await getSettings()
      const baseUrls = { ...settings.baseUrls, ...(msg.baseUrls || {}) }
      const provider = msg.provider
      const key = sanitizeKey(msg.key)
      let model = String(msg.model || '').trim() || PROVIDERS[provider]?.defaultModel || ''
      if (!model) model = await autoModel({ provider, key, baseUrls })
      if (!model) throw new Error('Enter a model or click Fetch.')
      const out = await probeChat({ provider, model, key, baseUrls, signal: withTimeout(12000) })
      sendResponse({ ok: true, model, sample: out.trim().slice(0, 40) })
    } catch (e) {
      sendResponse({ ok: false, message: e?.message || 'Test failed.' })
    }
  })()
  return true
})

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg?.type !== 'cpt:fetch-models') return
  ;(async () => {
    try {
      const settings = await getSettings()
      const provider = msg.provider
      const key = sanitizeKey(msg.key)
      const baseUrls = { ...settings.baseUrls }
      if (msg.baseUrl) baseUrls[provider] = normalizeBaseUrl(msg.baseUrl)

      const listed = await listModels({ provider, key, baseUrls, signal: withTimeout(10000) })
      const ranked = rankModels(listed, PROVIDERS[provider]?.defaultModel || '')
      sendResponse({
        ok: true,
        models: listed.slice(0, 250),
        recommended: ranked[0] || PROVIDERS[provider]?.defaultModel || '',
        count: listed.length,
      })
    } catch (e) {
      sendResponse({ ok: false, message: e?.message || 'Failed to fetch models.' })
    }
  })()
  return true
})

async function verifyProvider({ provider, key, baseUrls }) {
  const fallback = PROBE_MODELS[provider] || []
  const providerDefault = PROVIDERS[provider]?.defaultModel || ''

  let listed = []
  let listError = null
  try {
    listed = await listModels({ provider, key, baseUrls, signal: withTimeout(8000) })
  } catch (e) {
    listError = e
    if (e?.status === 401 || e?.status === 403) {
      throw Object.assign(new Error('Key rejected.'), { code: 'key' })
    }
  }

  const ranked = rankModels(listed, providerDefault)
  const order = [...new Set([...ranked.slice(0, 3), ...fallback, ...(providerDefault ? [providerDefault] : [])])]

  let lastError = listError
  for (const model of order) {
    if (!model) continue
    try {
      const sample = await probeChat({ provider, model, key, baseUrls, signal: withTimeout(10000) })
      return { model, sample, count: listed.length || order.length, models: listed.slice(0, 200) }
    } catch (e) {
      lastError = e
      if (e?.code === 'key' || e?.code === 'blocked' || e?.code === 'network') throw e
    }
  }
  throw lastError || Object.assign(new Error('No working model found.'), { code: 'model' })
}

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg?.type !== 'cpt:smart-key') return
  ;(async () => {
    const key = sanitizeKey(msg.key)
    const hintedBase = normalizeBaseUrl(msg.baseUrl)
    if (!key && !/^http:\/\/(localhost|127\.0\.0\.1)/i.test(hintedBase)) {
      return sendResponse({ ok: false, message: 'Paste an API key first.' })
    }

    const settings = await getSettings()
    let candidates = key ? detectCandidates(key) : ['custom']
    if (hintedBase) candidates = ['custom']
    if (msg.provider && PROVIDERS[msg.provider]) {
      candidates = [msg.provider, ...candidates.filter((c) => c !== msg.provider)]
    }

    const baseUrls = { ...settings.baseUrls }
    if (hintedBase) baseUrls.custom = hintedBase

    let lastMessage = 'Key not recognized. Add a Base URL or select provider below.'

    for (const provider of candidates) {
      if (provider === 'custom' && !resolveBaseUrl('custom', baseUrls)) continue
      let result
      try {
        result = await verifyProvider({ provider, key, baseUrls })
      } catch (e) {
        if (e?.message) lastMessage = `${PROVIDERS[provider]?.label || provider}: ${e.message}`
        continue
      }

      const next = {
        ...settings,
        provider,
        keys: { ...settings.keys, [provider]: key },
        models: { ...settings.models, [provider]: result.model },
        baseUrls,
      }
      await chrome.storage.local.set({ settings: next })
      sendResponse({
        ok: true,
        provider,
        label: PROVIDERS[provider]?.label || provider,
        model: result.model,
        count: result.count,
        models: result.models,
        sample: result.sample,
      })
      return
    }

    sendResponse({ ok: false, message: lastMessage })
  })()
  return true
})

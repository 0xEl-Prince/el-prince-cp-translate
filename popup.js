import {
  PROVIDERS,
  mergeSettings,
  sanitizeKey,
  normalizeBaseUrl,
  detectCandidates,
} from './lib/providers.js'

const $ = (id) => document.getElementById(id)
let settings = mergeSettings()
let toastTimer = null
let saveDebounce = null

async function ensureHostAccess(url) {
  try {
    const u = new URL(url)
    const origin = `${u.origin}/*`
    if (await chrome.permissions.contains({ origins: [origin] })) return true
    return await chrome.permissions.request({ origins: [origin] })
  } catch {
    return false
  }
}

function toast(text = 'Saved') {
  const t = $('saved')
  t.textContent = text
  t.dataset.on = '1'
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => (t.dataset.on = '0'), 1500)
}

function setHint(id, text, cls = '') {
  const el = $(id)
  if (!text) {
    el.textContent = ''
    el.hidden = true
    el.className = 'hint'
    return
  }
  el.textContent = text
  el.className = cls ? `hint ${cls}` : 'hint'
  el.hidden = false
}

async function save(patch, silent = false) {
  settings = mergeSettings({ ...settings, ...patch })
  await chrome.storage.local.set({ settings })
  if (!silent) toast()
}

function isReady(id) {
  if (sanitizeKey(settings.keys?.[id])) return true
  if (id === 'custom') {
    const base = normalizeBaseUrl(settings.baseUrls?.custom)
    return /^http:\/\/(localhost|127\.0\.0\.1)/i.test(base)
  }
  return false
}

function renderProviders() {
  const readyCount = Object.keys(PROVIDERS).filter(isReady).length
  $('readycount').textContent = `${readyCount} ready`

  $('providers').innerHTML = Object.values(PROVIDERS)
    .map((p) => {
      const ready = isReady(p.id)
      const active = settings.provider === p.id
      return `<button class="p" data-p="${p.id}" data-on="${active ? 1 : 0}" data-ready="${ready ? 1 : 0}">
        <span class="dot"></span>
        <b>${p.label}</b>
        <i>${ready ? 'Ready' : p.badge || ''}</i>
      </button>`
    })
    .join('')
}

function renderActive(extraModels = []) {
  const p = PROVIDERS[settings.provider] || PROVIDERS.gemini
  $('activeLabel').textContent = p.label
  $('getkey').href = p.keyUrl || '#'
  $('getkey').hidden = !p.keyUrl
  $('key').value = settings.keys?.[p.id] || ''
  $('model').value = settings.models?.[p.id] || p.defaultModel || ''

  const modelSet = [...new Set([...extraModels, ...(p.models || [])])]
  $('models').innerHTML = modelSet.map((m) => `<option value="${m}"></option>`).join('')

  $('basewrap').hidden = !p.editableBaseUrl
  $('base').value = settings.baseUrls?.[p.id] || p.baseUrl || ''
  setHint('testout', '')
}

async function refreshCache() {
  const { cacheIndex = [] } = await chrome.storage.local.get('cacheIndex')
  $('cachecount').textContent = String(cacheIndex.length)
}

async function init() {
  const stored = await chrome.storage.local.get('settings')
  settings = mergeSettings(stored.settings)
  $('ver').textContent = `v${chrome.runtime.getManifest().version}`
  $('style').value = settings.style
  $('auto').checked = !!settings.autoTranslate
  $('failover').checked = settings.autoFailover !== false
  $('push').checked = settings.pushPage !== false
  renderProviders()
  renderActive()
  refreshCache()
}

$('providers').addEventListener('click', async (e) => {
  const btn = e.target.closest('[data-p]')
  if (!btn) return
  await save({ provider: btn.dataset.p })
  renderProviders()
  renderActive()
})

$('key').addEventListener('input', (e) => {
  clearTimeout(saveDebounce)
  const val = sanitizeKey(e.target.value)
  saveDebounce = setTimeout(async () => {
    await save({ keys: { ...settings.keys, [settings.provider]: val } }, true)
    renderProviders()
  }, 180)
})

$('key').addEventListener('change', async (e) => {
  clearTimeout(saveDebounce)
  const val = sanitizeKey(e.target.value)
  e.target.value = val
  await save({ keys: { ...settings.keys, [settings.provider]: val } })
  renderProviders()
})

$('delkey').addEventListener('click', async () => {
  $('key').value = ''
  await save({ keys: { ...settings.keys, [settings.provider]: '' } })
  renderProviders()
  toast('Key cleared')
})

$('model').addEventListener('change', async (e) => {
  await save({ models: { ...settings.models, [settings.provider]: e.target.value.trim() } })
})

$('base').addEventListener('change', async (e) => {
  const value = normalizeBaseUrl(e.target.value)
  e.target.value = value
  if (value) await ensureHostAccess(value)
  await save({ baseUrls: { ...settings.baseUrls, [settings.provider]: value } })
  renderProviders()
})

$('fetchmodels').addEventListener('click', async () => {
  const key = sanitizeKey($('key').value)
  const baseUrl = normalizeBaseUrl($('base').value)
  $('key').value = key

  await save(
    {
      keys: { ...settings.keys, [settings.provider]: key },
      baseUrls: { ...settings.baseUrls, [settings.provider]: baseUrl || settings.baseUrls[settings.provider] },
    },
    true,
  )
  renderProviders()

  if (!key && !/^http:\/\/(localhost|127\.0\.0\.1)/i.test(baseUrl)) {
    setHint('testout', 'Paste API key first.', 'bad')
    return
  }
  if (baseUrl && settings.provider === 'custom' && !(await ensureHostAccess(baseUrl))) {
    setHint('testout', 'Host permission required.', 'bad')
    return
  }

  setHint('testout', 'Fetching models...')
  const res = await chrome.runtime.sendMessage({
    type: 'cpt:fetch-models',
    provider: settings.provider,
    key,
    baseUrl,
  })

  if (res?.ok && res.models?.length) {
    renderActive(res.models)
    if (!$('model').value.trim() && res.recommended) {
      $('model').value = res.recommended
      await save({ models: { ...settings.models, [settings.provider]: res.recommended } }, true)
    }
    setHint('testout', `Loaded ${res.count} models.`, 'ok')
  } else {
    setHint('testout', res?.message || 'Failed to fetch models.', 'bad')
  }
})

$('test').addEventListener('click', async () => {
  const key = sanitizeKey($('key').value)
  const model = $('model').value.trim()
  const baseUrl = normalizeBaseUrl($('base').value)
  $('key').value = key

  await save(
    {
      keys: { ...settings.keys, [settings.provider]: key },
      models: { ...settings.models, [settings.provider]: model },
      baseUrls: { ...settings.baseUrls, [settings.provider]: baseUrl || settings.baseUrls[settings.provider] },
    },
    true,
  )
  renderProviders()

  if (!key && !/^http:\/\/(localhost|127\.0\.0\.1)/i.test(baseUrl)) {
    setHint('testout', 'Paste API key first.', 'bad')
    return
  }
  if (baseUrl && settings.provider === 'custom' && !(await ensureHostAccess(baseUrl))) {
    setHint('testout', 'Host permission required.', 'bad')
    return
  }

  setHint('testout', 'Testing connection...')
  const res = await chrome.runtime.sendMessage({
    type: 'cpt:test-key',
    provider: settings.provider,
    model,
    key,
    baseUrls: settings.baseUrls,
  })
  if (res?.ok) {
    if (res.model && !$('model').value.trim()) {
      $('model').value = res.model
      await save({ models: { ...settings.models, [settings.provider]: res.model } }, true)
    }
    setHint('testout', `Connected · ${res.model}`, 'ok')
    toast('Connected ✓')
  } else {
    setHint('testout', res?.message || 'Test failed.', 'bad')
  }
})

;[
  ['reveal', 'key'],
  ['reveal2', 'smartkey'],
].forEach(([btn, field]) =>
  $(btn).addEventListener('click', () => {
    const input = $(field)
    input.type = input.type === 'password' ? 'text' : 'password'
  }),
)

let connecting = false

function updateDetectPreview() {
  const key = sanitizeKey($('smartkey').value)
  const base = normalizeBaseUrl($('smartbase').value)
  const badge = $('detectbadge')
  if (base) {
    badge.textContent = 'Custom API'
    badge.hidden = false
    return
  }
  if (key.length < 6) {
    badge.hidden = true
    return
  }
  const cands = detectCandidates(key)
  if (!cands.length) {
    badge.hidden = true
    return
  }
  const primary = PROVIDERS[cands[0]]?.label || cands[0]
  badge.textContent = cands.length > 1 ? `Auto: ${primary} +${cands.length - 1}` : primary
  badge.hidden = false
}

$('smartkey').addEventListener('input', updateDetectPreview)
$('smartbase').addEventListener('input', updateDetectPreview)

async function smartConnect() {
  if (connecting) return
  const key = sanitizeKey($('smartkey').value)
  const baseUrl = normalizeBaseUrl($('smartbase').value)
  $('smartkey').value = key
  if (!key && !/^http:\/\/(localhost|127\.0\.0\.1)/i.test(baseUrl)) {
    setHint('smartout', 'Paste API key first.', 'bad')
    return
  }
  if (baseUrl && !(await ensureHostAccess(baseUrl))) {
    setHint('smartout', 'Host permission required.', 'bad')
    return
  }

  connecting = true
  $('smartgo').disabled = true
  setHint('smartout', 'Verifying key...')

  const res = await chrome.runtime.sendMessage({ type: 'cpt:smart-key', key, baseUrl })
  connecting = false
  $('smartgo').disabled = false

  if (res?.ok) {
    await init()
    $('smartkey').value = ''
    $('smartbase').value = ''
    $('detectbadge').hidden = true
    setHint('smartout', `Active · ${res.label} (${res.model})`, 'ok')
    toast(`${res.label} connected ✓`)
  } else {
    setHint('smartout', res?.message || 'Verification failed.', 'bad')
  }
}

$('smartgo').addEventListener('click', smartConnect)
$('smartkey').addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) smartConnect()
})

$('style').addEventListener('change', (e) => save({ style: e.target.value }))
$('failover').addEventListener('change', (e) => save({ autoFailover: e.target.checked }))
$('auto').addEventListener('change', (e) => save({ autoTranslate: e.target.checked }))
$('push').addEventListener('change', (e) => save({ pushPage: e.target.checked }))

$('clear').addEventListener('click', async () => {
  const { cacheIndex = [] } = await chrome.storage.local.get('cacheIndex')
  await chrome.storage.local.remove([...cacheIndex, 'cacheIndex'])
  refreshCache()
  toast('Cache cleared')
})

/** Full backup: exports settings + ALL cached translations */
$('exportbtn').addEventListener('click', async () => {
  const all = await chrome.storage.local.get(null)
  const cacheIndex = Array.isArray(all.cacheIndex) ? all.cacheIndex : []
  const cache = {}
  for (const k of cacheIndex) {
    if (all[k]) cache[k] = all[k]
  }
  const payload = {
    version: chrome.runtime.getManifest().version,
    exportedAt: new Date().toISOString(),
    settings,
    cacheIndex,
    cache,
  }
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'el-prince-cp-translate-backup.json'
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
  toast(`Backed up (${cacheIndex.length} saved)`)
})

/** Restore: merges settings + restores all cached translations without wiping existing ones */
$('importbtn').addEventListener('click', () => $('importfile').click())
$('importfile').addEventListener('change', async (e) => {
  const file = e.target.files?.[0]
  if (!file) return
  try {
    const parsed = JSON.parse(await file.text())
    const importedSettings = parsed?.settings ? mergeSettings(parsed.settings) : mergeSettings(parsed)
    const toWrite = { settings: importedSettings }

    let restoredCount = 0
    if (parsed?.cache && typeof parsed.cache === 'object') {
      const { cacheIndex: existing = [] } = await chrome.storage.local.get('cacheIndex')
      const mergedIndex = new Set(existing)
      for (const [k, v] of Object.entries(parsed.cache)) {
        if (k.startsWith('t:') && v?.text) {
          toWrite[k] = v
          mergedIndex.add(k)
          restoredCount++
        }
      }
      toWrite.cacheIndex = [...mergedIndex]
    }

    await chrome.storage.local.set(toWrite)
    await init()
    toast(restoredCount ? `Restored (${restoredCount} saved) ✓` : 'Settings restored ✓')
  } catch {
    toast('Invalid backup JSON')
  } finally {
    e.target.value = ''
  }
})

init()

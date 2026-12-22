/* El-Prince CP Translate — Obsidian Hairline Side Panel (Shadow DOM) with In-Place Settings */
;(() => {
  if (window.__CPT_PANEL__) return
  window.__CPT_PANEL__ = true

  const ICON_URL = chrome.runtime.getURL('icons/icon32.png')

  const STYLES = `
  :host { all: initial; }
  * {
    box-sizing: border-box;
    font-family: "Inter", "Segoe UI", "Noto Sans Arabic", system-ui, sans-serif;
  }

  .fab {
    position: fixed; right: 18px; left: auto; bottom: 18px; z-index: 2147483000;
    display: flex; align-items: center; gap: 8px; padding: 7px 13px 7px 9px;
    background: rgba(7, 8, 12, 0.94);
    backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px);
    color: #f4f4f6;
    border: 1px solid rgba(255, 255, 255, 0.11);
    border-radius: 999px;
    font-size: 12.5px; font-weight: 600; cursor: pointer; direction: ltr;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(229, 192, 123, 0.18);
    transition: transform .16s ease, border-color .16s ease, box-shadow .16s ease;
  }
  .fab:hover {
    transform: translateY(-2px);
    border-color: rgba(229, 192, 123, 0.5);
    box-shadow: 0 12px 34px rgba(0, 0, 0, 0.65), 0 0 16px rgba(79, 140, 255, 0.18);
  }
  .fab img { width: 20px; height: 20px; border-radius: 5px; display: block; }
  .fab .tag {
    font-size: 9.5px; font-weight: 800; letter-spacing: .6px; color: #e5c07b;
    background: rgba(229, 192, 123, 0.10);
    border: 1px solid rgba(229, 192, 123, 0.30);
    padding: 1px 6px; border-radius: 999px;
  }

  .wrap {
    position: fixed; top: 0; bottom: 0; right: 0; left: auto; z-index: 2147483001;
    width: var(--w, 460px); min-width: 330px; max-width: 90vw;
    display: flex; flex-direction: column; direction: ltr;
    background: #050507; color: #f1f2f6;
    border-left: 1px solid rgba(255, 255, 255, 0.09);
    box-shadow: -22px 0 56px rgba(0, 0, 0, 0.72);
  }
  .wrap[hidden] { display: none; }
  .grip {
    position: absolute; top: 0; bottom: 0; left: -4px; right: auto; width: 9px;
    cursor: ew-resize;
  }
  .grip:hover { background: rgba(79, 140, 255, 0.25); }

  header {
    display: flex; align-items: center; gap: 8px;
    padding: 10px 12px;
    background: linear-gradient(180deg, rgba(229, 192, 123, 0.05) 0%, rgba(10, 11, 15, 0.96) 100%);
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  }
  .logo { width: 24px; height: 24px; border-radius: 6px; flex: none; display: block; }
  .brand { display: flex; flex-direction: column; gap: 1px; margin-inline-end: auto; min-width: 0; }
  .brand-row { display: flex; align-items: center; gap: 6px; }
  .brand b { font-size: 12.5px; color: #f8f9fb; font-weight: 700; }
  .brand .prince {
    font-size: 9px; font-weight: 800; letter-spacing: .6px; color: #e5c07b;
    background: rgba(229, 192, 123, 0.10);
    border: 1px solid rgba(229, 192, 123, 0.30);
    padding: 0 6px; border-radius: 999px; line-height: 1.55;
  }
  .brand span[data-meta] {
    font-size: 10px; color: #8c90a0;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  }

  .ico {
    display: grid; place-items: center; width: 27px; height: 27px; flex: none;
    background: #0c0d12; color: #b9becd;
    border: 1px solid rgba(255, 255, 255, 0.08); border-radius: 7px;
    cursor: pointer; font-size: 12px; line-height: 1;
    transition: border-color .14s ease, color .14s ease, background .14s ease;
  }
  .ico:hover { color: #ffffff; border-color: rgba(255, 255, 255, 0.22); background: #13151e; }
  .ico[data-on="1"] {
    color: #9fc4ff; border-color: rgba(79, 140, 255, 0.45); background: rgba(79, 140, 255, 0.12);
  }
  .ico.stop {
    color: #fda4af; border-color: rgba(244, 63, 94, 0.4); background: rgba(244, 63, 94, 0.12);
  }
  .ico:disabled { opacity: .4; cursor: default; }

  .toolbar {
    display: flex; align-items: center; gap: 6px;
    padding: 6px 12px;
    background: #08090d;
    border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  }
  .toolbar .lbl { font-size: 10.5px; color: #75798a; margin-inline-end: 2px; }
  .pill {
    padding: 2px 9px; border-radius: 999px;
    background: transparent; color: #9095a6;
    border: 1px solid rgba(255, 255, 255, 0.08);
    font-size: 10.5px; font-weight: 600; cursor: pointer;
    transition: all .14s ease;
  }
  .pill:hover { color: #f4f4f6; border-color: rgba(255, 255, 255, 0.2); }
  .pill[data-on="1"] {
    color: #e5c07b;
    background: rgba(229, 192, 123, 0.10);
    border-color: rgba(229, 192, 123, 0.36);
  }

  /* In-place Settings Overlay (never opens a new tab) */
  .settings-view {
    flex: 1; overflow-y: auto; padding: 14px;
    background: #050507; direction: ltr; text-align: left;
    display: flex; flex-direction: column; gap: 10px;
  }
  .settings-view[hidden] { display: none; }
  .s-card {
    background: #0b0c10; border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 10px; padding: 11px 12px;
    display: flex; flex-direction: column; gap: 8px;
  }
  .s-ttl {
    font-size: 10.5px; font-weight: 700; text-transform: uppercase;
    letter-spacing: .6px; color: #cfd4e2; display: flex; justify-content: space-between; align-items: center;
  }
  .s-lbl { font-size: 10.5px; color: #8b8f9f; margin-bottom: 3px; display: block; }
  .s-inp, .s-sel {
    width: 100%; padding: 7px 9px; background: #050507; color: #f3f4f8;
    border: 1px solid rgba(255, 255, 255, 0.09); border-radius: 7px;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 11.5px;
  }
  .s-sel { font-family: inherit; font-size: 12px; }
  .s-inp:focus, .s-sel:focus { outline: none; border-color: #4f8cff; }
  .s-row { display: flex; gap: 6px; align-items: center; }
  .s-btn {
    padding: 7px 11px; border-radius: 7px; border: 1px solid rgba(255, 255, 255, 0.1);
    background: #10121a; color: #e2e6f0; font-size: 11.5px; font-weight: 600; cursor: pointer;
  }
  .s-btn:hover { border-color: rgba(255, 255, 255, 0.22); color: #fff; }
  .s-btn.pri { background: #4f8cff; color: #05070c; border: 0; font-weight: 700; }
  .s-msg { font-size: 11px; color: #8b8f9f; }
  .s-msg.ok { color: #5eead4; }
  .s-msg.bad { color: #fda4af; }
  .s-chk {
    display: flex; align-items: center; justify-content: space-between;
    font-size: 12px; color: #e4e7f0; padding-top: 6px;
    border-top: 1px solid rgba(255, 255, 255, 0.05); cursor: pointer;
  }

  main {
    flex: 1; overflow-y: auto; padding: 18px 20px 64px;
    font-size: var(--fs, 17px); line-height: 1.92;
    font-family: "Segoe UI", "Noto Sans Arabic", Tahoma, system-ui, sans-serif;
    direction: rtl; text-align: right; unicode-bidi: plaintext;
    background: #050507;
  }
  main[hidden] { display: none; }
  main::-webkit-scrollbar, .settings-view::-webkit-scrollbar { width: 8px; }
  main::-webkit-scrollbar-track, .settings-view::-webkit-scrollbar-track { background: #050507; }
  main::-webkit-scrollbar-thumb, .settings-view::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.12); border-radius: 999px; }

  h2.sec {
    margin: 22px 0 9px; font-size: .92em; font-weight: 700; color: #e5c07b;
    padding-bottom: 5px; border-bottom: 1px solid rgba(255, 255, 255, 0.07);
  }
  h2.sec:first-child { margin-top: 0; }
  p { margin: 0 0 12px; color: #e9ebf2; }
  ul { margin: 0 0 12px; padding-inline-start: 0; list-style: none; }
  li { margin-bottom: 6px; padding-inline-start: 16px; position: relative; color: #e9ebf2; }
  li::before { content: "•"; position: absolute; inset-inline-start: 2px; color: #4f8cff; }
  strong { color: #ffffff; }

  .ltr { unicode-bidi: isolate; direction: ltr; }
  code.m {
    unicode-bidi: isolate; direction: ltr; padding: 1px 6px; border-radius: 5px;
    background: #10131c; border: 1px solid rgba(255, 255, 255, 0.07);
    color: #93c5fd; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: .86em;
  }
  .mth {
    unicode-bidi: isolate; direction: ltr; white-space: nowrap;
    font-family: "Cambria Math", "Latin Modern Math", "Times New Roman", Georgia, serif;
    font-size: 1.03em; color: #f4f6fb;
  }
  .mth .v { font-style: italic; }
  pre.s {
    direction: ltr; text-align: left; unicode-bidi: isolate;
    margin: 0 0 12px; padding: 11px 13px; overflow-x: auto;
    background: #0a0b10; border: 1px solid rgba(255, 255, 255, 0.08); border-radius: 9px;
    color: #d4dae6; font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 13px; line-height: 1.6; white-space: pre;
  }

  .ex { margin-top: 24px; padding-top: 16px; border-top: 1px solid rgba(255, 255, 255, 0.08); direction: ltr; text-align: left; }
  .ex h2.sec { direction: ltr; text-align: left; }
  .ex .list { display: flex; flex-direction: column; gap: 12px; }
  .case {
    border: 1px solid rgba(255, 255, 255, 0.09); border-radius: 10px; overflow: hidden;
    background: #090a0f;
  }
  .case > .cap {
    display: flex; align-items: center; gap: 8px; padding: 7px 11px;
    background: #0f1118; border-bottom: 1px solid rgba(255, 255, 255, 0.07);
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 11.5px; color: #8c90a0;
  }
  .case > .cap b { color: #e5c07b; font-weight: 700; }
  .io { display: grid; grid-template-columns: 1fr; }
  .io.two { grid-template-columns: 1fr 1fr; }
  .io > .col { min-width: 0; border-top: 1px solid rgba(255, 255, 255, 0.06); }
  .io.two > .col + .col { border-inline-start: 1px solid rgba(255, 255, 255, 0.06); }
  .io .lbl {
    display: flex; align-items: center; gap: 6px; padding: 6px 10px 2px;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 10.5px; color: #75798a;
    text-transform: uppercase; letter-spacing: .5px;
  }
  .io .lbl button {
    margin-inline-start: auto; background: none; border: 0; color: #75798a; cursor: pointer;
    font-size: 12px; padding: 0 3px; line-height: 1;
  }
  .io .lbl button:hover { color: #93c5fd; }
  .io pre {
    direction: ltr; text-align: left; unicode-bidi: isolate; margin: 0; padding: 4px 10px 10px;
    overflow-x: auto; color: #dde3ee; background: none;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 13px; line-height: 1.6; white-space: pre;
  }

  .state {
    direction: ltr; text-align: center;
    padding: 44px 12px; color: #8c90a0; font-size: 13.5px;
  }
  .state b { display: block; color: #f4f4f6; font-size: 14.5px; margin-bottom: 6px; }
  .act {
    margin: 12px 4px 0; padding: 7px 15px;
    background: #4f8cff; color: #05070c; border: 0; border-radius: 7px;
    font-size: 12px; font-weight: 700; cursor: pointer;
  }
  .act:hover { opacity: .92; }
  .act.alt {
    background: #11131b; color: #e7eaf2; border: 1px solid rgba(255, 255, 255, 0.12);
  }
  .err {
    direction: ltr; text-align: left;
    border: 1px solid rgba(244, 63, 94, 0.35); background: rgba(244, 63, 94, 0.08);
    border-radius: 9px; padding: 12px 14px; color: #fecdd3; font-size: 13px; line-height: 1.6;
  }
  .cursor {
    display: inline-block; width: 7px; height: 1em; background: #e5c07b;
    vertical-align: -2px; animation: bl 1s steps(2) infinite; border-radius: 2px;
  }
  @keyframes bl { 50% { opacity: 0 } }
  footer {
    padding: 7px 12px; border-top: 1px solid rgba(255, 255, 255, 0.07);
    background: #08090d; font-size: 10.5px; color: #707485;
    display: flex; align-items: center; gap: 10px; direction: ltr;
  }
  footer .sig { margin-inline-start: auto; color: #e5c07b; font-weight: 700; letter-spacing: .3px; opacity: .85; }
  footer kbd {
    background: #10121a; border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 4px; padding: 1px 5px; font-family: ui-monospace, monospace; color: #c5cad8;
  }
  `

  const host = document.createElement('div')
  host.id = 'cp-translate-root'
  const shadow = host.attachShadow({ mode: 'open' })
  const style = document.createElement('style')
  style.textContent = STYLES
  shadow.append(style)

  const fab = document.createElement('button')
  fab.className = 'fab'
  fab.innerHTML = `<img src="${ICON_URL}" alt="" /><span>Translate</span><span class="tag">EL-PRINCE</span>`

  const wrap = document.createElement('div')
  wrap.className = 'wrap'
  wrap.hidden = true
  wrap.innerHTML = `
    <div class="grip"></div>
    <header>
      <img class="logo" src="${ICON_URL}" alt="" />
      <div class="brand">
        <div class="brand-row"><b>CP Translate</b><span class="prince">EL-PRINCE</span></div>
        <span data-meta>Ready</span>
      </div>
      <button class="ico stop" data-a="stop" title="Stop" hidden>■</button>
      <button class="ico" data-a="push" title="Push page">⇥</button>
      <button class="ico" data-a="minus" title="Font -">A-</button>
      <button class="ico" data-a="plus" title="Font +">A+</button>
      <button class="ico" data-a="copy" title="Copy">⧉</button>
      <button class="ico" data-a="again" title="Retranslate">↻</button>
      <button class="ico" data-a="settings" title="Settings">⚙</button>
      <button class="ico" data-a="close" title="Close">✕</button>
    </header>
    <div class="toolbar">
      <span class="lbl">Style:</span>
      <button class="pill" data-style="msa">MSA</button>
      <button class="pill" data-style="eg">Egyptian</button>
      <button class="pill" data-style="brief">Concise</button>
    </div>
    <main></main>
    <section class="settings-view" hidden></section>
    <footer>
      <span><kbd>Alt</kbd>+<kbd>T</kbd> Panel</span>
      <span><kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>T</kbd> Translate</span>
      <span class="sig">El-Prince Labs</span>
    </footer>
  `
  shadow.append(fab, wrap)

  const el = {
    main: wrap.querySelector('main'),
    settingsView: wrap.querySelector('.settings-view'),
    meta: wrap.querySelector('[data-meta]'),
    grip: wrap.querySelector('.grip'),
    pushBtn: wrap.querySelector('[data-a="push"]'),
    settingsBtn: wrap.querySelector('[data-a="settings"]'),
    stopBtn: wrap.querySelector('[data-a="stop"]'),
    styleBtns: [...wrap.querySelectorAll('[data-style]')],
  }

  const state = {
    problem: null,
    text: '',
    status: 'idle',
    error: null,
    fontSize: 17,
    width: 460,
    push: true,
    style: 'msa',
    settingsOpen: false,
    port: null,
    provider: '',
    providerUrl: '',
  }

  const mount = () => {
    if (!document.getElementById('cp-translate-root')) document.documentElement.append(host)
  }
  mount()

  function syncStylePills() {
    el.styleBtns.forEach((b) => b.setAttribute('data-on', b.dataset.style === state.style ? '1' : '0'))
  }

  chrome.storage.local.get('settings').then(({ settings }) => {
    if (settings?.fontSize) setFont(settings.fontSize, false)
    if (settings?.panelWidth) setWidth(settings.panelWidth)
    if (typeof settings?.pushPage === 'boolean') state.push = settings.pushPage
    if (settings?.style) state.style = settings.style
    el.pushBtn.setAttribute('data-on', state.push ? '1' : '0')
    syncStylePills()
  })

  function setFont(px, saveFlag = true) {
    state.fontSize = Math.min(24, Math.max(13, px))
    wrap.style.setProperty('--fs', `${state.fontSize}px`)
    if (saveFlag) persist({ fontSize: state.fontSize })
  }

  function setWidth(px) {
    state.width = Math.min(Math.round(window.innerWidth * 0.9), Math.max(330, px))
    wrap.style.setProperty('--w', `${state.width}px`)
    if (!wrap.hidden) applyPush()
  }

  async function persist(patch) {
    const { settings = {} } = await chrome.storage.local.get('settings')
    await chrome.storage.local.set({ settings: { ...settings, ...patch } })
  }

  /* ---------- In-place Settings View (Zero New Tabs) ---------- */
  async function renderInlineSettings() {
    const res = await chrome.runtime.sendMessage({ type: 'cpt:get-settings-state' }).catch(() => null)
    if (!res?.ok) return
    const { settings, providers } = res
    const activeId = settings.provider || 'gemini'
    const activeP = providers.find((p) => p.id === activeId) || providers[0]

    el.settingsView.innerHTML = `
      <div class="s-card">
        <div class="s-ttl"><span>Quick Connect</span><button class="s-btn" data-s="back">← Back</button></div>
        <div>
          <label class="s-lbl">Paste Key</label>
          <input class="s-inp" data-si="smartkey" type="password" placeholder="API key..." />
        </div>
        <div>
          <label class="s-lbl">Base URL</label>
          <input class="s-inp" data-si="smartbase" placeholder="Optional (custom / localhost)" />
        </div>
        <button class="s-btn pri" data-s="smartgo">Connect</button>
        <div class="s-msg" data-sm="smart"></div>
      </div>

      <div class="s-card">
        <div class="s-ttl"><span>Provider</span></div>
        <div>
          <label class="s-lbl">Active Provider</label>
          <select class="s-sel" data-si="provider">
            ${providers.map((p) => `<option value="${p.id}"${p.id === activeId ? ' selected' : ''}>${p.label}${p.ready ? ' ●' : ''}</option>`).join('')}
          </select>
        </div>
        <div>
          <label class="s-lbl">API Key</label>
          <input class="s-inp" data-si="key" type="password" value="${esc(settings.keys?.[activeId] || '')}" placeholder="Paste key..." />
        </div>
        ${
          activeP?.editableBaseUrl
            ? `<div><label class="s-lbl">Base URL</label><input class="s-inp" data-si="base" value="${esc(settings.baseUrls?.[activeId] || '')}" placeholder="https://api.example.com/v1" /></div>`
            : ''
        }
        <div>
          <label class="s-lbl">Model</label>
          <div class="s-row">
            <input class="s-inp" data-si="model" value="${esc(settings.models?.[activeId] || activeP?.defaultModel || '')}" placeholder="Auto" />
            <button class="s-btn" data-s="test">Test</button>
          </div>
        </div>
        <div class="s-msg" data-sm="test"></div>
      </div>

      <div class="s-card">
        <div class="s-ttl"><span>Preferences</span></div>
        <label class="s-chk"><span>Auto Failover</span><input type="checkbox" data-sc="autoFailover" ${settings.autoFailover !== false ? 'checked' : ''} /></label>
        <label class="s-chk"><span>Auto Translate</span><input type="checkbox" data-sc="autoTranslate" ${settings.autoTranslate ? 'checked' : ''} /></label>
        <label class="s-chk"><span>Push Page</span><input type="checkbox" data-sc="pushPage" ${settings.pushPage !== false ? 'checked' : ''} /></label>
      </div>
    `
  }

  async function toggleSettings() {
    if (state.settingsOpen) {
      state.settingsOpen = false
      el.settingsView.hidden = true
      el.main.hidden = false
      el.settingsBtn.setAttribute('data-on', '0')
      return
    }
    // First try opening the native Chrome extension popup in-place
    const res = await chrome.runtime.sendMessage({ type: 'cpt:open-settings' }).catch(() => ({ ok: false }))
    if (res?.ok) return

    // Fallback: open sleek in-panel Settings right where you stand (never opens a new tab)
    state.settingsOpen = true
    el.main.hidden = true
    el.settingsView.hidden = false
    el.settingsBtn.setAttribute('data-on', '1')
    await renderInlineSettings()
  }

  el.settingsView.addEventListener('change', async (e) => {
    const t = e.target
    if (t.matches('[data-si="provider"]')) {
      await chrome.runtime.sendMessage({ type: 'cpt:save-settings', patch: { provider: t.value } })
      await renderInlineSettings()
      return
    }
    const prov = el.settingsView.querySelector('[data-si="provider"]')?.value || 'gemini'
    if (t.matches('[data-si="key"]')) {
      await chrome.runtime.sendMessage({ type: 'cpt:save-settings', patch: { keys: { [prov]: t.value.trim() } } })
    } else if (t.matches('[data-si="model"]')) {
      await chrome.runtime.sendMessage({ type: 'cpt:save-settings', patch: { models: { [prov]: t.value.trim() } } })
    } else if (t.matches('[data-si="base"]')) {
      await chrome.runtime.sendMessage({ type: 'cpt:save-settings', patch: { baseUrls: { [prov]: t.value.trim() } } })
    } else if (t.matches('[data-sc]')) {
      const k = t.dataset.sc
      await chrome.runtime.sendMessage({ type: 'cpt:save-settings', patch: { [k]: t.checked } })
      if (k === 'pushPage') {
        state.push = t.checked
        el.pushBtn.setAttribute('data-on', state.push ? '1' : '0')
        state.push ? applyPush() : clearPush()
      }
    }
  })

  el.settingsView.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-s]')
    if (!btn) return
    const act = btn.dataset.s
    if (act === 'back') return toggleSettings()

    if (act === 'smartgo') {
      const key = el.settingsView.querySelector('[data-si="smartkey"]')?.value?.trim() || ''
      const baseUrl = el.settingsView.querySelector('[data-si="smartbase"]')?.value?.trim() || ''
      const msgEl = el.settingsView.querySelector('[data-sm="smart"]')
      msgEl.className = 's-msg'
      msgEl.textContent = 'Verifying...'
      const res = await chrome.runtime.sendMessage({ type: 'cpt:smart-key', key, baseUrl })
      if (res?.ok) {
        await renderInlineSettings()
        const m2 = el.settingsView.querySelector('[data-sm="smart"]')
        if (m2) {
          m2.className = 's-msg ok'
          m2.textContent = `Connected · ${res.label} (${res.model})`
        }
      } else {
        msgEl.className = 's-msg bad'
        msgEl.textContent = res?.message || 'Verification failed.'
      }
    } else if (act === 'test') {
      const prov = el.settingsView.querySelector('[data-si="provider"]')?.value || 'gemini'
      const key = el.settingsView.querySelector('[data-si="key"]')?.value?.trim() || ''
      const model = el.settingsView.querySelector('[data-si="model"]')?.value?.trim() || ''
      const base = el.settingsView.querySelector('[data-si="base"]')?.value?.trim() || ''
      await chrome.runtime.sendMessage({
        type: 'cpt:save-settings',
        patch: {
          keys: { [prov]: key },
          models: { [prov]: model },
          ...(base ? { baseUrls: { [prov]: base } } : {}),
        },
      })
      const msgEl = el.settingsView.querySelector('[data-sm="test"]')
      msgEl.className = 's-msg'
      msgEl.textContent = 'Testing...'
      const res = await chrome.runtime.sendMessage({
        type: 'cpt:test-key',
        provider: prov,
        key,
        model,
        baseUrls: base ? { [prov]: base } : {},
      })
      msgEl.className = res?.ok ? 's-msg ok' : 's-msg bad'
      msgEl.textContent = res?.ok ? `Connected · ${res.model}` : res?.message || 'Test failed.'
    }
  })

  const root = document.documentElement
  let savedRoot = null

  function applyPush() {
    if (!state.push || wrap.hidden) return clearPush()
    if (!savedRoot) {
      savedRoot = {
        marginRight: root.style.getPropertyValue('margin-right'),
        marginRightPriority: root.style.getPropertyPriority('margin-right'),
        transition: root.style.getPropertyValue('transition'),
        maxWidth: root.style.getPropertyValue('max-width'),
      }
    }
    root.style.setProperty('margin-right', `${state.width}px`, 'important')
    root.style.setProperty('max-width', `calc(100% - ${state.width}px)`, 'important')
    root.style.setProperty('transition', 'margin-right .18s ease')
  }

  function clearPush() {
    if (!savedRoot) return
    root.style.removeProperty('margin-right')
    root.style.removeProperty('max-width')
    root.style.removeProperty('transition')
    if (savedRoot.marginRight) {
      root.style.setProperty('margin-right', savedRoot.marginRight, savedRoot.marginRightPriority)
    }
    if (savedRoot.maxWidth) root.style.setProperty('max-width', savedRoot.maxWidth)
    if (savedRoot.transition) root.style.setProperty('transition', savedRoot.transition)
    savedRoot = null
  }

  window.addEventListener('beforeunload', clearPush)

  const esc = (s) => String(s || '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])

  const TEX_SYM = {
    le: '≤', leq: '≤', leqslant: '≤', ge: '≥', geq: '≥', geqslant: '≥',
    ne: '≠', neq: '≠', approx: '≈', sim: '∼', simeq: '≃', cong: '≅', equiv: '≡',
    ll: '≪', gg: '≫', propto: '∝',
    times: '×', cdot: '·', cdots: '⋯', ldots: '…', dots: '…', vdots: '⋮', ddots: '⋱',
    div: '÷', pm: '±', mp: '∓', ast: '∗', star: '⋆', circ: '∘', bullet: '∙',
    infty: '∞', partial: '∂', nabla: '∇', sum: '∑', prod: '∏', int: '∫',
    sqrt: '√', angle: '∠', perp: '⊥', parallel: '∥', degree: '°',
    in: '∈', notin: '∉', ni: '∋', subset: '⊂', subseteq: '⊆', supset: '⊃', supseteq: '⊇',
    cup: '∪', cap: '∩', setminus: '\\', emptyset: '∅', varnothing: '∅',
    forall: '∀', exists: '∃', nexists: '∄', neg: '¬', lnot: '¬',
    land: '∧', wedge: '∧', lor: '∨', vee: '∨', oplus: '⊕', otimes: '⊗', bigoplus: '⊕',
    to: '→', rightarrow: '→', longrightarrow: '⟶', Rightarrow: '⇒', implies: '⇒',
    leftarrow: '←', Leftarrow: '⇐', leftrightarrow: '↔', Leftrightarrow: '⇔', iff: '⇔',
    mapsto: '↦', uparrow: '↑', downarrow: '↓',
    lfloor: '⌊', rfloor: '⌋', lceil: '⌈', rceil: '⌉', langle: '⟨', rangle: '⟩',
    vert: '|', Vert: '‖', mid: '|', bmod: 'mod', pmod: 'mod', mod: 'mod',
    alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ε', varepsilon: 'ε',
    zeta: 'ζ', eta: 'η', theta: 'θ', iota: 'ι', kappa: 'κ', lambda: 'λ', mu: 'μ',
    nu: 'ν', xi: 'ξ', pi: 'π', rho: 'ρ', sigma: 'σ', tau: 'τ', upsilon: 'υ',
    phi: 'φ', varphi: 'φ', chi: 'χ', psi: 'ψ', omega: 'ω',
    Gamma: 'Γ', Delta: 'Δ', Theta: 'Θ', Lambda: 'Λ', Xi: 'Ξ', Pi: 'Π',
    Sigma: 'Σ', Phi: 'Φ', Psi: 'Ψ', Omega: 'Ω',
  }

  const SUP = {
    0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹',
    '+': '⁺', '-': '⁻', '−': '⁻', '=': '⁼', '(': '⁽', ')': '⁾',
    a: 'ᵃ', b: 'ᵇ', c: 'ᶜ', d: 'ᵈ', e: 'ᵉ', f: 'ᶠ', g: 'ᵍ', h: 'ʰ', i: 'ⁱ', j: 'ʲ',
    k: 'ᵏ', l: 'ˡ', m: 'ᵐ', n: 'ⁿ', o: 'ᵒ', p: 'ᵖ', r: 'ʳ', s: 'ˢ', t: 'ᵗ', u: 'ᵘ',
    v: 'ᵛ', w: 'ʷ', x: 'ˣ', y: 'ʸ', z: 'ᶻ',
  }

  const SUB = {
    0: '₀', 1: '₁', 2: '₂', 3: '₃', 4: '₄', 5: '₅', 6: '₆', 7: '₇', 8: '₈', 9: '₉',
    '+': '₊', '-': '₋', '−': '₋', '=': '₌', '(': '₍', ')': '₎',
    a: 'ₐ', e: 'ₑ', h: 'ₕ', i: 'ᵢ', j: 'ⱼ', k: 'ₖ', l: 'ₗ', m: 'ₘ', n: 'ₙ', o: 'ₒ',
    p: 'ₚ', r: 'ᵣ', s: 'ₛ', t: 'ₜ', u: 'ᵤ', v: 'ᵥ', x: 'ₓ',
  }

  function toScript(body, map) {
    let out = ''
    for (const ch of body) {
      if (!map[ch]) return null
      out += map[ch]
    }
    return out
  }

  function texScripts(s) {
    return s.replace(/([\^_])\{([^{}]*)\}|([\^_])([A-Za-z0-9])/g, (_m, op1, braced, op2, single) => {
      const op = op1 || op2
      const body = op1 ? braced : single
      const conv = toScript(body, op === '^' ? SUP : SUB)
      if (conv) return conv
      return body.length > 1 ? `${op}(${body})` : `${op}${body}`
    })
  }

  function texFrac(s) {
    let prev
    do {
      prev = s
      s = s.replace(/\\[dt]?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, (_m, a, b) => {
        const wrapVal = (x) => (/^[\w.]+$/.test(x.trim()) ? x.trim() : `(${x.trim()})`)
        return `${wrapVal(a)}/${wrapVal(b)}`
      })
    } while (s !== prev)
    return s
  }

  function texToUnicode(tex) {
    let s = String(tex)
    s = s.replace(/\\([{}%$&#_])/g, (_m, c) => `\u0001${c.charCodeAt(0)}\u0002`)
    s = s.replace(/\\(?:left|right|big|Big|bigg|Bigg)\b\.?/g, '')
    s = s.replace(/\\[,;:!>]/g, '')
    s = s.replace(/\\q?quad\b/g, ' ')
    s = s.replace(/\\\\/g, ' ')
    s = s.replace(
      /\\(?:text|textrm|textbf|textit|mathrm|mathbf|mathit|mathbb|mathcal|mathsf|mathtt|operatorname|bm|rm|it|tt|bf)\s*\{([^{}]*)\}/g,
      '$1',
    )
    s = texFrac(s)
    s = s.replace(/\\overline\s*\{([^{}]*)\}/g, '$1')
    s = s.replace(/\\sqrt\s*\{([^{}]*)\}/g, '√($1)')
    s = s.replace(/\\([a-zA-Z]+)/g, (_m, name) => (name in TEX_SYM ? TEX_SYM[name] : name))
    s = texScripts(s)
    s = s.replace(/[{}]/g, '')
    s = s.replace(/\u0001(\d+)\u0002/g, (_m, code) => String.fromCharCode(Number(code)))
    s = s.replace(/\s+/g, ' ')
    s = s.replace(/\s*·\s*/g, '·')
    s = s.replace(/([⌊⌈⟨(])\s+/g, '$1').replace(/\s+([⌋⌉⟩),;])/g, '$1')
    return s.trim()
  }

  function texStray(s) {
    if (!/\\[a-zA-Z]/.test(s)) return s
    return s.replace(/\\([a-zA-Z]+)/g, (m, name) => (name in TEX_SYM ? TEX_SYM[name] : m))
  }

  const LTR_RUN =
    /[A-Za-z0-9][A-Za-z0-9 _^~*/+\-=<>≤≥≠≈·×÷%.,:;'"|!?()[\]{}]*[A-Za-z0-9)\]}]|[A-Za-z0-9]/g

  function plain(s) {
    let out = ''
    let last = 0
    let m
    LTR_RUN.lastIndex = 0
    while ((m = LTR_RUN.exec(s))) {
      out += esc(s.slice(last, m.index))
      out += `<span class="ltr">${esc(m[0])}</span>`
      last = LTR_RUN.lastIndex
    }
    out += esc(s.slice(last))
    return out
  }

  const codeSpan = (x) => `<code class="m" dir="ltr">${esc(x)}</code>`

  function mathSpan(tex) {
    const txt = esc(texToUnicode(tex))
    const styled = txt.replace(/(^|[^A-Za-z&;])([A-Za-z])(?![A-Za-z])/g, (_m, pre, ch) => `${pre}<i class="v">${ch}</i>`)
    return `<span class="mth" dir="ltr">${styled}</span>`
  }

  function inline(raw) {
    const re = /`([^`]+)`|\$\$([^$]+?)\$\$|\$([^$]+?)\$|\*\*([^*]+?)\*\*/g
    const out = []
    let last = 0
    let m
    while ((m = re.exec(raw))) {
      out.push(plain(texStray(raw.slice(last, m.index))))
      if (m[1] !== undefined) out.push(codeSpan(m[1]))
      else if (m[2] !== undefined) out.push(mathSpan(m[2]))
      else if (m[3] !== undefined) out.push(mathSpan(m[3]))
      else out.push(`<strong>${plain(texStray(m[4]))}</strong>`)
      last = re.lastIndex
    }
    out.push(plain(texStray(raw.slice(last))))
    return out.join('')
  }

  function render(md) {
    const lines = md.split('\n')
    const html = []
    let inList = false
    let inCode = false
    let codeBuf = []

    const closeList = () => {
      if (inList) {
        html.push('</ul>')
        inList = false
      }
    }

    for (const raw of lines) {
      const line = raw.replace(/\s+$/, '')

      if (/^\s*```/.test(line)) {
        if (inCode) {
          html.push(`<pre class="s">${esc(codeBuf.join('\n'))}</pre>`)
          codeBuf = []
          inCode = false
        } else {
          closeList()
          inCode = true
        }
        continue
      }
      if (inCode) {
        codeBuf.push(raw)
        continue
      }
      if (!line.trim()) {
        closeList()
        continue
      }

      const h = line.match(/^#{1,4}\s+(.*)$/)
      if (h) {
        closeList()
        html.push(`<h2 class="sec">${inline(h[1])}</h2>`)
        continue
      }

      if (/^\s*([-*•]|\d+[.)])\s+/.test(line)) {
        if (!inList) {
          html.push('<ul>')
          inList = true
        }
        html.push(`<li>${inline(line.replace(/^\s*([-*•]|\d+[.)])\s+/, ''))}</li>`)
        continue
      }

      closeList()
      html.push(`<p>${inline(line)}</p>`)
    }

    if (inCode && codeBuf.length) html.push(`<pre class="s">${esc(codeBuf.join('\n'))}</pre>`)
    closeList()
    return html.join('')
  }

  function samplesHtml() {
    const p = state.problem
    if (!p || p.samplesInBody) return ''
    const list = (p.samples || []).filter((s) => (s.input || '').trim() || (s.output || '').trim())
    if (!list.length) return ''

    const cases = list
      .map((s, i) => {
        const hasOut = !!(s.output || '').trim()
        const col = (k, label, text) => `
          <div class="col">
            <div class="lbl">${label}
              <button data-a="cps" data-i="${i}" data-k="${k}" title="Copy">⧉</button>
            </div>
            <pre dir="ltr">${esc(text)}</pre>
          </div>`
        return `
        <div class="case">
          <div class="cap"><b>Sample ${i + 1}</b></div>
          <div class="io${hasOut ? ' two' : ''}">
            ${col('input', 'Input', s.input || '')}
            ${hasOut ? col('output', 'Output', s.output) : ''}
          </div>
        </div>`
      })
      .join('')

    return `<section class="ex"><h2 class="sec">Samples</h2><div class="list">${cases}</div></section>`
  }

  let rafPending = false
  function scheduleDraw(scrollBottom = false) {
    if (rafPending) return
    rafPending = true
    requestAnimationFrame(() => {
      rafPending = false
      draw()
      if (scrollBottom) el.main.scrollTop = el.main.scrollHeight
    })
  }

  function draw() {
    el.stopBtn.hidden = state.status !== 'loading'

    if (state.status === 'error') {
      const code = state.error?.code
      let action = '<div class="state"><button class="act" data-a="again">Retry</button></div>'
      if (code === 'nokey' || code === 'key') {
        action = '<div class="state"><button class="act" data-a="settings">Open Settings</button></div>'
      } else if (code === 'blocked') {
        action = `<div class="state">
          <button class="act" data-a="unblock">Open Provider</button>
          <button class="act alt" data-a="again">Retry</button></div>`
      }
      el.main.innerHTML = `<div class="err"><b>Translation Failed</b><br>${esc(state.error?.message || '')}</div>${action}`
      return
    }
    if (state.status === 'idle' && !state.text) {
      el.main.innerHTML = `<div class="state"><b>Ready</b><button class="act" data-a="go">Translate</button></div>`
      return
    }
    if (state.status === 'loading' && !state.text) {
      el.main.innerHTML = '<div class="state"><b>Translating…</b></div>'
      return
    }
    el.main.innerHTML =
      render(state.text) +
      (state.status === 'loading' ? '<span class="cursor"></span>' : '') +
      (state.status === 'done' ? samplesHtml() : '')
  }

  function translate(force = false) {
    if (state.settingsOpen) {
      state.settingsOpen = false
      el.settingsView.hidden = true
      el.main.hidden = false
      el.settingsBtn.setAttribute('data-on', '0')
    }
    const problem = window.__CPT__?.extract()
    if (!problem) {
      state.status = 'error'
      state.error = { code: 'noproblem', message: 'No problem detected on this page.' }
      draw()
      return
    }

    state.problem = problem
    state.text = ''
    state.status = 'loading'
    state.error = null
    el.meta.textContent = 'Reading…'
    draw()

    try {
      state.port?.disconnect()
    } catch {}

    const port = chrome.runtime.connect({ name: 'cpt-translate' })
    state.port = port

    port.onMessage.addListener((msg) => {
      if (msg.type === 'reset') {
        state.text = ''
        draw()
      } else if (msg.type === 'meta') {
        state.provider = msg.provider
        state.providerUrl = msg.providerUrl || ''
        const provName = msg.label || msg.provider
        el.meta.textContent = `${provName} · ${msg.model}${msg.cached ? ' · Cached' : ''}${
          msg.switched ? ' · Failover' : ''
        }`
      } else if (msg.type === 'delta') {
        state.text += msg.text
        scheduleDraw(true)
      } else if (msg.type === 'done') {
        state.text = msg.text
        state.status = 'done'
        draw()
      } else if (msg.type === 'error') {
        state.status = 'error'
        state.error = msg
        draw()
      } else if (msg.type === 'aborted') {
        state.status = state.text ? 'done' : 'idle'
        draw()
      }
    })

    port.postMessage({ type: 'translate', problem, force, style: state.style, url: location.href })
  }

  function open(andTranslate) {
    wrap.hidden = false
    fab.style.display = 'none'
    applyPush()
    if (andTranslate && state.status !== 'loading') translate(false)
    else draw()
  }

  function close() {
    wrap.hidden = true
    fab.style.display = ''
    clearPush()
    try {
      state.port?.postMessage({ type: 'cancel' })
    } catch {}
  }

  fab.addEventListener('click', () => open(true))

  shadow.addEventListener('click', (e) => {
    const styleBtn = e.target.closest('[data-style]')
    if (styleBtn) {
      const nextStyle = styleBtn.dataset.style
      if (nextStyle && nextStyle !== state.style) {
        state.style = nextStyle
        syncStylePills()
        persist({ style: nextStyle })
        if (!wrap.hidden) translate(false)
      }
      return
    }

    const btn = e.target.closest('[data-a]')
    if (!btn) return
    const a = btn.dataset.a
    if (a === 'close') close()
    else if (a === 'stop') {
      try {
        state.port?.postMessage({ type: 'cancel' })
      } catch {}
    } else if (a === 'push') {
      state.push = !state.push
      el.pushBtn.setAttribute('data-on', state.push ? '1' : '0')
      persist({ pushPage: state.push })
      state.push ? applyPush() : clearPush()
    } else if (a === 'plus') {
      setFont(state.fontSize + 1)
      draw()
    } else if (a === 'minus') {
      setFont(state.fontSize - 1)
      draw()
    } else if (a === 'again' || a === 'go') {
      translate(a === 'again')
    } else if (a === 'unblock') {
      const url = state.providerUrl || state.error?.providerUrl
      if (url) window.open(url, '_blank', 'noopener')
    } else if (a === 'settings') {
      toggleSettings()
    } else if (a === 'cps') {
      const s = state.problem?.samples?.[Number(btn.dataset.i)]
      const txt = s?.[btn.dataset.k] || ''
      if (!txt) return
      navigator.clipboard.writeText(txt).then(() => {
        btn.textContent = '✓'
        setTimeout(() => (btn.textContent = '⧉'), 1200)
      })
    } else if (a === 'copy' && state.text) {
      const pretty = state.text
        .replace(/\$\$([^$]+?)\$\$|\$([^$]+?)\$/g, (_m, a2, b2) => texToUnicode(a2 ?? b2))
        .replace(/^(.*)$/gm, (line) => (/^\s*```/.test(line) ? line : texStray(line)))
      navigator.clipboard.writeText(pretty).then(() => {
        const prev = el.meta.textContent
        el.meta.textContent = 'Copied ✓'
        setTimeout(() => (el.meta.textContent = prev), 1400)
      })
    }
  })

  el.grip.addEventListener('mousedown', (e) => {
    e.preventDefault()
    const move = (ev) => setWidth(window.innerWidth - ev.clientX)
    const up = () => {
      document.removeEventListener('mousemove', move)
      document.removeEventListener('mouseup', up)
      persist({ panelWidth: state.width })
    }
    document.addEventListener('mousemove', move)
    document.addEventListener('mouseup', up)
  })

  window.addEventListener('resize', () => setWidth(state.width))

  chrome.runtime.onMessage.addListener((msg) => {
    if (msg?.type === 'cpt:toggle-panel') wrap.hidden ? open(false) : close()
    if (msg?.type === 'cpt:translate-now') open(true)
  })

  let lastUrl = location.href
  const onUrlChange = () => {
    if (location.href === lastUrl) return
    lastUrl = location.href
    state.text = ''
    state.problem = null
    state.status = 'idle'
    state.error = null
    el.meta.textContent = 'Ready'
    mount()
    if (!wrap.hidden) {
      applyPush()
      chrome.storage.local.get('settings').then(({ settings }) => {
        if (settings?.autoTranslate) translate(false)
        else draw()
      })
    }
  }
  setInterval(onUrlChange, 800)
  window.addEventListener('popstate', onUrlChange)

  chrome.storage.local.get('settings').then(({ settings }) => {
    if (settings?.autoTranslate && window.__CPT__?.extract()) open(true)
  })
})()

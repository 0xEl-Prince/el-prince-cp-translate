/* استخراج نص المسألة بدقة عالية مع الحفاظ على الرياضيات والأسس والفهارس والأمثلة — ElPrince CP Translate v2.0 */
;(() => {
  const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'SVG', 'BUTTON', 'IFRAME', 'TEMPLATE'])

  /** استخراج النص من <pre> مع الحفاظ على فواصل الأسطر حتى لو كانت العقدة مستنسخة خارج DOM */
  function preText(el) {
    if (!el) return ''
    const out = []
    const walkPre = (node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        out.push(node.nodeValue || '')
        return
      }
      if (node.nodeType !== Node.ELEMENT_NODE) return
      const tag = node.tagName
      if (tag === 'BR') {
        out.push('\n')
        return
      }
      const isLineBlock = tag === 'DIV' || tag === 'P' || node.classList?.contains('test-example-line')
      if (isLineBlock && out.length && !out[out.length - 1].endsWith('\n')) {
        out.push('\n')
      }
      node.childNodes.forEach(walkPre)
      if (isLineBlock && out.length && !out[out.length - 1].endsWith('\n')) {
        out.push('\n')
      }
    }
    walkPre(el)
    return out
      .join('')
      .replace(/\r\n?/g, '\n')
      .replace(/^\n+|\n+$/g, '')
  }

  /** استخراج صيغة TeX من MathJax v2 أو MathJax v3 أو KaTeX */
  function texFrom(el) {
    // MathJax v2: <script type="math/tex">TeX</script>
    if (el.tagName === 'SCRIPT' && /math\/tex/i.test(el.getAttribute('type') || '')) {
      const tex = (el.textContent || '').trim()
      return tex ? `$${tex}$` : ''
    }
    // KaTeX: <span class="katex">…<annotation encoding="application/x-tex">TeX</annotation></span>
    if (el.classList?.contains('katex')) {
      const ann = el.querySelector('annotation[encoding="application/x-tex"]')
      const raw = (ann ? ann.textContent : el.textContent || '').trim()
      return raw ? `$${raw}$` : ''
    }
    // MathJax v3: <mjx-container> قد يحتوي على annotation أو data-tex أو mjx-assistive-mml
    if (el.tagName === 'MJX-CONTAINER') {
      const ann = el.querySelector('annotation[encoding="application/x-tex"], annotation')
      if (ann?.textContent?.trim()) return `$${ann.textContent.trim()}$`
      const dataTex = el.getAttribute('data-tex') || el.getAttribute('aria-label')
      if (dataTex?.trim()) return `$${dataTex.trim()}$`
      const mml = el.querySelector('mjx-assistive-mml')
      if (mml?.textContent?.trim()) return `$${mml.textContent.replace(/\s+/g, ' ').trim()}$`
      return ''
    }
    return null
  }

  /** MathJax v2 فقط (لأن نصه الأصلي موجود في script[type=math/tex] المجاور) */
  function isMathJaxV2Preview(el) {
    const c = typeof el.className === 'string' ? el.className : ''
    return /\b(MathJax|MathJax_Preview|MathJax_Display|MJX_Assistive_MathML)\b/.test(c)
  }

  /** تحويل صيغة Codeforces الخام $$$...$$$ إلى $...$ */
  function normalizeCfDollars(str) {
    if (!str.includes('$$$')) return str
    return str.replace(/\$\$\$([\s\S]*?)\$\$\$/g, (_m, inner) => `$${inner.trim()}$`)
  }

  function toText(root) {
    const out = []

    const walk = (node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        const t = normalizeCfDollars(node.nodeValue || '').replace(/\s+/g, ' ')
        if (t.trim()) out.push(t)
        return
      }
      if (node.nodeType !== Node.ELEMENT_NODE) return

      const el = /** @type {HTMLElement} */ (node)
      const tag = el.tagName

      const tex = texFrom(el)
      if (tex !== null) {
        if (tex) out.push(` ${tex} `)
        return
      }
      if (isMathJaxV2Preview(el)) return
      if (SKIP_TAGS.has(tag)) return
      if (el.getAttribute?.('aria-hidden') === 'true') return

      if (tag === 'BR') {
        out.push('\n')
        return
      }
      if (tag === 'IMG') {
        const alt = (el.getAttribute('alt') || '').trim()
        out.push(alt ? `[صورة: ${alt}]` : '[صورة في المسألة — راجعها في الصفحة]')
        return
      }
      if (tag === 'PRE') {
        const code = preText(el)
        if (code) out.push(`\n\`\`\`\n${code}\n\`\`\`\n`)
        return
      }
      if (tag === 'CODE' && !el.closest('pre')) {
        const t = (el.textContent || '').trim()
        if (t) out.push(`\`${t}\``)
        return
      }
      // الحفاظ على الأسس والفهارس (حرج جدًا في LeetCode و AtCoder حتى لا تتحول 10^5 إلى 105!)
      if (tag === 'SUP') {
        const t = (el.textContent || '').replace(/\s+/g, '').trim()
        if (t) out.push(t.length > 1 ? `^{${t}}` : `^${t}`)
        return
      }
      if (tag === 'SUB') {
        const t = (el.textContent || '').replace(/\s+/g, '').trim()
        if (t) out.push(t.length > 1 ? `_{${t}}` : `_${t}`)
        return
      }
      if (tag === 'VAR') {
        const inner = []
        el.childNodes.forEach((child) => {
          if (child.nodeType === Node.TEXT_NODE) inner.push(child.nodeValue || '')
          else if (child.nodeType === Node.ELEMENT_NODE) {
            if (child.tagName === 'SUP') inner.push(`^${(child.textContent || '').trim()}`)
            else if (child.tagName === 'SUB') inner.push(`_${(child.textContent || '').trim()}`)
            else inner.push(child.textContent || '')
          }
        })
        const v = inner.join('').replace(/\s+/g, ' ').trim()
        if (v) out.push(`$${v}$`)
        return
      }
      if (tag === 'LI') {
        out.push('\n- ')
        el.childNodes.forEach(walk)
        return
      }
      if (/^H[1-6]$/.test(tag)) {
        const heading = (el.textContent || '').replace(/\s+/g, ' ').trim()
        if (heading) out.push(`\n\n## ${heading}\n`)
        return
      }
      if (tag === 'TR') {
        out.push('\n')
        const cells = [...el.children].map((c) => toText(c).replace(/\n+/g, ' ').trim())
        out.push(cells.join(' | '))
        return
      }

      const block = /^(P|DIV|SECTION|UL|OL|TABLE|BLOCKQUOTE|DL|DD|DT)$/.test(tag)
      if (block) out.push('\n')
      el.childNodes.forEach(walk)
      if (block) out.push('\n')
    }

    walk(root)

    return out
      .join('')
      .replace(/[ \t]+/g, ' ')
      .replace(/ ?\n ?/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim()
  }

  function detectSite() {
    const h = location.hostname
    if (/codeforces|codeforc\.es/.test(h)) return 'codeforces'
    if (/atcoder/.test(h)) return 'atcoder'
    if (/leetcode/.test(h)) return 'leetcode'
    if (/cses\.fi/.test(h)) return 'cses'
    if (/vjudge\.net/.test(h)) return 'vjudge'
    return 'generic'
  }

  function centeredChoice(nodes) {
    const list = [...nodes].filter((n) => n.offsetParent !== null)
    if (!list.length) return null
    const mid = window.scrollY + window.innerHeight / 2
    let best = list[0]
    let bestDist = Infinity
    for (const n of list) {
      const box = n.getBoundingClientRect()
      const top = box.top + window.scrollY
      const dist =
        top <= mid && mid <= top + box.height
          ? 0
          : Math.min(Math.abs(mid - top), Math.abs(mid - (top + box.height)))
      if (dist < bestDist) {
        bestDist = dist
        best = n
      }
    }
    return best
  }

  /* ---------- Codeforces ---------- */
  function sampleBlocksCF(root) {
    const tests = root.querySelectorAll('.sample-tests .sample-test')
    const blocks = []
    tests.forEach((test) => {
      const ins = [...test.querySelectorAll('.input pre')].map((p) => preText(p))
      const outs = [...test.querySelectorAll('.output pre')].map((p) => preText(p))
      for (let i = 0; i < Math.max(ins.length, outs.length); i++) {
        blocks.push({ input: ins[i] || '', output: outs[i] || '' })
      }
    })
    return blocks
  }

  function extractCodeforces() {
    const root = centeredChoice(document.querySelectorAll('.problem-statement'))
    if (!root) return null

    const clone = root.cloneNode(true)
    const header = clone.querySelector('.header')
    const title = header?.querySelector('.title')?.textContent?.trim() || ''
    const time =
      header?.querySelector('.time-limit')?.textContent?.replace(/time limit per test/i, '').trim() || ''
    const mem =
      header?.querySelector('.memory-limit')?.textContent?.replace(/memory limit per test/i, '').trim() || ''
    const inFile = header?.querySelector('.input-file')?.textContent?.replace(/^input/i, '').trim() || ''
    const outFile = header?.querySelector('.output-file')?.textContent?.replace(/^output/i, '').trim() || ''
    header?.remove()

    const samplesEl = clone.querySelector('.sample-tests')
    const samples = samplesEl ? sampleBlocksCF(root) : []
    samplesEl?.remove()

    const sections = []
    for (const child of [...clone.children]) {
      const cls = child.className || ''
      const secTitleEl = child.querySelector(':scope > .section-title')
      const secTitle = secTitleEl?.textContent?.trim() || ''
      if (secTitleEl) secTitleEl.remove()

      let heading = ''
      if (/input-specification/.test(cls)) heading = `## ${secTitle || 'Input'}`
      else if (/output-specification/.test(cls)) heading = `## ${secTitle || 'Output'}`
      else if (/^note\b/.test(cls)) heading = `## ${secTitle || 'Note'}`
      else if (secTitle) heading = `## ${secTitle}`

      const text = toText(child)
      if (text) sections.push(heading ? `${heading}\n${text}` : text)
    }

    const limitParts = [time && `الزمن: ${time}`, mem && `الذاكرة: ${mem}`]
    if (inFile && !/standard input/i.test(inFile)) limitParts.push(`الإدخال: ${inFile}`)
    if (outFile && !/standard output/i.test(outFile)) limitParts.push(`الإخراج: ${outFile}`)

    return {
      site: 'codeforces',
      title,
      limits: limitParts.filter(Boolean).join(' · '),
      body: sections.join('\n\n'),
      samples,
      samplesInBody: false,
    }
  }

  /* ---------- AtCoder ---------- */
  function extractAtCoder() {
    const stmt = document.querySelector('#task-statement')
    if (!stmt) return null
    const en = stmt.querySelector('span.lang-en')
    const scope = en || stmt.querySelector('span.lang-ja') || stmt
    const clone = scope.cloneNode(true)

    const rawSamples = []
    const isSample = (t) => /sample\s*(input|output)/i.test(t) || /入力例|出力例/.test(t)
    clone.querySelectorAll('section, .part').forEach((sec) => {
      const h3 = sec.querySelector(':scope > h3, :scope > section > h3')
      const head = h3?.textContent?.trim() || ''
      if (!head || !isSample(head)) return
      const pre = sec.querySelector('pre')
      if (pre) {
        const isOut = /output|出力例/i.test(head)
        rawSamples.push({ kind: isOut ? 'output' : 'input', label: head, text: preText(pre) })
        pre.remove()
      }
      // احذف العنوان فقط لو لم يبقَ شرح للأمثلة بعد <pre>
      const remaining = toText(sec).replace(head, '').trim()
      if (!remaining) sec.remove()
    })

    const paired = []
    let cur = null
    for (const item of rawSamples) {
      if (item.kind === 'input' || !cur) {
        cur = { input: '', output: '' }
        paired.push(cur)
      }
      if (item.kind === 'output') cur.output = item.text
      else cur.input = item.text
    }

    const title =
      document.querySelector('.h2')?.textContent?.replace(/\s*Editorial\s*/i, '').trim() ||
      document.title.split('-')[0].trim()

    const limits =
      [...document.querySelectorAll('.col-sm-12 > p, #main-container p')]
        .map((p) => (p.textContent || '').replace(/\s+/g, ' ').trim())
        .find((t) => /Time Limit\s*:/i.test(t) && t.length < 180) || ''

    return {
      site: 'atcoder',
      title,
      limits,
      body: toText(clone),
      samples: paired.filter((s) => s.input || s.output),
      samplesInBody: false,
    }
  }

  /* ---------- LeetCode ---------- */
  function extractLeetCode() {
    const root =
      document.querySelector('[data-track-load="description_content"]') ||
      document.querySelector('div.elfjS') ||
      document.querySelector('[class*="elfjS"]') ||
      document.querySelector('[class*="_1l1MA"]')
    if (!root) return null

    const title =
      document.querySelector('a[href^="/problems/"].no-underline')?.textContent?.trim() ||
      document.querySelector('div.text-title-large a')?.textContent?.trim() ||
      document.querySelector('div.text-title-large')?.textContent?.trim() ||
      document.title.replace(/\s*-\s*LeetCode.*/i, '').trim()

    const difficulty =
      [...document.querySelectorAll('[class*="text-difficulty"], [class*="difficulty"], div')]
        .map((d) => (d.childElementCount === 0 ? d.textContent?.trim() : ''))
        .find((t) => t === 'Easy' || t === 'Medium' || t === 'Hard') || ''

    const clone = root.cloneNode(true)
    const samples = [...clone.querySelectorAll('pre')].map((p) => ({ input: preText(p), output: '' }))

    return {
      site: 'leetcode',
      title,
      limits: difficulty ? `الصعوبة: ${difficulty}` : '',
      body: toText(clone),
      samples,
      samplesInBody: true,
    }
  }

  /* ---------- CSES ---------- */
  function extractCSES() {
    const root = document.querySelector('.content .md') || document.querySelector('div.md')
    if (!root) return null

    const title =
      document.querySelector('.title-block h1')?.textContent?.trim() ||
      document.querySelector('.content h1')?.textContent?.trim() ||
      document.title.replace(/\s*-\s*CSES.*/i, '').trim()

    const limits = [...document.querySelectorAll('.task-constraints li, ul.task-constraints li')]
      .map((li) => (li.textContent || '').replace(/\s+/g, ' ').trim())
      .filter(Boolean)
      .join(' · ')

    const clone = root.cloneNode(true)
    const raw = []
    let inExample = false
    let label = ''

    for (const node of [...clone.children]) {
      const tag = node.tagName
      const text = (node.textContent || '').replace(/\s+/g, ' ').trim()

      if (/^H[1-6]$/.test(tag)) {
        if (/^examples?\b/i.test(text)) {
          inExample = true
          label = ''
          node.remove()
          continue
        }
        inExample = false
      }

      if (!inExample) continue

      if (tag === 'P' && /^(input|output)\s*:?$/i.test(text)) {
        label = /input/i.test(text) ? 'input' : 'output'
        node.remove()
        continue
      }
      if (tag === 'PRE') {
        raw.push({ label, text: preText(node) })
        label = ''
        node.remove()
        continue
      }
    }

    const samples = []
    if (raw.some((r) => r.label)) {
      let cur = null
      for (const r of raw) {
        if (r.label === 'input' || !cur) {
          cur = { input: '', output: '' }
          samples.push(cur)
        }
        if (r.label === 'output') cur.output = r.text
        else cur.input = r.text
      }
    } else {
      for (let i = 0; i < raw.length; i += 2) {
        samples.push({ input: raw[i]?.text || '', output: raw[i + 1]?.text || '' })
      }
    }

    return {
      site: 'cses',
      title,
      limits,
      body: toText(clone),
      samples: samples.filter((s) => s.input || s.output),
      samplesInBody: false,
    }
  }

  /* ---------- VJudge ---------- */
  function extractVJudge() {
    const cf = document.querySelector('.problem-statement')
    if (cf) {
      const res = extractCodeforces()
      if (res) return { ...res, site: 'vjudge' }
    }
    const container =
      document.querySelector('#prob-descs') ||
      document.querySelector('#description-container') ||
      document.querySelector('.problem-description')
    if (!container) return null
    const title =
      document.querySelector('#prob-title h2, #problem-title, h2')?.textContent?.trim() ||
      document.title.replace(/\s*-\s*Virtual Judge.*/i, '').trim()
    const body = toText(container.cloneNode(true))
    return body ? { site: 'vjudge', title, limits: '', body, samples: [], samplesInBody: true } : null
  }

  function extractGeneric() {
    const main = document.querySelector('main, article, #content, .content') || document.body
    if (!main) return null
    const body = toText(main).slice(0, 14000)
    return body ? { site: 'generic', title: document.title.trim(), limits: '', body, samples: [], samplesInBody: true } : null
  }

  function extract() {
    const site = detectSite()
    let problem = null
    if (site === 'codeforces') problem = extractCodeforces()
    else if (site === 'atcoder') problem = extractAtCoder()
    else if (site === 'leetcode') problem = extractLeetCode()
    else if (site === 'cses') problem = extractCSES()
    else if (site === 'vjudge') problem = extractVJudge()

    if (!problem) problem = extractGeneric()
    if (!problem || problem.body.replace(/\s/g, '').length < 60) return null
    if (problem.body.length > 26000) problem.body = problem.body.slice(0, 26000)
    return problem
  }

  window.__CPT__ = { extract, detectSite }
})()

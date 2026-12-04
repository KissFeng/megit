import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { ZH } from './i18n'

// Source scan, not a render: every string literal handed to t(…) must have a ZH entry, or
// switching language would silently leave it in English. A ternary inside the call
// (t(a ? 'x' : 'y')) contributes both branches; comparison operands ('staged' in
// `scope === 'staged'`) are skipped.
const dir = new URL('.', import.meta.url).pathname
const files = readdirSync(dir).filter(f => /\.tsx?$/.test(f) && !/\.test\.|^i18n\.ts$/.test(f))

// First argument of every `t(` call: text from the open paren to the top-level comma or
// close paren, tracking nesting and quotes so commas inside a literal don't end it.
function firstArgs(src: string): string[] {
  const out: string[] = []
  const re = /(?<![\w.$])t\(/g
  let m: RegExpExecArray | null
  while ((m = re.exec(src))) {
    let i = m.index + m[0].length
    const start = i
    let depth = 0
    let q = ''
    for (; i < src.length; i++) {
      const ch = src[i]
      if (q) {
        if (ch === '\\') i++
        else if (ch === q) q = ''
        continue
      }
      if (ch === "'" || ch === '"' || ch === '`') q = ch
      else if (ch === '(' || ch === '[' || ch === '{') depth++
      else if (ch === ')' || ch === ']' || ch === '}') {
        if (depth === 0) break
        depth--
      } else if (ch === ',' && depth === 0) break
    }
    out.push(src.slice(start, i))
  }
  return out
}

const literals = (arg: string): string[] => {
  const out: string[] = []
  let m: RegExpExecArray | null
  const re2 = /((?:===?|!==?)\s*)?(?:'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)")/g
  while ((m = re2.exec(arg))) {
    if (m[1]) continue
    const raw = m[2] ?? m[3]
    // evaluate JS escapes (\n, \', \\) the way the runtime string has them
    out.push(raw.replace(/\\(n|'|"|\\)/g, (_, c: string) => (c === 'n' ? '\n' : c)))
  }
  return out
}

describe('i18n coverage', () => {
  const used = new Map<string, string>()
  for (const f of files) {
    for (const arg of firstArgs(readFileSync(dir + f, 'utf8'))) {
      for (const lit of literals(arg)) used.set(lit, f)
    }
  }

  it('finds the call sites (sanity: the scan is not silently empty)', () => {
    expect(used.size).toBeGreaterThan(80)
  })

  it('has a Chinese entry for every literal passed to t()', () => {
    const missing = [...used].filter(([k]) => !(k in ZH)).map(([k, f]) => `${f}: ${JSON.stringify(k)}`)
    expect(missing.join('\n')).toBe('')
  })

  it('has no stale ZH entries nothing references (keeps the table honest)', () => {
    // data-driven keys (menu labels, shortcut labels, toolbar reasons…) are looked up by
    // variable, so they can't be found by the scan — allow them by listing where they live
    const dynamic = files.concat(['shortcuts.ts', 'toolbar.ts']).map(f => readFileSync(dir + f, 'utf8')).join('\n')
    const stale = Object.keys(ZH).filter(k => !used.has(k) && !dynamic.includes(k.replace(/\n/g, '\\n').replace(/'/g, "\\'")) && !dynamic.includes(k))
    expect(stale.join('\n')).toBe('')
  })
})

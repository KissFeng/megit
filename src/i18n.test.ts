import { describe, expect, it } from 'vitest'
import { ZH, fill, placeholders, resolveLang, translate } from './i18n'
import { DEFAULTS, parse } from './settings'
import { GROUPS, SHORTCUTS, renderKeys } from './shortcuts'
import { toolbar, type ToolbarCtx } from './toolbar'

describe('resolveLang', () => {
  it('follows the browser for auto', () => {
    expect(resolveLang('auto', 'zh-CN')).toBe('zh')
    expect(resolveLang('auto', 'zh')).toBe('zh')
    expect(resolveLang('auto', 'zh-Hant-TW')).toBe('zh')
    expect(resolveLang('auto', 'en-US')).toBe('en')
    expect(resolveLang('auto', 'fr')).toBe('en')
    expect(resolveLang('auto', undefined)).toBe('en')
  })
  it('an explicit choice wins over the browser', () => {
    expect(resolveLang('en', 'zh-CN')).toBe('en')
    expect(resolveLang('zh', 'en-US')).toBe('zh')
  })
})

describe('translate', () => {
  it('returns the English source for en and for unknown keys', () => {
    expect(translate('en', 'Settings')).toBe('Settings')
    expect(translate('zh', 'a string nobody translated')).toBe('a string nobody translated')
  })
  it('translates and fills placeholders', () => {
    expect(translate('zh', 'Settings')).toBe('设置')
    expect(translate('zh', 'Close {name}', { name: 'repo' })).toBe('关闭 repo')
    expect(translate('en', 'Close {name}', { name: 'repo' })).toBe('Close repo')
  })
  it('leaves a placeholder visible when its param is missing', () => {
    expect(fill('Show {n} worktrees', {})).toBe('Show {n} worktrees')
  })
})

describe('ZH table', () => {
  it('keeps the same placeholders as its English key', () => {
    for (const [en, zh] of Object.entries(ZH)) expect(placeholders(zh), en).toEqual(placeholders(en))
  })
  it('has no empty translations', () => {
    for (const [en, zh] of Object.entries(ZH)) expect(zh.trim(), en).not.toBe('')
  })
  it('covers every shortcut group, label and word-key in the settings dialog', () => {
    for (const g of GROUPS) expect(ZH[g], g).toBeDefined()
    for (const sc of SHORTCUTS) expect(ZH[sc.label], sc.label).toBeDefined()
    // 'Double-click' / 'Right-click' are the only multi-letter keys that are prose, not key names
    for (const sc of SHORTCUTS.filter(s => s.group === 'Mouse')) {
      for (const alt of renderKeys(sc.keys, false)) for (const k of alt) expect(ZH[k], k).toBeDefined()
    }
  })
  it('covers every toolbar label and disabled reason', () => {
    const base: ToolbarCtx = { branch: 'main', remotes: ['origin'], upstream: 'origin/main', ahead: 0, behind: 0, dirty: false, stashCount: 0, head: { parents: ['a'], refs: [] } }
    const ctxs: ToolbarCtx[] = [
      base,
      { ...base, remotes: [] },
      { ...base, upstream: null },
      { ...base, upstream: null, remotes: ['a', 'b'] },
      { ...base, branch: null },
      { ...base, head: null },
      { ...base, head: { parents: ['a', 'b'], refs: [] } },
      { ...base, head: { parents: [], refs: [] } },
      { ...base, head: { parents: ['a'], refs: ['origin/main'] } },
    ]
    for (const c of ctxs) for (const b of toolbar(c)) {
      expect(ZH[b.label], b.label).toBeDefined()
      if (b.disabled) expect(ZH[b.disabled], b.disabled).toBeDefined()
    }
  })
})

describe('lang setting', () => {
  it('defaults to auto', () => expect(DEFAULTS.lang).toBe('auto'))
  it('accepts the allow-listed values', () => {
    expect(parse('{"lang":"zh"}', DEFAULTS).lang).toBe('zh')
    expect(parse('{"lang":"en"}', DEFAULTS).lang).toBe('en')
  })
  it('falls back to the default for anything else', () => {
    expect(parse('{"lang":"klingon"}', DEFAULTS).lang).toBe('auto')
    expect(parse('{"lang":7}', DEFAULTS).lang).toBe('auto')
  })
})

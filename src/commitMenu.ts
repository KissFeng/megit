import type { MenuItem } from './ContextMenu'
import { tEn, type T } from './i18n'

export type CommitAction =
  | 'checkout' | 'cherry-pick' | 'revert'
  | 'branch' | 'tag'
  | 'reset-soft' | 'reset-mixed' | 'reset-hard'
  | 'copySha' | 'copyLink'

export type CommitCtx = {
  isHead: boolean // the commit HEAD already points at
  current: string | null // checked-out branch, null when detached
  canLink: boolean
  run: (action: CommitAction) => void
  t?: T // translator; omitted = English, which is what the tests assert
}

// Branch-level actions live on the ref chips, so this stays commit-only — no
// second copy of rename/delete the way GitKraken's commit menu carries them.
export function commitMenu({ isHead, current, canLink, run, t = tEn }: CommitCtx): MenuItem[] {
  const items: MenuItem[] = []
  const add = (label: string, action: CommitAction, extra?: Partial<MenuItem>) =>
    items.push({ label: t(label), onClick: () => run(action), ...extra })

  if (!isHead) add('Checkout this commit', 'checkout')
  if (current) {
    // cherry-picking a commit onto itself is meaningless, but reverting HEAD is
    // the ordinary "undo the commit I just made" — it belongs on that row too
    if (!isHead) items.push({ label: t('Cherry-pick onto {current}', { current }), onClick: () => run('cherry-pick'), sep: items.length > 0 })
    add('Revert commit', 'revert')
  }

  add('Create branch here…', 'branch', { sep: items.length > 0 })
  add('Create tag here…', 'tag')

  // three flat entries rather than a submenu; the wording says what happens to the
  // working tree, which is the only part of --soft/--mixed/--hard anyone misremembers
  if (current && !isHead) {
    items.push({ label: t('Reset {current} here, keep changes', { current }), onClick: () => run('reset-soft'), sep: true })
    items.push({ label: t('Reset {current} here, unstage changes', { current }), onClick: () => run('reset-mixed') })
    items.push({ label: t('Reset {current} here, discard changes', { current }), onClick: () => run('reset-hard'), danger: true })
  }

  add('Copy commit sha', 'copySha', { sep: true })
  if (canLink) add('Copy GitHub link', 'copyLink')
  return items
}

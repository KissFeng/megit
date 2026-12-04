import type { OpKind } from '../server/operation.ts'
import { useT } from './settingsStore'

const VERB: Record<OpKind, string> = {
  merge: 'Merging',
  rebase: 'Rebasing',
  'cherry-pick': 'Cherry-picking',
  revert: 'Reverting',
}

export default function ConflictBanner({ op, conflicts, busy, onAbort, onContinue }: {
  op: { kind: OpKind; label: string }
  conflicts: number
  busy: boolean
  onAbort: () => void
  onContinue: () => void
}) {
  const t = useT()
  return (
    <div className="conflict-banner">
      <span className="cb-verb">{t(VERB[op.kind])}</span>
      {op.label && <span className="cb-label">{op.label}</span>}
      <span className="cb-count">
        {conflicts === 0
          ? t('all conflicts resolved')
          : t(conflicts > 1 ? '{n} conflicts remaining' : '{n} conflict remaining', { n: conflicts })}
      </span>
      <button className="danger" disabled={busy} onClick={onAbort}>{t('Abort')}</button>
      <button className="primary" disabled={busy || conflicts > 0} onClick={onContinue}>{t('Continue')}</button>
    </div>
  )
}

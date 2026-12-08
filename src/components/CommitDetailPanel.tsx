import type { CommitDetail } from '../view/commitDetail'

const STATUS_LABEL = { A: '追加', M: '変更', D: '削除' } as const

interface CommitDetailPanelProps {
  readonly detail: CommitDetail
  readonly onClose: () => void
  /** 詳しく見るコマンドを入力欄に入れる (ローカルのコミットだけ)。 */
  readonly onInsert?: ((command: string) => void) | undefined
}

/** グラフで選んだコミットの詳細 (git show の要点)。 */
export function CommitDetailPanel({ detail, onClose, onInsert }: CommitDetailPanelProps) {
  return (
    <section className="commit-detail" aria-label={`コミット ${detail.id} の詳細`}>
      <header className="commit-detail-header">
        <code className="commit-detail-id">{detail.id}</code>
        <span className="commit-detail-meta">
          {detail.parents.length === 0
            ? '最初のコミット'
            : `親: ${detail.parents.join(', ')}${detail.isMerge ? ' (マージコミット)' : ''}`}
          {` · 作者: ${detail.author}`}
        </span>
        <button type="button" className="commit-detail-close" onClick={onClose} aria-label="詳細を閉じる">
          ×
        </button>
      </header>
      <pre className="commit-detail-message">{detail.message}</pre>
      {detail.isMerge ? (
        <p className="commit-detail-note">マージコミットの変更は省いています (git show と同じ)。</p>
      ) : detail.changes.length === 0 ? (
        <p className="commit-detail-note">ファイルの変更はありません。</p>
      ) : (
        <ul className="commit-detail-files">
          {detail.changes.map((change) => (
            <li key={change.path}>
              <span className={`change-status change-${change.status}`}>{STATUS_LABEL[change.status]}</span>
              <code>{change.path}</code>
            </li>
          ))}
        </ul>
      )}
      {onInsert && (
        <div className="commit-detail-actions">
          <button type="button" onClick={() => onInsert(`git show ${detail.id}`)}>
            <code>git show {detail.id}</code> を入力欄に入れる
          </button>
        </div>
      )}
    </section>
  )
}

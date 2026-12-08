import { authorOf, type Commit, type CommitId } from '../git/model'

/** 変更したファイル: A (追加) / M (変更) / D (削除)。git show --name-status と同じ記号。 */
export interface ChangedFile {
  readonly path: string
  readonly status: 'A' | 'M' | 'D'
}

/** グラフでコミットを選んだときに出す詳細。 */
export interface CommitDetail {
  readonly id: CommitId
  readonly message: string
  readonly author: string
  readonly parents: readonly CommitId[]
  /** 1 番目の親からの変更 (マージコミットは git show と同じく省くので空)。 */
  readonly changes: readonly ChangedFile[]
  readonly isMerge: boolean
}

/** コミットの詳細を作る。見つからなければ null (取り消しなどで消えたコミット)。 */
export function commitDetail(
  commits: Readonly<Record<CommitId, Commit>>,
  id: CommitId,
): CommitDetail | null {
  const commit = commits[id]
  if (!commit) return null
  const isMerge = commit.parents.length > 1
  const parentId = commit.parents[0]
  const before = parentId === undefined ? {} : (commits[parentId]?.tree ?? {})
  const after = commit.tree
  const paths = [...new Set([...Object.keys(before), ...Object.keys(after)])].sort()
  const changes: ChangedFile[] = isMerge
    ? []
    : paths.flatMap((path): ChangedFile[] => {
        const a = before[path]
        const b = after[path]
        if (a === b) return []
        return [{ path, status: a === undefined ? 'A' : b === undefined ? 'D' : 'M' }]
      })
  return { id, message: commit.message, author: authorOf(commit), parents: commit.parents, changes, isMerge }
}

import { describe, expect, it } from 'vitest'
import { headCommitIdOrNull } from '../git/model'
import { run } from '../test/run'
import { commitDetail } from './commitDetail'

describe('commitDetail', () => {
  it('メッセージ・作者・親と、親からの変更 (追加・変更・削除) を返す', () => {
    const repo = run([
      'echo "a" > a.txt',
      'echo "more" >> README.md',
      'git add .',
      'git commit -m "first"',
      'git rm a.txt',
      'echo "b" > b.txt',
      'git add b.txt',
      'git config user.name "Hanako"',
      'git commit -m "second line" -m "body"',
    ])
    const first = commitDetail(repo.commits, 'C1')
    expect(first).toMatchObject({
      id: 'C1',
      message: 'first',
      parents: ['C0'],
      isMerge: false,
      changes: [
        { path: 'README.md', status: 'M' },
        { path: 'a.txt', status: 'A' },
      ],
    })
    const head = headCommitIdOrNull(repo) ?? ''
    expect(commitDetail(repo.commits, head)).toMatchObject({
      message: 'second line\n\nbody',
      author: 'Hanako',
      changes: [
        { path: 'a.txt', status: 'D' },
        { path: 'b.txt', status: 'A' },
      ],
    })
  })

  it('最初のコミットは、すべてのファイルを追加として返す', () => {
    const repo = run([])
    expect(commitDetail(repo.commits, 'C0')?.changes.every((change) => change.status === 'A')).toBe(true)
  })

  it('マージコミットは、git show と同じく変更を省く', () => {
    const repo = run([
      'git switch -c feature',
      'git commit --allow-empty -m "f"',
      'git switch main',
      'git commit --allow-empty -m "m"',
      'git merge feature -m "merge"',
    ])
    const head = headCommitIdOrNull(repo) ?? ''
    expect(commitDetail(repo.commits, head)).toMatchObject({ isMerge: true, changes: [] })
    expect(commitDetail(repo.commits, head)?.parents).toHaveLength(2)
  })

  it('ないコミットは null', () => {
    expect(commitDetail(run([]).commits, 'C99')).toBeNull()
  })
})

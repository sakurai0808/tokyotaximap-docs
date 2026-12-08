# Git / GitHub の使い方（このリポジトリ）

学習・実務で使ったコマンドのメモ。完璧な Git 教科書ではなく、**このリポジトリでよくやる流れ**を残す。

関連: [コンテンツの編集・公開](./publishing.md)。コミットメッセージの接頭辞（`(Agent使用)` / `(Agent解説使用)`）や、`migration/articles/` をコミットしないルールは、プロジェクトの運用に従う。

## 用語の対応

| やりたいこと | コマンドの例 |
| --- | --- |
| いまの状態を見る | `git status` / `git status -sb` |
| ブランチを作って移る | `git switch -c feature/名前` または `git checkout -b feature/名前` |
| 既存ブランチに移る | `git switch 名前` または `git checkout 名前` |
| コミットする | `git add パス…` → `git commit -m "…"` |
| リモートに送る | `git push -u origin HEAD`（そのブランチの初回） |
| Pull Request を作る | `gh pr create`（または GitHub のブラウザ） |
| 最新の main を取る | `git switch main` → `git pull origin main` |

`switch` / `checkout -b` は、ブランチ移動・作成については同じ目的。`checkout` はファイル復元など他用途もあるので、ブランチ専用なら `switch` の方が分かりやすい（どちらでもよい）。

## テーマごとの作業の流れ（おすすめ）

色・タイポのように「試して戻す」が多い段では、`main` 直コミットより feature ブランチが安心。

```bash
# main が最新であることを確認してから切る
git switch main
git pull origin main

git switch -c feature/わかりい名前
# 例: feature/article-color-typo
```

作業 → 細かくコミット → push → PR → マージ → 手元を片付ける。

### コミット

```bash
git status -sb
git diff

# パスを明示する（git add . は使わない）
git add poc/app/globals.css poc/app/layout.tsx

git commit -m "$(cat <<'EOF'
(Agent解説使用)design: 本文フォントをNoto Sans JPにする

EOF
)"
```

- `migration/articles/` はコミットしない（untracked のまま）
- メッセージは「なぜ」が分かるとよい。接頭辞ルールがあるときはそれに合わせる

### リモートへ送る

```bash
git push -u origin HEAD
```

- `HEAD` = いまいるブランチ
- 初回の `-u` で upstream を覚え、以降は同じブランチなら `git push` だけでよいことが多い

### Pull Request を作る

ブラウザを開かなくても、**GitHub CLI（`gh`）** で作れる。

```bash
gh pr create
```

対話で Title / Body を聞かれる。Body では:

- `e` → nano などで本文を書く（`Ctrl+O` で保存、`Ctrl+X` で終了）
- Enter → 本文をスキップ（あとで GitHub 上で編集可）

本文の定番:

```markdown
## Summary
- 何のためか・何をしたか（結果の要約。コミット一覧のコピペは不要）

## Test plan
- [ ] 確認手順1
- [ ] 確認手順2
```

一度に渡す書き方:

```bash
gh pr create --title "design: 記事の地色・色トークンとNoto Sans JPを仮決め" --body "$(cat <<'EOF'
## Summary
- …

## Test plan
- [ ] …

EOF
)"
```

マージ後の片付け（任意）:

```bash
git switch main
git pull origin main
git branch -d feature/わかりい名前

# GitHub 側の枝が残っていれば
git push origin --delete feature/わかりい名前
```

## SSH と `gh auth` は別物

| | 用途 |
| --- | --- |
| **SSH 鍵**（GitHub の SSH keys） | `git` の clone / push（remote が `git@github.com:…` のとき） |
| **`gh auth login`** | `gh pr create` など **GitHub API**。トークンが必要 |

SSH が通っていても、`gh` のトークンが切れていると PR だけ失敗することがある。

```bash
gh auth status
gh auth login -h github.com
```

- リポジトリの所有者アカウント（このリポなら `sakurai0808`）で Active にする
- `GraphQL: must be a collaborator` や API `Forbidden` のときは、別アカウントでログインしている／トークン無効を疑う

このリポの `origin` が HTTPS（`https://…@github.com/…`）のとき、`git push` も HTTPS 認証になる。SSH 鍵は「git を SSH remote にしたとき」用。

push 済みなら、ブラウザでも PR を作れる:

`https://github.com/sakurai0808/tokyotaximap-docs/compare/ブランチ名?expand=1`

## よく見るコマンド（早見）

```bash
git status -sb
git log -5 --oneline
git log main..HEAD --oneline          # このブランチだけのコミット
git diff
git diff main...HEAD --stat           # PR に入る変更の概要

git switch -c feature/名前
git switch main

git add パス1 パス2
git commit -m "メッセージ"

git push -u origin HEAD
git pull origin main

gh auth status
gh auth login -h github.com
gh pr create
gh pr list
gh pr view
```

## つまずきメモ（実例）

- **`gh pr create` → must be a collaborator**  
  push は成功していても、`gh` のログイン先がリポに書けないアカウント／トークン切れのことが多い → `gh auth status` で確認し、所有者で `gh auth login`
- **`next/font` の `variable` を書いたのにフォントが変わらない**  
  Git ではないが関連メモ: CSS 変数名の指定だけでなく、`className={font.variable}` を `html` などに載せる必要がある

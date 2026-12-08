# コンテンツの編集・公開

## 現状

既存のWordPressサイトは自由に編集しながら作成してきたため、統一された編集ルールがない。

## 方針

- コンテンツはGit上のMarkdown（front matter付き）で管理する。CMSは採用しない。
- 編集ルールは [コンテンツモデル・編集方針](../design/content-model.md) に従う。
- カテゴリごとの重要情報を記事上部へ配置する。
- 同じカテゴリでも重要項目の順序は記事ごとに異なるため、過度に固定的なルールにはしない。
- 既存記事はリニューアル版の公開後に順次リライトする。

## front matterの運用

- front matterはファイルの1行目の `---` から書き始める。前にコメント（`<!-- -->`）などを置くと、front matterとして読み込まれずビルドが止まる。保存時の自動整形でYAMLのインデントも崩れる。見出しが欲しいときは、front matterの中にYAMLのコメント（`# 赤坂通り`）を書く
- 必須キー・条件付きキーは [コンテンツモデル・編集方針](../design/content-model.md#メタデータfront-matter) を参照。
- `publishedAt` / `updatedAt` は全記事で必須（`YYYY-MM-DD`）。表示の正はfront matterとし、Gitのコミット日は使わない。
- 本文を実質更新したら `updatedAt` を進める。
- 値がない配列項目は空配列で明示する（`keywords: []`, `tags: []`, `city: []`）。
- `pinmap` は全記事で `true` / `false` を明示する。
- YouTubeは front matter に書かない。動画がある記事は本文にURLを単独行で書く（[コンテンツモデル](../design/content-model.md#動画youtube)）。

## ファイル配置

設計サンプルと実装時のパスは [コンテンツモデル・編集方針](../design/content-model.md#ファイル配置) を参照。

## Git / レビューの進め方

ブランチ・コミット・PR・`gh` と SSH の違いなど、よく使うコマンドは [Git / GitHub の使い方](./git-and-github.md) を参照。

## 未決定事項

- Markdown記事の作成・レビュー手順
- 公開承認の有無
- 公開・更新手順

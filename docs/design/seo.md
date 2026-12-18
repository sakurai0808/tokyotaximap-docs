# SEO・AEO（検索とAIでの見つかり方）

## 目標（2026-11-27決定）

- このサイトの目標は、ドライバーと乗客が正確に早く情報にたどり着くこと。SEO・AEOは、その入口の1つとして扱う
- 最初に大事にする読み手は、仕事に出たばかりのドライバー
- 検索（Googleなど）からの来訪は、主要な入口にする
- AI（ChatGPT検索、Perplexity、Google AI Overviewなど）の回答では、サイトが引用・紹介されることを目指す。そのため、正確な答えを拾いやすい形で書く
- 成功の判断は、次の3つで見る
  1. サイト内の検索とピンマップが使われているか（Google Analytics）
  2. 検索からのクリック数（Google Search Console）
  3. 目的の記事に着き、読み終えたか（Google Analytics）

## 決めたこと（2026-11-27）

| 項目 | 決定 |
| --- | --- |
| 記事の説明（`description`） | 任意（2026-12-08決定。[コンテンツモデル](content-model.md#条件付きキー)）。Google等の検索結果説明文（`meta description`）と記事ページのリードに使う。無い記事では記事側で `meta description` を出さない（**2026-12-09本決め**。捏造しない。親の `layout` の説明が残ることがある）。以前の「`summary` を検索の説明文にも使う」方針はこちらに置き換える |
| ピンの概要（`summary`） | `pinmap: true` のとき必須。ポップアップ専用の事実短文。記事ページ・`meta description` には使わない（[コンテンツモデル](content-model.md#条件付きキー)） |
| 構造化データ（JSON-LD） | `Article` だけ入れる（公開日・更新日を機械に伝える）。`FAQPage` は入れない |
| AIのクローラー | すべて許可する（学習用も含む）。依頼者の選択。学習用の読み取りを拒否する方針に変えるときは、`robots.txt` で変える |
| タイトル | 検索されやすい言葉（地名、施設名、出入口など）を入れるように、試験版のタイトルを直す。直し方は記事ごと。ジャンルの【】前置きは `title` に載せない（2026-12-08。[コンテンツモデル](content-model.md#必須キー)） |
| URL | 記事のURLは、WordPressと同じ `/{slug}/` のまま引き継ぐ。記事以外の旧URL（カテゴリ・タグ・固定ページなど）は、同じURLで必要なものを作る（転送はしない） |
| OGP画像（SNS共有の画像） | サムネイル（`thumbnail`）を使う。記事ごとの共有用画像は作らない |
| 廃止された出入口 | 検索と一覧に残す（[content-model.md](content-model.md) の「廃止された出入口の記事」） |
| noindex | 試験版は付けたまま。本番の公開のときに外す（[infrastructure.md](../engineering/infrastructure.md)） |
| サイトマップ | `sitemap.xml` を自動で作る。本番の公開のときに、Search Consoleに登録する |
| `robots.txt` | 公開する。サイトマップの場所を書く |
| `canonical` | 各記事に、その記事の正規のURLを書く |
| タイトルの形 | `記事のタイトル | 東京都心タクマップ` |
| 404ページ | 存在しないURLで表示する。検索結果に載せない |
| 運営者情報 | 出す。プロフィールのページを作る（名前・プロフィール・連絡先）。検索の評価で、運営者の信頼性が見られるという考え方に沿う（私の理解。実際の評価の基準は確かめていない） |

### 記事ページの `generateMetadata`（2026-12-09・PR #5）

実装は `poc/app/[slug]/page.tsx` の `generateMetadata` と、`poc/app/layout.tsx` の `metadataBase`。

| 項目 | 内容 |
| --- | --- |
| `<title>` | `` `${article.title} | 東京都心タクマップ` `` |
| `meta description` / `og:description` | front matter の `description` があるときだけ同じ文を載せる。無いときは記事側で付けない |
| `canonical` | `` `/${slug}/` ``（相対。`metadataBase` と結合。末尾 `/`。`trailingSlash: true` とも整合） |
| OGP | `og:title` は `<title>` と同じ形。画像は `thumbnail`（`openGraph.images`） |
| `metadataBase` | 試験版は `https://tokyotaximap-docs.pages.dev`（本番ドメイン切替時に差し替え） |

`summary` は使わない。記事が無い `slug` のときは `{}` を返し、画面の `notFound()` に任せる。

### `robots` / `sitemap` / 404 / JSON-LD（2026-12-18）

試験版の土台URLは `https://tokyotaximap-docs.pages.dev`（`metadataBase` と同じ）。本番ドメイン切替時に `robots`・`sitemap`・JSON-LDの絶対URLも差し替える。

| 項目 | 実装 | 内容 |
| --- | --- | --- |
| `robots.txt` | `poc/app/robots.ts` | `User-Agent: *` / `Allow: /`。`Sitemap:` に試験版の `sitemap.xml`。試験版でも Disallow は付けない（インデックス抑制は `_headers` の `noindex`）。`export const dynamic = "force-static"`（`output: "export"` 向け） |
| `sitemap.xml` | `poc/app/sitemap.ts` | トップ・`/articles/`・全区・全ジャンル・全記事。URLは末尾 `/`（`trailingSlash: true` と整合）。同様に `force-static` |
| 404 | `poc/app/not-found.tsx` | 日本語案内＋トップへ戻る。ビルドで `out/404.html`（Cloudflare Pagesが無いURLに使う） |
| JSON-LD | `poc/app/[slug]/page.tsx` | `Article`。公開日・更新日・見出し・画像（絶対URL）。`description` はあるときだけ。`author` なし（未決） |

## 未決定

- プロフィールページに載せる中身（名前の出し方、写真、連絡先の窓口）
- 構造化データ（`Article`）の作者（`author`）を、運営者にするかどうか（プロフィールページを作ったあとに決める）
- 検索結果の説明文の長さ・タイトルの長さの目安（実装のときに、表示を見て決める）
- 本番ドメインへの `metadataBase` 差し替え時期（ドメイン切替とセット）
- トップなど記事以外のページのメタ（いまは `layout` の PoC 文言のまま）

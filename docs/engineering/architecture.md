# アプリケーション技術設計

## 採用技術

- フレームワーク: Next.js
- ピンマップ: Leaflet（react-leaflet）。ベースマップは地理院のベクトルタイルをMapLibre GL JSで描く
- コンテンツ: Markdown（Git管理）
- 全文検索: Pagefind

## CMS方針

現段階ではCMSを採用しない。GitとMarkdown（front matter付き）でコンテンツを管理する。

当面はエンジニア1人が記事を管理するため、検索・ピンマップ・AIリライトなどプロダクト要件の開発を優先する。将来、非エンジニアの編集者が必要になった段階で導入を検討する。

## コンテンツデータ

Markdown記事にYAML front matterを付与する。キー定義・編集ルールは [コンテンツモデル・編集方針](../design/content-model.md) を参照。

### ファイル配置

- 設計サンプル（本リポジトリ）: `docs/design/samples/articles/{slug}.md`
- 実装リポジトリ（将来）: `content/articles/{slug}.md`
- サムネイル・記事画像: `public/images/articles/{slug}/{n}.webp`（`thumbnail` と対応。[画像](#画像)）
- カテゴリ別フォルダは使わない（URLは `/{slug}/`。カテゴリはfront matter）

設計サンプル: [ザ・キャピトルホテル東急](../design/samples/articles/the-capitol-hotel-tokyu.md)

### URLルーティング

- 形式: `/{slug}/`（パスprefixなし）
- `slug` は既存WordPressサイトの英字スラッグを引き継ぐ。2026-11-13にWordPressのREST API（`/wp-json/wp/v2/posts`）で公開中の記事310本のslugを調べたところ、16本に `_` が入っていた（`hitotsubashi_exit`、`yasukuni-street_chiyodaku_chuoku` など）。URLを変えずに引き継ぐため、slugに `_` を使えるようにした。使えない名前（`area`・`search`・`pagefind`・`404`・`genre`・`articles`）と重なる記事はなかった（後者2つは2026-12-18に予約語へ追加）
- エリアから探す（旧称・区から探す）のページは `/area/{英字}/`（例: `/area/chiyoda/`）。詳しくは [エリアから探す](#エリアから探す)
- ジャンルごとの一覧は `/genre/{英字}/`（例: `/genre/facility/`）。詳しくは [ジャンルから探す（専用ページ）](#ジャンルから探す専用ページ)
- 新着・記事一覧は `/articles/`（[新着・記事一覧](#新着記事一覧)）
- 記事と同じ階層にあるページ・フォルダの名前（`area`・`search`・`pagefind`・`404`・`genre`・`articles`）は、記事の `slug` に使えない（ビルド時に検証。`poc/lib/articles.ts` の `reservedSlugs`）
- 現行のWordPressには固定ページが6つある（2026-11-14にREST API `/wp-json/wp/v2/pages` で確認）。固定ページも記事と同じ `/{slug}/` の形のURLなので、Next.jsのページとして作ったら、その名前を `reservedSlugs` にも足す。固定ページは記事と分けて、TSXページとして直接作る（2026-12-25決定。[固定ページ](#固定ページ2026-12-25決定)）。`mini-wordbook`・`index` は今はページを作らず、`reservedSlugs` で予約のみ（2026-12-25決定）

| slug | タイトル | 最初の公開での扱い（案） |
|---|---|---|
| `home` | （トップページ） | `/` のピンマップのページになる |
| `howtouse` | このウェブサイトの使い方 | 固定ページとして作成・本文入れ済み（2026-12-25） |
| `what-is-tokyotaximap` | 「東京都心タクマップ」を作った経緯 | 固定ページとして作成・本文入れ済み（2026-12-25） |
| `privacy-policy-2` | プライバシーポリシー | 固定ページとして作成・本文入れ済み（2026-12-25）。AdSenseを貼るのでなくてはならない |
| `mini-wordbook` | ミニ単語帳 | 公開後の機能。今はページを作らず、`reservedSlugs` で予約のみ（2026-12-25決定） |
| `index` | さくいん | 公開後の機能。今はページを作らず、`reservedSlugs` で予約のみ（2026-12-25決定） |

### 固定ページ（2026-12-25決定）

- 作り方: 記事（Markdown）ではなく、`poc/app/{slug}/page.tsx` のTSXページとして直接作る。固定ページは数が少なく、ページごとに独自の部品を置きやすいため
- `metadata` は `export const metadata: Metadata = { ... }` の固定オブジェクトで書く。記事の `generateMetadata`（関数）は使わない。`title` の形は `ページ名 | 東京都心タクマップ`、`alternates.canonical` は `/{slug}/`
- 本文の形: `<main className="mx-auto max-w-3xl px-6 py-12">` の中に `h1` と `<article>` を置く。`<article>` の中の見た目は `globals.css` の記事用のスタイルを使う
- Pagefindの索引対象にしない。`data-pagefind-body` を付けない（検索結果に出さないため）
- 追加するもの: サイトマップ（`poc/app/sitemap.ts` の `staticPages`）、ハンバーガーメニュー（`poc/app/components/SiteHeader.tsx` の「その他」）、フッター（`poc/app/components/SiteFooter.tsx` の「サイトについて」）、予約語（`poc/lib/articles.ts` の `reservedSlugs`）
- 作成済み（2026-12-25）: `howtouse`・`what-is-tokyotaximap`・`privacy-policy-2`（本文を入れた）。`mini-wordbook`・`index` は予約のみ
- 本文から記事へのリンクは、`<Link href="/{slug}/">` の形で書く（ファイルパスは書かない）。リンクカードや枠線ブロックは、Markdown（記事）でだけ自動で効く

### スキーマ検証

### スキーマ検証

ビルド時にfront matterを検証する。`category`・`city`・`tags` はenumで制約する。`publishedAt`・`updatedAt` は必須（`YYYY-MM-DD`）。キー定義の詳細は [コンテンツモデル・編集方針](../design/content-model.md) を参照。

PoCでは **Zod** で実装した（`poc/lib/schema.ts`）。

- スキーマから実行時の検証と型（`z.infer`）を同時に得る。読み込み側（`poc/lib/articles.ts`）で `as` による型付けはしない
- `category`・`city` は定数配列（`as const`）を `z.enum()` に渡す。`tags` はenumリストが未決定のため、当面は文字列の配列
- 条件付きキーは `pinmap` を識別子とする `z.discriminatedUnion` で表す。`pinmap: true` なら `location`・`summary` が必須、`false` なら持たない
- 日付はYAMLパーサーが `Date` として渡すため、`Date` として検証し `YYYY-MM-DD` の文字列に変換する
- 検証に失敗したらビルドを止める。エラーには記事のファイル名と違反したキーを表示する
- （削除済み・2026-12-08）以前は `youtube` に動画IDだけを書き、`z.string().regex(/^[A-Za-z0-9_-]{11}$/…).optional()` で確かめていた。いまは front matter に持たず、本文の単独行URL＋`rehypeYouTube` だけにする
- front matterの `slug` とファイル名（`{slug}.md`）が一致しなければビルドを止める。URLはファイル名から作るので、一致を確かめないとfront matterの `slug` の間違いに気づけない。エラーにはファイル名とfront matterの値を表示する。Zodの検証の後に確かめる（検証前の値は型が `any` のため）
- `slug` が `area`・`search`・`pagefind`・`404` のどれかならビルドを止める（`poc/lib/articles.ts` の `reservedSlugs`）。記事とほかのページが同じURLを作ろうとしても、ビルドはエラーにならず、片方だけが書き出される（`slug: search` の実験では検索ページが残り、記事はURLでも検索でも見つからなくなった）。一覧は `as const` を付けない `string[]` にする（付けると `reservedSlugs.includes(slug)` に `string` を渡せず、TypeScriptのエラーになる）
- `slug` の1文字目は英小文字か数字、2文字目からは英小文字・数字・アンダースコア・ハイフン。1文字以上（`z.string().regex(/^[a-z0-9][a-z0-9_-]*$/, "…")`）。大文字・空のslug・`_` や `-` で始まるslugはZodの検証でビルドを止める
  - `[a-z0-9]` は後ろに何も付けないので、ちょうど1文字。そのあとの `[a-z0-9_-]*` は `*`（0回以上）なので、`a` の1文字だけでも通る。空のslugは1文字目の `[a-z0-9]` で止まる
  - `[ ]` の中の `-` は2つの文字の間では「〜から〜まで」になるので、文字そのものの `-` はいちばん最後に置く
  - `_` を使えるのは、既存WordPressの16本のslugに `_` があるため（[URLルーティング](#urlルーティング)）。1文字目を縛るのは、`out/` のいちばん上にある `_next/`（JavaScriptなどの部品）・`_not-found/`・`_headers`（Cloudflare Pagesの設定）とぶつからないようにするため。`_` だけを許して1文字目を縛らないと、`_next` のようなslugがエラーにならずに通ってしまう
  - ハイフンの位置のうち、`-` で始まる形（`-abc`）は1文字目の縛りで止まる。`-` が続く形（`a--b`）と `-` で終わる形（`abc-`）はまだ縛っていない（既存の310本にはない）
  - エラーの文は「slugを確認してください。1文字目は英小文字か数字のみが使えます。2文字目以降は英小文字、数字、ハイフン、アンダースコアが使用できます。」。決まりを変えたら、エラーの文も合わせて直す
- 確かめる順番は、Zodの検証 → ファイル名との一致 → 使えない `slug`。`throw` でそこで止まるので、エラーは最初に引っかかった1つだけが出る

### 全文検索・サジェスト

| 対象       | データ源                                   |
| ---------- | ------------------------------------------ |
| 検索       | `title` + `keywords` + 本文 + ミニ単語帳   |
| サジェスト | `title` + `keywords`（表示は常に `title`） |

ミニ単語帳は最初の公開に含めないため（[機能要件](../requirements/features.md#最初の公開の範囲)）、公開時点の検索対象は `title` + `keywords` + 本文とする。

検索エンジンは **Pagefind** を採用する。600本規模を前提に、`next build` 後に生成HTMLを読み込み、ビルド時にクライアント向けインデックスを生成する。

選定理由:

- 静的サイト向けで、HTMLを食わせるだけで索引を構築できる
- 日本語（CJK）対応が標準で扱いやすい
- サーバー不要・月額コストなし
- FlexSearch + 形態素解析のような追加実装を避け、プロダクト固有のUXに手間を割ける

#### `keywords` のHTML出力

Pagefindは最終HTMLを索引化する。front matterの `keywords` は記事テンプレートでHTMLに埋め込む。

- 本文領域: `data-pagefind-body`
- `keywords`: 画面には出さず、`data-pagefind-meta="keywords"` でhidden出力（例: `join(", ")`）
- `title`: 通常どおり `h1` に表示（必要なら `data-pagefind-meta="title"` も明示可）
- `keywords: []` のときはメタ要素を出さない
- `tags` は索引に載せない

#### 検索機能のメモ

テスト記事1つ目「キャピトルホテル東急」の検索をかける場合の実験のメモ

| 検索語         | 確かめたいこと                                                       | 結果                                                                                                                                                    |
| -------------- | -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| キャピトル     | タイトルの一部でヒットするか                                         | ヒットする                                                                                                                                              |
| 赤坂東急ホテル | 本文にないkeywordsでヒットするか（メタ情報も検索対象になる）         | ヒットする                                                                                                                                              |
| スロープ       | 本文の言葉でヒットするか                                             | ヒットする                                                                                                                                              |
| 永田町         | 住所の言葉でヒットするか                                             | ヒットする                                                                                                                                              |
| 東急/赤坂      | 長い言葉の一部でヒットするか（日本語の区切り方の確認）               | ヒットする                                                                                                                                              |
| 2024           | 日付がdata-pagefind-ignoreで除外されているか（ヒットしないのが正解） | 日付は除外されている（同じく2024年の日付を持つ赤坂通りはヒットしない）。キャピトルホテル東急だけヒットするのは、本文の「2」（住所など）によるもの（[日本語の区切り方と一致のきまり](#日本語の区切り方と一致のきまり)のきまりB） |

テスト記事2つ目「赤坂通り」を加えた後のメモ
|検索語|確かめたいこと|結果|
|---|---|---|
|赤坂|2件ヒットするか|ヒットする|
|山王下|2件ヒットするか|ヒットする|

検索結果の一覧を自前UIにした後のメモ

| 検索語     | 確かめたいこと                         | 結果                                                                                                                     |
| ---------- | -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| 赤坂       | 自前UIの一覧に2件出るか                | 2件出る（タイトルのリンクと抜粋）                                                                                         |
| キャピトル | 1件だけ出るか                          | 1件出る                                                                                                                  |
| 銀座       | どの記事にもない語で0件になるか        | 0件（「見つかりませんでした」）。2本の記事に「銀」も「座」もない                                                         |
| なああああ | 意味のない語で0件になるか              | 2件ヒットする。抜粋の「な」「ない」がハイライトされる。検索語が「な」「ああ」「ああ」に区切られ、「な」がきまりAで当たり、「ああ」はきまりCで捨てられる（[日本語の区切り方と一致のきまり](#日本語の区切り方と一致のきまり)） |

#### サジェストUI

Pagefindは索引生成と日本語分割を担当する。要件固有のサジェスト（表示は常に `title`、タップ後に `title` を検索ボックスへ）はReact側で実装する。

サジェストの候補はPagefindではなく、記事データから探す。Pagefindは本文も検索するため、`title` と `keywords` だけでマッチさせる要件より広く拾ってしまう。

- サーバーコンポーネントで全記事の `slug`・`title`・`keywords` を集め、propsでクライアントコンポーネントに渡す（PoC: `poc/app/layout.tsx` が `getSuggestItems()` を集め、固定ヘッダーのモーダルと `/search/` の両方で `SuggestBox` に渡す）
- 前後の空白を取り除いた入力で、`title` と `keywords` を部分一致で絞り込む。入力が空なら候補を出さない
- 候補をタップすると入力欄に `title` を入れ、候補を閉じる。再び入力すると開く

#### 共通ヘッダー・検索モーダル

[UI・UX設計の検索UI](../design/ui-ux.md#検索ui)どおり、固定ヘッダーの検索ボタンから共通モーダルを開く（インライン入力は使わない）。PoCで実装済み（2026-11-16）。

構成（PoC）:

- `poc/app/layout.tsx`（サーバー）: `getSuggestItems()` を呼び、`<SiteHeader items={items} />` に渡す
- `poc/app/components/SiteHeader.tsx`（`"use client"`）: 検索用 `isSearchOpen` とメニュー用 `isMenuOpen` の2つの `useState`。検索ボタン／メニューボタンでそれぞれ開き、閉じる＝閉じるボタン／背景クリック／Esc（両方とも閉じる）／検索送信後（検索のみ）
- `poc/app/search/SuggestBox.tsx`: モーダル内でも `/search/` でも同じ部品。任意の `onAfterSubmit?: () => void` を受け、送信時に親のモーダルを閉じられる

閉じ方（決定）:

- 閉じるボタン
- 背景（暗い幕）のクリック。内側の白パネルは `stopPropagation` で閉じない
- Esc（`useEffect` で `keydown` を聴き、検索かメニューのどちらかが開いているときだけ。片付けで `removeEventListener`）
- 検索送信後（`onAfterSubmit`）。`/search/` ページ単体では渡さないので、従来どおり候補だけ閉じる
- メニュー内の `Link` を押したときも `setIsMenuOpen(false)`（`SiteHeader` は `layout` 側のため、閉じないとページ遷移後も幕が残る）

見た目・重ね順（PoC）:

- ヘッダー: `sticky top-0 z-[1100]`（**2026-12-18**。当初 `z-[100]` だと、幕の `z-[1100]` がヘッダーのスタッキングコンテキスト内に閉じ、Leaflet〜1000の下に回る。スクロールで地図がヘッダー前面に出る／メニュー中に地図が見える、の両方の原因。ヘッダーを `z-[1100]` に揃えて解消。`402c46d`）
- ロゴ: ヘッダー左の`Link`（`/`）内に`poc/public/images/logo.svg`を置く（2026-12-27）。方針は [UI・UXのロゴ・サイトアイコン](../design/ui-ux.md#ロゴサイトアイコン)
- ファビコン: `poc/app/icon.svg`と`poc/app/favicon.ico`（2026-12-27）。方針は同上
- 幕: `fixed inset-0 z-[1100] bg-black/40`。Leafletのコントロールはだいたい z-index 〜1000のため、ヘッダー／幕はそれ以上が必要。検索とメニューで同じ重ね順
- 白パネル: `max-w-3xl`（記事ページと同じ幅感）＋ `text-zinc-900`。OSがダークのとき `globals.css` の `--foreground: #ededed` が白背景に乗ると文字が薄くなるため、パネル側で濃い文字色を固定する
- 入力と検索ボタンは横並び（`flex`）。モーダルを開いたら入力に `autoFocus`

サジェストと本検索は別パイプラインであることに注意する。サジェストは記事データの `title`＋`keywords` なので `npm run dev` でも動く。本検索（`SearchResults`）はビルド後の `/pagefind/pagefind.js` が必要なため、devではConsoleに「読み込めなかった」と出て0件になりやすい（想定どおり）。本検索の確認は `npm run build` → `npx pagefind --site out --serve` → `http://localhost:1414/`。

#### ハンバーガーメニュー（2026-12-18）

[UI・UX設計の検索UI](../design/ui-ux.md#検索ui)どおり、固定ヘッダーに検索と並んでメニューを置く。開き方は検索モーダルと同じ幕＋白パネル（SP／PCともハンバーガー。PC専用ナビや左サイドバー一式の再現はしない）。機能の初版に加え、見た目の整えも実装済み（同日・`SiteHeader.tsx`）。正の見た目は [UI・UX](../design/ui-ux.md#検索ui)。

メニュー内の並び（上から）:

1. トップ（`/`）
2. 新着・記事一覧（`/articles/`）
3. カテゴリから探す — 見出し＋スキーマの全10カテゴリへのリンク（`/genre/{英字}/`）
4. エリアから探す — 見出し＋全区へのリンク（`/area/{英字}/`。トップのチップと同じ `cityPaths`）
5. サイトについて — 見出し＋固定ページへのリンク3つ（使い方・経緯・プライバシー。2026-12-25に準備中の文字からリンクに変更。2026-12-28に見出しを「その他」から変更。[固定ページ](#固定ページ2026-12-25決定)）
6. リンク — 見出し＋XとYouTube（2026-12-28追加。フッターと同じURL。`target="_blank" rel="noopener noreferrer"`＋`sr-only`の「（新しいタブで開く）」）

構成（PoC）:

- `poc/lib/schema.ts` の `categoryPaths: Record<Category, string>`（日本語ジャンル名→URL英字）。オブジェクト鍵に中黒 `・` がある「抜け道・定番ルート」は引用符付き鍵にする
- ジャンル／新着用の予約語は上の [URLルーティング](#urlルーティング) を参照
- ヘッダー: `<header>`は`sticky top-0 z-[1100] h-[70px] bg-white border-b border-border`（Leafletより上。理由は上の「見た目・重ね順」）。中身は内側の`<div className="flex h-full items-center justify-between px-6 mx-auto max-w-[1200px]">`に入れる（2026-12-28）。背景と下線は画面いっぱい、中身だけ1200pxまで。`h-full`で`<header>`の高さまで伸ばすので、`items-center`で縦の中央に揃う。右にメニュー（`faBars`）→検索（`faMagnifyingGlass`）を `flex` でまとめ、各ボタンに `aria-label`
- とじるボタン: 検索とメニューの両方で`inline-flex items-center`の中に`faXmark`（`aria-hidden`）＋「とじる」。`flex`の子には Font Awesome 標準の`vertical-align: -0.125em`が効かず、日本語の文字が少し下に寄って見えるので、アイコンを`relative top-[0.075em]`で下げる（2026-12-28）
- メニュー内: `nav` を `flex flex-col gap-6`。リンクは本文色・下線なし（2026-12-28。`text-link underline`をやめた）。「トップ」「新着・記事一覧」は`text-lg`。各セクションは`border-t border-border`の箱、見出し`h2`は`my-3 text-xl font-bold`、リンク一覧は`flex flex-col gap-2 ml-2`でそろえる
- 長いメニュー: 白パネルに `max-h-[calc(100dvh-5rem)] overflow-y-auto`。開いているあいだは `document.body.style.overflow = "hidden"`（検索／メニュー共通の `useEffect`。閉じたら元に戻す）

#### 共通フッター（2026-12-27）

[UI・UX設計のフッター](../design/ui-ux.md#フッター2026-12-27決定)どおり、全ページの末尾に案内リンクとコピーライトを置く。Figmaのコピーライトだけの案は使わない。

構成（PoC）:

- `poc/app/layout.tsx`（サーバー）: `<SiteHeader>`、`children`を包む`<div className="flex-1">`、`<SiteFooter />`の順。`body`は`min-h-full flex flex-col`なので、短いページでもフッターが下に寄る
- `poc/app/components/SiteFooter.tsx`（サーバー部品。`"use client"`は不要）: 開閉の状態がない
- カテゴリとエリアは`poc/lib/schema.ts`の`categories`／`categoryPaths`、`cities`／`cityPaths`を`map`する。URLは末尾`/`付き
- 内部リンクは`next/link`の`<Link>`。XとYouTubeは外部なので`<a target="_blank" rel="noopener noreferrer">`
- 各列は`<nav aria-labelledby="…">`。見出しは`h2`（ページの`h1`の次。ハンバーガー内の見出しと同じ段）
- 記事ページの`data-pagefind-body`は`main`の内側だけなので、フッターの文言は検索索引に入らない

見た目の正は [UI・UXのフッター](../design/ui-ux.md#フッター2026-12-27決定)。リンクの押しやすさ（余白）は未決で、実機確認のあと決める。

#### 検索結果の一覧

検索結果の一覧は、Pagefind JS API + 自前UIで表示する。同梱のComponent UI（`<pagefind-input>` など）は使わない（PoCで置き換え済み）。

検索語はURLに載せる（`/search/?q=赤坂`）。

- 固定ヘッダーの検索モーダルからも「`/search/?q=...` へ移動する」形で使い回せる。要件の「検索ボタンのあとに記事一覧ページを必ず挟む」にもそのまま合う
- 記事を開いてからブラウザで戻ると、同じ結果一覧に戻れる

構成（PoC）:

- `poc/app/search/SuggestBox.tsx`: 入力欄を `next/form` の `<Form action="/search/">` で囲み、入力欄に `name="q"` を付ける。検索ボタンかEnterで、ページを読み直さずに `?q=` 付きのURLへ移動する。任意の `onAfterSubmit` で親（検索モーダル）を閉じられる
- `poc/app/search/SearchResults.tsx`（クライアントコンポーネント）: `useSearchParams` で `q` を読み、`q` が変わるたびにPagefindで検索する。2026-12-26に抜粋表示をやめ、ヒットした `result.url` から `slug` を取り出して、親から受け取った `ArticleSummary[]` と突き合わせ、`ArticleCard` を `grid grid-cols-1 gap-[24px] md:grid-cols-3 md:gap-[30px]` で並べる形に統一した
- `poc/app/search/page.tsx`: `getArticleSummaries()` を呼んで `SearchResults` に渡し、`<Suspense>` で囲む。幅は他の一覧ページと同じ `max-w-[1052px]`。静的エクスポートではビルド時に `?q=` が決まらないため、サーバーコンポーネントの `searchParams` は使えない。囲まないと本番ビルドが止まる

実装上の決まり:

- `/pagefind/pagefind.js` は `next build` のあとに `pagefind` が生成するため、ビルド時には存在しない。`useEffect` の中で `import(/* webpackIgnore: true */ pagefindPath)` とし、Turbopackに束ねさせずブラウザで読み込む。パスは変数に入れる（文字列を直接書くとTypeScriptがエラーを出す）
- ブラウザの検索APIの型はPagefindが提供しないので、使う項目（`url`・`excerpt`・`meta.title`）だけ自前で定義する
- 抜粋（`excerpt`）は `<mark>` 付きのHTML文字列なので、`dangerouslySetInnerHTML` で表示する。索引は自分の記事から作られ、Pagefindが付け足すのは `<mark>` だけなので許容する
- 表示は4状態。`q` が空なら何も出さない、検索中、0件（「見つかりませんでした」）、一覧。検索中かどうかは `results` から計算できないので、`isLoading` のstateで持つ（初期値は `true`）

確認はビルド後に行う（devには `pagefind.js` がない）。ビルドし直したら、開いたままのタブは古いコードで動き続けるので、ページを読み直してから確認する。

#### 日本語の区切り方と一致のきまり

検索は本文そのものではなく、ビルド時に本文を単語に区切って作った索引と、検索語を照らし合わせる。区切る仕組みは2か所で別のもの。

| 区切る場面 | 仕組み | 例 |
| --- | --- | --- |
| ビルド（本文の索引） | `pagefind_extended` の中の `charabia`（日本語の辞書）。細かい単位で区切る。同じ語でも前後で区切りが変わる | 「新幹線」→「新」「幹線」、「美術館」→「美術」「館」、「交差点」→「交差」「点」、「赤坂見附」→「赤坂」「見附」、「2024年」→「2」「0」「2」「4」「年」。見出しの「東京駅(八重洲口)」は「東」「京」「駅」、本文の「東京駅の」は「東京」「駅」 |
| ブラウザ（検索語） | `pagefind.js` の中の `Intl.Segmenter`（ブラウザの辞書） | 「新幹線」「交差点」「2024」は1語のまま。「なああああ」→「な」「ああ」「ああ」、「赤坂見附」→「赤坂」「見附」 |

検索語の1語ずつを、索引の単語と次の3つのきまりで照らし合わせる（Pagefind v1.5.2 の [`pagefind_web/src/search.rs`](https://github.com/Pagefind/pagefind/blob/v1.5.2/pagefind_web/src/search.rs) の `find_word_extensions` と `search_term`）。

- きまりA（前方一致）: 検索語で始まる単語をすべて拾う。検索語とぴったり同じ単語も含む。「な」→「な」「ない」「など」「なり」「なる」
- きまりB（逆向きの前方一致）: Aで1つもないときだけ、検索語の先頭部分と同じ単語のうち、いちばん長いものを1つ拾う。「2024」→「2」、「新幹線」→「新」、「交差点」→「交」「交差」のうち「交差」
- きまりC（見つからない語は捨てる）: 複数の語はAND（すべて含む）だが、AとBで何も見つからない語は条件から外す。すべての語が見つからないときだけ0件。「なああああ」は「な」だけの検索と同じ結果になり、「ああ」は0件

本実装への影響:

- 数字・ひらがな・索引にない語を含む検索語は、短い単語に置き換わったり、黙って捨てられたりして、関係の薄い記事まで当たる。利用者には見分けられない（「赤坂見附」は、記事に「見附」がなければ「赤坂」だけの検索になる。記事に「赤坂見附」が入れば「見附」の単語ができ、絞り込みに使われる）
- 本文の「2024年」も1桁ずつ区切られるので、年号で記事を絞ることは期待できない
- 単語の長さの差が大きいほどスコアが下がる（`word_length_bonus`）ので、置き換わった単語で当たった記事は並び順の下のほうに来ると考えられる（未確認）
- 対策は本実装で決める。候補は、そのまま受け入れる、表示の側で検索語そのものを含む記事を上に並べる、引用符 `"…"` で囲む完全一致検索を使う（`pagefind.js` に `exact_search` の処理がある。動きは未確認）

確かめ方: 本文の区切りは `out/pagefind/fragment/` を展開して確かめた（単語の間にゼロ幅スペースが入る）。検索語の区切りはNode.jsの `Intl.Segmenter` で確かめた（ブラウザによって少し違う可能性がある）。「赤坂見附」「2024年」などは、リポジトリの外に作った1ページだけのサイトで区切りを確かめた。ブラウザでは、「ああ」が0件、「新幹線」が東京駅(八重洲口)の1件で、予想どおりだった。

#### マッチングの段階的拡張

1. Phase 1: `keywords` をサジェスト・検索両方に載せる。サジェストは部分一致（前方一致だと、先頭に「ザ・」が付くtitleなどを取りこぼすため）
2. Phase 2: よくあるタイポを `keywords` に運用で蓄積
3. Phase 3: あいまい一致（編集距離・正規化）を検討

### 地図データ

`pinmap: true` の記事のみピンマップに掲載する。位置情報はfront matterの `location`（`lat`, `lng`）に保持する。ポップアップ概要文は `summary` を使用する。

カテゴリごとの掲載の目安は [機能要件](../requirements/features.md#ピンマップ) にあるが、スキーマではカテゴリと `pinmap` の組み合わせを制限しない。「抜け道・定番ルート」のように同じカテゴリの中で分かれるものがあるため、記事ごとの `pinmap` を正とする。

#### ピンマップ

構成（PoC）:

- `poc/lib/articles.ts` の `getPinmapItems()`: 全記事から `pinmap: true` のものだけを選び、`slug`・`title`・`category`・`location`・`summary` を集める。`pinmap` で型が絞り込まれるので、`if (frontMatter.pinmap)` の中でだけ `location`・`summary` を使える
- `poc/app/page.tsx`（サーバーコンポーネント）: `getPinmapItems()` を呼び、`PinmapLoader` にpropsで渡す
- `poc/app/components/PinmapLoader.tsx`（クライアントコンポーネント）: `next/dynamic` で `Pinmap` を `ssr: false` で読み込み、`items` を渡すだけの中継役
- `poc/app/components/Pinmap.tsx`（クライアントコンポーネント）: Leafletの本体。カテゴリの絞り込みのボタン、地図、ピン、ポップアップ、クラスタリング。最初の表示は`center={[35.675, 139.73]}`・`zoom={13}`（2026-12-30）
- `poc/app/components/VectorBasemap.tsx`（クライアントコンポーネント）: ベースマップの層を載せる

中継役を挟むのは、`page.tsx` が `fs` で記事を読むためサーバーで動かす必要がある一方、`ssr: false` はサーバーコンポーネントに書けないため（同梱ドキュメント `lazy-loading.md`: 「`ssr: false` is not allowed with `next/dynamic` in Server Components.」）。

静的エクスポートでは、書き出されるHTMLに地図は入らず、`loading` の表示（「地図を読み込んでいます...」）だけが入る。ブラウザで `Pinmap` を読み込んでから地図を組み立てる。`npm run build` → `npx pagefind --site out --serve` で動作を確認済み。

ポップアップ:

- `title`、`summary`、記事へのリンク（主）、Googleマップへのリンク（副）。縦並び・余白・ピル型ボタン（2026-11-15）
- **画像は出さない**。`thumbnail` はIllustratorの地図イラストであり、小さいポップアップでは邪魔になる。将来、施設だけ実写を載せる案はあるが未着手
- Googleマップ: `https://www.google.com/maps/search/?api=1&query={lat},{lng}`。外部サイトなので `<a target="_blank" rel="noopener noreferrer">` で新しいタブ
- 記事: `next/link` の `<Link href="/{slug}/">` で同じタブ。ルート相対パスにして、dev・Pagefindの確認用サーバー・本番のどこでも、同じサイトの記事へ移動できるようにする
- LeafletのCSSがリンク色（`.leaflet-container a`）と文字サイズ（`.leaflet-popup-content` の13px）を上書きする。ボタン文字は `!text-white`、ホバー時は `hover:!text-primary` のように `!` を付け、タイトル／概要は `text-base`（16px）で打ち消す
- ボタンの色は、記事が`bg-primary`、Googleマップが`bg-[#4285f4]`。どちらもホバーで反転する（2026-12-30）

ベースマップ（2026-12-30に、地理院タイルの淡色地図の画像から変更）:

地理院のベクトルタイル（`https://cyberjapandata.gsi.go.jp/xyz/experimental_bvmap/{z}/{x}/{y}.pbf`）を、MapLibre GL JSで描く。画像のタイルと違い、道路・建物・文字がデータで届くので、何をどの色で出すかをこちらで決められる。情報を減らすために採用した（[UI・UX設計](../design/ui-ux.md#地図の見た目2026-12-30決定)）。

- 部品: `maplibre-gl`と`@maplibre/maplibre-gl-leaflet`。後者がMapLibreの地図をLeafletの層として載せるので、ピン、ポップアップ、クラスタリングはLeafletのまま使える
- `poc/app/components/VectorBasemap.tsx`: `useMap()`で地図を受け取り、`useEffect`で層を載せ、片付けで外す。`setWorkerUrl`で、地図データを裏側で処理するファイル（worker）の場所を教える。ビルド後も動作を確認済み
- `poc/public/map-style.json`: 見た目の設定。`gsi-style-maniawase`（CC0）の「Light」をもとに、要らない層を消した
- 出典は、このファイルの`attribution`から自動で表示される。地理院の案内に合わせて「国土地理院ベクトルタイル提供実験」とし、[提供実験のページ](https://github.com/gsi-cyberjapan/gsimaps-vector-experiment)へリンクする
- `MapContainer`に`maxZoom={18}`が必要。`TileLayer`がなくなると上限が決まらず、クラスタリングが「Map has no maxZoom specified」のエラーになる

`map-style.json`を直すときの手がかり:

- ズームの数字は、Leafletのほうが1大きい（Leafletの18は、このファイルの17）
- 地図記号は`symbol-icon`層の`ftCode`で選ぶ（警察署3241、消防署3242、病院3243、郵便局3218、交番3211）
- 文字は`label`層の`annoCtg`で選ぶ（官公庁880、警察883、消防884、学校885、病院886、郵便局887、会社など888、博物館889、老人ホーム890。鉄道の路線名421は`label-transportway`層）。番号の意味は、赤坂見附周辺のデータを見て確かめたもの
- 交番と警備派出所は警察署と同じ883なので、名前（`knj`）に「交番」「派出所」を含むかで消す。`filter`の古い書き方（`["!in", "annoCtg", …]`）と新しい書き方（`["in", "交番", ["get", "knj"]]`）は、1つの`filter`の中で混ぜられない

選定理由:

- 出典の明示で使え、料金がかからない
- 公的なデータを使っておくと、将来の提供・連携の可能性が開けたときに都合がよい
- CARTO Basemaps（voyager。sample-mapで使用）は見やすいが、商用（広告収入を含む）の無料枠が月100万リクエストまでで、超えると有料になる。この上限がネックになる。APIキーも必須（利用条件2026年9月29日版）

気になる点:

- 提供実験なので、URLや中身が変わったり、終わったりする可能性がある。稼働の保証（SLA）はない
- 通りの名前は、確認した赤坂見附周辺のデータには入っていない。通りの名前が必要になったときや提供が終わったときの代わりの候補は、OpenFreeMap（OpenStreetMapのデータ。無料、キー不要、商用可、SLAなし）
- MapLibreの分、読み込みが増える（圧縮後で約420KB）。地図を出すページでだけ読み込む

速さ（2026-12-30、Cloudflareのプレビュー、Slow 4G、ズーム14で測定）: 地図が出るまで約20秒、ほかの部分が読めるまで約3秒。最初に読む地図データの試算は次のとおりで、ズーム13にした。13での秒数は測っていない。遅い回線では、すぐ読める記事ページを使ってもらう考え方とする。

| 画面 | ズーム13 | ズーム14 |
| --- | --- | --- |
| PC | 約110KB | 約1,290KB |
| SP | 約85KB | 約450KB |

Googleのタイルを正式なAPIを通さずに直接読み込むのは、規約上認められていないため使わない。

ピン:

`L.divIcon` の自前のアイコンにする。Leaflet標準のピンは、バンドラーを通すと画像のパスが壊れる（PoCでも壊れた画像になった）。見た目のルールは [UI・UX設計](../design/ui-ux.md#ピンの表示) を参照。

- Font Awesome（`@fortawesome/react-fontawesome` 等）。`renderToStaticMarkup(<FontAwesomeIcon … />)` でHTML文字列にして `L.divIcon` の `html` に渡す（sample-mapと同じ。対応表の型は `IconDefinition`）
- 形はTailwindのクラス、背景色は `style={{ backgroundColor }}`。Tailwindはファイルにそのまま書かれたクラス名しか生成しないため、`bg-[${色}]` のようにクラス名を組み立てない
- `className` に独自の名前を付ける。付けないとLeaflet標準の白い四角い背景が出る
- `iconSize: [32, 32]`、`iconAnchor: [16, 16]`（丸の中心を座標に合わせる。単位はピクセル）、`popupAnchor: [0, -16]`（2026-12-30）。見た目の`h-8 w-8`と必ずそろえる。片方だけ変えると、エラーが出ないままピンの位置がずれる
- 名前のラベルは、丸を`relative`、ラベルを`absolute top-full`にして下に置く。丸の大きさに影響しないので、`iconAnchor`は丸の中心のままでよい
- 読み上げ用の名前は、`Marker`の`title`に「カテゴリ: 名前」を渡す。`alt`は`divIcon`では使われない
- 色とアイコンは対応表で持つ（`poc/lib/categoryStyles.ts`の`categoryStyles`。2026-12-23に`Pinmap.tsx`から切り出し、`CategoryBrowse.tsx`と共有。`Category`は`schema.ts`の`categories`から作る）。全カテゴリが必須なので、カテゴリを増やして書き漏らすと型エラーで気づける。見た目は [UI・UX設計](../design/ui-ux.md#ピンの表示)

カテゴリの絞り込み:

- 選んでいるカテゴリを `useState<Category | null>(null)` で持つ。`null` は「すべて」
- 表示するピンは `selectedCategory === null ? items : items.filter((item) => item.category === selectedCategory)` で計算する（stateには持たない）
- ボタンにするカテゴリは、掲載の目安の6カテゴリの配列（`pinCategories: Category[]`、地図専用の並びのため`Pinmap.tsx`内に置く）を `map` して並べる。順番は [機能要件](../requirements/features.md#ピンマップ) と同じ
- 選んでいるボタンは `aria-pressed`、`className`（太字・白文字）、`style`（背景と枠をカテゴリの色、アイコンの丸と絵の色を反転）を同じ条件で切り替える。選んでいないボタンは`hover:underline`（2026-12-30。`CategoryBrowse.tsx`も同じ）
- 各ボタンにピンと同じ色の丸とアイコン、およびカテゴリ名を付け、凡例を兼ねる。JSXでは色を `style={{ backgroundColor: … }}` で渡す
- 外側を`<div className="space-y-3">`でまとめ、`<main>`の`space-y`がボタン列と地図の間に入らないようにする。ボタン列は`flex overflow-x-auto gap-2`の1行・横スクロール、各ボタンは`shrink-0 whitespace-nowrap rounded-full border-zinc-400 px-3.5 py-1.5 text-sm gap-1.5`（2026-12-21・PR #11）

クラスタリング:

- `react-leaflet-cluster`（4.1.3。react-leaflet 5、React 19、leaflet 1.9に対応）の `MarkerClusterGroup` で、`visibleItems.map(...)` の `Marker` を囲む。絞り込んだ後のピンをまとめる
- 4系はCSSを自動で読み込まないので、`react-leaflet-cluster/dist/assets/MarkerCluster.css` と `MarkerCluster.Default.css` を自分で読み込む
- `disableClusteringAtZoom={16}`: 運行中に見る縮尺ではまとめず、色とアイコンのピンを見せる
- `chunkedLoading`: ピンが多くても固まらないよう、少しずつ読み込む
- 静的エクスポートでも動作を確認済み

### YouTube

本文に YouTube のURLを単独行で書き、`rehypeYouTube` が `iframe` にする（2026-11-29実装。書き方は [コンテンツモデル](../design/content-model.md#動画youtube)）。位置は記事ごとに本文の好きなところ（上部寄りがよい。[UI・UX設計](../design/ui-ux.md#基本方針)）。

front matter の `youtube`（動画ID）は廃止した（2026-12-08）。`schema.ts` から削除し、記事ページの `{article.youtube && (…)}` も削除した。試験版で使っていた3本（`about-route-c1`、`tokyostation-yaesu`、`tokyostation-marunouchi`）は本文に `https://youtu.be/…` を移した。

埋め込みの属性（`rehypeYouTube`）:

- `src`: `https://www.youtube-nocookie.com/embed/{ID}`
- `title`: 「YouTube動画」に固定（プラグインから記事タイトルが見えないため）
- `allow` / `allowFullScreen` / `loading="lazy"` / `referrerPolicy="strict-origin-when-cross-origin"`（詳細は [記事本文の表示](#記事本文の表示) の表）

### 記事本文の表示

記事のパーツの決め（[コンテンツモデル・編集方針](../design/content-model.md)の「記事のパーツ」）の実装の記録。`poc/lib/articles.ts` の `getArticleBySlug` が、Markdownの本文をHTMLにする。記事ページ（`poc/app/[slug]/page.tsx`）は、その結果を `dangerouslySetInnerHTML` で出す。

処理の流れ（上から順に実行される。`.use(…)` の並びの順）:

| 順 | 部品 | 役割 |
| --- | --- | --- |
| 1 | `remark` | Markdownを読み、木（mdast）にする |
| 2 | `remark-gfm` | 表・取り消し線を読む。URLだけの行も、リンク（`a`）にする |
| 3 | `remark-directive` | `:::block` などの枠の記法を読む |
| 4 | `remarkBlock`（自作） | `:::block` を `div` にし、`type` とタイトルを検査する |
| 5 | `remarkHeadingIds`（自作） | 見出しに、見出しの文字と同じ `id` を付ける（`#北の丸IC` のようなリンクが飛べるように） |
| 6 | `remark-rehype`（`allowDangerousHtml: true`） | HTMLの木（hast）に変える。本文の生HTMLを捨てない |
| 7 | `rehype-raw` | 本文の生HTML（`<mark>`、`<br>` など）を、木に取り込む |
| 8 | `rehype-sanitize` | 安全検査。許可リスト（初期値の `defaultSchema`）にないタグ・属性を消す |
| 9 | `rehypeEmptyAltWarn`（自作） | 空の `alt` を `console.warn` する（ビルドは止めない。`rehypeLinkCard` より前） |
| 10 | `rehypeFigure`（自作） | 画像だけの段落を `figure` にする |
| 11 | `rehypeExternalLink`（自作） | 外部リンクに `target` と `rel` を付ける |
| 12 | `rehypeYouTube`（自作） | YouTubeのURLだけの段落を `iframe` にする |
| 13 | `rehypeGoogleMap`（自作） | Googleマップの埋め込みURLだけの段落を `iframe` にする |
| 14 | `rehypeLinkCard`（自作） | サイト内記事へのリンクだけの段落を、リンクカードにする |
| 15 | `rehypeTableScroll`（自作） | `table` を `div.table-scroll` で包む（SPの横スクロール用。2026-12-08） |
| 16 | `rehype-stringify` | HTMLの文字にする |

- 安全検査の設定は、初期値に2つだけ足す。`mark` タグを許す。`clobberPrefix` を空にする（初期値は `id` に `user-content-` を付けるため、`#見出し` のリンクと合わなくなる）。`br` は初期値で許されている
- **自作の rehype プラグインは、安全検査（8）の後ろに置く。** `figure`、`figcaption`、`iframe`、`target`、`rel` は許可リストにないので、前に置くと消される。`remarkBlock` は mdast 側なので、安全検査の前に置く。`div` の `className`（`block-…`）は、安全検査の許可リストに足す。`table-scroll` の `div` は安全検査の**あと**に足すので、許可リストへの追加は不要
- 以前の `remark-html` は外した。`remark-html` は、生HTMLを安全のために消す。代わりに `remark-rehype`、`rehype-raw`、`rehype-sanitize`、`rehype-stringify` を入れた。組み直した直後に、試験版の30本の `<article>` の中身を前後で比べ、同じだった（末尾の改行だけ違った）
- 自作のプラグインは、どれも同じ形。`function rehypeX() { return (tree) => { const walk = (node) => { …; node.children?.forEach(walk); }; walk(tree); }; }`。木の節を1つずつ歩き、判定に合う節を書き換える。`.use(rehypeX)` と、`()` を付けずに渡す

実装したパーツ（書き方の決めは [コンテンツモデル・編集方針](../design/content-model.md) の「記事のパーツ」）:

| パーツ | 判定 | 出力 |
| --- | --- | --- |
| 黄色マーカー | 本文の `<mark>…</mark>` | 安全設定で許したので、そのまま残る。見た目は `--mark`（`#fcb900`）＋下約40%の `linear-gradient`（2026-12-09本決め。[UI・UX](../design/ui-ux.md#記事本文の見た目2026-12-08仮)） |
| 改行 | 本文の `<br>` | 初期値で許されているので、そのまま残る |
| 画像のキャプション | 段落の子が、空白を除いて `img` 1つだけ | `p` を `figure` にする。`title`（`![alt](src "キャプション")` の引用符の部分）が文字列のときだけ、画像の後ろに `figcaption` を足す |
| 空の `alt` の警告 | `img` の `alt` が無い、または空白だけ | `console.warn`（例: `[空のalt]があります。 {slug}.md: {src}`）。ビルドは止めない（2026-12-08）。リンクカードの `alt: ""` は対象外（`rehypeLinkCard` より前に検査する） |
| 外部リンク | `a` の `href` が `http` で始まる | `target="_blank"`、`rel="noopener"`。目印の ↗ は、CSS（`poc/app/globals.css` の `article [target="_blank"]::after`）で付ける |
| YouTube | 段落の子が、空白を除いてリンク1つだけで、`href` が `https://www.youtube.com/watch?v=` か `https://youtu.be/` で始まる | `iframe`。IDは、`v=` か `youtu.be/` の後ろから、`&` と `?` の手前まで。`src` は `https://www.youtube-nocookie.com/embed/{ID}`、`title` は「YouTube動画」に固定、`allow`、`allowFullScreen`、`loading="lazy"`、`referrerPolicy="strict-origin-when-cross-origin"` |
| Googleマップ | 段落の子が、空白を除いてリンク1つだけで、`href` が `https://www.google.com/maps/embed` で始まる | `iframe`。`src` は書かれたURLそのまま、`title` は「Googleマップ」に固定、`loading="lazy"`、`referrerPolicy="no-referrer-when-downgrade"`（Googleの埋め込みコードの標準の値） |
| 枠線ブロック | `:::block[タイトル]{type=…}`（`remark-directive`）。`type` は `important` / `reference` / `plain` | `div`（`class="block-{type}"`）。タイトルは段落のまま（見出しにしない。2026-11-30決定）。`type` が不正、またはタイトルがないときは、ビルドを止める（`slug` 付きのエラー）。色は2026-12-09本決め（橙 `#E69F00` / 水色 `#56B4E9` / plainは `--border`。`poc/app/globals.css`。2026-12-02から据え置き） |
| リンクカード | 段落の子が、空白を除いてリンク1つだけで、`href` が `/slug/` の形（間に `/` がない）。一覧にその `slug` がある | `a.link-card`。中にサムネイル（`img`）とタイトル（`span`）。一覧は `getArticleSummaries()`（一度作って覚える）。見た目は横並び・幅120px・比率200:142（[コンテンツモデル](../design/content-model.md#リンクカード)） |
| 表の横スクロール | 木の中の `table` | 親に `div.table-scroll` を被せる。CSSは `overflow-x: auto` に加え `width: 100%`・`min-width: 0`（ラッパが表幅に広がるとページが横伸びする。記事 `main` にも `min-w-0` 等。表に `display: block` はしない。[コンテンツモデル](../design/content-model.md#表)・[UI・UX](../design/ui-ux.md#記事本文の見た目2026-12-08仮)） |
| 廃止の印 | front matterの `status: 廃止` と `abolishedAt: YYYY-MM`（`pinmap: false`）。Zodで関係を検査 | 記事ページ先頭に「YYYY年M月に廃止」（`.abolished-alert`）。一覧は `ArticleSummary.status` と `faTriangleExclamation`。タイトルは【廃止済み】。検索はタイトルに任せる（[コンテンツモデル](../design/content-model.md#廃止された出入口の記事)） |

- YouTubeと地図とリンクカードは、文の途中のURLには反応しない。リンクのままになる（段落の子が、リンク1つだけのときだけ変える）
- 地図は、`## 地図(GoogleMap)` の見出しを見ない。URLの形だけで決める（2026-11-29決定）。見出しの下だけに限ると、見出しを覚えて歩く仕組みが要るため
- 地図のURLは、Googleマップの「共有」→「地図を埋め込む」→「HTMLをコピー」で出る `<iframe src="…">` の、`src` の中身だけを書く。「共有」の短縮リンク（`https://maps.app.goo.gl/…`）は、埋め込みURLではない。判定に合わず、普通の外部リンクのままになる
- YouTubeの `iframe` の `title` を、front matterの方式のように記事のタイトルから作れないのは、プラグインから記事のタイトルが見えないため。固定の文言にした（2026-11-29決定）

確かめ方: 一時の記事（`poc/content/articles/` に置き、確認のあとで消す）を、`npm run dev` で開いて、HTMLを見る。画像は `figure` と `figcaption`、外部リンクは `target` と `rel`、YouTubeは短い形・長い形（`&t=30`）が `iframe` で、文の途中のURLがリンクのまま、地図は埋め込みURLが `iframe` で、短縮リンクが普通のリンクのまま、枠線は `class="block-…"` の `div`、リンクカードはサイト内リンクだけの段落がカードになり文中・無い `slug` は文字のリンクのまま、を確かめた。

記事本文の見た目（2026-12-08・レイアウト＋色・フォント、2026-12-23色更新）: `@tailwindcss/typography` は入れず、`poc/app/globals.css` の `article …` に手書きした。色は `:root` の CSS 変数（地色 `#f5f5f5`、`--primary` `#5b7a1e`、`--border` `#d4d4d4`、`--surface-muted` `#e5e5e5` など。`--accent` は廃止し `--primary` に統一）。フォントは Noto Sans JP（`layout.tsx` の `--font-sans-jp`）。`prose` クラスは削除済み。見た目の正は [UI・UX設計](../design/ui-ux.md#ページの地色色トークン2026-12-082026-12-23更新)・[記事本文の見た目](../design/ui-ux.md#記事本文の見た目2026-12-08仮)・[記事ページの殻](../design/ui-ux.md#記事ページの殻2026-12-08仮)。表は左寄せ＋ `rehypeTableScroll`。

画像の拡大（2026-12-08・仮）: `poc/app/components/ArticleBody.tsx`（`"use client"`）。本文 HTML を受け取り、`article` へのクリック委譲で `figure` 内の `img` だけを開く。開いている画像の `src` / `alt` は `useState`。閉じ方は検索モーダルと同じ（幕・閉じるボタン・Escの `useEffect`）。拡大画像のクリックは `stopPropagation` で幕が閉じないようにする。`[slug]/page.tsx` は `<ArticleBody html={article.contentHtml} />` を使う。拡大時キャプションは出さない（2026-12-09本決め）。見た目の正は [UI・UX設計](../design/ui-ux.md#記事本文の見た目2026-12-08仮)。

空の `alt` の警告（2026-12-08）: `rehypeEmptyAltWarn`（`poc/lib/articles.ts`）。木を歩き、空の `alt` なら `console.warn`（止めない）。`node.children?.forEach(walk)` で再帰する（ルートだけ見ると `img` に届かない）。`rehypeLinkCard` より前に置く。

表の横スクロール（2026-12-08）: `rehypeTableScroll`（`poc/lib/articles.ts`）。安全検査のあと・`rehype-stringify` の前。子を `map` し、`table` なら `div.table-scroll` で包む。CSSは `globals.css` の `.table-scroll`（`width: 100%`・`min-width: 0`・`overflow-x: auto`）。記事ページの `main` は `w-full min-w-0 overflow-x-auto box-border`（`97a8ee4`）。`overflow-x` だけでは、flex 配下で箱が表の `max-content` 幅に広がりページが横スクロールすることがある。

タイトル前置きの分離（2026-12-08・PR #3）: `poc/lib/schema.ts` に任意の `description`（`z.string().min(1).optional()`）。`poc/app/[slug]/page.tsx` で、あるときだけメタの下・サムネの前に表示。試験版記事はジャンルの【】を `title` から外し、必要な本に `description` を記入。`【廃止済み】` は残す。正は [コンテンツモデル](../design/content-model.md#必須キー)。

`generateMetadata`（2026-12-09・PR #5）: `poc/app/[slug]/page.tsx`。`<title>` は `` `${article.title} | 東京都心タクマップ` ``。`description` があるときだけ `metadata.description` と `openGraph.description` に載せる（無いときは記事側で付けない本決め）。`alternates.canonical` は `` `/${slug}/` ``。`openGraph` の画像は `thumbnail`。`layout.tsx` に試験版の `metadataBase`（`https://tokyotaximap-docs.pages.dev`）。正は [SEO・AEO](../design/seo.md)。

JSON-LD（2026-12-18）: 同ページに `<script type="application/ld+json">`（`JSON.stringify`）。`@type: Article`。`headline`・`datePublished`・`dateModified`・`image`（試験版ドメイン＋`thumbnail` の絶対URL）。`description` はあるときだけ。`author` は未決のため入れない。devの「ページのソース」では見えないことがある → Elements か `out/{slug}/index.html` で確認。正は [SEO・AEO](../design/seo.md#robots-sitemap-404json-ld2026-12-18)。

`robots.txt` / `sitemap.xml` / 404（2026-12-18）: `poc/app/robots.ts`・`sitemap.ts`（どちらも `export const dynamic = "force-static"`。`output: "export"` 向け）。`not-found.tsx` → ビルドで `out/404.html`。詳細は [SEO・AEO](../design/seo.md#robots-sitemap-404json-ld2026-12-18)。

枠・廃止の意味色（2026-12-09本決め）: important／reference／plain と廃止（`--danger*`）は、2026-12-02〜03から使っていた色を据え置きで本決め。正は [コンテンツモデル](../design/content-model.md#枠線ブロック)・[UI・UX](../design/ui-ux.md#ページの地色色トークン2026-12-08)。

黄色マーカー色・iframe比率・一覧バッジ塗り・拡大時キャプション（2026-12-09本決め）: マーカーは `#fcb900`（`--mark`＋下約40%塗り。コードは `99c47db`）。iframe は YouTube／地図とも `16 / 9`。一覧カテゴリバッジは塗りなし。拡大時は `figcaption` を出さない。正は [UI・UX](../design/ui-ux.md#記事本文の見た目2026-12-08仮)。

記事のパーツまわりで、表示側の「まだ」として残していた見た目の本詰めは、上記で一通り決まった。残りの細かい未決（鉛筆アイコンなど）は [UI・UXの記事カード](../design/ui-ux.md) を参照。

### エリアから探す

UI上の表示名は「エリアから探す」（2026-11-17。旧称「区から探す」）。front matterのキーは `city` のまま。トップでの位置はピンマップ・ジャンルの下（[UI・UX設計のトップページの構成](../design/ui-ux.md#トップページの構成)）。

区ごとの記事一覧ページを、静的エクスポートで区の数（6つ）だけ書き出す。

| 区名         | URL               |
| ------------ | ----------------- |
| 渋谷区       | `/area/shibuya/`  |
| 新宿区       | `/area/shinjuku/` |
| 中央区       | `/area/chuo/`     |
| 千代田区     | `/area/chiyoda/`  |
| 港区         | `/area/minato/`   |
| 都心以外の区 | `/area/others/`   |

URLの形を `/area/{英字}/` にした理由:

- 記事が `/{slug}/` でprefixがないため、`/chiyoda/` のような形だと記事の `slug` とぶつかるおそれがある。`/area/` の下に置けば、気をつけるのは記事の `slug` に `area` を使わないことだけになる
- 日本語のURL（`/area/千代田区/`）は、共有したときに `%E5%8D%83…` の形に崩れて読めない。書き出すフォルダ名も日本語になる

構成（PoC）:

- `poc/lib/schema.ts`: `City` 型（`(typeof cities)[number]`）と、区名と英字の対応表 `cityPaths: Record<City, string>`。全区が必須なので、区の書き漏らし（キーの不足）や打ち間違い（余分なキー）は型エラーになる
- `poc/lib/articles.ts` の `getArticleSummariesByCity(cityName: City)`: 全記事から、front matterの `city`（配列）に `cityName` が含まれるもの（`frontMatter.city.includes(cityName)`）を集め、`ArticleSummary` の配列で返す。区が2つある記事（`akasaka-street` の `[千代田区, 港区]`）は両方の区に出る
- `poc/app/area/[city]/page.tsx`:
  - `generateStaticParams` は `Object.values(cityPaths).map((city) => ({ city }))`。返すオブジェクトのキーはフォルダ名 `[city]` と同じにする。返す型を `Promise<{ city: string }[]>` と書く。書かないと、`{ City: city }` のようにキーを違えても `tsc` はエラーにせず、devで開いたときに初めて「missing param」のエラーになる。書いておけば `tsc` のエラー（`TS2322`）で見つかる
  - URLの英字から区名に戻す（`cities.find((c) => city === cityPaths[c])`）。見つからなければ `notFound()`。`if` の後では `cityName` の型が `City | undefined` から `City` に絞り込まれるので、`getArticleSummariesByCity` に渡せる
  - 記事が0本の区では「このエリアの記事はまだありません。」、それ以外は`ArticleCard`を`grid grid-cols-1 gap-[24px] md:grid-cols-3 md:gap-[30px]`で並べる（2026-12-08。以前は`space-y`の1列）。幅は`max-w-[1052px]`（2026-11-28）。黒点付き箇条書きは使わない（2026-11-18。ジャンル一覧に寄せた）
- `poc/lib/articles.ts`の`ArticleSummary`（一覧用）: `slug`・`title`・`category`・`publishedAt`・`updatedAt`・`thumbnail`（`publishedAt` は2026-12-18追加。新着一覧の並び用）。`toArticleSummary(slug, frontMatter)`で作り、`getArticleSummaries`・`getArticleSummariesByCity`・`getArticleSummariesByCategory`が使う
- `poc/app/components/ArticleCard.tsx`（サーバーの部品。`"use client"`は不要）: `article: ArticleSummary`を受け取る。全体は`Link`で`flex flex-col bg-white rounded-lg border border-border overflow-hidden`（SP／PCとも縦積み。2026-12-23に`overflow-hidden`で画像の上角も丸めた）。画像は`w-full aspect-[3/1] object-cover`（2026-12-23にSPの1画面枚数改善のため`aspect-[16/9]`から変更。素材目安の200:142とは別。[UI・UX・記事カード](../design/ui-ux.md)）。文字エリアは`flex flex-col flex-1 p-[20px] leading-[1.7]`。タイトルは`text-base font-bold leading-[1.7] mb-[0.8em]`（2026-12-23に`text-xl`から変更）。日付（`time`、`inline-flex items-center gap-1.5`＋`faPen`アイコン。表示はいま `updatedAt` のみ。`dateTime`は`YYYY-MM-DD`、表示は`/`）とジャンル（`span`、`text-sm px-[1em] py-[0.5em] border border-border`）は`flex items-center justify-between mt-auto`で下端に揃える
- `leading-[1.7]`は、`text-base`・`text-sm`が行の高さを上書きするため、子の`h3`・`time`・`span`にも個別に付ける（2026-11-28）
- `poc/app/page.tsx`: 上下順はピンマップ → カテゴリから記事を探す（`CategoryBrowse`）→ エリアから探す → もっと広く学ぶ → YouTubeで確認する（2026-12-25追加）。全5セクションを`mx-auto max-w-[1052px]`で幅揃えする（2026-12-25）。`main`は`px-6 py-8 space-y-[50px] md:space-y-[100px]`（セクションの間隔。px。PCは100px。2026-12-21に上余白改善のため`py-4`→`py-8`）。ピンマップは`<div>`で囲み、見出し「早わかりピンマップ」（`faMapLocationDot`・`text-primary`）＋説明文＋`PinmapLoader`をまとめる（2026-12-21）。見出しは5セクションとも`text-center text-2xl font-bold`＋Font Awesomeアイコン（エリアは`faCompass`、もっと広く学ぶは`faGraduationCap`はいずれも`text-primary`、YouTubeは`@fortawesome/free-brands-svg-icons`の`faYoutube`・`#ff0033`）。エリアは見出し＋先頭の「すべての記事」（`/articles/`）＋6区のチップ型`Link`（`` `/area/${cityPaths[c]}/` ``。チップは`px-[0.75em] py-[0.25em] text-base`、チップどうしの間隔は`gap-4`。2026-11-29、2026-12-23に「すべての記事」追加）。もっと広く学ぶは`learnMoreItems`配列（`/genre/taxi-basics/`・`/genre/area-guide/`・`/genre/knowledge/`）を`grid grid-cols-1 gap-[24px] md:grid-cols-3 md:gap-[40px]`で並べる（画像は当面ダミー）。YouTubeで確認するは`youtube-nocookie.com/embed/...`の`iframe`3本（`w-full aspect-video border-0`＋`loading="lazy"`）を`grid grid-cols-1 gap-[24px] md:grid-cols-3 md:gap-[40px]`で並べ、下にチャンネルへの外部リンクボタン（`<a>`＋`target="_blank" rel="noopener noreferrer"`、背景`#cc0029`）を置く。トップのメインに記事全件リストは置かない（新着はハンバーガーおよび各セクションのリンク経由で `/articles/` へ。[新着・記事一覧](#新着記事一覧)）。区のページ・記事へのリンクは、`/` で始まり `/` で終わる形にそろえる

#### ジャンルから探す（トップ）

[UI・UX設計のトップページの構成](../design/ui-ux.md#トップページの構成)どおり、トップに `category` で切り替える一覧を置く（ピンマップのカテゴリ絞り込みとは別。ピンに載らない記事も含む）。2026-12-21にUI上の見出しを「カテゴリから記事を探す」に変更（PR #12）、2026-12-23にコンポーネント名も`CategoryBrowse.tsx`へ改名。メニューから各ジャンル専用ページへ行く導線とは別（下の専用ページ節）。

構成（PoC・2026-11-17〜18実装、2026-12-21〜23デザイン・導線更新）:

- `poc/app/page.tsx`（サーバー）: `getArticleSummaries()` を呼び、`<CategoryBrowse articles={articles} />` に渡す（地図の次・エリアの前）
- `poc/app/components/CategoryBrowse.tsx`（`"use client"`）: 単語系7カテゴリのタブ（`browseCategories`。スキーマの10個のうち「タクシー基礎」「主要エリア解説」「その他お役立ち知識」はタブ未掲載）。選中は `useState`（初期値は先頭＝幹線道路）。`articles.filter(...).slice(0, 6)` で先頭6件を表示（2026-12-23）。0件時は「このカテゴリの記事はまだありません。」を出す。見た目は `max-w-[1052px]`、見出しに`faBookOpen`（`text-primary`）、タブ列は1行・横スクロール（`flex overflow-x-auto gap-4`）、各タブは`shrink-0 whitespace-nowrap border-zinc-400 rounded-full`＋`categoryStyles`の丸アイコン付き。選択中は色を反転、ホバーは下線（2026-12-30。ピンマップと同じ）。一覧は`ArticleCard`を`grid grid-cols-1 gap-[24px] md:grid-cols-3 md:gap-[30px]`で並べる（2026-12-08。区ページと同じ）。`key`は`map`の最外の要素である`ArticleCard`に付ける。一覧の下に「『{selectedCategory}』の記事をもっと見る」（`` `/genre/${categoryPaths[selectedCategory]}/` ``）と「すべての記事を見る」（`/articles/`）のリンクボタンを置く（`border-primary text-primary hover:bg-primary hover:text-white`、SP全幅・PC文字幅中央寄せ）

#### ジャンルから探す（専用ページ）

ハンバーガー用に、ジャンルごとの一覧URLを静的エクスポートする（2026-12-18）。エリアの `/area/{英字}/` と同じ型。

| ジャンル（日本語） | URL |
| --- | --- |
| 幹線道路 | `/genre/main-road/` |
| 交差点 | `/genre/intersection/` |
| 主要駅 | `/genre/station/` |
| 施設 | `/genre/facility/` |
| 通称がある道 | `/genre/named-road/` |
| 抜け道・定番ルート | `/genre/shortcut/` |
| 首都高 | `/genre/shutoko/` |
| タクシー基礎 | `/genre/taxi-basics/` |
| 主要エリア解説 | `/genre/area-guide/` |
| その他お役立ち知識 | `/genre/knowledge/` |

構成（PoC）:

- `poc/lib/schema.ts` の `categoryPaths`（上表）
- `poc/lib/articles.ts` の `getArticleSummariesByCategory(categoryName: Category)`: `frontMatter.category === categoryName` で集め、`ArticleSummary[]` を返す（区の `.includes` とは違い、ジャンルは単一値なので `===`）
- `poc/app/genre/[category]/page.tsx`: `generateStaticParams` は `Object.values(categoryPaths)`。英字→日本語は `categories.find`。0件時は「このジャンルの記事はまだありません。」。カードの `grid` は区ページと同じ

#### 新着・記事一覧

`/articles/`（2026-12-18）。ハンバーガーからの入り口（トップのメインには置かない。[UI・UX](../design/ui-ux.md#トップページの構成)）。

- 並びは **`publishedAt` の新しい順**（初回公開日。リライトで `updatedAt` だけ進んだ記事が上がらないようにする）
- `getArticleSummaries()` の返り値はキャッシュ配列のため、`[...getArticleSummaries()].sort(...)` でコピーしてから並べる（直接 `.sort()` すると他画面にも影響する）
- `poc/app/articles/page.tsx`: 見出し「新着・記事一覧」。カードは区／ジャンル一覧と同じ `ArticleCard`＋`grid`
- カードに出す日付は当面 `updatedAt` のみ。執筆日も出す案は未決（[UI・UXの記事カード](../design/ui-ux.md#記事カード一覧)）

devとビルドの違い:

- devは開かれたURLのページをその場で作る。対応表にない `/area/shibuy/` では `CityPage` が動き、`notFound()` の404になる（`if` がないと、空の `<h1>` がエラーなしで出る）
- ビルドでは `out/area/{英字}/index.html` が6つだけ書き出される。対応表にないURLはファイルがないので、ホスティングの404になる（`notFound()` は動かない）。本番のCloudflare Pagesでは `out/404.html` が404の画面として使われる（[インフラ設計](infrastructure.md#404の画面)）
- Pagefindは `data-pagefind-body` のあるページだけを索引するため、区のページは検索の対象にならない（`Indexed 5 pages` のまま）。区のページは記事のタイトルの寄せ集めなので、検索結果に出ないほうがよい

区のページはdevとビルド（`npm run build` → `npx pagefind --site out --serve`）の両方で、トップページの入口はdevで確認済み。

### 画像

`output: "export"` では `next/image` の自動の最適化がそのままでは使えないので、画像はビルドの前に変換して `public/` に置く。

- 形式は **WebPだけ**、品質は **80**、横幅は元のまま（編集の方針は [コンテンツモデル・編集方針](../design/content-model.md#画像)）
- 検索の評価につながるのは、形式そのものではなく、ページの表示の速さ（いちばん大きな画像や文字が出るまでの時間、LCP）を通して。PageSpeed Insightsも、WebPのような次世代フォーマットを勧めている
- 置き場所は `public/images/articles/{slug}/{n}.webp`（記事ごとのフォルダ、番号は1始まり）
- 変換の道具は **Node.jsのスクリプト＋`cwebp`（Homebrew）**。対応表の作成は `migration/wp-images.ts`、ダウンロードと変換は `migration/download-images.ts`。対応表は `migration/image-map.json`
- 記事との結び付きは、本文HTMLの `wp-image-{id}` と、本文に無いときの `featured_media` から拾う。メディア一覧のURLを `id` で引いて、英字の `destPath` に落とす

現行のWordPressのメディアライブラリ（2026-11-14にREST API `/wp-json/wp/v2/media` で確認）:

| 項目 | 結果 |
|---|---|
| 枚数 | 361枚（PNG 264枚、JPEG 97枚） |
| 合計 | 33.1MB |
| 1枚の大きさ | 真ん中の値57KB、大きいほうから1割の境目220KB、いちばん大きいもの342KB。1MBを超えるものはない |
| 横幅 | 真ん中の値842ピクセル、いちばん広いもの1920ピクセル（1600ピクセルを超えるものは3枚） |
| ファイル名 | 日本語（例: `ドン・キホーテ靖国通り沿い.png`） |
| 記事との結び付き | 246枚は、WordPressの上でどの記事にも結び付いていない。本文にURLで貼った画像はこうなることがあるので、使っていないという意味ではない |

`cwebp`（Homebrew）で2枚を試した結果:

| 品質 | ドン・キホーテ（元はPNGの56KB） | 昭和通り（元はJPEGの342KB） |
|---|---|---|
| 70 | 27KB（49%） | 43KB（13%） |
| 80 | 32KB（57%） | 52KB（15%） |
| 90 | 42KB（75%） | 69KB（20%） |
| ロスレス | 32KB | 110KB |

- Macの200%表示では、品質70でも気になる崩れはなかった。70と80の差は1枚4〜8KBほど。見比べたのが2枚だけで、小さい文字が読めることを優先して80にした
- 昭和通りのロスレスが大きいのは、JPEGのノイズも絵の一部として写すため。JPEGで失った線のくっきりさは、WebPにしても戻らない

WebPだけにした理由（Google Analytics、2026-08-16〜11-13の90日、「テクノロジー」→「ユーザーの環境の詳細」→「OSのバージョン」）:

- WebPを表示できないiOS 13以前は、50位までで11位の `iOS 13.2.3` だけだった。アクティブユーザー537に対して、エンゲージのあったセッションが9、エンゲージメント率1.68%、平均エンゲージメント時間0秒。12位の `iOS 26.6.0`（526人、40.73%、48秒）と比べて、人ではなく、iPhoneを名乗る自動の巡回プログラム（ボット）の可能性が高い
- Androidの4.x以前は50位までに出てこなかった
- 予備のPNG・JPEGを置くと、守れる人がほぼいないのに、ファイルが2倍になり、HTMLも複雑になる

移行の実行結果（2026-11-15）:

| 項目 | 結果 |
|---|---|
| 対応表の行数 | 348（記事に結び付いた画像。メディア全体の361枚とは一致しない） |
| 記事フォルダ | 307 |
| WebPファイル | 348（`poc/public/images/articles/`） |
| PoCの `thumbnail` | 5本とも `/images/articles/{slug}/1.webp` に合わせた |

ローカルのdev（`http://localhost:3001`）で、PoCの5本の `1.webp` が `200` / `image/webp` で届くことを確かめた。記事ページ（`poc/app/[slug]/page.tsx`）では、日付の下・本文の前に `<img src={article.thumbnail} …>` で表示する（2026-11-15。以前は YouTube iframe の上だったが、動画は本文側へ移した。`next/image` は使っていない。`public` 配下なのでパスはそのまま。本番ドメインを付けない）。

## 次のステップ

PoC（`poc/`）で、Markdown読み込み、Pagefindでの日本語検索、Zodでのスキーマ検証（`slug` の形、`slug` とファイル名の一致、使えない `slug` を含む）、サジェストUI、検索結果の一覧（Pagefind JS API + 自前UI）、ピンマップ（地理院タイル、自前のピン、ポップアップ、カテゴリの絞り込み、クラスタリング）、記事ページへのYouTubeの埋め込み、共通ヘッダーの検索モーダル、トップのジャンルから探す／エリアから探す（`/area/{英字}/` 含む）まで確認した。このときの記事は5本（施設、主要駅、抜け道・定番ルート、交差点が `pinmap: true`、幹線道路が `pinmap: false`。主要駅の `tokyostation-yaesu` に `youtube` あり）。最後に残っていたPagefindの日本語の区切り方と一致のきまりも調べ（[日本語の区切り方と一致のきまり](#日本語の区切り方と一致のきまり)）、技術検証を締めくくった。

その後、記事は試験版用に30本まで増やした（[WordPressからの移行](../operations/migration.md)）。記事本文の表示は、マーカー（色 `#fcb900`・下約40%塗りも2026-12-09本決め）・改行・画像のキャプション・外部リンク・YouTube・地図・枠線ブロック（検査・`div`・意味色は2026-12-09本決め）・リンクカード・廃止の印（色も同日本決め）、本文の見た目CSS仮（見出し・リスト・表・画像。2026-12-04）、画像の拡大仮（拡大時キャプションなし本決め・2026-12-09）・空の `alt` 警告・`youtube` front matter 廃止（2026-12-08）、iframe 16:9（地図も同じ・同日本決め）、一覧バッジ塗りなし（同日本決め）まで進めた（[記事本文の表示](#記事本文の表示)）。試験版のうち旧見出しがあった記事は、`## 重要事項` の枠に書き直した（2026-12-03。見出し名も2026-12-09本決め）。

本実装で次を行う（方針の正はdocs。Figmaは参考。大きなズレだけ照合し、細部のピクセル一致は追わない。[UI・UX設計のデザイン資料と実装](../design/ui-ux.md#デザイン資料と実装)）。

- （済み）PoCの記事を増やす。試験版用に30本まで増えた（ジャンル／エリアの一覧が区・カテゴリあたり0〜1本で試しにくかったため。本移行の手前としても）
- （済み・2026-12-21・PR #11）ピンマップのSP絞り込みボタン占有対策：1行・横スクロール化（地図上への重ねは不要とした）
- （済み）ハンバーガーメニューの機能初版・`/genre/{英字}/`・`/articles/`（2026-12-18）。見た目（stickyヘッダー・FAアイコン・縦メニュー・パネル内スクロール／背面ロック）も同日整え済み
- （済み・2026-12-27）共通フッター（ロゴ・説明文・カテゴリ／エリア／固定ページ／外部リンク・コピーライト。[共通フッター](#共通フッター2026-12-27)）
- 記事カードに `publishedAt` も出す案（未決）
- （済み・2026-12-30）ピンマップの見た目：ベースマップをベクトルタイルに変更、ピンの大きさと名前のラベル、ポップアップとカテゴリボタンの色、最初の表示範囲
- 検索で関係の薄い記事まで当たることへの対策
- 約300本の移行（本文Markdownへの画像の埋め込みを含む。表示側の実装の残りは、[記事本文の表示](#記事本文の表示)の「まだ実装していないもの」）

### 本実装の作業の内訳（2026-11-29）

本実装の作業を、分けて並べた。docsのあちこちの記述を集めて分類したもので、決めた計画ではない。作業ごとの時間の見積もりはない。全体の見積もりは、技術検証の残り・本実装・記事の移行・リリースを合わせて約170〜260時間（[機能要件](../requirements/features.md#最初の公開の範囲)）。

種類は、「コード」「決める」（方針やデザインを決める）、「記事」（文章・データを書く、直す）、「設定」（サービスの設定・運用）、「確認」のどれか。複数にまたがるものは、中心のものを書き、メモに補う。

**A. 土台（新しいリポジトリ。[ADR 0002](../decisions/0002-separate-implementation-repo.md)）**

| 作業 | 種類 | メモ |
| --- | --- | --- |
| 新しいリポジトリを作る | 設定 | 名前、作る時期、公開か非公開かは未決 |
| `poc/` のコードを移す | コード | 記事は `content/articles/` に入れる。`docs/`・`logs/`・`migration/` は入れない |
| Cloudflare Pagesを新しいリポジトリにつなぎ直す | 設定 | Root directory と Build watch paths を変える。`_headers` の `noindex` も移す |
| 記事を移す方法を決める | 決める | コピーするか、変換をやり直すか（未決） |

**B. 記事ページ**

| 作業 | 種類 | メモ |
| --- | --- | --- |
| 本文のパーツの残り | コード | 記事パーツの表示まわりは一通り済み（[記事本文の表示](#記事本文の表示)）。マーカー色・枠／廃止色・拡大キャプションなし・iframe 16:9・バッジ塗りなしは2026-12-09本決め |
| 本文のCSSの仕上げ | 決める／コード | レイアウト・余白・地色／accent／ニュートラル・Noto Sans JP まで仮決め（2026-12-08）。枠意味色・マーカー・バッジ塗りは2026-12-09本決め。残りはタイポ微調整など（[UI・UX](../design/ui-ux.md#ページの地色色トークン2026-12-08)） |
| 記事ページのデザイン | 決める | 重要ブロックの並び。「更新日時点の情報です」の注意書きの文言と置き場所は**済み（2026-12-20）**（メタのすぐ下に固定文言・`data-pagefind-ignore`） |

**C. 画面・共通部品**

| 作業 | 種類 | メモ |
| --- | --- | --- |
| ハンバーガーメニュー | コード | **済み（2026-12-18）**。機能＋見た目（sticky・FA・縦ナビ・スクロール）。中身はトップ／新着／カテゴリ10／エリア／サイトについて／リンク（X・YouTube）。2026-12-28にセクションの形・とじるボタン・ヘッダーの高さと幅を整えた |
| フッター | コード | **済み（2026-12-27）**。Zennを参考に、ロゴ・説明文・カテゴリ／エリア／固定ページ／X・YouTube・コピーライト。リンクの押しやすさは実機確認後（[UI・UX](../design/ui-ux.md#フッター2026-12-27決定)） |
| 新着への入口 | コード | **済み（2026-12-18）**。ハンバーガーから `/articles/`（`publishedAt` 新しい順）。トップのメインには置かない |
| PC・TB・SPのレスポンシブの仕上げ | コード | TBは今はPCと同じ側 |
| ロゴ・サイトアイコン | 決める | **済み（2026-12-27）**。ロゴは直線を多用したスタイリッシュなデザインで、スムーズに進むイメージを表現。ファビコンはTAXIの「T」を基本に、矢印で「このサイトを使って目的の方向へ進む」ことを表現。どちらもプライマリーカラーを使用（[UI・UX](../design/ui-ux.md#ロゴサイトアイコン)） |
| 色・フォント | 決める | 記事UIの地色・accent・ニュートラル・Noto は仮決め済み（2026-12-08）。枠3種・マーカー・廃止・バッジ塗りなし・検索リンク色は2026-12-09までに本決め／揃え済み |
**D. 検索とピンマップの仕上げ**

| 作業 | 種類 | メモ |
| --- | --- | --- |
| 検索で関係の薄い記事まで当たることへの対策 | 決める | 候補は3つ（そのまま受け入れる、並べ替える、完全一致検索） |
| ピンマップの、SPでの絞り込みボタンの置き方 | コード | **1行・横スクロールで済み（2026-12-21・PR #11）** |
| ピンマップの見た目 | コード | **済み（2026-12-30）**。ベースマップ、ピン、ポップアップ、カテゴリボタン、最初の表示範囲（[UI・UX](../design/ui-ux.md#ピンマップ)） |
| ピンマップの一覧表示と、地図内の検索の検討 | 決める | 別のブランチで検討する。現在地の表示は設けない（2026-12-30） |
| 遅い回線（Slow 4G）と遅いCPUでの確認 | 確認 | Chromeの開発者ツールで行う。トップページのSlow 4Gは確認した（2026-12-30、ズーム14の時点）。遅いCPUは未確認 |
| ベースマップの変更 | コード | **済み（2026-12-30）**。地理院のベクトルタイル＋MapLibre GL JS |

**E. 固定ページ**

| 作業 | 種類 | メモ |
| --- | --- | --- |
| `howtouse`、`what-is-tokyotaximap`、`privacy-policy-2` | 記事 | **土台は済み（2026-12-25）**。TSXページ・メニュー・サイトマップ・`reservedSlugs`。本文を入れた（2026-12-25）。`privacy-policy-2` はAdSenseに必要。フッターからもリンクする（2026-12-27） |
| 運営者のプロフィールページ | 記事 | 名前の出し方、写真、連絡先は未決（[SEO・AEO](../design/seo.md)） |
| `mini-wordbook`、`index` のURLの扱い | 決める | **決定（2026-12-25）**: ページは作らず、`reservedSlugs` で予約のみ。公開後の機能を作るときに、ページの形を決める |

**F. SEO（[SEO・AEO](../design/seo.md)）**

| 作業 | 種類 | メモ |
| --- | --- | --- |
| `generateMetadata`（`description`、`canonical`、タイトルの形、OGP画像） | コード | **済み（PR #5）**。記事ページ表示の `description` は PR #3。メタはタイトル形・任意の description・canonical・OGP（`thumbnail`）・試験版 `metadataBase`。無い記事の description フォールバックは「出さない」本決め（2026-12-09） |
| 構造化データ（JSON-LD、`Article`） | コード | **初版済み（2026-12-18）**。`author` はプロフィールページのあとに決める |
| `sitemap.xml`、`robots.txt` | コード | **済み（2026-12-18）**。`app/robots.ts`・`app/sitemap.ts`。試験版ドメイン。インデックス抑制は `_headers` の `noindex` に任せる |
| 404ページ | コード | **済み（2026-12-18）**。`app/not-found.tsx` → `out/404.html`。試験版は全体 `noindex` |

**G. 記事の約300本の移行（[WordPressからの移行](../operations/migration.md)）**

| 作業 | 種類 | メモ |
| --- | --- | --- |
| 変換スクリプトの残り | コード | 枠線ブロック（`:::block`）、吹き出し、アラートの変換 |
| WordPressにないfront matterの項目を手で埋める | 記事 | 1本10〜15分の見積もり。約300本で50〜75時間（掛け算） |
| 本文の確認と、表示の確認 | 記事 | |
| 内部リンクで、行き先のない記事の扱い | 決める | 文字だけにする、など。本番までに決める |
| タイトルを検索されやすい言葉に直す | 記事 | 直し方は記事ごと（[SEO・AEO](../design/seo.md)） |

**H. リリース**

| 作業 | 種類 | メモ |
| --- | --- | --- |
| ドメインの切り替え | 設定 | ネームサーバーをCloudflareに変える（2027年2〜3月） |
| `noindex` を外す | 設定 | 外し忘れると、本番が検索結果から消えていく |
| サイトマップをSearch Consoleに登録する | 設定 | |
| 旧WordPressのURLが、新しいサイトで同じ記事に着くかの確認 | 確認 | docsに作業として書かれていない。「記事URLを引き継ぐ」方針からの追加 |
| 旧WordPressとロリポップの扱い | 設定 | 旧WordPressはしばらく残せる。ロリポップの契約更新日は2027-03-23 |

**I. 公開後**

QRコードによる共有、さくいん、ミニ単語帳（あわせて検索の対象にする）、既存記事の順次リライト。将来の構想として、電波がなくても読める仕組み（PWA）、記事データのJSON、タクシー知識専用のAI。

Google AnalyticsとAdSenseの設置は、docsに作業としては書かれていない（前提としては出てくる）。作業に入る前に、書き足す。

ホスティングはCloudflare Pages（無料プラン）に決めた。理由、ビルドの設定、404の画面、試験版、ドメインの切り替えは [インフラ設計](infrastructure.md) を参照。試験版は `https://tokyotaximap-docs.pages.dev/` に置いた（2026-11-12）。最初の公開の範囲は [機能要件](../requirements/features.md#最初の公開の範囲) を参照。

## 未決定事項

- （2026-12-09に本決め済み）黄色マーカー色 `#fcb900`、拡大時キャプションなし、iframe は YouTube／地図とも 16:9、一覧カテゴリバッジは塗りなし。枠線ブロック・廃止の意味色も同日までに本決め済み
- `tags` のenumリスト
- `poc/` から本実装への移り方・監視（ビルドの設定は決定。[インフラ設計](infrastructure.md#ビルドの設定)）
- ミニ単語帳のデータ形式とPagefindへの載せ方（最初の公開後）
- ピンマップの一覧表示（見えている範囲のピンの一覧）の形と、地図内の検索（別のブランチで検討する）
- （2026-12-30に決め済み）ベースマップは地理院のベクトルタイル。提供が終わったときなどの代わりの候補はOpenFreeMap（[ピンマップ](#ピンマップ)）
- 検索で関係の薄い記事まで当たることへの対策（そのまま受け入れる、検索語そのものを含む記事を上に並べる、完全一致検索。[日本語の区切り方と一致のきまり](#日本語の区切り方と一致のきまり)）
- 本文Markdownへの画像の埋め込み（表示側は実装済み。約300本への一括の移行は、記事本文の移行と一緒に進める。対応表はある）
- （2026-12-25に決め済み）固定ページの扱い（TSXページで直接作る。`mini-wordbook`・`index` は予約のみ。[固定ページ](#固定ページ2026-12-25決定)）
- （2026-12-18に決め済み）新着・記事一覧の入り口はハンバーガー（`/articles/`。トップのメインには置かない）。並びは `publishedAt` 新しい順
- 記事カードに執筆日（`publishedAt`）と更新日（`updatedAt`）の両方を出すか（案あり。並びと表示の食い違い防止）
- 「エリアから探す」チップの角丸（`rounded-full`化）や枠線色の統一、ハンバーガーメニュー等の「ジャンル→カテゴリ」表示文言揃えの検討
- 「エリアから探す」チップの枠線色・角丸統一、およびハンバーガーメニュー等の「ジャンル→カテゴリ」表示文言の揃え（後回し）
- 記事データのJSONの書き出し（将来）。静的エクスポートでも、Route Handler（`route.ts`）の `GET` はビルド時に静的なファイルになり、JSONを書き出せる（`node_modules/next/dist/docs/01-app/02-guides/static-exports.md` の233〜235行目）。どのキーを出すかは、使うアプリを作るときに決める（[機能要件](../requirements/features.md#データの再利用将来の構想)）
- ユーザーにやさしい導線の整備（検索結果0件時の記事一覧・トップへの案内リンクなど、サイト全体の方針として別途検討・設計する）
- フッターのリンクの押しやすさ（余白。実機で触ってから決める。2026-12-27）

## Q&A（検討ログ）

### 日時: 2026-07-20 — 全文検索エンジンの選定

**Q. 全文検索の基礎から知りたい。Pagefind / FlexSearchとは何か。**

全文検索は、タイトルだけでなく本文も含めてキーワードで探すこと。高速化のため、あらかじめ「単語 → どの記事にあるか」の索引（転置インデックス）を作る。Pagefind / FlexSearchは、その索引をブラウザ側で使うための道具で、データベースやCMSではない。

日本語はスペース区切りがないため、単語分割（形態素解析やN-gram / CJK分割）が必要になる。

**Q. PagefindとFlexSearchの違いは。**

|          | Pagefind                      | FlexSearch                                 |
| -------- | ----------------------------- | ------------------------------------------ |
| 方式     | ビルド後HTMLから索引生成      | JSライブラリ。索引データは自前で組み立てる |
| 日本語   | CJK対応が比較的そのまま使える | 追加の工夫（Kuromoji等）が必要なことが多い |
| UI       | 同梱あり（カスタムも可）      | 自前                                       |
| 向く規模 | 静的サイト・数百〜数千ページ  | 柔軟なフィールド制御が必要なとき           |

**Q. Tokyo Taxi Mapではどちらを選ぶか。**

**Pagefindを採用する。** HTMLを食わせる手間の少なさ、日本語対応のしやすさ、600本・Git + Markdown・ひとり開発という前提に合うため。Algolia等の外部SaaSは規模・コスト面で第一候補にしない。

**Q. Pagefindなら全部お任せか。**

いいえ。索引と日本語分割はPagefindが担うが、次は自前設計が必要。

1. `keywords` をHTMLに出す（`data-pagefind-meta`）
2. サジェストの表示ルール（常に `title`）をUIで実装する
3. ミニ単語帳をHTMLとして存在する形にする
4. Phase 1〜3の運用（タイポ蓄積など）はそのまま有効

**Q. `keywords` をどうHTMLに出力するか。**

記事テンプレートでhidden要素として埋め込む。

```html
<div hidden aria-hidden="true">
  <span data-pagefind-meta="keywords">ミッドタウン, 六本木ミッド</span>
</div>
```

読者向け表示ではなく検索用の補助データとして扱い、本文と分離する。

**Q. サンプル記事の設計に進んでよいか。**

よい。front matterと検索方針が固まった今が適切なタイミング。未決定の `tags` enum・ホスティング・Pagefind実装詳細は、サンプル記事を止める理由にはならない。

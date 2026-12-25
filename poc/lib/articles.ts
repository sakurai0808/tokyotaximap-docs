// Markdownファイル→アプリが使えるデータ に変換する層をここで作る(UIとデータ取得を分離)

import fs from "fs"; // ファイルの読み込み・存在確認などできる
import path from "path"; // パスを結合させる
import matter from "gray-matter"; // front matterを分割
import { remark } from "remark";
import remarkGfm from "remark-gfm";
import { defaultSchema } from "hast-util-sanitize"; // HTMLの安全設定の初期値
import {
  articleSchema,
  type Category,
  type ArticleFrontMatter,
  type City,
} from "./schema";
import { properties, startsWith, string, z } from "zod";
import remarkRehype from "remark-rehype";
import rehypeStringify from "rehype-stringify";
import rehypeRaw from "rehype-raw";
import rehypeSanitize from "rehype-sanitize";
import remarkDirective from "remark-directive";
import { title } from "process";

// 記事ディレクトリを定義する
const articlesDir = path.join(process.cwd(), "content/articles");

export type Article = ArticleFrontMatter & {
  slug: string;
  contentHtml: string;
};

// 使えないslugを定義する
const reservedSlugs = [
  "area",
  "search",
  "pagefind",
  "404",
  "genre",
  "articles",
  "howtouse",
  "what-is-tokyotaximap",
  "privacy-policy-2",
  "mini-wordbook",
  "index",
];

// 全ての記事のデータの一覧を作る関数
export function getAllSlugs(): string[] {
  return fs
    .readdirSync(articlesDir) // ファイル名一覧を読み込む
    .filter((file) => file.endsWith(".md")) // 末尾が.mdのものだけフィルタリング
    .map((file) => file.replace(/\.md$/, "")); // 「.md」を除去
}

// 一覧ページ用の型。用途をArticleと分ける
export type ArticleSummary = {
  slug: string;
  title: string;
  category: string;
  publishedAt: string;
  updatedAt: string;
  thumbnail: string;
  status?: "廃止";
};

// 記事を読み込み、型が合っていなければビルドを中止する。frontMatterの作成
function readArticleFile(slug: string) {
  const filePath = path.join(articlesDir, `${slug}.md`);
  const raw = fs.readFileSync(filePath, "utf8");
  const { data, content } = matter(raw);

  const result = articleSchema.safeParse(data); // Zodで検証
  if (!result.success) {
    throw new Error(
      `${slug}.md のfront matterが不正です\n${z.prettifyError(result.error)}`, // prettifyErrorで、人が読みやすい文字列にする
    );
  }

  if (result.data.slug !== slug) {
    throw new Error(
      `${slug}.mdのfront matterの「${result.data.slug}」がファイル名と一致しません`,
    );
  }

  if (reservedSlugs.includes(slug)) {
    throw new Error(`${slug}.mdの「${slug}」はslugに使用することはできません`);
  }

  return { frontMatter: result.data, content }; // 検証済みのデータに「frontMatter」という名前をつけて、本文(content)と一緒にオブジェクトとして返す
}

// front matterから、一覧用のデータ(ArticleSummary)を作る
function toArticleSummary(
  slug: string,
  frontMatter: ArticleFrontMatter,
): ArticleSummary {
  return {
    slug,
    title: frontMatter.title,
    category: frontMatter.category,
    publishedAt: frontMatter.publishedAt,
    updatedAt: frontMatter.updatedAt,
    thumbnail: frontMatter.thumbnail,
    status: frontMatter.status,
  };
}

// 覚え書き用の箱を置く
let articleSummariesCache: ArticleSummary[] | null = null;

// 全記事のスラッグ、タイトルを返す関数
export function getArticleSummaries(): ArticleSummary[] {
  // cacheがnullでなければ、そのまま返す
  if (articleSummariesCache !== null) {
    return articleSummariesCache;
  }
  const summaries = getAllSlugs().map((slug) => {
    const { frontMatter } = readArticleFile(slug);

    return toArticleSummary(slug, frontMatter);
  });
  articleSummariesCache = summaries; // 箱に入れて返す
  return summaries;
}

// 記事の内容を読み取ってMarkdownからHTMLに出力する関数
// Markdownの木（mdast）の中の節を表す型（ここでは最低限の形だけ決める）
type MdNode = {
  type: string;
  value?: string;
  children?: MdNode[];
  data?: {
    hProperties?: Record<string, string>;
    hName?: string;
    directiveLabel?: boolean;
  };
  tagName?: string;
  properties?: Record<string, unknown>; // 何でも入る箱
  name?: string;
  attributes?: Record<string, string>;
};

// テーブルを横スクロールに対応するためのラッパーを作る
function rehypeTableScroll() {
  return (tree: MdNode) => {
    const walk = (node: MdNode) => {
      if (!node.children) return;

      node.children = node.children.map((child) => {
        if (child.tagName === "table") {
          return {
            type: "element",
            tagName: "div",
            properties: { className: ["table-scroll"] },
            children: [child],
          };
        }
        walk(child);
        return child;
      });
    };
    walk(tree);
  };
}

// 節の中の文字を、順番につなげて1つの文字列にする（見出し「**北の丸IC**」なども、文字だけ取り出す）
function nodeText(node: MdNode): string {
  if (typeof node.value === "string") return node.value;
  return (node.children ?? []).map(nodeText).join("");
}

// 見出し（h2・h3）に、見出しの文字と同じ id を付ける。本文中の「#北の丸IC」へのリンクが飛べるようにするため
function remarkHeadingIds() {
  return (tree: MdNode) => {
    const walk = (node: MdNode) => {
      if (node.type === "heading") {
        node.data = { ...node.data, hProperties: { id: nodeText(node) } };
      }
      node.children?.forEach(walk);
    };
    walk(tree);
  };
}

// 空白だけの文字の節を除いた、子どもの配列を返す
function removeBlankText(children: MdNode[]): MdNode[] {
  return children.filter(
    (child) => !(child.type === "text" && child.value?.trim() === ""),
  );
}

// 画像にはfigcaptionをつけられるようにする
function rehypeFigure() {
  return (tree: MdNode) => {
    const walk = (node: MdNode) => {
      if (node.tagName === "p") {
        const kids = removeBlankText(node.children ?? []);
        if (kids.length === 1 && kids[0].tagName === "img") {
          node.tagName = "figure";

          const title = kids[0].properties?.title;
          if (typeof title === "string") {
            const caption = { type: "text", value: title };
            const figcaption = {
              type: "element",
              tagName: "figcaption",
              children: [caption],
            };

            node.children = [kids[0], figcaption];
          }
        }
      }
      node.children?.forEach(walk);
    };
    walk(tree);
  };
}

// 画像の空のaltを見つけて警告する(ビルドは止めない)
function rehypeEmptyAltWarn(options: { slug: string }) {
  return (tree: MdNode) => {
    const walk = (node: MdNode) => {
      if (node.tagName === "img") {
        const alt = node.properties?.alt;
        const empty = typeof alt != "string" || alt.trim() === "";
        if (empty) {
          const src =
            typeof node.properties?.src === "string"
              ? node.properties.src
              : "(srcなし)";
          console.warn(`[空のalt]があります。 ${options.slug}.md: ${src}`);
        }
      }
      node.children?.forEach(walk);
    };
    walk(tree);
  };
}

// 外部リンクにtargetとrelを足す関数
function rehypeExternalLink() {
  return (tree: MdNode) => {
    const walk = (node: MdNode) => {
      const href = node.properties?.href;
      if (
        node.tagName === "a" &&
        typeof href === "string" &&
        href.startsWith("http")
      ) {
        node.properties ??= {}; // undefinedなら{}を入れる
        node.properties.target = "_blank";
        node.properties.rel = ["noopener"];
      }
      node.children?.forEach(walk);
    };
    walk(tree);
  };
}

// YouTubeのリンクをiframeで表示するようにする関数
function rehypeYouTube() {
  return (tree: MdNode) => {
    const walk = (node: MdNode) => {
      const kids = removeBlankText(node.children ?? []);
      const href = kids[0]?.properties?.href;
      if (
        node.tagName === "p" &&
        kids.length === 1 &&
        kids[0].tagName === "a" &&
        typeof href === "string" &&
        (href.startsWith("https://www.youtube.com/watch?v=") ||
          href.startsWith("https://youtu.be/"))
      ) {
        let youtubeId = "";
        // YouTubeのIDは2通りあるので分岐させる
        if (href.startsWith("https://www.youtube.com/watch?v=")) {
          youtubeId = href.split("v=")[1];
        } else {
          youtubeId = href.split("youtu.be/")[1];
        }
        youtubeId = youtubeId.split("&")[0].split("?")[0];
        const src = `https://www.youtube-nocookie.com/embed/${youtubeId}`;
        node.tagName = "iframe"; // 名前をiframeにする
        node.children = []; // 中身である子は空にする
        node.properties = {
          src: src,
          title: "YouTube動画",
          allow:
            "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share",
          allowFullScreen: true,
          loading: "lazy",
          referrerPolicy: "strict-origin-when-cross-origin",
        };
      }
      node.children?.forEach(walk);
    };
    walk(tree);
  };
}

// GoogleマップのURLをiframeで表示する関数
function rehypeGoogleMap() {
  return (tree: MdNode) => {
    const walk = (node: MdNode) => {
      const kids = removeBlankText(node.children ?? []);
      const href = kids[0]?.properties?.href;
      if (
        node.tagName === "p" &&
        kids.length === 1 &&
        kids[0].tagName === "a" &&
        typeof href === "string" &&
        href.startsWith("https://www.google.com/maps/embed")
      ) {
        node.tagName = "iframe";
        node.children = [];
        node.properties = {
          src: href, // GoogleマップのURLはそのまま差し込める
          title: "Googleマップ",
          loading: "lazy",
          referrerPolicy: "no-referrer-when-downgrade",
        };
      }
      node.children?.forEach(walk);
    };
    walk(tree);
  };
}

// リンクカードを表示させる関数
function rehypeLinkCard(options: { articles: ArticleSummary[] }) {
  return (tree: MdNode) => {
    const walk = (node: MdNode) => {
      const kids = removeBlankText(node.children ?? []);
      const href = kids[0]?.properties?.href;

      if (
        node.tagName === "p" &&
        kids.length === 1 &&
        kids[0].tagName === "a" &&
        typeof href === "string" &&
        href.startsWith("/") &&
        href.endsWith("/") &&
        !href.slice(1, -1).includes("/")
        // href.startsWith~以降は、「/で始まり/で終わり、間に/もない」=「サイト内の記事でありエリアから辿った記事などではない」という意味
      ) {
        const slug = href.slice(1, -1);
        const article = options.articles.find((a) => a.slug === slug); // 一覧から一致する記事を探す

        // 一致がなければ何もしない
        if (!article) {
          return;
        }

        node.tagName = "a";
        node.properties = {
          href,
          className: ["link-card"],
        };
        node.children = [
          {
            type: "element",
            tagName: "img",
            properties: {
              src: article.thumbnail,
              alt: "",
            },
            children: [],
          },
          {
            type: "element",
            tagName: "span",
            properties: {},
            children: [
              {
                type: "text",
                value: article.title,
              },
            ],
          },
        ];
      }

      node.children?.forEach(walk);
    };
    walk(tree);
  };
}

// 枠線ブロックを作成する関数
function remarkBlock(options: { slug: string }) {
  return (tree: MdNode) => {
    const walk = (node: MdNode) => {
      if (node.type === "containerDirective" && node.name === "block") {
        const type = node.attributes?.type;
        if (
          !(type === "important" || type === "reference" || type === "plain")
        ) {
          throw new Error(
            `${options.slug}.mdの:::blockのtypeが不正です(${type})。important/reference/plainのどれかを書いてください`,
          ); // Error()の終わり
        } // if()の終わり

        if (!node.children?.[0]?.data?.directiveLabel) {
          throw new Error(
            `${options.slug}.mdの:::blockのタイトルがありません。:::block[タイトル]{type=...}の形で書いてください`,
          );
        }

        node.data = {
          ...node.data,
          hProperties: { className: `block-${type}` },
          hName: "div",
        };
      }
      node.children?.forEach(walk);
    };
    walk(tree);
  };
}

export async function getArticleBySlug(slug: string): Promise<Article | null> {
  // slugから.mdファイルのパスを組み立てる
  const filePath = path.join(articlesDir, `${slug}.md`);

  // 存在しないスラッグはnullを返す
  if (!fs.existsSync(filePath)) {
    return null;
  }

  const { frontMatter, content } = readArticleFile(slug);

  const processed = await remark()
    .use(remarkGfm) // GFM(表などの拡張機能)を解析できるようにする
    .use(remarkDirective) // :::blockの記法のために必要
    .use(remarkBlock, { slug })
    .use(remarkHeadingIds) // 見出しに id を付ける（同じページ内のリンクを飛べるようにする）
    .use(remarkRehype, { allowDangerousHtml: true }) // Markdownの生HTMを捨てないようにする
    .use(rehypeRaw)
    .use(
      rehypeSanitize,
      // 安全検査。初期値は id に「user-content-」を付けるため、リンク先の #見出し と合わなくなる。付けないように変える（ほかの安全設定は初期値のまま）
      {
        ...defaultSchema,
        tagNames: [...(defaultSchema.tagNames ?? []), "mark"],
        attributes: {
          ...defaultSchema.attributes,
          div: [
            ...(defaultSchema.attributes?.div ?? []),
            ["className", /^block-(important|reference|plain)$/],
          ],
        },
        clobberPrefix: "",
      },
    )
    .use(rehypeEmptyAltWarn, { slug })
    .use(rehypeFigure)
    .use(rehypeExternalLink)
    .use(rehypeYouTube)
    .use(rehypeGoogleMap)
    .use(rehypeLinkCard, { articles: getArticleSummaries() }) // articlesというキー名で、サマリー一覧を返す。関数ではoptions.articlesとして扱える
    .use(rehypeTableScroll)
    .use(rehypeStringify)
    .process(content); // Markdown文字列をHTML出力

  return {
    ...frontMatter,
    slug,
    contentHtml: processed.toString(),
  };
}

export type SuggestItem = {
  slug: string; // リストを表示するときのkeyとして使用
  title: string;
  keywords: string[];
};

// サジェストに必要なデータを集める関数
export function getSuggestItems(): SuggestItem[] {
  return getAllSlugs().map((slug) => {
    const { frontMatter } = readArticleFile(slug);

    return {
      slug,
      title: frontMatter.title,
      keywords: frontMatter.keywords,
    };
  });
}

// ピンマップ用の型を定義
export type PinmapItem = {
  slug: string;
  title: string;
  category: Category;
  location: { lat: number; lng: number };
  summary: string;
};

// ピンマップに必要なデータを集める関数
export function getPinmapItems(): PinmapItem[] {
  const pinmapItemList: PinmapItem[] = [];

  for (const slug of getAllSlugs()) {
    const { frontMatter } = readArticleFile(slug);

    if (frontMatter.pinmap) {
      pinmapItemList.push({
        // 必要な項目だけで作ったオブジェクトを追加する
        slug,
        title: frontMatter.title,
        category: frontMatter.category,
        location: frontMatter.location,
        summary: frontMatter.summary,
      });
    }
  }

  return pinmapItemList;
}

// 区名を受け取って、ArticleSummaryを返す
export function getArticleSummariesByCity(cityName: City): ArticleSummary[] {
  const articleSummariesByCity: ArticleSummary[] = [];

  for (const slug of getAllSlugs()) {
    const { frontMatter } = readArticleFile(slug);

    if (frontMatter.city.includes(cityName)) {
      articleSummariesByCity.push(toArticleSummary(slug, frontMatter));
    }
  }

  return articleSummariesByCity;
}

// ジャンル名を受け取って、ArticleSummaryを返す
export function getArticleSummariesByCategory(
  categoryName: Category,
): ArticleSummary[] {
  const articleSummariesByCategory: ArticleSummary[] = [];

  for (const slug of getAllSlugs()) {
    const { frontMatter } = readArticleFile(slug);

    if (frontMatter.category === categoryName) {
      articleSummariesByCategory.push(toArticleSummary(slug, frontMatter));
    }
  }

  return articleSummariesByCategory;
}

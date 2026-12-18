// Zodでスキーマ検証

import { z } from "zod";

// カテゴリ
export const categories = [
  "幹線道路",
  "交差点",
  "主要駅",
  "施設",
  "通称がある道",
  "抜け道・定番ルート",
  "首都高",
  "タクシー基礎",
  "主要エリア解説",
  "その他お役立ち知識",
] as const; // 配列の型を具体的な値の集まりにできる

export type Category = (typeof categories)[number];

// 区名
export const cities = [
  "渋谷区",
  "新宿区",
  "中央区",
  "千代田区",
  "港区",
  "都心以外の区",
] as const; // 値の一覧を型として使うので、「as const」

export type City = (typeof cities)[number];

export const cityPaths: Record<City, string> = {
  渋谷区: "shibuya",
  新宿区: "shinjuku",
  中央区: "chuo",
  千代田区: "chiyoda",
  港区: "minato",
  都心以外の区: "others",
};

export const categoryPaths: Record<Category, string> = {
  幹線道路: "main-road",
  交差点: "intersection",
  主要駅: "station",
  施設: "facility",
  通称がある道: "named-road",
  "抜け道・定番ルート": "shortcut",
  首都高: "shutoko",
  タクシー基礎: "taxi-basics",
  主要エリア解説: "area-guide",
  その他お役立ち知識: "knowledge",
};

const dateSchema = z.date().transform((d) => d.toISOString().slice(0, 10)); // Dateとして受け取り、YYYY-MM-DDの文字列に変換する

// front matterのルールを決める
// メソッドチェーンの順番に注意。中身を確かめるルールを先に書き、包むものは最後に記述する
const baseSchema = z.object({
  title: z.string().min(1),
  slug: z
    .string()
    .regex(
      /^[a-z0-9][a-z0-9_-]*$/,
      "slugを確認してください。1文字目は英小文字か数字のみが使えます。2文字目以降は英小文字、数字、ハイフン、アンダースコアが使用できます。",
    ), // スラッグを縛る
  category: z.enum(categories),
  city: z.array(z.enum(cities)),
  keywords: z.array(z.string()),
  publishedAt: dateSchema,
  updatedAt: dateSchema,
  tags: z.array(z.string()),
  thumbnail: z.string(),
  description: z.string().min(1).optional(),
  status: z.literal("廃止").optional(), // 文字列の中で"廃止"だけを許す
  abolishedAt: z
    .string()
    .regex(
      /^\d{4}-\d{2}$/,
      "abolishedAtはYYYY-MMの形で書いてください(例: 2025-04)",
    )
    .optional(),
});

export const articleSchema = z
  .discriminatedUnion("pinmap", [
    // pinmapの値によって使うルールを決める
    baseSchema.extend({
      pinmap: z.literal(true),
      location: z.object({ lat: z.number(), lng: z.number() }),
      summary: z.string().min(1),
    }),
    baseSchema.extend({
      pinmap: z.literal(false),
    }),
  ])
  .superRefine((data, ctx) => {
    if (data.status === "廃止" && !data.abolishedAt) {
      ctx.addIssue({
        code: "custom",
        message:
          "statusが「廃止」のときは、abolishedAt(YYYY-MM)も書いてください",
        path: ["abolishedAt"],
      });
    }

    if (data.abolishedAt && data.status !== "廃止") {
      ctx.addIssue({
        code: "custom",
        message: "abolishedAtを書くときは、status: 廃止も書いてください",
        path: ["status"],
      });
    }

    if (data.status === "廃止" && data.pinmap !== false) {
      ctx.addIssue({
        code: "custom",
        message: "statusが「廃止」のときは、pinmap: falseにしてください",
        path: ["pinmap"],
      });
    }
  });

export type ArticleFrontMatter = z.infer<typeof articleSchema>;

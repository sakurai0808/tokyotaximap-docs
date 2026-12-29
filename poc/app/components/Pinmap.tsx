// ピンマップを表示

"use client";

// Leaflet関連
import { MapContainer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import MarkerClusterGroup from "react-leaflet-cluster";
import "react-leaflet-cluster/dist/assets/MarkerCluster.css";
import "react-leaflet-cluster/dist/assets/MarkerCluster.Default.css";

import type { PinmapItem } from "@/lib/articles";

import Link from "next/link";

import type { Category } from "@/lib/schema"; // カテゴリの型をインポート
import { categoryStyles } from "@/lib/categoryStyles";
import { useState } from "react";

import { renderToStaticMarkup } from "react-dom/server";

// FontAwesome
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import VectorBasemap from "./VectorBasemap";

const pinCategories: Category[] = [
  "交差点",
  "主要駅",
  "施設",
  "抜け道・定番ルート",
  "通称がある道",
  "首都高",
];

// ピンのアイコンをつくる関数
function createPinIcon(title: string, category: Category) {
  const categoryColor = categoryStyles[category].color; // 2段で項目を取り出す
  const categoryIcon = categoryStyles[category].icon;

  return L.divIcon({
    html: renderToStaticMarkup(
      <div
        className="relative h-8 w-8 text-base rounded-full border-2 border-white flex items-center justify-center text-white shadow-md"
        style={{ backgroundColor: categoryColor }}
      >
        <FontAwesomeIcon icon={categoryIcon} />
        {/* 名前のラベル */}
        <div className="absolute top-full left-1/2 -translate-x-1/2 mt-1 w-max max-w-40 truncate rounded-xl border border-zinc-300 bg-white/90 px-2 py-0.5 text-xs font-bold text-zinc-900">
          {title}
        </div>
      </div>,
    ),
    className: "pinmap-icon", // 独自の名前(クラス)をつけないとLeaflet標準のデザインがついてしまう
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -16],
  });
}

export default function Pinmap({ items }: { items: PinmapItem[] }) {
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(
    null,
  ); // カテゴリの選択状態
  const visibleItems =
    selectedCategory === null
      ? items
      : items.filter((item) => item.category === selectedCategory);

  return (
    <div className="space-y-3">
      <div className="flex overflow-x-auto gap-2">
        <button
          type="button"
          aria-pressed={selectedCategory === null}
          onClick={() => setSelectedCategory(null)}
          className={`shrink-0 whitespace-nowrap cursor-pointer rounded-full border border-zinc-400 px-3.5 py-1.5 text-sm inline-flex items-center gap-1.5
            ${selectedCategory === null ? "font-bold bg-zinc-800 text-white border-zinc-800" : "hover:underline"}`}
        >
          すべて
        </button>
        {pinCategories.map((cat) => (
          <button
            key={cat}
            type="button"
            aria-pressed={selectedCategory === cat}
            onClick={() => setSelectedCategory(cat)}
            style={
              selectedCategory === cat
                ? {
                    backgroundColor: categoryStyles[cat].color,
                    borderColor: categoryStyles[cat].color,
                  }
                : undefined
            }
            className={`shrink-0 whitespace-nowrap cursor-pointer rounded-full border border-zinc-400 px-3.5 py-1.5 text-sm inline-flex items-center gap-1.5
              ${selectedCategory === cat ? "font-bold text-white" : "hover:underline"}`}
          >
            <span
              style={
                selectedCategory === cat
                  ? {
                      backgroundColor: "white",
                      color: categoryStyles[cat].color,
                    }
                  : {
                      backgroundColor: categoryStyles[cat].color,
                      color: "white",
                    }
              }
              className="inline-flex h-5 w-5 items-center justify-center rounded-full text-xs font-bold"
            >
              <FontAwesomeIcon icon={categoryStyles[cat].icon} />
            </span>
            {cat}
          </button>
        ))}
      </div>
      <MapContainer
        center={[35.675, 139.73]}
        zoom={13}
        maxZoom={18}
        className="h-[55vh] md:h-[65vh] lg:h-[75vh]"
      >
        <VectorBasemap />
        <MarkerClusterGroup
          chunkedLoading // 少しずつ読み込む
          disableClusteringAtZoom={16}
        >
          {visibleItems.map((item) => (
            <Marker
              key={item.slug}
              position={item.location}
              icon={createPinIcon(item.title, item.category)}
              title={`${item.category}: ${item.title}`}
            >
              <Popup>
                <div className="flex flex-col gap-2 p-1">
                  <strong className="text-base">{item.title}</strong>
                  <p className="text-base">{item.summary}</p>
                  {/* タクマップ記事リンクボタン */}
                  <Link
                    href={`/${item.slug}/`}
                    className="bg-primary !text-white border border-primary hover:bg-white hover:!text-primary transition-colors font-bold rounded-full block w-full text-center py-3"
                  >
                    解説記事を見る
                  </Link>
                  {/* GoogleMapのリンクボタン */}
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${item.location.lat},${item.location.lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-[#4285f4] !text-white border border-[#4285f4] hover:bg-white hover:!text-[#4285f4] transition-colors font-bold rounded-full block w-full text-center py-3"
                  >
                    GoogleMapで確認
                  </a>
                </div>
              </Popup>
            </Marker>
          ))}
        </MarkerClusterGroup>
      </MapContainer>
    </div>
  );
}

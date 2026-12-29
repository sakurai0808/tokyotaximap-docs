"use client";

import { useEffect } from "react";
import { useMap } from "react-leaflet";
import { setWorkerUrl } from "maplibre-gl";
import { maplibreGL } from "@maplibre/maplibre-gl-leaflet";
import "maplibre-gl/dist/maplibre-gl.css";

// 地図データを裏側で処理するファイルの場所を教える
setWorkerUrl(
  new URL(
    "maplibre-gl/dist/maplibre-gl-worker.mjs",
    import.meta.url,
  ).toString(),
);

// ベースマップを作る関数
export default function VectorBasemap() {
  const map = useMap();

  useEffect(() => {
    const layer = maplibreGL({ style: "/map-style.json" }); // このjsonのスタイルで層をまず作る
    layer.addTo(map); // 地図に載せる

    return () => {
      layer.remove(); // 古いシートが残らないように片付ける
    };
  }, [map]); // mapが変わったかどうかがキーになっている

  return null;
}

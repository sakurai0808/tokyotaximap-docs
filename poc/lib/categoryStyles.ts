// カテゴリごとのアイコンや色の設定ファイル

import type { Category } from "./schema";

import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import {
  faHouse,
  faRoute,
  faRoad,
  faTruckFast,
  faTrainSubway,
  faTrafficLight,
  faLocationDot,
} from "@fortawesome/free-solid-svg-icons";

export const categoryStyles: Record<
  Category,
  { color: string; icon: IconDefinition }
> = {
  // すべてのカテゴリをキーに持ち、値は色とラベルの組
  幹線道路: { color: "#7F7F7F", icon: faLocationDot },
  交差点: { color: "#D55E00", icon: faTrafficLight },
  主要駅: { color: "#0072B2", icon: faTrainSubway },
  施設: { color: "#E69F00", icon: faHouse },
  通称がある道: { color: "#CC79A7", icon: faRoad },
  "抜け道・定番ルート": { color: "#56B4E9", icon: faRoute }, // 「・」を含んでいるため、""で囲まないとエラーになる可能性がある
  首都高: { color: "#009E73", icon: faTruckFast },
  タクシー基礎: { color: "#7F7F7F", icon: faLocationDot },
  主要エリア解説: { color: "#7F7F7F", icon: faLocationDot },
  その他お役立ち知識: { color: "#7F7F7F", icon: faLocationDot },
};

// フッター

import Link from "next/link";
import { cities, cityPaths, categories, categoryPaths } from "@/lib/schema";

export default function SiteFooter() {
  return (
    <footer>
      <div>
        <h2>カテゴリ</h2>
        {categories.map((c) => (
          <Link key={categoryPaths[c]} href={`/genre/${categoryPaths[c]}/`}>
            {c}
          </Link>
        ))}
      </div>
      <div>
        <h2>エリア</h2>
        {cities.map((c) => (
          <Link key={cityPaths[c]} href={`/area/${cityPaths[c]}/`}>
            {c}
          </Link>
        ))}
      </div>
    </footer>
  );
}

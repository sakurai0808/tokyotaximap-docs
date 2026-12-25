// 「このウェブサイトの使い方」ページ

import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "このウェブサイトの使い方 | 東京都心タクマップ",
  alternates: { canonical: "/howtouse/" },
};

export default function HowToUsePage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <h1 className="mb-6 text-2xl font-bold">このウェブサイトの使い方</h1>
      <article>
        <p>
          当サイト「東京都心タクマップ」がどういうものか、どういった使い方ができるかをここではお伝えしていきます。
        </p>
        <h2>対象としている読者</h2>
        <p>
          「タク」と名前のついている通り、東京の都心部を運転する新人タクシードライバーの方に役に立つものを作ることを第一に作成しています。ただ一般ドライバーや、他のプロドライバーの方にとってもお役に立てる部分があれば嬉しいです。
        </p>
        <h2>サイトの概要</h2>
        <p>
          東京都のタクシーには、いくつかの決まった営業区域があります。このサイトはそのなかで東京特別区・武三交通圏、すなわち東京23区と武蔵野市、三鷹市の営業区域のなかで、特に都心部といわれる千代田区、港区、中央区の道路や施設について説明しています。渋谷区、新宿区についてもこれから情報を増やしていくつもりです。
        </p>
        <p>
          基本として、実車完了後や乗務終了後に単語帳のような使い方をしてもらうことを想定しています。「お客様に言われたあの施設や目印、調べてみよう」「あのホテルどこから入るんだっけ?」といった疑問にこたえられることを目指しています。できれば乗務中に、お客様に知らない場所を目的地としていわれたときにも対応できるような作りをしていくのが目標です(私が新人のときは、間違いなく運行中にそんな余裕はなかったですが)。
          また道路や施設の個別の情報をまとめたそれらに加えて、より実践で使えるように情報をまとめた「実践講座」のカテゴリも用意しています。「首都高速を使った羽田空港への送り方」「エリアごとの道路や施設についてまとめたページ」などがその例です。
        </p>
        <p>
          いくつかのページでは、動画でも説明しています。素材が完成次第、記事ページに追加していきます。
        </p>
        <h2>カテゴリ分けについて</h2>
        <p>タクシーで使う知識をいくつかのカテゴリに分けています。</p>
        <h3>幹線道路</h3>
        <p>
          都心の主要な幹線道路について記述しています。特に重要な交差点をイラスト上に示すようにしています。
        </p>
        <h3>定番ルート・抜け道</h3>
        <p>
          定番(と筆者が思っている)ルートについて記述しています。だいたいの感覚ですが、エリアを大きく移動する際に使うルートを「定番ルート」、大通りと大通りをつなぐ短い道を「抜け道」と呼んでいます。
        </p>
        <ul>
          <li>
            <Link
              href="/nishiazabu-to-nezumuseum/"
              className="text-link underline"
            >
              西麻布~根津美術館
            </Link>
          </li>
        </ul>
        <h3>通称がある道</h3>
        <p>
          かつての地理試験には掲載はないものの、実際の乗務ではよく使う道について記述しています。タクシーセンターの道路地図には載っていない呼び方で使われることもあります。「新虎通り」でなく「マッカーサー道路」、「外堀通り(「新橋駅銀座口」交差点~「数寄屋橋」交差点
          間)」でなく「電通通り」という通称がその例です。
        </p>
        <ul>
          <li>
            <Link
              href="/seijouki-street/"
              className="text-link underline"
            >
              星条旗通り
            </Link>
          </li>
          <li>
            <Link
              href="/prince-street/"
              className="text-link underline"
            >
              プリンス通り
            </Link>
          </li>
        </ul>
        <h3>首都高</h3>
        <p>
          両方向の入口、出口が完全にあるところもあれば片方向の入口、出口しかないインターチェンジ(出入口)もある首都高速。入口への向かい方や右折禁止などについて記述しています。
        </p>
        <ul>
          <li>
            <Link
              href="/shibakouenn-entrance/"
              className="text-link underline"
            >
              芝公園IC
            </Link>
          </li>
          <li>
            <Link
              href="/iikura-entrance/"
              className="text-link underline"
            >
              飯倉IC
            </Link>
          </li>
        </ul>
        <h3>交差点</h3>
        <p>
          目的地として言われたり、ルート確認の際によく使う交差点について記述しています。Uターンの機会が多い交差点もあります。
        </p>
        <ul>
          <li>
            <Link
              href="/nishiazabu/"
              className="text-link underline"
            >
              西麻布
            </Link>
          </li>
          <li>
            <Link
              href="/fudanotsuzi/"
              className="text-link underline"
            >
              札の辻
            </Link>
          </li>
        </ul>
        <h3>施設</h3>
        <p>
          有名なホテルやオフィスビル、その他
          目的地として言われる施設について記述しています。車寄せの位置を把握しておくことで安心してお送りができます。ただ単に目印として使われるような場所も掲載しています。
        </p>
        <ul>
          <li>
            <Link
              href="/imperial-hotel/"
              className="text-link underline"
            >
              帝国ホテル
            </Link>
          </li>
          <li>
            <Link
              href="/keidanren/"
              className="text-link underline"
            >
              経団連
            </Link>
          </li>
        </ul>
        <h3>駅</h3>
        <p>
          大定番の「東京駅」や「品川駅」は、改札が複数あります。新幹線に近いおりばはどこなのか把握しておかなければなりません。
        </p>
        <ul>
          <li>
            <Link
              href="/tokyostation-yaesu/"
              className="text-link underline"
            >
              東京駅(八重洲口)
            </Link>
          </li>
          <li>
            <Link
              href="/shinagawastation-kounann/"
              className="text-link underline"
            >
              品川駅(港南口)
            </Link>
          </li>
        </ul>
        <h3>タクシー基礎</h3>
        <p>
          新人の方にとって基礎になるであろう、定番の「東京駅への送り方」や「羽田空港への送り方」などの記事があります。
        </p>
        <ul>
          <li>
            <Link
              href="/haneda-airport-domestic/"
              className="text-link underline"
            >
              都心から羽田空港第1、第2ターミナルへの送り方(国内線、一部の国際線)
            </Link>
          </li>
        </ul>
        <h3>主要エリア</h3>
        <p>
          都心部を小さくエリア分けし、それぞれで使用頻度の高い道や施設をイラストで一覧、および検索できるようにした記事をつくっています。
        </p>
        <ul>
          <li>
            <Link
              href="/aoyama-area/"
              className="text-link underline"
            >
              青山エリアの重要なポイントをおさえる
            </Link>
          </li>
        </ul>
        <h3>その他お役立ち知識</h3>
        <p>小さなヒントをまとめたページです。</p>
        <ul>
          <li>
            <Link
              href="/nishiazabu-pass/"
              className="text-link underline"
            >
              西麻布は側道からのほうが早い
            </Link>
          </li>
        </ul>
        <h2>エリア分けについて</h2>
        <p>
          上記のカテゴリは道路や施設の属性で分けられていますが、それらが属するエリアごとの記事も一覧できるようになっています。
        </p>
        <h2>さいごに</h2>
        <p>
          このウェブサイトのどこかの部分が、閲覧していただいている方のお役に立てれば本当に嬉しい限りです。また、「ここがわかりにくい」「このカテゴリのところが見にくい」などの意見もお待ちしています。
        </p>
      </article>
    </main>
  );
}

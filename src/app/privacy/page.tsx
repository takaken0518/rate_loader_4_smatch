import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { AFFILIATE_DISCLOSURE } from "@/config/affiliates";

export const metadata: Metadata = {
  title: "プライバシーポリシー | Smatch OBS Rate Overlay",
  description:
    "Smatch OBS Rate Overlay におけるプライバシーポリシー、アフィリエイト広告の表記、および免責事項。",
};

export default function PrivacyPage() {
  return (
            <div className="min-h-screen bg-slate-950 pt-16 text-slate-100">
              <header className="fixed inset-x-0 top-0 z-40 h-16 border-b border-slate-800/80 bg-slate-900/80 backdrop-blur-md">
                <div className="mx-auto flex h-full max-w-4xl items-center justify-between gap-3 px-4 sm:px-6">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <ShieldCheck className="h-5 w-5 shrink-0 text-blue-400" />
                      <h1 className="truncate text-base font-extrabold tracking-tight text-white sm:text-lg">
                        プライバシーポリシー・広告表記
                      </h1>
                  </div>
                  <Link
                    href="/"
                    className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-slate-700"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    トップへ戻る
                  </Link>
                </div>
              </header>

              <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
                <div className="space-y-6 rounded-2xl border border-slate-800 bg-slate-900/80 p-5 text-sm leading-relaxed text-slate-300 shadow-xl sm:p-8">
                  <section className="space-y-2">
                    <h2 className="text-base font-bold text-white sm:text-lg">
                      1. 当サイトについて
                    </h2>
                    <p>
                      当サイト「Smatch OBS Rate Overlay」は、スマッチ（smatch-jp.com）の公開ユーザーページから現在レート・最高レート・対戦成績等を取得し、OBS Studio のブラウザソースで利用できるオーバーレイを生成する非公式のファンメイドツールです。
                    </p>
                  </section>

                  <section className="space-y-2">
                    <h2 className="text-base font-bold text-white sm:text-lg">
                      2. アフィリエイト広告・第三者配信広告（Google AdSense 等）について
                    </h2>
                    <p>
                      当サイトは、運営・サーバー維持のために、Google AdSense などの第三者配信の広告サービスおよび成果報酬型アフィリエイトプログラム（A8.net、もしもアフィリエイト、バリューコマース、Amazonアソシエイト、楽天アフィリエイト等の各種 ASP）を利用する場合があります。
                    </p>
                    <p>
                      Google などの第三者配信事業者は Cookie（クッキー）を使用して、ユーザーが当サイトや他のウェブサイトに過去にアクセスした情報に基づき、ユーザーの興味・関心に応じた広告（パーソナライズ広告）を配信することがあります。
                    </p>
                    <p>
                      ユーザーは、Google の{" "}
                      <a
                        href="https://adssettings.google.com/authenticated"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sky-300 underline underline-offset-4 hover:text-sky-200"
                      >
                        広告設定（マイ アド センター）
                      </a>{" "}
                      にアクセスすることで、パーソナライズ広告を無効にできます。また、{" "}
                      <a
                        href="https://www.aboutads.info/choices/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sky-300 underline underline-offset-4 hover:text-sky-200"
                      >
                        www.aboutads.info
                      </a>{" "}
                      にアクセスすることで、パーソナライズ広告に使われる第三者配信事業者の Cookie を無効にできます。
                    </p>
                    <p>
                      アフィリエイトリンクやプロモーションを含む枠には「PR」または「アフィリエイト広告を含みます」等の明示表記を行っています。なお、OBS Studio 用のオーバーレイ表示画面（<code className="rounded bg-slate-800 px-1.5 py-0.5 text-sky-300">/overlay</code>）には広告・計測タグを一切表示しません。
                    </p>
                    <p>
                      成果計測や適切な広告表示のため、リンク先の広告主・ASP・第三者配信事業者が Cookie（クッキー）や識別子を利用することがあります。Cookie による情報収集を希望されない場合は、お使いのブラウザ設定より Cookie を無効にしてください。
                    </p>
                    {AFFILIATE_DISCLOSURE.isAmazonAssociate && (
                      <p className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-xs text-slate-300">
                        Amazonのアソシエイトとして、当サイトは適格販売により収入を得ています。
                      </p>
                    )}
                  </section>

                  <section className="space-y-2">
                    <h2 className="text-base font-bold text-white sm:text-lg">
                      3. ブラウザに保存する情報（localStorage）
                    </h2>
                    <p>
                      当サイトのカスタマイズ画面では、ユーザーが作成した「ユーザー定義カラー」をお使いのブラウザ内の <code className="rounded bg-slate-800 px-1.5 py-0.5 text-sky-300">localStorage</code>（キー名：<code className="rounded bg-slate-800 px-1.5 py-0.5 text-sky-300">smatch_overlay_custom_colors_v1</code>）に保存します。この情報はブラウザ内部にのみ保存され、当サイトのサーバーや第三者へ送信されることはありません。
                    </p>
                  </section>

                  <section className="space-y-2">
                    <h2 className="text-base font-bold text-white sm:text-lg">
                      4. 外部サービスとの通信について
                    </h2>
                    <p>
                      ユーザーが指定したユーザーID・URLに基づき、サーバーAPI経由で <code className="rounded bg-slate-800 px-1.5 py-0.5 text-sky-300">smatch-jp.com</code> の公開ユーザーページを取得・解析します。当サイトは独自のデータベースを持たず、ユーザーの個人情報を永続的に保存・収集することはありません。
                    </p>
                  </section>

                  <section className="space-y-2">
                    <h2 className="text-base font-bold text-white sm:text-lg">
                      5. 免責事項
                    </h2>
                    <p>
                      当サイトは「スマッチ（smatch-jp.com）」および任天堂株式会社等の公式サービスではありません。外部サイトの仕様変更等により取得データが正しく表示されなくなる場合があります。
                    </p>
                    <p>
                      また、当サイト上のアフィリエイトリンクやバナーから移動された外部サイトで提供される商品・情報・サービス等について、当サイトは一切の責任を負いません。購入や契約に関するお問い合わせは各販売元・提供元へ直接ご確認ください。
                    </p>
                  </section>

                  <section className="space-y-2">
                    <h2 className="text-base font-bold text-white sm:text-lg">
                      6. プライバシーポリシーの変更
                    </h2>
                    <p>
                      当サイトは、法令の変更や運営方針の見直し等に応じて、事前の予告なく本ポリシーの内容を改定することがあります。改定後の内容は本ページに掲載した時点で効力を生じるものとします。
                    </p>
                  </section>
                </div>

                <div className="mt-6 flex justify-center">
                  <Link
                    href="/"
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800/80 px-5 py-2.5 text-xs font-bold text-slate-200 transition hover:bg-slate-700"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    ダッシュボードに戻る
                  </Link>
                </div>
              </main>
            </div>
            );
}

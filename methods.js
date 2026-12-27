// 手法別スクリーニングと「学ぶ」ページ(page.html の本体のスクリプトのあとに読む。本体の S・hel・dash・fmt・go などを使う)
(() => {
  const LEARN_HTML = "  <section id=\"learn-intro\" data-page=\"learn\">\n    <h2>3人の考え方と、このノートの関係</h2>\n    <p class=\"lead\">このノートの判定は、スタン・ワインスタイン、ウィリアム・オニール、マーク・ミネルヴィニの3人の考え方を組み合わせています。3人とも「強い相場の中で、強いセクターの、強い銘柄を、上がり始めの所で買い、間違えたら小さく切る」という点で共通しています。違うのは、どこを一番重く見るかです。</p>\n    <div class=\"lrn3\">\n      <article class=\"lrnc\">\n        <span class=\"tag\">ステージ分析</span>\n        <h3>スタン・ワインスタイン</h3>\n        <p class=\"lrnq\">株価は「底固め → 上昇 → 天井圏 → 下降」の4つの段階をくり返す。買うのは上昇(ステージ2)だけ。</p>\n        <dl>\n          <dt>見るもの</dt><dd>週足と30週移動平均線、市場全体と比べた強さ(相対力)、上抜けた週の出来高</dd>\n          <dt>買う場面</dt><dd>横ばいの底から30週線を出来高をともなって上抜け、30週線が上を向き始めたとき</dd>\n          <dt>売る場面</dt><dd>週足が30週線を割り、線が横ばいから下向きに変わったとき(ステージ3・4)</dd>\n          <dt>このノートでは</dt><dd>ステップ1(S&amp;P500の週足)とステップ2(セクターETFの週足)、全銘柄のステージ表示</dd>\n        </dl>\n      </article>\n      <article class=\"lrnc\">\n        <span class=\"tag\">CAN SLIM</span>\n        <h3>ウィリアム・オニール</h3>\n        <p class=\"lrnq\">大きく上がった銘柄には、上がる前から共通の特徴があった。業績の伸び、新しさ、需給、強さ、そして市場の方向。</p>\n        <dl>\n          <dt>見るもの</dt><dd>四半期と年間のEPSの伸び、新高値、出来高の増え方、RSレーティング、市場の地合い</dd>\n          <dt>買う場面</dt><dd>カップウィズハンドルなどのベースから、出来高を増やしてピボットを抜けたとき</dd>\n          <dt>売る場面</dt><dd>買値から7〜8%下げたら必ず切る。20〜25%上がったら利益を確定する(例外は8週ルール)</dd>\n          <dt>このノートでは</dt><dd>RSレーティング、ホームの「市場の状態」(売り抜け日・フォロースルーデイ)、手法別スクリーニングのオニール条件(CAN SLIM Checker)</dd>\n        </dl>\n      </article>\n      <article class=\"lrnc\">\n        <span class=\"tag\">SEPA</span>\n        <h3>マーク・ミネルヴィニ</h3>\n        <p class=\"lrnq\">ステージ2にいる銘柄だけを、値幅が縮んで売りが出尽くした所で、損失を小さく決めて買う。</p>\n        <dl>\n          <dt>見るもの</dt><dd>トレンドテンプレート(8条件)、値動きの収縮(VCP)、業績の加速、リスクとリターンの比</dd>\n          <dt>買う場面</dt><dd>押しが回を追って浅くなり、出来高が細ったあと、ピボットを出来高をともなって抜けたとき</dd>\n          <dt>売る場面</dt><dd>決めた損切り(多くは10%未満)に届いたら機械的に。利益は伸ばしつつ、損切りを引き上げて守る</dd>\n          <dt>このノートでは</dt><dd>手法別スクリーニングのミネルヴィニ条件(Minervini Must Conditions)</dd>\n        </dl>\n      </article>\n    </div>\n    <div class=\"lrnlinks\">\n      <button type=\"button\" class=\"btn\" data-go=\"methods\">手法ごとに絞り込んだ銘柄と成績を見る</button>\n      <button type=\"button\" class=\"btn\" data-go=\"home\">ホームの「市場の状態」を見る</button>\n    </div>\n  </section>\n\n  <section id=\"learn-stage\" data-page=\"learn\">\n    <h2>ステージ分析(ワインスタイン)</h2>\n    <p>週足の終値と30週移動平均線(およそ200日線)だけで、銘柄が今どの段階にいるかを決めます。線の位置と傾きを見るだけなので、誰がやっても同じ答えになるのが強みです。</p>\n    <div class=\"lrnstages\">\n      <div class=\"lrnst s1\"><svg viewBox=\"0 0 120 50\" aria-hidden=\"true\"><path class=\"ma\" d=\"M4 34 C40 30 80 30 116 31\"/><path class=\"px\" d=\"M4 40 L16 30 L28 37 L40 28 L52 35 L64 27 L76 34 L88 28 L100 33 L116 27\"/></svg><b>ステージ1 底固め</b><span>下げ止まって横ばい。30週線も平らになる。まだ買わずに待つ。</span></div>\n      <div class=\"lrnst s2\"><svg viewBox=\"0 0 120 50\" aria-hidden=\"true\"><path class=\"ma\" d=\"M4 42 C40 38 80 26 116 12\"/><path class=\"px\" d=\"M4 38 L20 33 L32 36 L48 24 L60 28 L76 16 L88 20 L104 8 L116 6\"/></svg><b>ステージ2 上昇</b><span>30週線の上で、線が上向き。買ってよいのはここだけ。</span></div>\n      <div class=\"lrnst s3\"><svg viewBox=\"0 0 120 50\" aria-hidden=\"true\"><path class=\"ma\" d=\"M4 22 C40 16 80 16 116 19\"/><path class=\"px\" d=\"M4 14 L16 22 L28 12 L40 24 L52 13 L64 26 L76 15 L88 27 L100 18 L116 28\"/></svg><b>ステージ3 天井圏</b><span>上下に大きく振れて、線が平らになる。買い増しはやめ、利益を守る。</span></div>\n      <div class=\"lrnst s4\"><svg viewBox=\"0 0 120 50\" aria-hidden=\"true\"><path class=\"ma\" d=\"M4 10 C40 16 80 28 116 40\"/><path class=\"px\" d=\"M4 12 L16 18 L28 14 L44 26 L56 22 L72 34 L84 30 L100 42 L116 45\"/></svg><b>ステージ4 下降</b><span>30週線の下で、線が下向き。持たない、拾わない。</span></div>\n    </div>\n    <ul class=\"lrnlist\">\n      <li><b>相対力(RS線)</b>:株価をS&amp;P500で割った線。上向きなら市場より強い。ワインスタインは、この線の52週平均からの位置(マンスフィールドRS)がプラスであることを重く見ました。</li>\n      <li><b>出来高</b>:30週線を上抜けた週の出来高が、それまでの平均の2倍前後あると、本物の上昇である可能性が高いとされます。</li>\n      <li><b>上から順に</b>:まず市場全体がステージ2か、次に業種がステージ2か、最後に銘柄。このノートのステップ1(市場)→ステップ2(セクター)の順番は、この考え方に沿っています。</li>\n    </ul>\n  <h3>ステージ2・3の前期・中期・後期</h3>\n    <p>一覧のステージには「ステージ2前期」のように段階を付けています。タグにカーソルを合わせるか、銘柄分析のチャートの上の1行(ステージ・ベース数・短い解説)で根拠が見られます。根拠は全銘柄に出しており、ステージ1・4では、そのステージに入ってからの週数、30週線との差と傾き、底固めの値幅、52週高値からの下げを示します。ベースを1つずつ(調整前の高値=Pivot、安値、深さ、期間、数えたか)見たいときは、銘柄分析の「ベース」欄を開いてください。</p>\n    <ul class=\"lrnlist\">\n      <li><b>ステージ2</b>:上昇が始まってからの週数、ベースの数(12%以上・5週以上の調整のあと高値を抜けるごとに1つ増え、前のベースの安値を割ると1に戻る)、30週線からの乖離、30週線の傾きの鈍化、上昇チャネルの上に放れる加速を点数にします。上昇開始から52週以上・104週以上、第3ベース以上・第4ベース以上、30週線から+40%以上、傾きの鈍化、加速が各1点で、2点以上が後期です。0点で、上昇開始から26週以内かつ第2ベースまでなら前期、それ以外は中期です。</li>\n      <li><b>ステージ3</b>:30週線がまだ上向きで、天井圏の値幅の下側3分の1にいなければ前期、30週線が下を向いたか、8週以上たって値幅の下側にいれば後期です。</li>\n    </ul>\n    <p>2016〜2026年の米国株(株価5ドル以上、1日の売買代金500万ドル以上)の週ごとの判定で、26週後の値動きを比べました。今残っている銘柄だけのデータなので、成績は全体に上ぶれしています。</p>\n    <div class=\"tablewrap\">\n      <table class=\"lrntable\">\n        <thead><tr><th>判定</th><th>26週後の中央値</th><th>上がった割合</th><th>−20%以上下げた割合</th></tr></thead>\n        <tbody><tr><td>ステージ2前期</td><td>+3.8%</td><td>57%</td><td>15%</td></tr><tr><td>ステージ2中期</td><td>+1.4%</td><td>53%</td><td>17%</td></tr><tr><td>ステージ2後期</td><td>-1.8%</td><td>47%</td><td>24%</td></tr><tr><td>ステージ3前期</td><td>+1.6%</td><td>53%</td><td>18%</td></tr><tr><td>ステージ3後期</td><td>-1.8%</td><td>47%</td><td>21%</td></tr><tr><td>全銘柄</td><td>+1.2%</td><td>52%</td><td>20%</td></tr></tbody>\n      </table>\n    </div>\n    <p>前期は上がった割合が一番高く、大きく下げる割合が一番低い結果でした。後期は中央値がマイナスで、−20%以上の下げが4回に1回ほどあります。ベース別では第1ベースが一番良く(上がった割合55%)、第2ベース以降は50%をわずかに下回りました。</p>\n    <p>ベースを上抜けた週に買った場合(2018〜2026年)の26週後は、第2ベースからの上抜けが全銘柄より+1.3ポイントで一番良く、第3ベースからは中央値−1.9%、第4ベース以上は平均こそ高いものの中央値はマイナスでした。ベースの形では、調整12〜20%が一番良く、30%以上の深い調整は中央値−8%以下、30週以上の長いベースは中央値−5.5%でした。銘柄分析では、深いベース・長いベースに⚠を付けています。</p>\n    </section>\n\n  <section id=\"learn-canslim\" data-page=\"learn\">\n    <h2>CAN SLIM(オニール)</h2>\n    <p>オニールは、過去に大きく上がった銘柄を上がる前の時点で調べ、共通する7つの特徴を頭文字にまとめました。業績(C・A)と、値動き(N・S・L)と、市場(M)を同時に見るのが特徴です。</p>\n    <div class=\"tablewrap\">\n      <table class=\"lrntable\">\n        <thead><tr><th>文字</th><th>意味</th><th>目安</th><th>このノートでの扱い</th></tr></thead>\n        <tbody>\n          <tr><td><b>C</b></td><td>直近の四半期利益</td><td>EPSが前年同期比+25%以上。伸びが加速していればなお良い</td><td>手法別スクリーニングで判定(SECの四半期EPS)</td></tr>\n          <tr><td><b>A</b></td><td>年間の利益の伸び</td><td>年間EPSが3年ほど続けて増え、伸び率+25%以上</td><td>手法別スクリーニングで判定(年間EPSが3年続けて+25%以上、ROE17%以上、負債資本比率1.0以下)</td></tr>\n          <tr><td><b>N</b></td><td>新しい何か</td><td>新製品・新経営陣・新高値。値動きでは、ベースを抜けて新高値をつけること</td><td>52週高値から15%以内を「新高値圏」とみなす</td></tr>\n          <tr><td><b>S</b></td><td>需要と供給</td><td>上げる日に出来高が増え、下げる日に減る。発行株数が少ないほど動きやすい</td><td>直近50日の上げた日と下げた日の出来高、浮動株1億株以下、発行株数の増加2%以下</td></tr>\n          <tr><td><b>L</b></td><td>主導株か出遅れ株か</td><td>業種の中で一番強い銘柄を買う。RSレーティング80以上</td><td>RSラインが52週高値から5%以内、勢いがS&amp;P500より上、50・200日線の上。RS80以上は手法別スクリーニングのオプション</td></tr>\n          <tr><td><b>I</b></td><td>機関投資家の買い</td><td>実績のある機関が少しずつ買い増している</td><td>データが限られるため、銘柄分析の「主な指標」の保有比率を参考表示</td></tr>\n          <tr><td><b>M</b></td><td>市場の方向</td><td>4銘柄のうち3銘柄は市場と同じ方向に動く。調整中は買わない</td><td>ホームの「市場の状態」(売り抜け日・フォロースルーデイ)</td></tr>\n        </tbody>\n      </table>\n    </div>\n    <ul class=\"lrnlist\">\n      <li><b>売り抜け日</b>:指数が0.2%以上下げ、出来高が前日より多い日。機関が売っているしるしで、25営業日のうちに5〜6日たまると調整入りの合図です。</li>\n      <li><b>フォロースルーデイ</b>:調整の安値から反発を始めて4日目以降に、指数が大きく(このノートでは+1.2%以上)上げ、出来高が前日より多い日。新しい上昇の始まりを確かめる合図です。</li>\n      <li><b>カップウィズハンドル</b>:7週以上かけてU字に下げて戻し、右上で小さく押す(ハンドル)形。ハンドルの高値がピボット(買いの目安)です。</li>\n      <li><b>損切り7〜8%</b>:買値から7〜8%下げたら理由を問わず売る。オニールが一番大事だとしたルールです。</li>\n    </ul>\n  </section>\n\n  <section id=\"learn-sepa\" data-page=\"learn\">\n    <h2>SEPAとトレンドテンプレート(ミネルヴィニ)</h2>\n    <p>ミネルヴィニは、ワインスタインのステージ2を、移動平均線を使った8つの条件で機械的に見分けられるようにしました。これがトレンドテンプレートです。8つすべてを満たす銘柄だけを候補にします。</p>\n    <ol class=\"lrnol\">\n      <li>株価が150日線と200日線の上にある</li>\n      <li>150日線が200日線の上にある</li>\n      <li>200日線が少なくとも1か月(できれば4〜5か月)上向き</li>\n      <li>50日線が150日線と200日線の上にある</li>\n      <li>株価が50日線の上にある</li>\n      <li>株価が52週安値から30%以上上にある</li>\n      <li>株価が52週高値から25%以内にある(近いほど良い)</li>\n      <li>RSレーティングが70以上(できれば80〜90台)</li>\n    </ol>\n    <ul class=\"lrnlist\">\n      <li><b>VCP(ボラティリティの収縮)</b>:ベースの中で、押しの深さが 25% → 15% → 8% のように回を追って浅くなり、出来高も細っていく形。売りたい人が減ったしるしで、最後の小さな収縮の高値がピボットです。このノートの「ハンドル型」(直前10営業日の値幅12%以内)は、この最後の収縮を簡単にとらえたものです。</li>\n      <li><b>リスクを先に決める</b>:買う前に損切りの位置を決め、損失を口座の1〜2%以内に収まる株数にします。損切り幅は平均の利益より十分小さく保ちます。</li>\n      <li><b>業績</b>:ミネルヴィニは、機関投資家が好む決算として、①決算サプライズ(予想を上回る)②売上とEPSの加速 ③利益率の上昇 ④過去の水準を超えるEPS ⑤年間EPSの大きな伸び ⑥今後も加速が続きそうな兆し(アナリスト予想の上方修正)を挙げています。手法別スクリーニングのミネルヴィニのプリセット「決算6条件」で、テンプレートに重ねて絞り込めます。</li>\n    </ul>\n  </section>\n\n  <section id=\"learn-rules\" data-page=\"learn\">\n    <h2>このノートの判定と、もとになった考え方</h2>\n    <div class=\"tablewrap\">\n      <table class=\"lrntable\">\n        <thead><tr><th>段階</th><th>このノートのルール</th><th>もとになった考え方</th></tr></thead>\n        <tbody>\n          <tr><td>1 市場</td><td>S&amp;P500の週足が30週線の上で、線が上向き</td><td>ワインスタイン(市場がステージ2)・オニールのM</td></tr>\n          <tr><td>2 セクター</td><td>RS上位3つのうち、30週線の上・上向き・RS線が13週前より上のもの</td><td>ワインスタイン(業種のステージ2)</td></tr>\n          <tr><td>3 銘柄</td><td>手法別スクリーニングで、3人の考え方と成長トレンドの条件ごとに全銘柄をふるいにかける</td><td>ミネルヴィニのテンプレート・オニールのCAN SLIM・ワインスタインのステージ2</td></tr>\n        </tbody>\n      </table>\n    </div>\n    <ul class=\"lrnlist\">\n      <li><b>利益確定</b>:オニールは20〜25%で一部を確定し、3週以内に20%上げた銘柄は8週持つ(8週ルール)としています。ミネルヴィニは損切りを買値まで引き上げて、利益を損失に変えないことを重く見ます。</li>\n      <li><b>決算</b>:決算発表をまたぐと大きく動くことがあるため、このノートは決算日を判定に入れず、買う前に個別に確かめる前提にしています。</li>\n    </ul>\n  </section>\n\n  <section id=\"learn-terms\" data-page=\"learn\">\n    <h2>用語集</h2>\n    <dl class=\"lrnterms\">\n      <dt>30週移動平均線</dt><dd>過去30週の週足終値の平均。ワインスタインのステージ分析の基準線。</dd>\n      <dt>ステージ</dt><dd>株価の段階。1 底固め、2 上昇、3 天井圏、4 下降。</dd>\n      <dt>RSレーティング</dt><dd>過去1年の値上がりを、3か月分を重くして全銘柄で比べた順位(1〜99)。このノートは独自計算で、IBDの数値の近似。2018〜2026年の検証では、80〜94が安定して全銘柄を上回り、95以上は平均は高いが中央値は−4.7%、20%以上下げた割合35%と振れが大きかった(⚠を表示)。</dd>\n      <dt>RS線</dt><dd>株価 ÷ S&amp;P500。上向きなら市場より強い。株価より先に高値を更新すると強いしるし。</dd>\n      <dt>マンスフィールドRS</dt><dd>RS線がその52週平均からどれだけ上か下か。プラスなら市場より強い状態が続いている。</dd>\n      <dt>トレンドテンプレート</dt><dd>ミネルヴィニのステージ2を見分ける8条件。</dd>\n      <dt>ベース</dt><dd>上昇の途中で、株価が横ばいや押しで力をためる期間。5週〜1年ほど。</dd>\n      <dt>ピボット</dt><dd>ベースの中の、抜けたら買う目安の価格。多くはハンドルや最後の収縮の高値。</dd>\n      <dt>カップウィズハンドル</dt><dd>U字のベースと、その右上の小さな押し(ハンドル)からなる形。</dd>\n      <dt>VCP</dt><dd>ボラティリティ・コントラクション・パターン。押しが回を追って浅くなる形。</dd>\n      <dt>フラットベース</dt><dd>上昇のあと、値幅15%ほどの横ばいで5週以上もみ合う形。</dd>\n      <dt>ブレイクアウト</dt><dd>ピボットを出来高をともなって上抜けること。</dd>\n      <dt>伸び切り</dt><dd>ピボットから離れすぎた状態。オニールは5%を超えたら追わないとした。</dd>\n      <dt>売り抜け日</dt><dd>指数が下げ、出来高が前日より多い日。機関の売りのしるし。</dd>\n      <dt>フォロースルーデイ</dt><dd>調整後の反発4日目以降に、指数が大きく上げ、出来高が増えた日。上昇再開の合図。</dd>\n      <dt>先導セクター</dt><dd>セクターETFのうち、RSが上位で週足がステージ2のもの。</dd>\n      <dt>ATR</dt><dd>1日の値幅の平均(14日)。損切りの位置を、銘柄の動きの大きさに合わせるのに使う。</dd>\n      <dt>8週ルール</dt><dd>ブレイクから3週以内に20%以上上げた銘柄は、少なくとも8週は持ち続けるというオニールのルール。</dd>\n      <dt>EPS</dt><dd>1株あたり利益。C・Aの判定に使う。</dd>\n    </dl>\n    <p class=\"muted\">ここでの説明は、3人の著書などで公開されている考え方を、このノートの判定と対応づけるために要約したものです。投資の助言ではありません。</p>\n  </section>\n";
  // 学ぶページは、ページ下のフッターの前に差し込む(2026-12-23 先導株ページの注意書き #notes を消したため)
  const notes = document.querySelector('.sr > footer.sitefoot');
  if (notes && !document.querySelector('#learn-intro')) {
    notes.insertAdjacentHTML('beforebegin', LEARN_HTML);
    document.querySelectorAll('.sr section[data-page="learn"]').forEach((el) => { el.hidden = ROUTE.page !== 'learn'; });
    document.querySelectorAll('.sr section[data-page="learn"] [data-go]').forEach((b) => b.addEventListener('click', () => go(b.dataset.go)));
  }
})();

  // 手法別スクリーニング(make_screens.py の結果。summary.screens)
  const SCR = () => { const r = S(); return r && r.screens ? r.screens : null; };
  const MKEYS = ['minervini', 'oneil', 'weinstein', 'growth'];
  const MCOL = {minervini: '#2563eb', oneil: '#d97706', weinstein: '#059669', growth: '#0891b2', spx: 'var(--color-fg-muted)'};
  const MS = {h: '1か月', r: '0', f: '', q: '', more: 0};
  try { const v = JSON.parse(localStorage.getItem('ms') || '{}'); if (v.h) MS.h = v.h; if (v.r) MS.r = v.r; } catch (e) {}
  // 手法ごとに選んだオプション(基本条件に重ねて絞り込む。make_screens.py の OPTS)
  MS.o = {minervini: [], oneil: [], weinstein: []};
  try { const v = JSON.parse(localStorage.getItem('ms') || '{}'); if (v.o) for (const k of Object.keys(MS.o)) if (Array.isArray(v.o[k])) MS.o[k] = v.o[k]; } catch (e) {}
  const msSave = () => { try { localStorage.setItem('ms', JSON.stringify({h: MS.h, r: MS.r, o: MS.o})); } catch (e) {} };
  const OPTM = ['minervini', 'oneil', 'weinstein'];
  const optsOf = (s, m) => ((s.methods[m] || {}).opts || []).filter((o) => (MS.o[m] || []).includes(o.k));
  // その銘柄が、選んだオプションも含めて手法に残るか
  const inM = (s, r, m) => (r.in || []).includes(m) && optsOf(s, m).every((o) => (r.o || []).includes(`${m}:${o.k}`));
  const inList = (s, r) => MKEYS.filter((m) => inM(s, r, m));
  const mCount = (s, m) => (OPTM.includes(m) && optsOf(s, m).length ? s.rows.filter((r) => inM(s, r, m)).length : s.counts[m]);
  // プリセット(オプションの組み合わせ)
  const MPRE = {
    minervini: [['TradingView基準', []], ['今までの条件', ['rs70', 'low30']], ['決算6条件', ['e1', 'e2', 'e3', 'e4', 'e5', 'e6']]],
    oneil: [['TradingView基準', []], ['業績重視(C・A必須)', ['c', 'a']], ['RS80以上', ['rs80']]],
    weinstein: [['TradingView基準', []], ['今までの条件', ['x8', 'mrs', 'vol']], ['相対力プラス', ['mrs']]],
  };
  const sameSet = (a, b) => a.length === b.length && a.every((x) => b.includes(x));
  const btTxt = (b) => { const x = b && b['6か月']; return x ? `6か月後 全銘柄比 ${pctS(x.excess_univ)}・中央値 ${pctS(x.median)}・−20%以上の下げ ${x.loss20.toFixed(0)}%` : '検証なし'; };
  const mRedraw = () => { MS.more = 0; msSave(); ['mcards', 'moverlap', 'mtable', 'mshown'].forEach((k) => dash.draw(k)); };
  const pctS = (v) => (v == null ? '—' : `${v >= 0 ? '+' : ''}${v.toFixed(1)}%`);
  const segBind = (id, key, after) => {
    const g = document.querySelector(id); if (!g) return;
    const mark = () => g.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === MS[key])));
    g.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => { MS[key] = b.dataset.v; MS.more = 0; mark(); msSave(); after(); }));
    mark();
  };
  segBind('#m-h', 'h', () => { dash.draw('mperf'); dash.draw('mcards'); });
  segBind('#m-r', 'r', () => dash.draw('mcurve'));
  segBind('#m-f', 'f', () => { dash.draw('mtable'); dash.draw('mshown'); });
  { const q = document.querySelector('#m-q'); if (q) q.addEventListener('input', () => { MS.q = q.value.trim().toUpperCase(); MS.more = 0; dash.draw('mtable'); dash.draw('mshown'); }); }

  dash.draw('mcards', (el) => {
    const s = SCR(); el.replaceChildren();
    if (!s) { el.textContent = S() ? 'まだ計算されていません(次の日次更新で表示されます)' : '読み込み中…'; return; }
    for (const k of MKEYS) {
      const m = s.methods[k]; const p = (s.perf[k] || {})[MS.h];
      const c = hel('div', 'mcard'); c.style.setProperty('--mc', MCOL[k]);
      const top = hel('div', 'mtop'); top.append(hel('span', 'mname', m.name), hel('span', 'tag', m.title));
      const sel = OPTM.includes(k) ? optsOf(s, k) : [];
      const v = hel('div', 'mval'); v.append(hel('b', null, String(mCount(s, k) ?? '—')), hel('small', null, sel.length ? ` 銘柄(基本条件だけなら ${s.counts[k]})` : ' 銘柄'));
      const pf = hel('div', 'mpf');
      const op1 = sel.length === 1 ? ((s.operf || {})[`${k}:${sel[0].k}`] || {})[MS.h] : null;
      if (sel.length === 1 && op1) {
        const ex = hel('b', op1.excess >= 0 ? 'up' : 'dn', pctS(op1.excess));
        pf.append(`「${sel[0].name}」を重ねた${MS.h}後の平均 ${pctS(op1.avg)}(S&P500 ${pctS(op1.spx)}、差 `, ex, `)`);
      } else if (sel.length > 1 && p) {
        const ex = hel('b', p.excess >= 0 ? 'up' : 'dn', pctS(p.excess));
        pf.append(`基本条件の${MS.h}後の平均 ${pctS(p.avg)}(S&P500 ${pctS(p.spx)}、差 `, ex, `)。組み合わせた場合の成績は出していません`);
      } else if (p) {
        const ex = hel('b', p.excess >= 0 ? 'up' : 'dn', pctS(p.excess));
        pf.append(`${MS.h}後の平均 ${pctS(p.avg)}(S&P500 ${pctS(p.spx)}、差 `, ex, `)`);
      } else pf.append('成績はまだありません');
      const d = document.createElement('details'); d.className = 'fgmore';
      const sm = document.createElement('summary'); sm.textContent = 'ルールを見る'; d.append(sm);
      const ul = hel('ul', 'fgdesc'); m.rules.forEach((r) => ul.append(hel('li', null, r)));
      if (m.src) ul.prepend(hel('li', null, `基本条件の出典:${m.src}(公開スクリプトの条件をそのまま使っています)`));
      if (m.bt) ul.append(hel('li', null, `過去の検証(2018〜2026年):基本条件 ${btTxt(m.bt)}${m.bt_old ? `/今までの条件 ${btTxt(m.bt_old)}` : ''}`));
      (m.opts || []).forEach((o) => ul.append(hel('li', null, `オプション「${o.name}」:${o.desc}。検証 ${btTxt(o.bt)}`)));
      d.append(ul);
      const b = hel('button', 'hlink', 'この手法の銘柄を見る'); b.type = 'button';
      b.addEventListener('click', () => { MS.f = k; MS.more = 0; document.querySelectorAll('#m-f button').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.v === k))); dash.draw('mtable'); dash.draw('mshown'); document.querySelector('#mlist').scrollIntoView({block: 'start'}); });
      c.append(top, v, pf);
      if (OPTM.includes(k) && (m.opts || []).length) {
        const box = hel('div', 'mopts');
        const pr = hel('div', 'seg wrap'); pr.setAttribute('role', 'group'); pr.setAttribute('aria-label', `${m.name}のプリセット`);
        // 選べるオプションがまだない組み合わせ(決算6条件が次の日次更新で入る前など)は出さない
        (MPRE[k] || []).filter(([, ks]) => ks.every((x) => m.opts.some((o) => o.k === x))).forEach(([lab, ks]) => {
          const b = hel('button', null, lab); b.type = 'button'; b.setAttribute('aria-pressed', String(sameSet(MS.o[k], ks)));
          b.addEventListener('click', () => { MS.o[k] = ks.slice(); mRedraw(); }); pr.append(b);
        });
        const og = hel('div', 'seg wrap'); og.setAttribute('role', 'group'); og.setAttribute('aria-label', `${m.name}のオプション(複数選べます)`);
        m.opts.forEach((o) => {
          const on = MS.o[k].includes(o.k);
          const b = hel('button', null, `+${o.name} ${(s.ocounts || {})[`${k}:${o.k}`] ?? ''}`); b.type = 'button'; b.setAttribute('aria-pressed', String(on));
          b.title = `${o.desc}\n過去の検証:${btTxt(o.bt)}`;
          b.addEventListener('click', () => { MS.o[k] = on ? MS.o[k].filter((x) => x !== o.k) : [...MS.o[k], o.k]; mRedraw(); }); og.append(b);
        });
        box.append(hel('small', 'muted', 'プリセット'), pr, hel('small', 'muted', 'オプション(押すと基本条件に重ねて絞り込みます。数字は今日残る銘柄数)'), og);
        c.append(box);
      }
      if (k === 'minervini' && m.eshort) { const w = hel('p', 'mpf'); w.textContent = `プリセット「決算6条件」は、ミネルヴィニが挙げる機関投資家が好む決算(サプライズ・加速・利益率・過去の水準を超えるEPS・年間EPSの伸び・予想の上方修正)を重ねます。一覧のテンプレートの列の右に、6つの合否を点で出しています。過去の検証(⑥を除く5条件を全部重ねた場合、2018〜2026年):${btTxt(m.bt_earn)}。2022年以降は良く、2018〜2021年は基本条件を下回りました。`; c.append(w); }
      if (k === 'growth') { const w = hel('p', 'mpf'); w.textContent = '決算(EPS・売上)と株価の両方が伸びている銘柄。SECの決算10年分で2018年から判定しています。'; c.append(w); }
      if (k === 'weinstein') { const w = hel('p', 'mpf'); w.textContent = 'ステージ分析は、市場・業種・銘柄がいまどの段階にいるかをつかむ土台の考え方です。基本条件(ステージ2)は数が多いので、オプションで絞り込んで使ってください。過去の検証では「相対力プラス」を重ねると成績が上がり、「8週以内に上抜け」「上抜け時の出来高1.5倍」は全銘柄を下回りました。'; c.append(w); }
      c.append(d, b); el.append(c);
    }
  });
  dash.draw('moverlap', (el) => {
    const s = SCR(); if (!s) { el.textContent = ''; return; }
    const both = (...ms) => s.rows.filter((r) => ms.every((m) => inM(s, r, m))).length;
    el.textContent = `重なり(選んだオプションを含む):ミネルヴィニとオニール ${both('minervini', 'oneil')}、ミネルヴィニとワインスタイン ${both('minervini', 'weinstein')}、オニールとワインスタイン ${both('oneil', 'weinstein')}、3つすべて ${both('minervini', 'oneil', 'weinstein')} 銘柄。対象は ${s.universe} 銘柄(うち業績データあり ${s.fund_cover})。基準日 ${fmt.date(s.asof)}。`;
  });
  dash.draw('mperiod', (el) => {
    const s = SCR(); if (!s) { el.textContent = ''; return; }
    const p = s.period;
    el.textContent = `${fmt.date(p.from)}から${s.step}営業日おき(${p.dates}回)に、その日に残った銘柄を等金額で買ったとして計算しています。オニールは業績データがそろう${fmt.date(p.oneil_from)}から、成長トレンドは${p.growth_from ? fmt.date(p.growth_from) : '—'}から。損切りや利益確定は入れていない、手法の「選ぶ力」だけの比較です。`;
  });
  dash.draw('mperf', (el) => {
    const s = SCR(); el.replaceChildren(); if (!s) return;
    const wrap = hel('div', 'tablewrap'); const t = document.createElement('table');
    const th = document.createElement('thead'); const hr = document.createElement('tr');
    ['手法', '回数', '平均', 'S&P500', '差', '勝率', 'S&P500に勝った回'].forEach((x, i) => { const c = hel('th', i ? 'num' : null, x); hr.append(c); });
    th.append(hr); const tb = document.createElement('tbody');
    for (const k of MKEYS) {
      const p = (s.perf[k] || {})[MS.h]; const tr = document.createElement('tr');
      const n = hel('td'); const dot = hel('i', 'mdot'); dot.style.background = MCOL[k]; n.append(dot, s.methods[k].name); tr.append(n);
      if (!p) { const td = hel('td', 'num', 'まだありません'); td.colSpan = 6; tr.append(td); tb.append(tr); continue; }
      tr.append(hel('td', 'num', String(p.dates)), hel('td', 'num ' + (p.avg >= 0 ? 'up' : 'dn'), pctS(p.avg)), hel('td', 'num', pctS(p.spx)),
        hel('td', 'num ' + (p.excess >= 0 ? 'up' : 'dn'), pctS(p.excess)), hel('td', 'num', `${p.win.toFixed(0)}%`), hel('td', 'num', `${p.beat.toFixed(0)}%`));
      tb.append(tr);
    }
    t.append(th, tb); wrap.append(t); el.append(wrap);
    el.append(hel('p', 'muted', `平均=${MS.h}後の騰落率の平均(各回の銘柄を等金額)、勝率=上がった銘柄の割合、S&P500に勝った回=回ごとの平均がS&P500を上回った割合。`));
  });
  dash.draw('mcurve', (el) => {
    const s = SCR(); el.replaceChildren(); if (!s || !s.curves) return;
    const W = Math.max(320, el.clientWidth || 640), H = 280, mg = {t: 12, r: 56, b: 26, l: 44};
    const all = s.curves.minervini || s.curves.weinstein; if (!all) return;
    let from = all.d[0];
    const last = new Date(all.d[all.d.length - 1] + 'T00:00:00Z');
    if (MS.r === '3' || MS.r === '1') { const d = new Date(last); d.setUTCFullYear(d.getUTCFullYear() - +MS.r); from = d.toISOString().slice(0, 10); }
    if (MS.r === 'o' && s.period.oneil_from) from = s.period.oneil_from;
    const series = [];
    const add = (key, name, d, v) => {
      const i0 = d.findIndex((x) => x >= from); if (i0 < 0) return;
      const b = v[i0]; series.push({key, name, pts: d.slice(i0).map((x, i) => [new Date(x + 'T00:00:00Z'), v[i0 + i] / b * 100])});
    };
    ['minervini', 'oneil', 'weinstein', 'growth'].forEach((k) => { const c = s.curves[k]; if (c) add(k, s.methods[k].name, c.d, c.v); });
    add('spx', 'S&P500', all.d, all.spx);
    const xs = series.flatMap((x) => x.pts.map((p) => p[0])), ys = series.flatMap((x) => x.pts.map((p) => p[1]));
    const x = d3.scaleUtc().domain(d3.extent(xs)).range([mg.l, W - mg.r]);
    const [y0, y1] = d3.extent(ys); const y = d3.scaleLog().domain([y0 * 0.95, y1 * 1.05]).range([H - mg.b, mg.t]);
    const svg = d3.select(el).append('svg').attr('viewBox', `0 0 ${W} ${H}`).attr('role', 'img').attr('aria-label', '手法ごとの累積の推移').style('width', '100%');
    svg.append('g').attr('transform', `translate(0,${H - mg.b})`).call(d3.axisBottom(x).ticks(W < 500 ? 4 : 8).tickSizeOuter(0)).call((g) => g.selectAll('text').attr('fill', 'var(--color-fg-muted)')).call((g) => g.selectAll('line,path').attr('stroke', 'var(--cds-chart-grid)'));
    svg.append('g').attr('transform', `translate(${mg.l},0)`).call(d3.axisLeft(y).ticks(5, '~s').tickSize(-(W - mg.l - mg.r))).call((g) => g.select('.domain').remove()).call((g) => g.selectAll('line').attr('stroke', 'var(--cds-chart-grid)')).call((g) => g.selectAll('text').attr('fill', 'var(--color-fg-muted)'));
    svg.append('line').attr('x1', mg.l).attr('x2', W - mg.r).attr('y1', y(100)).attr('y2', y(100)).attr('stroke', 'var(--color-fg-muted)').attr('stroke-width', 0.6);
    const line = d3.line().x((p) => x(p[0])).y((p) => y(p[1]));
    const labels = [];
    for (const sr of series) {
      svg.append('path').datum(sr.pts).attr('fill', 'none').attr('stroke', MCOL[sr.key]).attr('stroke-width', sr.key === 'spx' ? 1.5 : 2).attr('stroke-dasharray', sr.key === 'spx' ? '4 3' : null).attr('d', line);
      const lp = sr.pts[sr.pts.length - 1]; labels.push({y: y(lp[1]), t: `${sr.name} ${lp[1].toFixed(0)}`, c: MCOL[sr.key]});
    }
    labels.sort((a, b) => a.y - b.y); for (let i = 1; i < labels.length; i++) labels[i].y = Math.max(labels[i].y, labels[i - 1].y + 13);
    labels.forEach((l) => svg.append('text').attr('x', W - mg.r + 4).attr('y', l.y + 4).attr('font-size', 11).attr('fill', l.c).text(l.t.split(' ')[1]));
    const lg = hel('div', 'mlegend'); series.forEach((sr) => { const c = hel('span'); const i = document.createElement('i'); i.style.background = MCOL[sr.key]; c.append(i, sr.name); lg.append(c); });
    el.prepend(lg);
  });
  dash.draw('myear', (el) => {
    const s = SCR(); el.replaceChildren(); if (!s || !s.yearly) return;
    const ks = ['minervini', 'oneil', 'weinstein', 'growth'].filter((k) => s.yearly[k]);
    const years = [...new Set(ks.flatMap((k) => Object.keys(s.yearly[k] || {})))].sort();
    const wrap = hel('div', 'tablewrap'); const t = document.createElement('table');
    const th = document.createElement('thead'); const hr = document.createElement('tr'); hr.append(hel('th', null, '年'), hel('th', 'num', 'S&P500'));
    ks.forEach((k) => hr.append(hel('th', 'num', s.methods[k].name))); th.append(hr);
    const tb = document.createElement('tbody');
    for (const yv of years) {
      const tr = document.createElement('tr'); tr.append(hel('td', null, yv));
      const sp = ks.map((k) => (s.yearly[k] || {})[yv]).find(Boolean);
      tr.append(hel('td', 'num', sp ? pctS(sp.spx) : '—'));
      ks.forEach((k) => {
        const r = (s.yearly[k] || {})[yv];
        const td = hel('td', 'num' + (r ? (r.excess >= 0 ? ' up' : ' dn') : ''), r ? `${pctS(r.avg)}(${pctS(r.excess)})` : '—'); tr.append(td);
      });
      tb.append(tr);
    }
    t.append(th, tb); wrap.append(t); el.append(wrap);
  });
  dash.draw('mnotes', (el) => { const s = SCR(); el.replaceChildren(); if (s) s.notes.forEach((n) => el.append(hel('li', null, n))); });
  const mRows = () => {
    const s = SCR(); if (!s) return [];
    return s.rows.map((r) => ({...r, inx: inList(s, r)})).filter((r) => r.inx.length && (!MS.f || (MS.f === 'multi' ? r.inx.length >= 2 : r.inx.includes(MS.f)))
      && (!MS.q || srchRank(MS.q, r.t, r.n, r.sec) >= 0));
  };
  { const t = document.querySelector('[data-draw="mtable"]'); if (t) t.before(sortBar('mtable', [['rs', 'RS'], ['hi', '52週高値から'], ['nin', '当てはまる手法の数'], ['t', 'ティッカー'], ['sec', 'セクター']], () => dash.draw('mtable'))); }
  dash.draw('mshown', (el) => { el.textContent = SCR() ? String(mRows().length) : '—'; });
  dash.draw('mtable', (el) => {
    const s = SCR(); el.replaceChildren(); if (!s) return;
    const rows = sortBy('mtable', mRows().map((r) => ({...r, nin: r.inx.length})));
    const LIM = 150 + MS.more;
    const cols = [['t', 'ティッカー'], ['sec', 'セクター'], ['rs', 'RS', 1], ['hi', '52週高値から', 1], ['nin', '手法'], [null, 'テンプレート'], [null, 'CAN SLIM'], [null, 'ステージ分析'], [null, '成長トレンド']];
    const wrap = hel('div', 'tablewrap'); const t = document.createElement('table'); t.className = 'mtab';
    const th = document.createElement('thead'); const hr = document.createElement('tr');
    cols.forEach(([k, l, num]) => { const c = hel('th', num ? 'num' : null, l); if (k) { c.dataset.field = k; const so = SORT.mtable; c.setAttribute('aria-sort', so && so.k === k ? (so.dir === 'asc' ? 'ascending' : 'descending') : 'none'); } hr.append(c); });
    th.append(hr);
    th.addEventListener('click', (ev) => { const c = ev.target.closest('th[data-field]'); if (!c) return; const col = cols.find((x) => x[0] === c.dataset.field); nextSort('mtable', col[0], !!col[2] || col[0] === 'nin'); dash.draw('mtable'); });
    const dots = (arr, labels) => { const d = hel('span', 'mdots'); arr.forEach((v, i) => { const x = hel('i', v === true ? 'on' : v === false ? 'off' : 'na'); x.title = `${labels[i]}:${v === true ? '合格' : v === false ? '不合格' : 'データなし'}`; d.append(x); }); return d; };
    const tb = document.createElement('tbody');
    for (const r of rows.slice(0, LIM)) {
      const tr = document.createElement('tr');
      const tk = hel('td', 'tk'); const b = hel('button', null, r.t); b.type = 'button'; b.title = r.n || ''; b.addEventListener('click', () => openChart(r.t)); tk.append(b);
      const nm = hel('div', 'mnm', r.n || ''); tk.append(nm);
      const tg = hel('td'); const tags = hel('span', 'tags');
      r.inx.forEach((k) => { const x = hel('span', 'tag', s.methods[k].name); x.style.setProperty('--tc', MCOL[k]); tags.append(x); }); tg.append(tags);
      // CAN SLIM Checker の14項目を文字ごとにまとめる(全部合格=濃い、不合格あり=薄い、判定できない=灰色)。数字は合格/判定できた項目
      const cs = hel('td'); const cl = hel('span', 'mcs');
      [['C', 0, 3], ['A', 3, 6], ['N', 6, 8], ['S', 8, 11], ['L', 11, 14]].forEach(([L, a, b]) => {
        const vs = (r.cs || []).slice(a, b); const ev = vs.filter((v) => v != null);
        const x = hel('b', !ev.length ? 'na' : ev.every((v) => v) ? 'on' : 'off', L);
        x.title = vs.map((v, j) => `${s.methods.oneil.short[a + j]}:${v === true ? '合格' : v === false ? '不合格' : 'データなし'}${a + j === 0 && r.cg != null ? `(${pctS(r.cg)})` : ''}${a + j === 3 && r.ag != null ? `(直近${pctS(r.ag)})` : ''}`).join('\n');
        cl.append(x);
      });
      cs.append(cl); if (r.cse != null) cs.append(hel('small', 'muted', ` ${r.cso}/${r.cse}`));
      const wd = hel('td'); wd.append(dots(r.w, s.methods.weinstein.short)); if (r.xw) wd.append(hel('small', 'muted', ` ${r.xw}週前`));
      const tt = hel('td'); tt.append(dots(r.tt, s.methods.minervini.short));
      // ミネルヴィニの決算6条件(基本条件に残った銘柄だけ。値はカーソルを合わせると出る)
      if (r.me && s.methods.minervini.eshort) {
        const e = dots(r.me, s.methods.minervini.eshort); e.classList.add('mdots-e'); const ei = e.querySelectorAll('i');
        const pp = (v) => (v == null ? '' : `(${pctS(v)})`);
        if (ei[0]) ei[0].title += pp(r.esp); if (ei[1] && r.eea != null) ei[1].title += `(伸びの変化 EPS ${pctS(r.eea)}・売上 ${pctS(r.era)})`;
        if (ei[2] && r.enm != null) ei[2].title += `(純利益率 ${r.enm.toFixed(1)}%、前年同期 ${r.enmya != null ? r.enmya.toFixed(1) : '—'}%)`; if (ei[4]) ei[4].title += pp(r.ettm);
        tt.append(hel('small', 'muted', ' 決算 '), e);
      }
      const gd = hel('td');
      if (r.gr && s.methods.growth) { const g = dots(r.gr, s.methods.growth.short); const gi = g.querySelectorAll('i'); if (gi[0] && r.eg != null) gi[0].title += `(${pctS(r.eg)})`; if (gi[1] && r.rg != null) gi[1].title += `(${pctS(r.rg)})`; gd.append(g); } else gd.textContent = '—';
      tr.append(tk, hel('td', null, r.sec || '—'), hel('td', 'num', String(r.rs)), hel('td', 'num', pctS(r.hi)), tg, tt, cs, wd, gd);
      tb.append(tr);
    }
    t.append(th, tb); wrap.append(t); el.append(wrap);
    if (rows.length > LIM) { const m = hel('button', 'btn', `さらに表示(残り ${rows.length - LIM} 銘柄)`); m.type = 'button'; m.addEventListener('click', () => { MS.more += 150; dash.draw('mtable'); }); el.append(m); }
  });

// マーケットサマリーのページ(page.html の本体のスクリプトのあとに読む。本体の dash・asArr・go・openChart などを使う)
(() => {
  // マーケットサマリー
  const MSS = {date: null, sort: 'desc'};
  const msRedraw = () => ['msdate', 'msarch', 'mshead', 'msidx', 'msmacro', 'msbig', 'msflow', 'msup', 'msdn', 'msnews', 'msfoot'].forEach((n) => dash.draw(n));
  document.querySelectorAll('#ms-sort button').forEach((b) => b.addEventListener('click', () => {
    MSS.sort = b.dataset.v;
    document.querySelectorAll('#ms-sort button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    dash.draw('msarch');
  }));
  function MSD() {
    const d = dash.data('msum'); if (d.status !== 'ok' || !d.data.length) return null;
    const days = d.data;
    const day = days.find((x) => x.date === MSS.date) || days[0];
    return {days, day};
  }
  const msPct = (v) => (v == null ? '—' : `${v > 0 ? '+' : ''}${(+v).toFixed(2)}%`);
  const msCls = (v) => (v == null ? '' : v > 0 ? 'pos' : v < 0 ? 'neg' : '');
  const msJd = (s) => { const d = new Date(s + 'T12:00:00Z'); return `${d.getUTCFullYear()}年${d.getUTCMonth() + 1}月${d.getUTCDate()}日(${'日月火水木金土'[d.getUTCDay()]})`; };
  const msNum = (v, u) => {
    if (v == null) return '—';
    if (u === '百万ドル') return `${(v / 1e6).toFixed(2)}兆ドル`;
    const a = Math.abs(v), t = a >= 1000 ? Math.round(v).toLocaleString('ja-JP') : (+v).toFixed(2);
    return t + (u || '');
  };
  function msHeads(hs) {
    const ul = document.createElement('ul'); ul.className = 'mshd';
    (asArr(hs) || []).forEach((h) => {
      const li = document.createElement('li');
      if (/^https?:\/\//.test(h[1])) { const a = document.createElement('a'); a.href = h[1]; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = h[0]; li.append(a); }
      else li.append(h[0]);
      const s = document.createElement('span'); s.className = 'src'; s.textContent = h[3] || ''; li.append(s);
      ul.append(li);
    });
    return ul;
  }
  function msMovers(el, rows, note, rank) {
    el.replaceChildren();
    rows = asArr(rows) || [];
    if (!rows.length) { const p = document.createElement('p'); p.className = 'muted'; p.textContent = 'データがありません'; el.append(p); return; }
    const ul = document.createElement('ul'); ul.className = 'msmv';
    rows.forEach((r) => {
      const li = document.createElement('li');
      const top = document.createElement('div'); top.className = 'top';
      if (rank) {
        const n = document.createElement('span'); n.className = 'rk'; n.textContent = r.rank;
        const a = document.createElement('span'); a.className = 'pr';
        if (!r.prank) { a.textContent = '新'; a.title = '前日は100位の外'; a.classList.add('pos'); }
        else if (r.prank > r.rank) { a.textContent = `↑${r.prank - r.rank}`; a.title = `前日${r.prank}位`; a.classList.add('pos'); }
        else if (r.prank < r.rank) { a.textContent = `↓${r.rank - r.prank}`; a.title = `前日${r.prank}位`; a.classList.add('neg'); }
        else { a.textContent = '→'; a.title = `前日${r.prank}位`; }
        top.append(n, a);
      }
      const b = document.createElement('button'); b.type = 'button'; b.className = 'tk'; b.textContent = r.t; b.title = 'チャートを開く'; b.addEventListener('click', () => openChart(r.t));
      const nm = document.createElement('span'); nm.className = 'nm'; nm.textContent = [r.n, r.sec].filter(Boolean).join(' ・ ');
      top.append(b, nm);
      if (r.earn) { const e = document.createElement('span'); e.className = 'msbadge'; e.textContent = '決算'; top.append(e); }
      const ch = document.createElement('span'); ch.className = 'ch ' + msCls(r.chg); ch.textContent = msPct(r.chg); top.append(ch);
      li.append(top);
      if (rank && r.dvd != null) {
        const q = document.createElement('div'); q.className = 'dvl';
        const hot = r.ratio != null && r.ratio >= 1.5;
        q.innerHTML = '';
        q.append(`売買代金 ${(+r.dvd).toLocaleString('ja-JP', {maximumFractionDigits: 1})}億ドル`);
        if (r.ratio != null) { const x = document.createElement('span'); x.textContent = `・20日平均の${(+r.ratio).toFixed(2)}倍`; if (hot) x.className = 'hot'; q.append(x); }
        li.append(q);
      }
      const hs = asArr(r.heads) || [];
      if (r.why) {
        const w = document.createElement('p'); w.className = 'mswhy'; w.textContent = r.why; li.append(w);
        if (hs.length) { const dd = document.createElement('details'); dd.className = 'msorig'; const sm = document.createElement('summary'); sm.textContent = `元の見出し(${hs.length})`; dd.append(sm, msHeads(hs)); li.append(dd); }
      } else if (hs.length) li.append(msHeads(hs));
      else { const p = document.createElement('span'); p.className = 'muted'; p.style.fontSize = '12px'; p.textContent = 'この日の見出しは見つかりませんでした'; li.append(p); }
      ul.append(li);
    });
    el.append(ul);
    if (note) { const p = document.createElement('p'); p.className = 'cap'; p.textContent = note; el.append(p); }
  }
  function msPoints(day, el) {
    const pts = asArr(day.points) || [];
    if (day.title) { const h = document.createElement('p'); h.className = 'mstitle'; h.textContent = day.title; el.append(h); }
    if (pts.length) { const ul = document.createElement('ul'); ul.className = 'mspoints'; pts.forEach((t) => { const li = document.createElement('li'); li.textContent = t; ul.append(li); }); el.append(ul); }
    if (!day.title && !pts.length) { const p = document.createElement('p'); p.className = 'muted'; p.textContent = 'この日のまとめの文章はまだありません。下の数値とニュース見出しをご覧ください。'; el.append(p); }
  }
  dash.draw('msdate', (el) => {
    const m = MSD(); if (!m) return;
    const cur = (m.day || {}).date;
    el.replaceChildren(...m.days.map((d) => { const o = document.createElement('option'); o.value = d.date; o.textContent = msJd(d.date); if (d.date === cur) o.selected = true; return o; }));
    if (!el.__on) { el.__on = true; el.addEventListener('change', () => { MSS.date = el.value; msRedraw(); }); }
  });
  dash.draw('msarch', (el) => {
    el.replaceChildren();
    const m = MSD(); if (!m) return;
    const cur = m.day.date;
    const days = [...m.days].sort((a, b) => (MSS.sort === 'asc' ? (a.date < b.date ? -1 : 1) : (a.date < b.date ? 1 : -1)));
    const ul = document.createElement('ul'); ul.className = 'msarch';
    days.forEach((d) => {
      const li = document.createElement('li'); const b = document.createElement('button'); b.type = 'button';
      if (d.date === cur) b.setAttribute('aria-current', 'true');
      const spx = (asArr(d.indices) || []).find((x) => x.t === '^GSPC');
      const a = document.createElement('span'); a.className = 'd'; a.textContent = msJd(d.date).replace(/^\d+年/, '');
      const c = document.createElement('span'); c.className = 'c ' + msCls(spx && spx.chg); c.textContent = spx ? msPct(spx.chg) : '';
      c.title = 'S&P500の前日比';
      const t = document.createElement('span'); t.className = 't'; t.textContent = d.title || '(文章なし)';
      b.append(a, c, t);
      b.addEventListener('click', () => { MSS.date = d.date; msRedraw(); const h = document.querySelector('#ms-head'); if (h) h.scrollIntoView({behavior: 'smooth', block: 'start'}); });
      li.append(b); ul.append(li);
    });
    el.append(ul);
    const p = document.createElement('p'); p.className = 'cap'; p.textContent = '日付・S&P500の前日比・見出し。押すとその日のサマリーを表示します。';
    el.append(p);
  });
  dash.draw('mshead', (el) => {
    el.replaceChildren();
    const m = MSD(); if (!m) { const p = document.createElement('p'); p.className = 'muted'; p.textContent = '読み込み中…'; el.append(p); return; }
    const d = m.day;
    const dt = document.createElement('p'); dt.className = 'muted'; dt.textContent = `${msJd(d.date)}の米国市場`; el.append(dt);
    msPoints(d, el);
    const b = d.breadth || {};
    if (b.adv != null) { const p = document.createElement('p'); p.className = 'muted'; p.textContent = `値上がり ${b.adv.toLocaleString('ja-JP')}・値下がり ${(b.dec || 0).toLocaleString('ja-JP')}、52週高値 ${b.hi}・52週安値 ${b.lo}`; el.append(p); }
  });
  dash.draw('mshome', (el) => {
    el.replaceChildren();
    const m = MSD(); if (!m) { const p = document.createElement('p'); p.className = 'muted'; p.textContent = '読み込み中…'; el.append(p); return; }
    const d = m.days[0];
    const dt = document.createElement('p'); dt.className = 'hsub'; dt.textContent = msJd(d.date); el.append(dt);
    // ホームは見出しだけ。要点の全文はマーケットサマリーのページに1か所だけ置く
    if (d.title) { const h = document.createElement('p'); h.className = 'mstitle'; h.textContent = d.title; el.append(h); }
  });
  dash.draw('msidx', (el) => {
    el.replaceChildren();
    const m = MSD(); if (!m) return;
    const d = m.day, t = document.createElement('table');
    const tb = document.createElement('tbody');
    const row = (k, v, c, cls) => { const tr = document.createElement('tr'); [k, v, c].forEach((x, i) => { const td = document.createElement('td'); td.textContent = x; if (i) td.style.textAlign = 'right'; if (i === 2 && cls) td.className = cls; tr.append(td); }); tb.append(tr); };
    (asArr(d.indices) || []).forEach((r) => row(r.name, r.close == null ? '—' : (+r.close).toLocaleString('ja-JP', {maximumFractionDigits: 2}), msPct(r.chg), msCls(r.chg)));
    if (d.vix) row('VIX(恐怖指数)', (+d.vix.close).toFixed(2), msPct(d.vix.chg), msCls(-d.vix.chg));
    (asArr(d.rates) || []).forEach((r) => row(r.name.replace('米国債 ', '米国債'), `${(+r.last).toFixed(2)}%`, `${r.chg_bp > 0 ? '+' : ''}${r.chg_bp}bp`, ''));
    (asArr(d.commod) || []).slice(0, 4).forEach((r) => row(r.name, '', msPct(r.chg), msCls(r.chg)));
    t.append(tb); const sc = document.createElement('div'); sc.className = 'msscroll'; sc.append(t); el.append(sc);
    const p = document.createElement('p'); p.className = 'cap'; p.textContent = '金利は前の営業日からの変化(bp=0.01%)。コモディティは連動ETFの値動きが大きかったもの。';
    el.append(p);
  });
  dash.draw('msmacro', (el) => {
    el.replaceChildren();
    const m = MSD(); if (!m) return;
    const rows = asArr(m.day.macro) || [];
    if (!rows.length) { const p = document.createElement('p'); p.className = 'muted'; p.textContent = 'この日に新しく発表された指標はありませんでした。'; el.append(p); return; }
    const t = document.createElement('table'); const th = document.createElement('thead');
    th.innerHTML = '<tr><th>指標</th><th style="text-align:right">今回</th><th style="text-align:right">前回</th><th>対象期間</th></tr>';
    const tb = document.createElement('tbody');
    rows.forEach((r) => { const tr = document.createElement('tr'); [r.name, msNum(r.last, r.unit), msNum(r.prev, r.unit), r.date].forEach((x, i) => { const td = document.createElement('td'); td.textContent = x; if (i === 1 || i === 2) td.style.textAlign = 'right'; tr.append(td); }); tb.append(tr); });
    t.append(th, tb); const sc = document.createElement('div'); sc.className = 'msscroll'; sc.append(t); el.append(sc);
    const p = document.createElement('p'); p.className = 'cap'; p.append('くわしい推移と解説は ');
    const b = document.createElement('button'); b.type = 'button'; b.className = 'hlink'; b.dataset.go = 'macro'; b.textContent = '金利・経済指標'; b.addEventListener('click', () => go('macro')); p.append(b, ' のページへ。'); el.append(p);
  });
  dash.draw('msbig', (el) => { const m = MSD(); if (!m) { el.replaceChildren(); return; } msMovers(el, m.day.bigcaps, 'その日の売買代金(終値×出来高)が大きい順。矢印は前日の順位からの変化(新=前日は100位の外)。「20日平均の○倍」は前日までの20日平均との比で、1.5倍以上を強調。', true); });
  dash.draw('msflow', (el) => {
    el.replaceChildren();
    const m = MSD(); if (!m) return;
    const rows = asArr(m.day.secflow) || [];
    if (!rows.length) { const p = document.createElement('p'); p.className = 'muted'; p.textContent = 'この日のデータはありません(あとから追加した項目です)'; el.append(p); return; }
    const by = [...rows].sort((a, b) => (b.diff || 0) - (a.diff || 0));
    const fmt = (r) => `${r.name}(${r.diff > 0 ? '+' : ''}${(+r.diff).toFixed(1)}pt)`;
    const inn = by.filter((r) => r.diff >= 0.3).slice(0, 3), out = by.filter((r) => r.diff <= -0.3).reverse().slice(0, 3);
    const s = document.createElement('p'); s.className = 'msflows';
    s.innerHTML = '';
    const pi = document.createElement('span'); pi.className = 'pos'; pi.textContent = '流入 ' + (inn.map(fmt).join('、') || '目立った動きなし');
    const po = document.createElement('span'); po.className = 'neg'; po.textContent = '流出 ' + (out.map(fmt).join('、') || '目立った動きなし');
    s.append(pi, document.createElement('br'), po); el.append(s);
    const mx = Math.max(...rows.map((r) => Math.max(r.share || 0, r.share20 || 0)), 1) * 1.05;
    const box = document.createElement('div'); box.className = 'msflow';
    const hd = document.createElement('div'); hd.className = 'r h'; ['', 'セクター', 'シェア', '', '平均差', '前日比'].forEach((x) => { const c = document.createElement('span'); c.textContent = x; hd.append(c); }); box.append(hd);
    rows.forEach((r, i) => {
      const d = document.createElement('div'); d.className = 'r';
      const k = document.createElement('span'); k.className = 'rk'; k.textContent = i + 1;
      const a = document.createElement('span'); a.className = 'nm'; a.textContent = r.name; a.title = `${r.n}銘柄・${(+r.dv).toLocaleString('ja-JP')}億ドル・20日平均の${r.ratio}倍`;
      const w = document.createElement('div'); w.className = 'w';
      const g = document.createElement('div'); g.className = 'g'; g.style.left = `${(r.share20 || 0) / mx * 100}%`; g.title = `20日平均 ${r.share20}%`;
      const bar = document.createElement('div'); bar.className = 'b'; bar.style.width = `${(r.share || 0) / mx * 100}%`;
      const t = document.createElement('span'); t.className = 'sv'; t.textContent = `${(+r.share).toFixed(1)}%`;
      w.append(bar, g);
      const df = document.createElement('span'); df.className = 'v ' + (r.diff >= 0.3 ? 'pos' : r.diff <= -0.3 ? 'neg' : ''); df.textContent = `${r.diff > 0 ? '+' : ''}${(+r.diff).toFixed(1)}pt`;
      const ch = document.createElement('span'); ch.className = 'v ' + msCls(r.chg); ch.textContent = msPct(r.chg);
      d.append(k, a, w, t, df, ch); box.append(d);
    });
    el.append(box);
    const p = document.createElement('p'); p.className = 'cap'; p.textContent = `セクター分類のある${(m.day.flow_n || 0).toLocaleString('ja-JP')}銘柄(株価5ドル以上)の売買代金を合計し、全体に占めるシェアを出したもの。縦線は前日までの20日平均のシェアで、それより増えたセクター(+pt)に資金が集まり、減ったセクター(−pt)から離れたと読めます。前日比はセクターETFの値動き。`;
    el.append(p);
  });
  dash.draw('msup', (el) => { const m = MSD(); if (!m) { el.replaceChildren(); return; } msMovers(el, m.day.gainers, '売買代金の上位1,500銘柄(株価5ドル以上)のうち、前日比の上昇率が大きい順。'); });
  dash.draw('msdn', (el) => { const m = MSD(); if (!m) { el.replaceChildren(); return; } msMovers(el, m.day.losers, '売買代金の上位1,500銘柄(株価5ドル以上)のうち、前日比の下落率が大きい順。'); });
  dash.draw('msnews', (el) => {
    el.replaceChildren();
    const m = MSD(); if (!m) return;
    const hs = asArr(m.day.market_news) || [];
    if (!hs.length) { const p = document.createElement('p'); p.className = 'muted'; p.textContent = '見出しはありません'; el.append(p); return; }
    el.append(msHeads(hs));
  });
  dash.draw('msfoot', (el) => {
    const m = MSD(); if (!m) { el.textContent = '—'; return; }
    el.textContent = `文章は、その日の数値とニュース見出しをもとにClaudeがまとめたものです(投資の助言ではありません)。ニュースは Yahoo Finance と Googleニュースの見出しで、前の営業日の引けから翌朝までに出たもの。「決算」は見出しに決算・業績見通しの話題があった銘柄です。銘柄ごとの1行は、その銘柄の見出しをClaudeが日本語で短くまとめたもので、見出しに理由が書かれていないときはそう記しています(元の見出しは「元の見出し」を開くと見られます)。${m.days.length}営業日分をさかのぼれます。`;
  });

})();

// ---- 相場全体のタイル表示(ホーム「今日の相場」「今日のスクリーニング」、市場ページ、マーケットサマリーの予定表)。2026-12-13 追加 ----
(() => {
  const css = document.createElement('style');
  css.textContent = `
  .sr .tday { display: grid; gap: 10px; grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .sr .tday > .tt:first-child { grid-column: 1 / -1; }
  @media (min-width: 900px) { .sr .tday { grid-template-columns: 1.3fr 1fr 1fr; } .sr .tday > .tt:first-child { grid-column: auto; } }
  .sr .tt { background: color-mix(in srgb, var(--nd-accent, var(--dash-c0)) 5%, var(--color-panel)); border: 1px solid var(--nd-line, var(--color-border-line)); border-radius: 14px; padding: 12px 14px; display: grid; gap: 4px; align-content: start; min-width: 0; }
  .sr button.tt { font: inherit; color: inherit; text-align: left; cursor: pointer; width: 100%; box-sizing: border-box; }
  .sr button.tt:hover { border-color: var(--nd-accent, var(--dash-c0)); }
  .sr .tt .l { font-size: 12.5px; color: var(--color-fg-muted); }
  .sr .tt .v { font-size: 1.9rem; font-weight: 800; line-height: 1.15; font-variant-numeric: tabular-nums; letter-spacing: -.01em; }
  .sr .tt .v small { font-size: 1.15rem; color: var(--color-fg-muted); font-weight: 500; margin: 0 4px; }
  .sr .tt .s { font-size: 12.5px; color: var(--color-fg-muted); font-variant-numeric: tabular-nums; }
  .sr .tt .up, .sr .tgrid .up { color: var(--color-ok); } .sr .tt .dn, .sr .tgrid .dn { color: var(--color-bad); }
  .sr .hlbar { display: flex; height: 7px; border-radius: 99px; overflow: hidden; background: var(--cds-chart-muted, #ddd); margin: 4px 0 2px; }
  .sr .hlbar i { display: block; }
  .sr .ddrow { display: flex; align-items: center; gap: 8px; font-size: 13px; flex-wrap: wrap; }
  .sr .dchip { display: inline-block; font-size: 11.5px; padding: 1px 8px; border-radius: 99px; background: color-mix(in srgb, var(--color-fg) 8%, var(--color-panel)); white-space: nowrap; }
  .sr .dchip.warn { background: color-mix(in srgb, #d97706 18%, var(--color-panel)); color: #b45309; }
  .sr .dchip.bad { background: color-mix(in srgb, var(--color-bad) 16%, var(--color-panel)); color: var(--color-bad); }
  .sr .dchip.good { background: color-mix(in srgb, var(--color-ok) 15%, var(--color-panel)); color: var(--color-ok); }
  .sr .secmap { display: grid; gap: 8px; margin-top: 16px; }
  .sr .secmap .hd { display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; }
  .sr .secmap .hd h3 { margin: 0; font-size: 15px; }
  .sr .secmap .sum { font-size: 13px; color: var(--color-fg-muted); }
  .sr .secmap .sum b { font-size: 15px; margin-right: 6px; }
  .sr .heat { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; }
  @media (min-width: 760px) { .sr .heat { grid-template-columns: repeat(6, minmax(0, 1fr)); } }
  .sr .heat button { all: unset; box-sizing: border-box; cursor: pointer; border-radius: 10px; padding: 9px 10px; display: grid; gap: 2px; min-width: 0; color: #fff; }
  .sr .heat button span { font-size: 12px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .sr .heat button b { font-size: 1.15rem; font-variant-numeric: tabular-nums; }
  .sr .heat button.ix { background: var(--color-panel) !important; color: var(--color-fg); outline: 2px solid var(--color-fg); outline-offset: -2px; }
  .sr .heat button:focus-visible { outline: 2px solid var(--nd-accent, var(--dash-c0)); outline-offset: 2px; }
  .sr .hmap .tm { position: relative; width: 100%; background: var(--color-panel); border-radius: 10px; overflow: hidden; }
  .sr .hmap .tm > * { position: absolute; box-sizing: border-box; }
  .sr .hmap .tm .sh { font-size: 11.5px; font-weight: 700; line-height: 16px; padding: 0 4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: var(--color-fg); }
  .sr .hmap .tm .sh span { font-weight: 500; color: var(--color-fg-muted); margin-left: 4px; font-variant-numeric: tabular-nums; }
  .sr .hmap .tm button { all: unset; box-sizing: border-box; position: absolute; cursor: pointer; color: #fff; display: grid; place-content: center; text-align: center; overflow: hidden; line-height: 1.1; }
  .sr .hmap .tm button b { font-weight: 700; white-space: nowrap; }
  .sr .hmap .tm button span { font-size: .78em; font-variant-numeric: tabular-nums; white-space: nowrap; opacity: .92; }
  .sr .hmap .tm .sh.z { cursor: pointer; } .sr .hmap .tm .sh.z:hover { text-decoration: underline; }
  .sr .hmap .zbar { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; font-size: 13px; }
  .sr .hmap .zbar b { font-size: 15px; }
  .sr .hmap .hlist { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  @media (min-width: 760px) { .sr .hmap .hlist { grid-template-columns: repeat(8, minmax(0, 1fr)); } }
  .sr .hmap .hlist button { padding: 6px 8px; border-radius: 8px; }
  .sr .hmap .hlist button b { font-size: .95rem; }
  .sr .hmap .tm button:hover { outline: 2px solid #fff; outline-offset: -2px; z-index: 1; }
  .sr .hmap .tm button:focus-visible { outline: 2px solid var(--nd-accent, var(--dash-c0)); outline-offset: -2px; z-index: 1; }
  .sr .tgrid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
  @media (min-width: 760px) { .sr .tgrid { grid-template-columns: repeat(4, minmax(0, 1fr)); } }
  .sr .tgrid .tt .v { font-size: 1.35rem; }
  .sr .tgrid .tt.hc { border-color: transparent; color: #fff; } .sr .tgrid .tt.hc .l, .sr .tgrid .tt.hc .s, .sr .tgrid .tt.hc .s b { color: #fff; }
  .sr .scr { display: grid; gap: 10px; grid-template-columns: minmax(0, 1fr); }
  @media (min-width: 760px) { .sr .scr { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  .sr .scr .sc { border: 1px solid var(--nd-line, var(--color-border-line)); border-radius: 14px; padding: 12px 14px; display: grid; gap: 8px; background: var(--color-panel); }
  .sr .scr .sch { display: flex; align-items: center; gap: 10px; }
  .sr .scr .ico { width: 34px; height: 34px; border-radius: 9px; display: grid; place-items: center; flex: none; }
  .sr .scr .ico svg { width: 18px; height: 18px; }
  .sr .scr .sch b { font-size: 15px; } .sr .scr .sch small { display: block; font-size: 11.5px; color: var(--color-fg-muted); font-weight: 400; }
  .sr .scr .cnt { font-size: 13px; color: var(--color-fg-muted); } .sr .scr .cnt b { font-size: 1.7rem; color: var(--color-fg); margin: 0 4px; font-variant-numeric: tabular-nums; }
  .sr .tkchips { display: flex; flex-wrap: wrap; gap: 6px; }
  .sr .tkchips button { all: unset; cursor: pointer; font-size: 13px; padding: 4px 10px; border-radius: 99px; background: color-mix(in srgb, var(--color-fg) 6%, var(--color-panel)); font-variant-numeric: tabular-nums; }
  .sr .tkchips button b { margin-right: 4px; }
  .sr .tkchips button:hover { background: color-mix(in srgb, var(--nd-accent, var(--dash-c0)) 14%, var(--color-panel)); }
  .sr .mk52 svg { display: block; width: 100%; height: auto; }
  .sr .mkleg { display: flex; gap: 14px; font-size: 12.5px; color: var(--color-fg-muted); flex-wrap: wrap; }
  .sr .mkleg i { display: inline-block; width: 10px; height: 10px; border-radius: 2px; margin-right: 5px; vertical-align: -1px; }
  .sr .chg { display: grid; gap: 6px; font-size: 13.5px; }
  .sr .chg > div { display: flex; flex-wrap: wrap; gap: 4px 12px; align-items: baseline; }
  .sr .chg b { font-variant-numeric: tabular-nums; font-size: 15px; }
  .sr .ddcards { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
  .sr .ddcard { border: 1px solid var(--nd-line, var(--color-border-line)); border-radius: 12px; padding: 8px 12px; display: flex; align-items: baseline; gap: 6px; flex-wrap: wrap; }
  .sr .ddcard b { font-size: 1.6rem; font-variant-numeric: tabular-nums; }
  .sr .ddstrip { display: grid; grid-template-columns: repeat(25, minmax(0, 1fr)); gap: 3px; margin: 8px 0 2px; }
  .sr .ddstrip i { display: block; height: 18px; border-radius: 3px; background: color-mix(in srgb, var(--color-fg) 7%, var(--color-panel)); }
  .sr .ddstrip i.d1 { background: color-mix(in srgb, var(--color-bad) 35%, var(--color-panel)); }
  .sr .ddstrip i.d2 { background: var(--color-bad); }
  .sr .ddstrip i.ftd { background: var(--color-ok); }
  .sr .ddstrip i.ex { background: repeating-linear-gradient(45deg, color-mix(in srgb, var(--color-fg) 10%, var(--color-panel)) 0 3px, var(--color-panel) 3px 6px); }
  .sr .ddax { display: flex; justify-content: space-between; font-size: 11px; color: var(--color-fg-muted); font-variant-numeric: tabular-nums; }
  .sr .cal { display: grid; gap: 8px; }
  .sr .cal .day { display: grid; grid-template-columns: 92px minmax(0, 1fr); gap: 8px; align-items: start; }
  .sr .cal .dl { font-size: 13px; font-weight: 600; padding: 4px 8px; border-radius: 8px; background: color-mix(in srgb, var(--color-fg) 6%, var(--color-panel)); text-align: center; }
  .sr .cal .dl.today { background: var(--color-fg); color: var(--color-panel); }
  .sr .cal ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 4px; }
  .sr .cal li { display: flex; gap: 8px; align-items: baseline; font-size: 13.5px; flex-wrap: wrap; }
  .sr .cal li .tm { font-variant-numeric: tabular-nums; color: var(--color-fg-muted); font-size: 12.5px; min-width: 38px; }
  .sr .cal li .imp { font-size: 11px; padding: 0 6px; border-radius: 4px; background: var(--color-bad); color: #fff; }
  .sr .cal .wk { font-size: 12.5px; color: var(--color-fg-muted); margin-top: 4px; }
  `;
  document.head.append(css);

  const el_ = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const pc = (v, d = 1) => (v == null || !isFinite(v) ? '—' : `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v).toFixed(d)}%`);
  const ud = (v) => (v == null ? '' : v > 0 ? 'up' : v < 0 ? 'dn' : '');
  const md = (d) => { const [, m, dd] = String(d).split('-'); return `${+m}/${+dd}`; };
  const sgn = (v) => (v > 0 ? `+${v}` : v < 0 ? `−${-v}` : '±0');
  const IX = () => { const d = dash.data('indices'); return d.status === 'ok' ? d.data : []; };
  const SEC = () => { const d = dash.data('sectors'); return d.status === 'ok' ? d.data : []; };
  const HIST = (r) => asArr(r && r.breadth_hist) || [];
  const spx = () => IX().find((x) => x.ticker === '^GSPC');
  // 売り抜け日数(ディストリビューション日)の目安:3日まで通常、4日で注意、5日以上で警戒
  // 売り抜け日がFTDの前か後か(p.ftd は直近のFTD。失敗したFTDでも日付で分ける)
  const ftdSide = (p, x) => (p && p.ftd && p.ftd.date ? (x < p.ftd.date ? 'FTD前' : x > p.ftd.date ? 'FTD後' : 'FTD当日') : '');
  const ddSplit = (p, d, k) => { if (!p || !p.ftd || !d) return ''; if (p.rules && p.rules.dd_since_ftd) { const a = (p.dist_incl_pre || {})[k]; return a && a.count !== d.count ? `(FTD前も含めると${a.count}日)` : ''; } const ds = d.dates || []; const a = ds.filter((x) => x < p.ftd.date).length; return `(うちFTD前${a}日・FTD後だけなら${ds.length - a}日)`; };
  const ddChip = (n) => { const c = el_('span', 'dchip ' + (n >= 5 ? 'bad' : n >= 4 ? 'warn' : ''), n >= 5 ? '警戒' : n >= 4 ? '注意' : '通常'); c.title = '3日まで通常・4日で注意・5日以上で警戒(このサイトの目安)'; return c; };
  const ST_ = {per: '1w'};
  try { const v = localStorage.getItem('secper'); if (v === '1w' || v === '1m') ST_.per = v; } catch (e) {}

  // ---- ホーム:今日の相場 ----
  dash.draw('hdaysub', (el) => { const r = S(); el.textContent = r ? `米国市場 ・ ${md(r.base_date)} の終値` : ''; });
  dash.draw('hday', (el) => {
    el.replaceChildren();
    const r = S(); if (!r) { el.textContent = '読み込み中…'; return; }
    const g = el_('div', 'tday');
    // S&P500 の1週間
    const s = spx();
    const t1 = el_('div', 'tt'); t1.append(el_('span', 'l', 'S&P500 ・ 直近1週間'));
    if (s) { t1.append(el_('span', 'v ' + ud(s.chg_1w), pc(s.chg_1w))); const sub = el_('span', 's'); sub.append(`${(+s.close).toLocaleString('ja-JP', {maximumFractionDigits: 2})} ・ 1日 `, el_('b', ud(s.chg_1d), pc(s.chg_1d, 2))); t1.append(sub); }
    g.append(t1);
    // 52週高値・安値
    const h = HIST(r), last = h[h.length - 1], prev = h[h.length - 2];
    const t2 = el_('button', 'tt'); t2.type = 'button'; t2.className = 'tt'; t2.addEventListener('click', () => go('market', {to: '#mk-52'}));
    const nh = r.breadth_new_highs, nl = r.breadth_new_lows;
    t2.append(el_('span', 'l', '52週高値 / 安値の銘柄数'));
    const v2 = el_('span', 'v'); v2.append(el_('span', 'up', String(nh ?? '—')), el_('small', null, '/'), el_('span', 'dn', String(nl ?? '—'))); t2.append(v2);
    if (nh != null && nl != null && nh + nl > 0) { const b = el_('span', 'hlbar'); const a = el_('i'), c = el_('i'); a.style.cssText = `width:${nh / (nh + nl) * 100}%;background:var(--color-ok)`; c.style.cssText = `flex:1;background:var(--color-bad)`; b.append(a, c); t2.append(b); }
    if (last && prev && last.date === r.base_date) t2.append(el_('span', 's', `前日から ${sgn(last.new_highs - prev.new_highs)} / ${sgn(last.new_lows - prev.new_lows)}`));
    g.append(t2);
    // 売り抜け日数
    const p = r.pulse || {}; const dist = p.dist || {};
    const t3 = el_('button', 'tt'); t3.type = 'button'; t3.className = 'tt'; t3.addEventListener('click', () => go('market', {to: '#mk-dd'}));
    t3.append(el_('span', 'l', '売り抜け日数(直近25営業日)'));
    const nq = dist['Nasdaq総合'], sp = dist['S&P500'];
    const v3 = el_('span', 'v'); v3.append(String(nq ? nq.count : '—'), el_('small', null, '/'), String(sp ? sp.count : '—')); t3.append(v3);
    [['Nasdaq', nq, 'Nasdaq総合'], ['S&P500', sp, 'S&P500']].forEach(([k, d, key]) => { if (!d) return; const row = el_('span', 'ddrow'); row.append(el_('span', 's', `${k} ${d.count}日${ddSplit(p, d, key)}`), ddChip(d.count)); t3.append(row); });
    g.append(t3);
    el.append(g);
    // 11セクターのタイル
    el.append(secMap());
  });
  function secMap() {
    const box = el_('div', 'secmap');
    const per = ST_.per, k = per === '1w' ? 'chg_1w' : 'chg_1m';
    const hd = el_('div', 'hd'); hd.append(el_('h3', null, 'S&P500 の11セクター'));
    const seg = el_('div', 'seg'); seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', '期間');
    [['1w', '1週間'], ['1m', '1か月']].forEach(([v, lab]) => { const b = el_('button', null, lab); b.type = 'button'; b.setAttribute('aria-pressed', String(v === per)); b.addEventListener('click', () => { ST_.per = v; try { localStorage.setItem('secper', v); } catch (e) {} dash.draw('hday'); }); seg.append(b); });
    hd.append(seg); box.append(hd);
    const rows = SEC().filter((x) => x[k] != null);
    const up = rows.filter((x) => x[k] > 0).length, dn = rows.filter((x) => x[k] < 0).length;
    const sum = el_('div', 'sum');
    const word = up > dn + 2 ? ['上げたセクターが多い', 'up'] : dn > up + 2 ? ['下げたセクターが多い', 'dn'] : ['上げ下げがまちまち', ''];
    const w = el_('b', word[1], word[0]); w.style.color = word[1] === 'up' ? 'var(--color-ok)' : word[1] === 'dn' ? 'var(--color-bad)' : '';
    sum.append(w, `上げ ${up} ・ 下げ ${dn}(${rows.length}セクター中、${per === '1w' ? '直近5営業日' : '直近1か月'})`); box.append(sum);
    const s = spx();
    const items = rows.map((x) => ({name: x.sector, v: x[k], etf: x.etf}));
    if (s && s[k] != null) items.push({name: 'S&P500', v: s[k], ix: true});
    items.sort((a, b) => b.v - a.v);
    const mx = Math.max(2, ...items.map((x) => Math.abs(x.v)));
    const heat = el_('div', 'heat');
    items.forEach((x) => {
      const b = el_('button', x.ix ? 'ix' : null); b.type = 'button';
      if (!x.ix) { const a = Math.round(35 + Math.min(1, Math.abs(x.v) / mx) * 65); b.style.background = `color-mix(in srgb, ${x.v >= 0 ? 'var(--color-ok)' : 'var(--color-bad)'} ${a}%, #1f2937)`; }
      b.title = `${x.name} ${pc(x.v)}${x.etf ? `(${x.etf})` : ''}`;
      b.append(el_('span', null, x.name), el_('b', null, pc(x.v)));
      b.addEventListener('click', () => (x.ix ? go('market') : go('sectors')));
      heat.append(b);
    });
    box.append(heat, el_('p', 'cap', '上がった順。色が濃いほど動きが大きく、枠だけのタイルはS&P500です。値はセクターETF(XLKなど)の騰落率。押すとセクターのページへ。'));
    return box;
  }

  // ---- ホーム:S&P500 銘柄ヒートマップ(2026-12-27 追加)。面積=SPYの中の比率、色=騰落率(セクタータイルと同じ色の式) ----
  const HM_ = {per: 'd1', sec: null};  // sec:拡大して見ているセクター(null は全体)
  try { const v = localStorage.getItem('hmper'); if (['d1', 'w1', 'm1'].includes(v)) HM_.per = v; } catch (e) {}
  dash.draw('hmap', (el) => {
    const d = dash.data('heat'); const j = d.status === 'ok' ? d.data[0] : null;
    if (!j) { el.replaceChildren(); el.hidden = d.status !== 'loading'; return; }
    el.hidden = false;
    const W = Math.round(el.clientWidth); if (!W) return;
    const per = HM_.per, col = j.cols.indexOf(per), cap = {d1: 3, w1: 6, m1: 12}[per], lab = {d1: '1日', w1: '1週間', m1: '1か月'};
    if (!el.__ro && window.ResizeObserver) { let lw = W; el.__ro = new ResizeObserver(() => { const w = Math.round(el.clientWidth); if (w && Math.abs(w - lw) > 8) { lw = w; dash.draw('hmap'); } }); el.__ro.observe(el); }
    el.replaceChildren();
    const box = el_('div', 'secmap hmap');
    const hd = el_('div', 'hd'); hd.append(el_('h3', null, 'S&P500 の銘柄ヒートマップ'));
    const seg = el_('div', 'seg'); seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', '期間');
    Object.entries(lab).forEach(([v, t]) => { const b = el_('button', null, t); b.type = 'button'; b.setAttribute('aria-pressed', String(v === per)); b.addEventListener('click', () => { HM_.per = v; try { localStorage.setItem('hmper', v); } catch (e) {} dash.draw('hmap'); }); seg.append(b); });
    hd.append(seg); box.append(hd);
    const rows = j.rows.map((r) => ({t: r[0], n: r[1], sec: r[2], w: r[3], v: r[col], d1: r[4], w1: r[5], m1: r[6]}));
    const has = rows.filter((x) => x.v != null), up = has.filter((x) => x.v > 0).length, dn = has.filter((x) => x.v < 0).length;
    const sum = el_('div', 'sum');
    const word = up > dn * 1.5 ? ['上げた銘柄が多い', 'up'] : dn > up * 1.5 ? ['下げた銘柄が多い', 'dn'] : ['上げ下げがまちまち', ''];
    const wb = el_('b', word[1], word[0]); wb.style.color = word[1] === 'up' ? 'var(--color-ok)' : word[1] === 'dn' ? 'var(--color-bad)' : '';
    sum.append(wb, `上げ ${up} ・ 下げ ${dn}(${rows.length}銘柄中、${per === 'd1' ? md(j.asof) + ' の1日' : per === 'w1' ? '直近5営業日' : '直近1か月'})`); box.append(sum);
    if (HM_.sec && !rows.some((x) => x.sec === HM_.sec)) HM_.sec = null;
    const zoom = HM_.sec, zoomTo = (name) => { HM_.sec = name; dash.draw('hmap'); el.scrollIntoView({block: 'start', behavior: 'smooth'}); };
    if (zoom) {
      const zb = el_('div', 'zbar'); const back = el_('button', 'btn', '← 全セクターに戻る'); back.type = 'button'; back.addEventListener('click', () => zoomTo(null));
      zb.append(back, el_('b', null, zoom), `${rows.filter((x) => x.sec === zoom).length}銘柄`); box.append(zb);
    }
    const narrow = W < 600;
    const secs = d3.groups(zoom ? rows.filter((x) => x.sec === zoom) : rows, (x) => x.sec).map(([name, ch]) => ({name, children: ch}));
    const root = d3.hierarchy({children: secs}).sum((x) => x.w || 0).sort((a, b) => b.value - a.value);
    const H = Math.round(narrow ? W * (zoom ? 1.2 : 1.6) : Math.min(720, W * (zoom ? 0.5 : 0.58)));
    d3.treemap().size([W, H]).round(true).paddingOuter((n) => (n.depth === 1 ? 1 : 0)).paddingTop((n) => (n.depth === 1 ? 17 : 0)).paddingInner((n) => (n.depth === 0 ? 3 : 1))(root);
    const tm = el_('div', 'tm'); tm.style.height = H + 'px';
    const pos = (e, n) => { e.style.left = n.x0 + 'px'; e.style.top = n.y0 + 'px'; e.style.width = (n.x1 - n.x0) + 'px'; e.style.height = (n.y1 - n.y0) + 'px'; };
    const color = (v) => (v == null ? '#1f2937' : `color-mix(in srgb, ${v >= 0 ? 'var(--color-ok)' : 'var(--color-bad)'} ${Math.round(35 + Math.min(1, Math.abs(v) / cap) * 65)}%, #1f2937)`);
    root.children.forEach((s) => {
      const ch = s.children.filter((c) => c.data.v != null), wsum = d3.sum(ch, (c) => c.data.w), avg = wsum ? d3.sum(ch, (c) => c.data.w * c.data.v) / wsum : null;
      const h = el_('div', 'sh', s.data.name); h.append(el_('span', null, pc(avg)));
      h.title = `${s.data.name}:${s.children.length}銘柄、比率で加重した平均 ${pc(avg, 2)}${zoom ? '' : '(押すとこのセクターだけを大きく表示)'}`;
      if (!zoom) { h.classList.add('z'); h.setAttribute('role', 'button'); h.tabIndex = 0; h.addEventListener('click', () => zoomTo(s.data.name)); h.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); zoomTo(s.data.name); } }); }
      pos(h, {x0: s.x0, y0: s.y0, x1: s.x1, y1: s.y0 + 17}); tm.append(h);
      s.children.forEach((c) => {
        const x = c.data, w = c.x1 - c.x0, hh = c.y1 - c.y0;
        const b = el_('button'); pos(b, c); b.style.background = color(x.v);
        b.title = `${x.t} ${x.n}(${x.sec})\n1日 ${pc(x.d1, 2)} ・ 1週 ${pc(x.w1)} ・ 1か月 ${pc(x.m1)}\nS&P500の中の比率 ${x.w.toFixed(2)}%`;
        b.setAttribute('aria-label', `${x.t} ${pc(x.v)}`);
        const fs = Math.max(9, Math.min(24, w / (x.t.length * 0.66 + 0.6), hh / 2.2));
        if (w >= 20 && hh >= 13) { b.style.fontSize = fs + 'px'; b.append(el_('b', null, x.t)); if (hh >= fs * 2.4 && w >= 34) b.append(el_('span', null, pc(x.v))); }
        // スマホの全体表示では、小さいタイルを狙って押せないので、まずそのセクターを拡大する
        b.addEventListener('click', () => (narrow && !zoom ? zoomTo(x.sec) : openChart(x.t)));
        tm.append(b);
      });
    });
    box.append(tm);
    if (zoom) {  // 小さくて読めない銘柄も見えるよう、セクターの全銘柄を騰落率順のタイルでも並べる
      box.append(el_('div', 'sum', `${zoom}の全銘柄(${lab[per]}の騰落率順)`));
      const list = el_('div', 'heat hlist');
      rows.filter((x) => x.sec === zoom).sort((a, b) => (b.v ?? -1e9) - (a.v ?? -1e9)).forEach((x) => {
        const b = el_('button'); b.type = 'button'; b.style.background = color(x.v);
        b.title = `${x.t} ${x.n}\n1日 ${pc(x.d1, 2)} ・ 1週 ${pc(x.w1)} ・ 1か月 ${pc(x.m1)}\nS&P500の中の比率 ${x.w.toFixed(2)}%`;
        b.append(el_('span', null, x.t), el_('b', null, pc(x.v))); b.addEventListener('click', () => openChart(x.t)); list.append(b);
      });
      box.append(list);
    }
    box.append(el_('p', 'cap', `S&P500の銘柄をセクターごとに並べたものです。面積はS&P500の中の比率(時価総額の大きさ)、色は${lab[per]}の騰落率で、緑が上げ・赤が下げ、±${cap}%で一番濃くなります。${zoom ? '下の一覧には小さい銘柄も含めて全銘柄が並びます。押すと銘柄分析が開きます。' : narrow ? 'タイルやセクター名を押すと、そのセクターだけを大きく表示します(全銘柄の一覧つき)。' : 'セクター名を押すと、そのセクターだけを大きく表示します(全銘柄の一覧つき)。タイルにマウスを乗せると社名と数字、押すと銘柄分析が開きます。'}銘柄と比率はSPY、セクターはセクターETF(XLKなど)の保有銘柄一覧(${md(j.holdings_asof)}時点)。`));
    el.append(box);
  });

  // ---- ホーム:今日のスクリーニング ----
  const ICO = {
    minervini: ['#2563eb', '<path d="M3 12h4l3-8 4 16 3-8h4"/>'],
    oneil: ['#d97706', '<path d="M6 20V10M12 20V4M18 20v-7"/>'],
    weinstein: ['#059669', '<path d="M3 18c4 0 4-6 8-6s4-8 10-8"/>'],
    growth: ['#0891b2', '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>'],
  };
  dash.draw('hscr', (el) => {
    el.replaceChildren();
    const r = S(); const sc = r && r.screens; if (!sc) { el.textContent = r ? 'スクリーニングの結果はまだありません。' : '読み込み中…'; return; }
    const rows = asArr(sc.rows) || [], cnt = sc.counts || {}, M = sc.methods || {};
    const list = [['minervini', M.minervini?.name || 'ミネルヴィニ', M.minervini?.title || '', 'methods'], ['oneil', M.oneil?.name || 'オニール', M.oneil?.title || '', 'methods'], ['weinstein', M.weinstein?.name || 'ワインスタイン', M.weinstein?.title || '', 'methods'], ['growth', M.growth?.name || '成長トレンド', M.growth?.title || '', 'methods']];
    const g = el_('div', 'scr');
    list.forEach(([key, name, sub, page]) => {
      const c = el_('div', 'sc');
      const h = el_('div', 'sch'); const ic = el_('span', 'ico'); const [col, path] = ICO[key];
      ic.style.background = `color-mix(in srgb, ${col} 12%, var(--color-panel))`; ic.style.color = col;
      ic.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
      const t = el_('b', null, name); if (sub) t.append(el_('small', null, sub)); h.append(ic, t); c.append(h);
      const n = el_('div', 'cnt'); n.append('今日', el_('b', null, String(cnt[key] ?? '—')), '銘柄'); c.append(n);
      const top = rows.filter((x) => (x.in || []).includes(key)).sort((a, b) => (b.rs ?? 0) - (a.rs ?? 0)).slice(0, 3);
      const ch = el_('div', 'tkchips');
      top.forEach((x) => { const b = el_('button'); b.type = 'button'; b.title = `${x.n || ''} を銘柄分析で開く`; b.append(el_('b', null, x.t), `RS ${x.rs ?? '—'}`); b.addEventListener('click', () => openChart(x.t)); ch.append(b); });
      c.append(ch);
      const lk = el_('button', 'hlink', '手法別スクリーニングで一覧を開く →'); lk.type = 'button'; lk.addEventListener('click', () => go(page)); c.append(lk);
      g.append(c);
    });
    el.append(g, el_('p', 'cap', `${md(sc.asof)} の終値で判定。チップはRSレーティングの高い3銘柄で、押すと銘柄分析が開きます。`));
  });

  // ---- 市場:主要指数のタイル ----
  dash.draw('mkidx', (el) => {
    el.replaceChildren();
    const rows = IX(); if (!rows.length) { el.textContent = '読み込み中…'; return; }
    const g = el_('div', 'tgrid');
    const mxd = Math.max(2, ...rows.map((x) => Math.abs(+x.chg_1d || 0)));
    rows.forEach((x) => {
      const t = el_('div', 'tt'); const vix = String(x.ticker).includes('VIX');
      { const v = vix ? -x.chg_1d : x.chg_1d; // 前日比で色分け(ホームのセクターのヒートマップと同じ色の付け方。VIXは下がると緑)
        if (v != null && isFinite(v) && v !== 0) { const al = Math.round(35 + Math.min(1, Math.abs(v) / mxd) * 65);
          t.classList.add('hc'); t.style.background = `color-mix(in srgb, ${v > 0 ? 'var(--color-ok)' : 'var(--color-bad)'} ${al}%, #1f2937)`; } }
      t.append(el_('span', 'l', x.name.replace('(恐怖指数)', '')));
      t.append(el_('span', 'v', (+x.close).toLocaleString('ja-JP', {maximumFractionDigits: 2})));
      const c = el_('span', 's'); c.append(el_('b', vix ? ud(-x.chg_1d) : ud(x.chg_1d), pc(x.chg_1d, 2)), ` ・ 1週 ${pc(x.chg_1w)} ・ 1か月 ${pc(x.chg_1m)}`); t.append(c);
      g.append(t);
    });
    try {
      const mx = MX(); const y = mx && mx.by.DGS10;
      if (y && y.last != null) {
        const t = el_('div', 'tt'); t.append(el_('span', 'l', '米10年債利回り'), el_('span', 'v', `${(+y.last).toFixed(2)}%`));
        const bp = y.prev != null ? Math.round((y.last - y.prev) * 100) : null;
        t.append(el_('span', 's', bp == null ? '' : `前回比 ${bp > 0 ? '+' : bp < 0 ? '−' : '±'}${Math.abs(bp)}bp(${md(y.last_date)})`)); g.append(t);
      }
    } catch (e) {}
    el.append(g, el_('p', 'cap', '大きい数字は終値、色つきは前日比。タイルの色も前日比で、ホームのセクターと同じく上げは緑・下げは赤、動きが大きいほど濃くなります(VIXは下がると緑)。米10年債は前回の値との差(1bp=0.01%)。'));
  });

  // ---- 市場:52週高値・安値の推移 ----
  dash.draw('mk52', (el) => {
    el.replaceChildren();
    const r = S(); const h = HIST(r); if (!h.length) { el.textContent = r ? 'まだ推移のデータがありません。' : '読み込み中…'; return; }
    const lg = el_('div', 'mkleg'); const l1 = el_('span'); const i1 = el_('i'); i1.style.background = 'var(--color-ok)'; l1.append(i1, `52週高値 ${h[h.length - 1].new_highs}`);
    const l2 = el_('span'); const i2 = el_('i'); i2.style.background = 'var(--color-bad)'; l2.append(i2, `52週安値 ${h[h.length - 1].new_lows}`); lg.append(l1, l2); el.append(lg);
    const W = 640, H = 220, top = 8, bot = 22, n = h.length, bw = W / n;
    const mh = Math.max(10, ...h.map((x) => x.new_highs)), ml = Math.max(10, ...h.map((x) => x.new_lows));
    const zero = top + (H - top - bot) * mh / (mh + ml), sc = (H - top - bot) / (mh + ml);
    const NS = 'http://www.w3.org/2000/svg'; const sv = document.createElementNS(NS, 'svg'); sv.setAttribute('viewBox', `0 0 ${W} ${H}`); sv.setAttribute('role', 'img');
    sv.setAttribute('aria-label', `直近${n}営業日の52週高値と安値の銘柄数`);
    const rect = (x, y, w, hh, c, tip) => { const e = document.createElementNS(NS, 'rect'); e.setAttribute('x', x); e.setAttribute('y', y); e.setAttribute('width', w); e.setAttribute('height', Math.max(0.5, hh)); e.setAttribute('fill', c); e.setAttribute('rx', 1.5); if (tip) { const t = document.createElementNS(NS, 'title'); t.textContent = tip; e.append(t); } sv.append(e); };
    h.forEach((x, i) => {
      const tip = `${md(x.date)} 高値 ${x.new_highs} ・ 安値 ${x.new_lows}`;
      rect(i * bw + bw * 0.15, zero - x.new_highs * sc, bw * 0.7, x.new_highs * sc, 'var(--color-ok)', tip);
      rect(i * bw + bw * 0.15, zero + 1, bw * 0.7, x.new_lows * sc, 'var(--color-bad)', tip);
    });
    const ln = document.createElementNS(NS, 'line'); ln.setAttribute('x1', 0); ln.setAttribute('x2', W); ln.setAttribute('y1', zero + 0.5); ln.setAttribute('y2', zero + 0.5); ln.setAttribute('stroke', 'var(--color-fg-muted)'); ln.setAttribute('stroke-width', 0.6); sv.append(ln);
    [0, Math.round(n / 3), Math.round(2 * n / 3), n - 1].forEach((i, j) => { const t = document.createElementNS(NS, 'text'); t.setAttribute('x', j === 3 ? W : i * bw); t.setAttribute('y', H - 6); t.setAttribute('font-size', 11); t.setAttribute('fill', 'var(--color-fg-muted)'); t.setAttribute('text-anchor', j === 3 ? 'end' : 'start'); t.textContent = md(h[i].date); sv.append(t); });
    const w = el_('div', 'mk52'); w.append(sv); el.append(w);
    const back = h.some((x) => x.src === 'back');
    el.append(el_('p', 'cap', `直近${n}営業日、株価1ドル以上で1年分の終値がある銘柄(小型株を含む約${(r.breadth_n_hl ?? r.breadth_n ?? 0).toLocaleString()})のうち、終値が52週の高値・安値をつけた数。ニュースなどはザラ場の高値・安値で数えることが多く、数字が少しずれます。棒に触れると日付と数が出ます。${back ? 'さかのぼった日の分は、いまの銘柄リストで計算し直した値です(上場廃止などで、その日に出した値と少しずれることがあります)。' : ''}`));
  });

  // ---- 市場:前の日からの変化 ----
  dash.draw('mkchg', (el) => {
    el.replaceChildren();
    const r = S(); if (!r) { el.textContent = '読み込み中…'; return; }
    const h = HIST(r), last = h[h.length - 1], prev = h[h.length - 2];
    const ok = last && prev && last.date === r.base_date;
    const box = el_('div', 'chg');
    const row = (...xs) => { const d = el_('div'); xs.forEach((x) => d.append(x)); box.append(d); };
    const bx = (v, cls) => el_('b', cls, String(v));
    row(el_('span', 'muted', `${md(r.base_date)}(前の営業日 ${md(r.prev_date || (prev && prev.date) || '')} との差)`));
    const nh = el_('span'); nh.append('52週高値 ', bx(r.breadth_new_highs, 'up'), ok ? ` ${sgn(last.new_highs - prev.new_highs)}` : '');
    const nl = el_('span'); nl.append('52週安値 ', bx(r.breadth_new_lows, 'dn'), ok ? ` ${sgn(last.new_lows - prev.new_lows)}` : ''); row(nh, nl);
    const ad = el_('span'); ad.append('値上がり ', bx((r.breadth_advancers ?? 0).toLocaleString(), 'up'), ' / 値下がり ', bx((r.breadth_decliners ?? 0).toLocaleString(), 'dn')); row(ad);
    const a5 = el_('span'); a5.append('50日線より上 ', bx(`${Math.round(r.breadth_above_50d_pct ?? 0)}%`), ok && prev.above_50d_pct != null ? ` ${sgn(Math.round(last.above_50d_pct - prev.above_50d_pct))}pt` : '');
    const a2 = el_('span'); a2.append('200日線より上 ', bx(`${Math.round(r.breadth_above_200d_pct ?? 0)}%`), ok && prev.above_200d_pct != null ? ` ${sgn(Math.round(last.above_200d_pct - prev.above_200d_pct))}pt` : ''); row(a5, a2);
    const secs = SEC().filter((x) => x.chg_1d != null); const su = secs.filter((x) => x.chg_1d > 0).length;
    const sx = el_('span'); sx.append('上げたセクター ', bx(`${su} / ${secs.length}`), '(前日比)'); row(sx);
    const pp = r.pulse || {}; const dist = pp.dist || {}; const dd = el_('span'); dd.append('売り抜け日数 ', bx(`Nasdaq ${dist['Nasdaq総合']?.count ?? '—'}日 ・ S&P500 ${dist['S&P500']?.count ?? '—'}日`)); if (pp.ftd) dd.append(` Nasdaq${ddSplit(pp, dist['Nasdaq総合'], 'Nasdaq総合')} S&P500${ddSplit(pp, dist['S&P500'], 'S&P500')}`); row(dd);
    el.append(box);
  });

  // ---- 市場:売り抜け日数(ディストリビューション日)の帯 ----
  dash.draw('mkdist', (el) => {
    el.replaceChildren();
    const r = S(); const p = r && r.pulse; if (!p) { el.textContent = r ? 'まだ計算されていません。' : '読み込み中…'; return; }
    const pd = (asArr(r.price_dates) || []).filter((d) => d <= r.base_date);
    const win = p.rules?.dd_window ?? 25; const days = pd.slice(-win);
    const ftd = p.ftd && p.ftd.date;
    const spec = new Set((p.special_days || []).map((x) => x.date));
    const cards = el_('div', 'ddcards');
    const out = el_('div');
    [['Nasdaq総合', 'NASDAQ'], ['S&P500', 'S&P500']].forEach(([k, lab]) => {
      const d = (p.dist || {})[k]; if (!d) return;
      const c = el_('div', 'ddcard'); c.append(el_('span', 's', lab), el_('b', d.count >= 5 ? 'dn' : null, String(d.count)), '日', ddChip(d.count)); if (p.ftd) c.append(el_('span', 's', ddSplit(p, d, k))); cards.append(c);
      const set = new Set(d.dates || []);
      const blk = el_('div'); blk.append(el_('div', 'mkleg', `${lab}`));
      const st = el_('div', 'ddstrip'); st.setAttribute('role', 'img'); st.setAttribute('aria-label', `${lab}の直近${days.length}営業日。売り抜け日 ${d.count}日`);
      const fd = k === (p.ftd && p.ftd.index) ? ftd : null;
      days.forEach((x) => { const i = el_('i'); if (set.has(x)) i.className = 'd2'; else if (x === fd) i.className = 'ftd'; else if (spec.has(x)) i.className = 'ex'; i.title = `${md(x)}${set.has(x) ? ` 売り抜け日(${ftdSide(p, x)})`.replace('()', '') : x === fd ? ' フォロースルーデイ' : spec.has(x) ? ' 半日取引(数えない)' : ''}`; st.append(i); });
      blk.append(st); out.append(blk);
    });
    el.append(cards, out);
    if (days.length) { const ax = el_('div', 'ddax'); ax.append(el_('span', null, md(days[0])), el_('span', null, md(days[days.length - 1]))); el.append(ax); }
    const lg = el_('div', 'mkleg'); [['var(--color-bad)', '売り抜け日'], ['var(--color-ok)', 'フォロースルーデイ'], ['color-mix(in srgb, var(--color-fg) 7%, var(--color-panel))', 'ふつうの日']].forEach(([c, t]) => { const s = el_('span'); const i = el_('i'); i.style.background = c; s.append(i, t); lg.append(s); }); el.append(lg);
    if (ftd) {
      const f = el_('p', 'cap');
      const lastC = [...(p.events || [])].reverse().find((e) => e.kind === '調整入り');
      const failed = p.state === '調整' && lastC && lastC.date > ftd;
      const roll = !(p.rules && p.rules.dd_since_ftd);
      f.append(el_('span', 'dchip good', 'FTD'), ` ${md(ftd)} に ${p.ftd.index} でフォロースルーデイ(FTD)。` + (failed ? `${md(lastC.date)} に調整へ戻りました(${lastC.note})。` : '') + (roll
        ? '資金を守る側に倒し、売り抜け日はFTDの前後を問わず直近25営業日の分をすべて数えます。FTD前の日が6日以上残っていれば、FTDが出ても翌日に調整へ戻します。括弧内の「FTD後だけなら」は、FTDの翌日から数え直した場合の日数で、新規買いの可否はこちらの数え方で判定します(市場の状態と指数の投資比率はFTD前も含む日数で判定)。'
        : '直近のFTDの翌日から売り抜け日を数え直しています(FTDが失敗して調整に戻っても、次のFTDまではそのまま)。損切り8%を守る前提で、上昇の初めの買いを逃さないためです(個別株の検証で成績が良かった数え方)。括弧内の「FTD前も含めると」は、資金を守る側に倒してFTD前の日も数えた場合の参考の日数です。'));
      el.append(f);
    }
    const det = el_('details'); det.append(el_('summary', null, '内訳を見る'));
    const ul = el_('ul'); ul.style.cssText = 'margin:6px 0 0;padding-left:1.2em;font-size:13px;display:grid;gap:3px';
    Object.entries(p.dist || {}).forEach(([k, d0]) => { const d = (p.rules && p.rules.dd_since_ftd && p.dist_incl_pre && p.dist_incl_pre[k]) || d0; ul.append(el_('li', null, `${k}: ${(d.dates || []).map((x) => md(x) + (ftdSide(p, x) ? `(${ftdSide(p, x)}${p.rules && p.rules.dd_since_ftd && ftdSide(p, x) === 'FTD前' ? '・参考' : ''})` : '')).join('、') || 'なし'}`)); });
    det.append(ul, el_('p', 'cap', '売り抜け日(ディストリビューション日)は、指数が前日比 −0.2%以上下げ、出来高が前日より多かった日。25営業日たつか、その日の終値から5%上がると消えます。目安はこのサイト独自で、3日まで通常・4日で注意・5日以上で警戒としています。くわしくはホームの「市場の状態と投資比率の目安」へ。'));
    el.append(det);
  });

  // ---- マーケットサマリー:今週・来週の経済指標 ----
  const IMPORTANT = /雇用統計|消費者物価|生産者物価|小売売上高|個人所得|PCE|GDP|FOMC|政策金利|ISM/;
  dash.draw('mscal', (el) => {
    el.replaceChildren();
    let mx = null; try { mx = MX(); } catch (e) {}
    if (!mx) { placeholder(el, dash.data('macro').status); return; }
    const now = new Date(); const today = new Date(now.getTime() + 9 * 3600e3).toISOString().slice(0, 10);
    const dow = (d) => '日月火水木金土'[new Date(d + 'T00:00:00Z').getUTCDay()];
    const end = new Date(Date.parse(today + 'T00:00:00Z') + 14 * 864e5).toISOString().slice(0, 10);
    const rows = (mx.cal || []).filter((x) => x.date >= today && x.date <= end);
    if (!rows.length) { el.append(el_('p', 'muted', '2週間以内に予定されている主な指標はありません。')); return; }
    const by = new Map(); rows.forEach((x) => { if (!by.has(x.date)) by.set(x.date, []); by.get(x.date).push(x); });
    const box = el_('div', 'cal');
    for (const [d, xs] of by) {
      const day = el_('div', 'day'); day.append(el_('span', 'dl' + (d === today ? ' today' : ''), `${md(d)}(${dow(d)})`));
      const ul = el_('ul'); xs.sort((a, b) => String(a.time).localeCompare(String(b.time))).forEach((x) => { const li = el_('li'); li.append(el_('span', 'tm', x.time || '')); if (IMPORTANT.test(x.name)) li.append(el_('span', 'imp', '重要')); li.append(x.name); ul.append(li); });
      day.append(ul); box.append(day);
    }
    el.append(box, el_('p', 'cap', '日付と時刻は日本時間。FRED(セントルイス連銀)の公表予定から、このサイトで追っている指標だけを載せています。「重要」は株価が動きやすい指標の目安です。予定は変わることがあります。発表された値は「金利・経済指標」のページへ。'));
  });
})();

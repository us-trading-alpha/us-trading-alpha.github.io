// マーケットサマリーのページ(page.html の本体のスクリプトのあとに読む。本体の dash・asArr・go・openChart などを使う)
(() => {
  // マーケットサマリー
  const MSS = {date: null, sort: 'desc'};
  const msRedraw = () => ['msdate', 'msarch', 'mshead', 'msidx', 'mssec', 'msmacro', 'msbig', 'msflow', 'msup', 'msdn', 'msnews', 'msfoot'].forEach((n) => dash.draw(n));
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
    msPoints(d, el);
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
  dash.draw('mssec', (el) => {
    el.replaceChildren();
    const m = MSD(); if (!m) return;
    const rows = asArr(m.day.sectors) || [];
    const mx = Math.max(0.5, ...rows.map((r) => Math.abs(r.chg || 0)));
    const box = document.createElement('div'); box.className = 'msbars';
    rows.forEach((r) => {
      const d = document.createElement('div'); d.className = 'r';
      const a = document.createElement('span'); a.textContent = r.name;
      const w = document.createElement('div'); const bar = document.createElement('div'); bar.className = 'b';
      bar.style.width = `${Math.abs(r.chg || 0) / mx * 100}%`; bar.style.background = (r.chg || 0) >= 0 ? 'var(--color-ok)' : 'var(--color-bad)';
      w.append(bar);
      const v = document.createElement('span'); v.className = 'v ' + msCls(r.chg); v.textContent = msPct(r.chg);
      d.append(a, w, v); box.append(d);
    });
    el.append(box);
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

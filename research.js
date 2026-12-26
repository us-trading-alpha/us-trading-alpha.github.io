// 銘柄分析ページの「決算・見通し」欄(オニール条件の銘柄の決算一覧からも選べる。2026-12-23 先導株から置き換え。旧「決算ウォッチ」を2026-12-13に統合): 決算リリース(SEC)の要約・経営陣コメント・見通し・アナリスト予想・設備投資の推移
(() => {
  const RS = {t: null, f: '', per: 'q', wait: false};
  const css = document.createElement('style');
  css.textContent = `
  .sr .rspick { border: 1px solid var(--nd-line, var(--color-border-line)); border-radius: var(--cds-radius); background: var(--color-panel); padding: 8px 10px; display: grid; gap: 8px; }
  .sr .rspick > summary { cursor: pointer; font-size: 13.5px; font-weight: 600; }
  .sr .rspick[open] > summary { margin-bottom: 6px; }
  .sr .rspick .controls { margin: 0 0 8px; }
  .sr .rspick .rslist { max-height: 320px; }
  @media (min-width: 700px) { .sr .rspick .rslist { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  .sr .rslist { display: grid; overflow: auto; max-height: 260px; border: 1px solid var(--nd-line, var(--color-border-line)); border-radius: var(--cds-radius); background: var(--color-panel); }
  .sr .rslist button { all: unset; box-sizing: border-box; cursor: pointer; display: grid; grid-template-columns: 54px minmax(0, 1fr) auto; gap: 1px 8px; align-items: center; padding: 7px 10px; border-bottom: 1px solid var(--nd-line, var(--color-border-line)); font-size: 13px; }
  .sr .rslist button:hover { background: color-mix(in srgb, var(--dash-c0) 6%, var(--color-panel)); }
  .sr .rslist button[aria-current="true"] { background: color-mix(in srgb, var(--dash-c0) 14%, var(--color-panel)); }
  .sr .rslist button:focus-visible { outline: 2px solid var(--dash-c0); outline-offset: -2px; }
  .sr .rslist .nm { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--color-fg-muted); font-size: 12px; }
  .sr .rslist .sb { grid-column: 1 / -1; font-size: 11px; color: var(--color-fg-muted); }
  .sr .rslist .rt { font-size: 11.5px; color: var(--color-fg-muted); white-space: nowrap; font-variant-numeric: tabular-nums; }
  .sr .rsdetail { display: grid; gap: 12px; min-width: 0; }
  .sr .rsq { border-left: 3px solid var(--nd-accent, var(--dash-c0)); padding: 2px 0 2px 10px; display: grid; gap: 4px; }
  .sr .rsfc .who { font-size: 12px; color: var(--color-fg-muted); font-weight: 600; }
  .sr .rsfc p { margin: 0; line-height: 1.75; overflow-wrap: anywhere; }
  .sr .rsfc ul { margin: 0; padding-left: 1.2em; display: grid; gap: 4px; line-height: 1.7; overflow-wrap: anywhere; }
  .sr .rsfc details > summary { cursor: pointer; font-size: 12px; color: var(--color-fg-muted); }
  .sr .rsfc details p, .sr .rsfc details li { font-size: 12.5px; color: var(--color-fg-muted); }
  .sr .rstab { width: 100%; border-collapse: collapse; font-size: 12.5px; font-variant-numeric: tabular-nums; }
  .sr .rstab th, .sr .rstab td { padding: 5px 6px; border-bottom: 1px solid var(--nd-line, var(--color-border-line)); text-align: right; white-space: nowrap; }
  .sr .rstab th:first-child, .sr .rstab td:first-child { text-align: left; }
  .sr .rstab th { font-weight: 500; color: var(--color-fg-muted); font-size: 11.5px; }
  .sr .rstab td.pos { color: var(--color-ok); } .sr .rstab td.neg { color: var(--color-bad); }
  .sr .rssrc { font-size: 11.5px !important; color: var(--color-fg-muted); }
  .sr .rsbtn { justify-self: start; font: inherit; font-size: 13px; padding: 6px 12px; border-radius: 999px; border: 1px solid var(--nd-line, var(--color-border-line)); background: var(--color-panel); color: var(--color-fg); cursor: pointer; }
  .sr .rsbtn:hover { border-color: var(--dash-c0); }
  `;
  document.head.append(css);

  const mk = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const pct = (v) => (v == null || !isFinite(v) ? '—' : fmt.pct(v));
  const yoy = (a, b) => (a != null && b > 0 ? (a / b - 1) * 100 : null);
  const money = (v) => (v == null ? '—' : v === 0 ? '0' : fmoney(v));
  const rows = () => { const d = dash.data('rsch'); return d.status === 'ok' ? d.data : null; };
  // RSとセクターは検索用の一覧(全銘柄)から取る(2026-12-23 先導株の一覧をやめたため)
  const wmap = () => { const w = dash.data('search'); return new Map(w.status === 'ok' ? w.data.map((r) => [r.t, {rs_rating: r.rs, sector: r.sec}]) : []); };
  const fresh = (r) => !!r.filed && (Date.now() - Date.parse(r.filed + 'T00:00:00Z')) / 864e5 <= 14;
  const filtered = () => {
    const rs = rows(); if (!rs) return null;
    const wl = wmap();
    const q = ((document.querySelector('#rs-q') || {}).value || '').trim().toLowerCase();
    return rs.filter((r) => {
      if (RS.f === 'new' && !fresh(r)) return false;
      if (RS.f === 'ol' && !(r.outlook && r.outlook.length)) return false;
      if (!q) return true;
      return srchRank(q, r.t, r.name, (wl.get(r.t) || {}).sector) >= 0;
    }).sort((a, b) => ((wl.get(b.t) || {}).rs_rating || 0) - ((wl.get(a.t) || {}).rs_rating || 0));
  };
  const redraw = () => ['rslist', 'rscount'].forEach((n) => dash.draw(n));
  const curT = () => (typeof ST !== 'undefined' ? ST.t : null);
  // 他のページから銘柄を指定して開く
  window.rsOpen = (t) => window.showCompany && window.showCompany(t);

  dash.draw('rscount', (el) => { const f = filtered(); el.textContent = f ? String(f.length) : '—'; });
  dash.draw('rslist', (el) => {
    el.replaceChildren();
    const f = filtered();
    if (!f) { placeholder(el, dash.data('rsch').status); return; }
    if (!f.length) { el.append(mk('p', 'muted', '該当する銘柄はありません。')); return; }
    const wl = wmap();
    for (const r of f) {
      const w = wl.get(r.t) || {};
      const b = mk('button'); b.type = 'button';
      if (r.t === curT()) b.setAttribute('aria-current', 'true');
      b.append(mk('b', '', r.t), mk('span', 'nm', r.name || ''), mk('span', 'rt', `RS ${w.rs_rating ?? '—'}`));
      const tags = [];
      if (fresh(r)) tags.push('新しい決算');
      if (r.ja) tags.push('日本語要約');
      if (r.outlook && r.outlook.length) tags.push('会社見通し');
      b.append(mk('span', 'sb', tags.join(' ・ ') || (r.form ? '決算リリースあり' : '決算リリースなし')));
      b.addEventListener('click', () => { if (window.showCompany) window.showCompany(r.t); });
      el.append(b);
    }
  });

  // 四半期の表と設備投資のグラフは、財務の分割ファイル(fd<k>)から
  dash.onData(() => { if (RS.wait) { RS.wait = false; dash.draw('cldec'); } });

  // embed=true は銘柄分析ページの中に出すとき。見出しは同じページの上にあるので出さない。設備投資は「営業CF・設備投資・フリーCF」が下の「企業・テーマ・財務」にあるので、売上高に対する比率のグラフだけ出す
  function rsRender(el, T, embed) {
    el.replaceChildren();
    const rs = rows();
    if (!rs) { placeholder(el, dash.data('rsch').status); return; }
    const r = rs.find((x) => x.t === T);
    if (!r) { if (embed && T) el.append(mk('p', 'muted', '決算リリースのまとめは、手法別スクリーニングのオニール条件を満たす銘柄だけです。この銘柄の業績は下の「企業・テーマ・財務」で見られます。')); return; }
    const w = wmap().get(r.t) || {};
    const fr = fdRow(r.t);
    if (fr.status === 'loading') RS.wait = true;
    const f = fr.row;
    const ja = r.ja || {};
    // 見出し
    const head = mk('div', 'fhead');
    head.append(mk('div', 'nm', `${r.name || (f && f.name) || ''}(${r.t})`));
    const chips = mk('div', 'fchips');
    const st = stageTag(stageFor(r.t, w.stage)); if (st) chips.append(st);
    [`RS ${w.rs_rating ?? '—'}`, w.sector, f && f.ind_ja].filter(Boolean).forEach((s) => chips.append(mk('span', 'fchip', s)));
    head.append(chips);
    const cb = mk('button', 'rsbtn', '銘柄分析で開く(チャート・財務・ニュース)→'); cb.type = 'button'; cb.addEventListener('click', () => openChart(r.t));
    head.append(cb);
    if (!embed) el.append(head);

    // 1. 四半期決算のまとめ
    const c1 = mk('div', 'fcard rsfc'); c1.append(mk('h4', '', '四半期決算のまとめ'));
    if (ja.summary_ja) c1.append(mk('p', '', ja.summary_ja));
    else if (r.title) { c1.append(mk('p', '', r.title)); c1.append(mk('p', 'rssrc', '日本語の要約はまだありません(新しい決算が出た銘柄から順に作ります)。')); }
    else c1.append(mk('p', 'muted', 'SECに提出された決算リリースが見つかりませんでした。'));
    const qt = f && f.qt ? (typeof f.qt === 'string' ? JSON.parse(f.qt) : f.qt) : null;
    if (qt && (asArr(qt.fy) || []).length) {
      const A = (k) => asArr(qt[k]) || [];
      const cats = A('fy'), rev = A('rev'), gp = A('gp'), op = A('op'), eps = A('eps');
      const n = cats.length, from = Math.max(0, n - 8);
      const tb = mk('table', 'rstab');
      const th = mk('thead'), hr = mk('tr'); ['四半期', '売上', '前年比', '粗利率', '営業利益率', 'EPS', '前年比'].forEach((h) => hr.append(mk('th', '', h))); th.append(hr); tb.append(th);
      const bd = mk('tbody');
      for (let i = n - 1; i >= from; i--) {
        const tr = mk('tr');
        const td = (s, v) => tr.append(mk('td', v == null ? '' : v >= 0 ? 'pos' : 'neg', s));
        const m = (a) => (a[i] != null && rev[i] ? d3.format('.1f')(a[i] / rev[i] * 100) + '%' : '—');
        const gy = yoy(rev[i], rev[i - 4]), ey = yoy(eps[i], eps[i - 4]);
        td(cats[i]); td(money(rev[i])); td(pct(gy), gy); td(m(gp)); td(m(op));
        td(eps[i] == null ? '—' : d3.format('.2f')(eps[i]));
        td(ey == null && eps[i - 4] != null && eps[i] != null ? `${d3.format('.2f')(eps[i - 4])}から` : pct(ey), ey);
        bd.append(tr);
      }
      tb.append(bd);
      const wrap = mk('div', 'tablewrap'); wrap.append(tb); c1.append(wrap);
      c1.append(mk('p', 'rssrc', '表の四半期は決算期末の年/月。SECの財務データ(XBRL)から作るため、決算リリースより1四半期遅れることがあります。EPSは希薄化後(GAAP)。'));
    } else if (fr.status === 'loading') c1.append(mk('p', 'muted', '財務データを読み込み中…'));
    if (r.url) { const p = mk('p', 'rssrc'); p.append(`出典: SEC ${r.form}(${r.filed} 提出)の決算リリース `); const a = mk('a', '', '原文を開く'); a.href = r.url; a.target = '_blank'; a.rel = 'noopener'; p.append(a); c1.append(p); }
    el.append(c1);

    // 2. 経営陣のコメント
    if (r.quotes && r.quotes.length) {
      const c2 = mk('div', 'fcard rsfc'); c2.append(mk('h4', '', '経営陣のコメント'));
      const qj = ja.quotes_ja || [];
      r.quotes.forEach((q, i) => {
        const b = mk('div', 'rsq');
        b.append(mk('div', 'who', q.who));
        if (qj[i]) { b.append(mk('p', '', qj[i])); const d = mk('details'); d.append(mk('summary', '', '原文'), mk('p', '', q.text)); b.append(d); }
        else b.append(mk('p', '', q.text));
        c2.append(b);
      });
      c2.append(mk('p', 'rssrc', '決算リリースに載った経営陣の発言です。決算説明会(電話会議)の書き起こしは無料で使える一次資料がないため、会社が公式に出したリリース内の発言を載せています。'));
      el.append(c2);
    }

    // 3. 業績見通し
    const c3 = mk('div', 'fcard rsfc'); c3.append(mk('h4', '', '業績見通し'));
    const ol = r.outlook || [];
    const list = (arr) => { const ul = mk('ul'); arr.forEach((s) => ul.append(mk('li', '', s))); return ul; };
    c3.append(mk('div', 'who', '会社の見通し(決算リリースより)'));
    if (ja.outlook_ja && ja.outlook_ja.length) {
      c3.append(list(ja.outlook_ja));
      if (ol.length) { const d = mk('details'); d.append(mk('summary', '', '原文'), list(ol)); c3.append(d); }
    } else if (ol.length) c3.append(list(ol));
    else c3.append(mk('p', 'muted', '決算リリースに数値の見通しはありませんでした。'));
    const est = r.est || [];
    if (est.length) {
      c3.append(mk('div', 'who', 'アナリスト予想(平均)'));
      const LAB = {'0q': '今四半期', '+1q': '来四半期', '0y': '今期', '+1y': '来期'};
      const tb = mk('table', 'rstab');
      const th = mk('thead'), hr = mk('tr'); ['期間', 'EPS予想', '前年比', '売上予想', '前年比', '90日前からの変化', '30日の修正 上/下'].forEach((h) => hr.append(mk('th', '', h))); th.append(hr); tb.append(th);
      const bd = mk('tbody');
      for (const e of est) {
        const tr = mk('tr');
        const td = (s, v) => tr.append(mk('td', v == null ? '' : v >= 0 ? 'pos' : 'neg', s));
        const ey = yoy(e.eps, e.eps_ya), ry = yoy(e.rev, e.rev_ya), rv = e.eps_90d > 0 && e.eps != null ? (e.eps / e.eps_90d - 1) * 100 : null;
        td(`${LAB[e.p] || e.p}${e.end ? `(${e.end.slice(2).replace('-', '/')}期末)` : ''}`);
        td(e.eps == null ? '—' : d3.format('.2f')(e.eps)); td(pct(ey), ey);
        td(money(e.rev)); td(pct(ry), ry); td(pct(rv), rv);
        td(e.up30 == null && e.dn30 == null ? '—' : `${e.up30 ?? 0} / ${e.dn30 ?? 0}`);
        bd.append(tr);
      }
      tb.append(bd);
      const wrap = mk('div', 'tablewrap'); wrap.append(tb); c3.append(wrap);
      c3.append(mk('p', 'rssrc', 'アナリスト予想はYahoo Financeの集計で、EPSは調整後(SECのGAAP EPSとは基準が違います)。「90日前からの変化」がプラスなら、予想の引き上げが続いています。'));
    }
    el.append(c3);

    // 4. 設備投資の推移
    if (f) {
      const QM = RS.per === 'q' && qt && (asArr(qt.fy) || []).length > 1;
      const src = QM ? qt : f;
      const A = (k) => asArr(src[k]) || [];
      const cats = A('fy'), rev = A('rev'), capex = A('capex').map((v) => (v == null ? null : Math.abs(v))), ocf = A('ocf'), fcf = A('fcf');
      const unitDiv = d3.max([...rev, ...ocf].map((v) => Math.abs(v || 0))) >= 1e9 ? 1e9 : 1e6, unit = unitDiv === 1e9 ? '十億ドル' : '百万ドル';
      const U = (v) => (v == null ? null : v / unitDiv), uf = (v) => d3.format(Math.abs(v) >= 10 ? '.0f' : '.1f')(v);
      const c4 = mk('div', 'fcard rsfc');
      const top = mk('div', 'fper'); top.append(mk('h4', '', '設備投資の推移'));
      const seg = mk('div', 'seg'); seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', '期間');
      [['q', '四半期'], ['a', '年次']].forEach(([v, lab]) => { const b = mk('button', '', lab); b.type = 'button'; if ((v === 'q') === !!QM) b.setAttribute('aria-pressed', 'true'); b.addEventListener('click', () => { RS.per = v; dash.draw(embed ? 'cldec' : 'rsdetail'); }); seg.append(b); });
      top.append(seg); c4.append(top);
      if (capex.some((v) => v)) {
        const grid = mk('div', 'fgrid');
        const ratio = capex.map((v, i) => (v != null && rev[i] ? v / rev[i] * 100 : null));
        const L = QM ? 4 : 1;
        const cg = capex.map((v, i) => (i >= L && v != null && capex[i - L] ? (v / capex[i - L] - 1) * 100 : null));
        const lastG = cg[cg.length - 1];
        grid.append(fchart(`設備投資(${unit})と売上高に対する比率`, cats, [
          {name: '設備投資', vals: capex.map(U), color: '#dc4c3f', kind: 'bar', lab: uf},
          {name: '売上高に対する比率', vals: ratio, color: '#3b82f6', kind: 'line', lab: (v) => d3.format('.1f')(v) + '%', rfmt: (v) => v + '%'},
        ], {yfmt: uf, right: true, cap: lastG == null ? '' : `直近の設備投資は${QM ? '前年同期' : '前年'}比 ${pct(lastG)}。`}));
        const fcfv = fcf.map((v, i) => v ?? (ocf[i] != null && capex[i] != null ? ocf[i] - capex[i] : null));
        if (!embed) grid.append(fchart(`営業CF・設備投資・フリーCF(${unit})`, cats, [
          {name: '営業CF', vals: ocf.map(U), color: '#3b82f6', kind: 'bar'},
          {name: '設備投資', vals: capex.map(U), color: '#dc4c3f', kind: 'bar'},
          {name: 'フリーCF', vals: fcfv.map(U), color: '#16a34a', kind: 'line', lab: uf, rfmt: uf},
        ], {yfmt: uf, right: true}));
        c4.append(grid);
      } else c4.append(mk('p', 'muted', '設備投資のデータがありません。'));
      el.append(c4);
    }

    // 5. 主な指標(銘柄分析の中だけ。事業の説明文は同じページの「事業の概要」にあるので出さない)
    const p = dash.data('profiles');
    const pr = p.status === 'ok' ? p.data.find((x) => x.ticker === r.t) : null;
    if (embed && pr) {
      const d = mk('details', 'fcard rsfc'); d.append(mk('summary', '', '主な指標(時価総額・利益率・保有比率など)'));
      const kv = mk('div', 'kv');
      const add = (k, v) => { const x = mk('div'); x.append(mk('span', '', k), mk('span', '', v)); kv.append(x); };
      const pc = (v) => (v == null ? '—' : d3.format('.1f')(v * 100) + '%');
      if (pr) {
        add('時価総額', money(pr.market_cap)); add('売上高(直近12か月)', money(pr.revenue));
        add('営業利益率', pc(pr.operating_margin)); add('ROE', pc(pr.roe));
        add('機関投資家の保有', pc(pr.inst_pct)); add('空売り比率(浮動株)', pc(pr.short_pct_float));
        if (pr.employees) add('従業員', d3.format(',')(pr.employees) + '人');
      }
      d.append(kv);
      el.append(d);
    }
  }
  dash.draw('cldec', (el) => rsRender(el, ST.t, true));

  const q = document.querySelector('#rs-q');
  if (q) q.addEventListener('input', redraw);
  const markF = initSeg('#rs-f', () => RS.f, (v) => { RS.f = v; redraw(); });
})();

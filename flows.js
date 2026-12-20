// 市場ページ「機関と個人の動き」(data/flows.json、make_flows.py が作る)
(function () {
  const css = document.createElement('style');
  css.textContent = `
  .sr .flw { display: grid; grid-template-columns: minmax(0, 1fr); gap: 14px; min-width: 0; }
  .sr .flw > * { min-width: 0; }
  .sr .flw table td:nth-child(2) { white-space: nowrap; }
  .sr .flw h5 { margin: 0 0 6px; font-size: 13.5px; }
  .sr .flw .fgrid { display: grid; grid-template-columns: minmax(0, 1fr); gap: 8px; }
  @media (min-width: 760px) { .sr .flw .fgrid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
  .sr .flw .tt .v { font-size: 1.45rem; }
  .sr .flw .tt .d { font-size: 12px; color: var(--color-fg-muted); line-height: 1.5; }
  .sr .flw .sp { width: 100%; height: 38px; display: block; }
  .sr .flw .lead { margin: 0; font-size: 14px; line-height: 1.7; }
  .sr .flw table { border-collapse: collapse; font-size: 12.5px; width: 100%; }
  .sr .flw td, .sr .flw th { padding: 4px 6px; border-bottom: 1px solid var(--color-border-line); text-align: left; }
  .sr .flw td.n, .sr .flw th.n { text-align: right; font-variant-numeric: tabular-nums; }
  `;
  document.head.append(css);
  const el_ = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const md = (d) => { const [, m, dd] = String(d || '').split('-'); return m ? `${+m}/${+dd}` : '—'; };
  const sg = (v, d = 1, u = '') => (v == null ? '—' : `${v > 0 ? '+' : v < 0 ? '−' : '±'}${Math.abs(v).toFixed(d)}${u}`);
  const F = () => { const d = dash.data('flows'); return d.status === 'ok' && d.data.length ? d.data[0] : null; };
  const NS = 'http://www.w3.org/2000/svg';

  function spark(series, label) {
    // series: [{v: [...], c: 色}]
    const W = 240, H = 38, all = series.flatMap((s) => s.v).filter((x) => x != null);
    const sv = document.createElementNS(NS, 'svg'); sv.setAttribute('viewBox', `0 0 ${W} ${H}`); sv.setAttribute('class', 'sp'); sv.setAttribute('preserveAspectRatio', 'none'); sv.setAttribute('role', 'img'); sv.setAttribute('aria-label', label);
    if (!all.length) return sv;
    let lo = Math.min(...all), hi = Math.max(...all); if (hi === lo) { hi += 1; lo -= 1; }
    if (lo < 0 && hi > 0) { const z = document.createElementNS(NS, 'line'); const y = H - 2 - (0 - lo) / (hi - lo) * (H - 4); z.setAttribute('x1', 0); z.setAttribute('x2', W); z.setAttribute('y1', y); z.setAttribute('y2', y); z.setAttribute('stroke', 'var(--color-fg-muted)'); z.setAttribute('stroke-width', 0.5); z.setAttribute('stroke-dasharray', '3 3'); sv.append(z); }
    series.forEach((s) => {
      const n = s.v.length; const pts = s.v.map((v, i) => v == null ? null : `${(i / Math.max(1, n - 1) * W).toFixed(1)},${(H - 2 - (v - lo) / (hi - lo) * (H - 4)).toFixed(1)}`).filter(Boolean).join(' ');
      const p = document.createElementNS(NS, 'polyline'); p.setAttribute('points', pts); p.setAttribute('fill', 'none'); p.setAttribute('stroke', s.c); p.setAttribute('stroke-width', 1.6); p.setAttribute('vector-effect', 'non-scaling-stroke'); sv.append(p);
    });
    return sv;
  }
  const chip = (t, title) => { const c = el_('span', 'dchip', t); if (title) c.title = title; return c; };

  function tileCftc(g, date) {
    const t = el_('div', 'tt');
    const l = el_('span', 'l', `${g.name}(S&P500先物)`); t.append(l);
    const v = el_('span', 'v'); v.append(`${g.share > 0 ? '買い越し' : '売り越し'} ${Math.abs(g.share).toFixed(1)}%`); t.append(v);
    const s = el_('span', 's'); s.append(`3年の中の位置 ${g.pct3y ?? '—'}/100 `); if (g.zone) s.append(chip(g.zone, '直近3年(156週)の中で上位2割なら買い寄り、下位2割なら売り寄り')); t.append(s);
    t.append(el_('span', 's', `枚数 ${g.net.toLocaleString()}(前週比 ${sg(g.net - g.net_prev, 0)}・4週で ${sg(g.chg4, 0)})・${md(date)}時点`));
    t.append(spark([{v: g.hist.map((x) => x[1]), c: 'var(--dash-c0)'}], `${g.name}の買い越し比率の2年の推移`));
    t.append(el_('span', 'd', g.desc + '。買い越し%は、買い持ちから売り持ちを引いた枚数が先物全体の建玉に占める割合。'));
    return t;
  }
  function tilePc(p, date) {
    const t = el_('div', 'tt');
    t.append(el_('span', 'l', p.name));
    const v = el_('span', 'v'); v.append(p.avg10 != null ? p.avg10.toFixed(2) : '—', el_('small', null, '10日平均')); t.append(v);
    const s = el_('span', 's'); s.append(`1年の中の位置 ${p.pct1y ?? '—'}/100 `); if (p.zone) s.append(chip(p.zone, '直近1年の中で上位2割なら弱気(プットが多い)、下位2割なら強気(コールが多い)')); t.append(s);
    t.append(el_('span', 's', `${md(date)} の値 ${p.day ?? '—'}(1週前の10日平均 ${p.avg10_prev ?? '—'})`));
    t.append(spark([{v: p.hist.map((x) => x[1]), c: 'var(--dash-c1, #c2410c)'}], `${p.name}の10日平均の1年の推移`));
    t.append(el_('span', 'd', p.desc + '。プット(下がると得する権利)÷コール(上がると得する権利)。1より大きいほど下落に備える人が多い。'));
    return t;
  }
  function tileAaii(a) {
    const t = el_('div', 'tt');
    t.append(el_('span', 'l', '個人投資家の強気・弱気(AAII調査)'));
    const v = el_('span', 'v'); v.append(`強気 ${a.bull}%`, el_('small', null, '/'), `弱気 ${a.bear}%`); t.append(v);
    const s = el_('span', 's'); s.append(`強気−弱気 ${sg(a.spread, 1, 'pt')}(前週 ${sg(a.spread_prev, 1, 'pt')}) `); s.append(chip(a.zone, '強気−弱気が+20pt以上で「強気が多すぎる」、−20pt以下で「悲観が強い」(このサイトの目安)')); t.append(s);
    t.append(el_('span', 's', `${md(a.date)} 発表・中立 ${a.neutral}%・長期平均は強気 ${a.avg_bull}%/弱気 ${a.avg_bear}%`));
    const ma = (i) => a.hist.map((_, j) => j < 3 ? null : a.hist.slice(j - 3, j + 1).reduce((s, x) => s + x[i], 0) / 4);
    t.append(spark([{v: ma(1), c: 'var(--color-ok)'}, {v: ma(2), c: 'var(--color-bad)'}], 'AAIIの強気(緑)と弱気(赤)の4週平均、2年の推移'));
    t.append(el_('span', 'd', '米国の個人投資家協会(AAII)が会員に「今後6か月、株は上がると思うか」を毎週聞いた結果。線は緑が強気、赤が弱気(4週平均、2年分)。'));
    return t;
  }

  function lead(f) {
    const c = f.cftc, a = f.aaii, pc = f.pc;
    const G = (k) => c && c.groups.find((g) => g.k === k);
    const z = (g) => {
      if (!g) return '';
      const side = g.share >= 0 ? '買い越し' : '売り越し';
      if (g.zone === '買い寄り') return g.share >= 0 ? '買い越しで、3年で見ても多め' : '売り越しだが、3年で見ると売りは少なめ';
      if (g.zone === '売り寄り') return g.share >= 0 ? '買い越しだが、3年で見ると少なめ' : '売り越しで、3年で見ても多め';
      return `${side}でふつうの水準`;
    };
    const parts = [];
    const am = G('am'), lev = G('lev'), sm = G('small');
    if (am) parts.push(`機関投資家(年金・投信)は${z(am)}${am.chg4 != null ? `、4週で${am.chg4 >= 0 ? '買い増し' : '買いを減らし'}` : ''}`);
    if (lev) parts.push(`ヘッジファンドは${z(lev)}`);
    const ix = pc && pc.parts.find((p) => p.k === 'idx');
    if (ix && ix.zone && ix.zone !== 'ふつう') parts.push(`指数のプット(下落への備え)は${ix.zone.startsWith('弱気') ? '多め' : '少なめ'}`);
    const pro = parts.join('、') + '。';
    const ind = [];
    if (a) ind.push(`個人の気分(AAII)は${a.zone === 'ふつう' ? 'ふつう' : a.zone}(強気−弱気 ${sg(a.spread, 1, 'pt')})`);
    if (sm) ind.push(`先物の小口は${z(sm)}`);
    const eq = pc && pc.parts.find((p) => p.k === 'eq');
    if (eq && eq.zone && eq.zone !== 'ふつう') ind.push(`個別株オプションは${eq.zone}`);
    return `プロ側:${pro} 個人側:${ind.join('、')}。`;
  }

  function btTable(f) {
    const rows = [];
    if (f.aaii) rows.push(['個人の強気・弱気(AAII)', f.aaii.since, f.aaii.bt]);
    (f.cftc?.groups || []).forEach((g) => rows.push([`${g.name}(先物)`, '2010-01-01', g.bt]));
    (f.pc?.parts || []).forEach((p) => rows.push([p.name, p.since, p.bt]));
    const tb = el_('table'); const th = el_('tr'); ['指標', '条件', '週数', `${f.fwd_weeks || 13}週後のS&P500(平均)`, '上がった割合'].forEach((x, i) => th.append(el_('th', i >= 2 ? 'n' : null, x))); tb.append(th);
    rows.forEach(([name, since, bt]) => (bt || []).forEach((b, i) => {
      const tr = el_('tr'); tr.append(el_('td', null, i === 0 ? `${name}(${String(since).slice(0, 4)}年〜)` : ''), el_('td', null, b.label), el_('td', 'n', String(b.n)), el_('td', 'n', b.avg == null ? '—' : sg(b.avg, 1, '%')), el_('td', 'n', b.up == null ? '—' : `${b.up}%`)); tb.append(tr);
    }));
    const w = el_('div', 'tablewrap'); w.append(tb); return w;
  }

  dash.draw('mkflow', (el) => {
    el.replaceChildren();
    const f = F(); if (!f) { el.textContent = dash.data('flows').status === 'error' ? 'データを読み込めませんでした。' : '読み込み中…'; return; }
    const box = el_('div', 'flw');
    box.append(el_('p', 'lead', lead(f)));
    const G = (k) => f.cftc && f.cftc.groups.find((g) => g.k === k);
    const P = (k) => f.pc && f.pc.parts.find((p) => p.k === k);
    const sec = (title, tiles) => { const d = el_('div'); d.append(el_('h5', null, title)); const g = el_('div', 'fgrid'); tiles.filter(Boolean).forEach((t) => g.append(t)); d.append(g); return d; };
    box.append(sec('機関投資家・プロ', [G('am') && tileCftc(G('am'), f.cftc.date), G('lev') && tileCftc(G('lev'), f.cftc.date), P('idx') && tilePc(P('idx'), f.pc.date)]));
    box.append(sec('個人投資家', [f.aaii && tileAaii(f.aaii), G('small') && tileCftc(G('small'), f.cftc.date), P('eq') && tilePc(P('eq'), f.pc.date)]));
    const det = el_('details'); det.append(el_('summary', null, '読み方と過去の検証'));
    const ul = el_('ul'); ul.style.cssText = 'margin:6px 0;padding-left:1.2em;font-size:13px;display:grid;gap:4px;line-height:1.6';
    [
      '機関投資家(年金・投信)はゆっくり動き、相場の大きな流れを表しやすい。ヘッジファンドは短期で売り買いを入れ替える。',
      '個人の気分は「逆張り」で見るのが定番です。みんなが強気すぎるときは買う人が残っておらず天井に近く、悲観が強いときは底に近いことがある、という考え方です。',
      '下の表は、それぞれの条件の週から約3か月後のS&P500の騰落を、全期間と比べたものです。週が重なって数えているので、週数ほどの独立した例はありません。差が小さいものは当てになりません。',
      'どれも参考表示で、買い判定や市場の状態の判定には使っていません。',
    ].forEach((x) => ul.append(el_('li', null, x)));
    det.append(ul, btTable(f));
    box.append(det);
    const src = el_('p', 'cap');
    src.append(`出どころ:AAII 個人投資家センチメント調査(毎週木曜発表、${md(f.aaii?.date)})、米CFTC 投資家区分別の建玉(火曜時点を金曜発表、${md(f.cftc?.date)}時点)、CBOE プット・コール比率(毎日、${md(f.pc?.date)})。NAAIM(運用会社の株式比率)は無料の公開が約3か月遅れのため載せていません。`);
    if (f.errors && f.errors.length) src.append(` 最新の取得に一部失敗したため、前回の値のものがあります。`);
    box.append(src);
    el.append(box);
  });
})();

// セクター・業種・テーマのRS順位の一覧(page.html の本体のスクリプトのあとに読む。本体の dash・P・retAt・initSeg・themeRows・openTheme・withStage・go などを使う)
(() => {
  const RR = {level: 'sec', per: 21};
  const PER = {1: ['日次', '1日', '前日'], 5: ['週間', '1週間(5営業日)', '前週'], 21: ['月間', '1か月(21営業日)', '前月']};
  const rrRedraw = () => ['rrhead', 'rrtable'].forEach((n) => dash.draw(n));
  initSeg('#rr-level', () => RR.level, (v) => { RR.level = v; rrRedraw(); });
  initSeg('#rr-per', () => String(RR.per), (v) => { RR.per = +v; rrRedraw(); });

  // 期間リターンで順位を付ける(i は計算する日の位置)
  function rankAt(rows, i, n) {
    const v = rows.map((r) => ({t: r.t, ret: retAt(r.c, i, n)})).filter((x) => x.ret != null).sort((a, b) => b.ret - a.ret);
    return new Map(v.map((x, k) => [x.t, {rank: k + 1, ret: x.ret}]));
  }
  // 長期のRS順位(直近12か月+直近3か月の上昇率。業種・テーマの一覧と同じ式)を、表示中の集合の中で付け直す
  function longRank(rows, i) {
    const v = rows.map((r) => { const a = retAt(r.c, i, 252), b = retAt(r.c, i, 63); return {t: r.t, s: a != null && b != null ? a + b : b}; })
      .filter((x) => x.s != null).sort((a, b) => b.s - a.s);
    return new Map(v.map((x, k) => [x.t, k + 1]));
  }
  function rrRows() {
    const pd = P(); if (!pd) return null;
    const sec = dash.data('sectors'); const sm = new Map(sec.status === 'ok' ? sec.data.map((s) => [s.etf, s]) : []);
    const th = new Map(themeRows().map((r) => [r.t, r]));
    const base = pd.rows.filter((r) => (RR.level !== 'theme' && r.level === 'セクター') || (RR.level !== 'sec' && (r.level === '業種' || r.level === 'テーマ')));
    const i = pd.dates.length - 1, n = RR.per;
    const now = rankAt(base, i, n), prev = rankAt(base, i - n, n), lr = longRank(base, i);
    const spx = retAt(pd.spx, i, n);
    const out = [];
    for (const r of base) {
      const a = now.get(r.t); if (!a) continue;
      const p = prev.get(r.t);
      const isSec = r.level === 'セクター'; const s = sm.get(r.t) || {}; const t = th.get(r.t) || {};
      out.push({t: r.t, name: isSec ? `${r.name}(${r.t})` : (t.label || `${r.name}(${r.t})`), isSec, sector: isSec ? r.name : (t.gsec || ''),
        kind: isSec ? 'セクター' : (t.kind || r.level), stage: isSec ? (s.stage || '') : (t.stage || ''), leading: isSec && s.leading === '先導',
        rank: a.rank, prank: p ? p.rank : null, ret: a.ret, rel: spx != null ? a.ret - spx : null, lrank: lr.get(r.t) ?? null});
    }
    out.sort((x, y) => x.rank - y.rank);
    return {rows: out, n: out.length, spx, date: pd.dates[i], pdate: pd.dates[i - n]};
  }
  const pct = (v) => (v == null ? '—' : `${v > 0 ? '+' : ''}${(+v).toFixed(2)}%`);
  const cls = (v) => (v == null ? '' : v > 0 ? 'pos' : v < 0 ? 'neg' : '');

  dash.draw('rrhead', (el) => {
    const d = rrRows(); if (!d) { el.textContent = '—'; return; }
    const [, lab, pl] = PER[RR.per];
    el.textContent = `${d.date}時点、${lab}の騰落率の順(全${d.n}本)。変化は${pl}(${d.pdate}までの${lab})の順位からの上下です。S&P500は同じ期間で${pct(d.spx)}。`;
  });

  dash.draw('rrtable', (el) => {
    const d = rrRows();
    el.replaceChildren();
    if (!d || !d.rows.length) { placeholder(el, dash.data('prices').status); return; }
    const [, , pl] = PER[RR.per];
    const head = ['順位', `${pl}から`, '名前', '騰落率', 'S&P500との差', '長期RS順位', RR.level === 'sec' ? '先導' : 'セクター'];
    const wrap = document.createElement('div'); wrap.className = 'tablewrap rrwrap';
    const table = document.createElement('table'); table.className = 'rrtab';
    const thead = document.createElement('thead'); const hr = document.createElement('tr');
    head.forEach((h, k) => { const th = document.createElement('th'); th.textContent = h; if ([0, 1, 3, 4, 5].includes(k)) th.className = 'num'; hr.append(th); });
    thead.append(hr);
    const tb = document.createElement('tbody');
    for (const r of d.rows) {
      const tr = document.createElement('tr'); if (r.leading) tr.className = 'rrlead';
      const td = (v, c) => { const x = document.createElement('td'); if (c) x.className = c; if (v instanceof Node) x.append(v); else x.textContent = v == null || v === '' ? '—' : v; tr.append(x); return x; };
      td(r.rank, 'num');
      const mv = document.createElement('span');
      if (r.prank == null) { mv.textContent = '新'; }
      else if (r.prank > r.rank) { mv.textContent = `↑${r.prank - r.rank}`; mv.className = 'pos'; }
      else if (r.prank < r.rank) { mv.textContent = `↓${r.rank - r.prank}`; mv.className = 'neg'; }
      else mv.textContent = '→';
      if (r.prank != null) mv.title = `${pl}は${r.prank}位`;
      td(mv, 'num');
      const b = document.createElement('button'); b.type = 'button'; b.className = 'link'; b.textContent = r.name;
      b.addEventListener('click', () => {
        if (r.isSec) {
          EX.sector = r.sector; EX.industry = null; EX.theme = null;
          if (!inTree()) go('explore'); else exRedraw();
        } else openTheme(r.t);
      });
      td(withStage(b, r.stage));
      td(pct(r.ret), 'num ' + cls(r.ret));
      td(r.rel == null ? '—' : `${r.rel > 0 ? '+' : ''}${r.rel.toFixed(2)}pt`, 'num ' + cls(r.rel));
      td(r.lrank, 'num');
      td(RR.level === 'sec' ? (r.leading ? '先導' : '') : (r.isSec ? 'セクター' : r.sector));
      tb.append(tr);
    }
    table.append(thead, tb); wrap.append(table); el.append(wrap);
  });
})();

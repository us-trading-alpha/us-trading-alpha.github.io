// 値動きと出来高: ローソク足と出来高のプライスアクション(ポケットピボット、大商いの下落、包み足、ヒゲ、出来高の枯れなど)を銘柄ごとに
(() => {
  const PA = {t: null, sig: null, lvl: 'lead', sort: 'score', chart: null, chartT: null};
  const css = document.createElement('style');
  css.textContent = `
  .sr .pagrid { display: grid; gap: 14px; grid-template-columns: minmax(0, 1fr); }
  @media (min-width: 900px) { .sr .pagrid { grid-template-columns: 300px minmax(0, 1fr); align-items: start; } .sr .palist { position: sticky; top: 8px; max-height: 84vh !important; } }
  .sr .palist { display: grid; align-content: start; overflow: auto; max-height: 300px; border: 1px solid var(--nd-line, var(--color-border-line)); border-radius: var(--cds-radius); background: var(--color-panel); }
  .sr .palist button { all: unset; box-sizing: border-box; cursor: pointer; display: grid; grid-template-columns: 56px minmax(0, 1fr) auto; gap: 2px 8px; align-items: center; padding: 7px 10px; border-bottom: 1px solid var(--nd-line, var(--color-border-line)); font-size: 13px; }
  .sr .palist button:hover { background: color-mix(in srgb, var(--dash-c0) 6%, var(--color-panel)); }
  .sr .palist button[aria-current="true"] { background: color-mix(in srgb, var(--dash-c0) 14%, var(--color-panel)); }
  .sr .palist button:focus-visible { outline: 2px solid var(--dash-c0); outline-offset: -2px; }
  .sr .palist .nm { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--color-fg-muted); font-size: 12px; }
  .sr .palist .vr { font-size: 11.5px; color: var(--color-fg-muted); white-space: nowrap; font-variant-numeric: tabular-nums; }
  .sr .palist .sg { grid-column: 1 / -1; display: flex; flex-wrap: wrap; gap: 4px; }
  .sr .pab { display: inline-block; font-size: 11px; line-height: 1.5; padding: 0 6px; border-radius: 999px; border: 1px solid; white-space: nowrap; }
  .sr .pab.p { color: var(--color-ok); border-color: color-mix(in srgb, var(--color-ok) 45%, transparent); background: color-mix(in srgb, var(--color-ok) 8%, transparent); }
  .sr .pab.n { color: var(--color-bad); border-color: color-mix(in srgb, var(--color-bad) 45%, transparent); background: color-mix(in srgb, var(--color-bad) 8%, transparent); }
  .sr .pab.z { color: #b45309; border-color: color-mix(in srgb, #b45309 45%, transparent); background: color-mix(in srgb, #b45309 8%, transparent); }
  .sr .pasum { display: grid; gap: 8px; }
  .sr .pasep { padding: 8px 10px 4px; border-bottom: 1px solid var(--nd-line, var(--color-border-line)); }
  .sr .pasum .row { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
  .sr .pasum .lab { font-size: 12px; color: var(--color-fg-muted); min-width: 5.5em; }
  .sr .pasum button.pab { cursor: pointer; font: inherit; font-size: 12px; padding: 3px 9px; }
  .sr .pasum button.pab[aria-pressed="true"] { outline: 2px solid currentColor; outline-offset: 1px; font-weight: 600; }
  .sr .pasum button.pab:disabled { opacity: .4; cursor: default; }
  .sr .padetail { display: grid; gap: 12px; min-width: 0; }
  .sr .pahead { display: flex; flex-wrap: wrap; gap: 4px 12px; align-items: baseline; }
  .sr .pahead b { font-size: 1.2rem; } .sr .pahead .muted { font-size: 12.5px; }
  .sr .pabox { position: relative; }
  .sr .palegend { display: flex; flex-wrap: wrap; gap: 4px 12px; font-size: 11.5px; color: var(--color-fg-muted); }
  .sr .pachart { display: grid; gap: 8px; }
  .sr .pacv { position: relative; height: 480px; touch-action: pan-y; user-select: none; -webkit-user-select: none; }
  @media (max-width: 600px) { .sr .pacv { height: 400px; } }
  .sr .pacv canvas { display: block; cursor: crosshair; }
  .sr .patip { position: absolute; top: 8px; min-width: 150px; background: color-mix(in srgb, var(--color-panel) 94%, transparent); border: 1px solid var(--nd-line, var(--color-border-line)); border-radius: 10px; padding: 8px 10px; font-size: 12px; display: grid; gap: 2px; box-shadow: 0 4px 16px rgba(0,0,0,.12); pointer-events: none; z-index: 2; }
  .sr .patip[hidden] { display: none; }
  .sr .patip div { display: flex; justify-content: space-between; gap: 12px; } .sr .patip span { color: var(--color-fg-muted); } .sr .patip em { font-style: normal; font-variant-numeric: tabular-nums; }
  .sr .patip em.pos { color: var(--color-ok); } .sr .patip em.neg { color: var(--color-bad); } .sr .patip em.hot { color: #6366f1; font-weight: 700; }
  .sr .patip .tsig { display: flex; flex-wrap: wrap; gap: 3px; margin-top: 4px; max-width: 230px; }
  .sr .pazoom { position: absolute; left: 8px; bottom: 30px; display: flex; gap: 4px; z-index: 2; }
  .sr .pazoom .palog[aria-pressed="true"] { background: var(--dash-c0); color: #fff; border-color: var(--dash-c0); }
  .sr .pazoom button { font: inherit; font-size: 12px; min-width: 30px; height: 28px; padding: 0 8px; border-radius: 8px; border: 1px solid var(--nd-line, var(--color-border-line)); background: color-mix(in srgb, var(--color-panel) 90%, transparent); color: var(--color-fg); cursor: pointer; }
  .sr .pasep2 { flex-basis: 100%; height: 0; }
  .sr .pahelp { flex-basis: 100%; }

  .sr .pama { all: unset; cursor: pointer; display: inline-flex; align-items: center; font-weight: 600; padding: 2px 0; } .sr .pama[aria-pressed="false"] { opacity: .4; text-decoration: line-through; }
  .sr .palegend i { display: inline-block; width: 14px; height: 2px; vertical-align: middle; margin-right: 4px; }
  .sr .panote { margin: 0; line-height: 1.8; font-size: .95rem; border-left: 3px solid var(--nd-accent, var(--dash-c0)); padding: 2px 0 2px 10px; }
  .sr .pakpi { display: grid; grid-template-columns: repeat(auto-fit, minmax(118px, 1fr)); gap: 8px; }
  .sr .pakpi div { border: 1px solid var(--nd-line, var(--color-border-line)); border-radius: 10px; padding: 8px 10px; background: var(--color-panel); display: grid; gap: 2px; }
  .sr .pakpi span { font-size: 11px; color: var(--color-fg-muted); } .sr .pakpi b { font-size: 1.05rem; font-variant-numeric: tabular-nums; }
  .sr .pakpi small { font-size: 11px; color: var(--color-fg-muted); }
  .sr .patab { width: 100%; border-collapse: collapse; font-size: 12.5px; }
  .sr .patab th, .sr .patab td { padding: 5px 6px; border-bottom: 1px solid var(--nd-line, var(--color-border-line)); text-align: left; vertical-align: top; }
  .sr .patab th { font-weight: 500; color: var(--color-fg-muted); font-size: 11.5px; white-space: nowrap; }
  .sr .patab td { white-space: normal !important; line-height: 1.6; min-width: 5em; } .sr .patab td.rule { min-width: 16em; } .sr .patab td.num { white-space: nowrap !important; }
  .sr .patab td.num { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }
  .sr .patab td.pos { color: var(--color-ok); } .sr .patab td.neg { color: var(--color-bad); }
  .sr .pawrap { overflow-x: auto; }
  @media (max-width: 640px) {
    .sr .patab, .sr .patab tbody, .sr .patab tr, .sr .patab td { display: block; width: auto; }
    .sr .patab tr:first-child { display: none; }
    .sr .patab tr { padding: 8px 0; border-bottom: 1px solid var(--nd-line, var(--color-border-line)); }
    .sr .patab td { border: 0; padding: 1px 0; min-width: 0 !important; text-align: left !important; }
    .sr .patab td[data-l]::before { content: attr(data-l) '　'; color: var(--color-fg-muted); font-size: 11px; }
    .sr .patab td.rule { color: var(--color-fg-muted); font-size: 12px; }
  }
  .sr .paq { margin: 0; padding-left: 1.3em; display: grid; gap: 6px; line-height: 1.7; }
  .sr .pacap { font-size: 12px; color: var(--color-fg-muted); line-height: 1.7; margin: 0; }
  `;
  document.head.append(css);

  // チャートの印に添える短い名前
  const SHORT = {pp: 'PP', bv: '出来高上昇', gap: 'GU', vdu: '枯れ', benB: '包み陽', ham: '下ヒゲ', spring: 'スプリング', stop: '下げ止まり',
    churn: '動かない', thin: '薄商い', dist: '大商い下落', ddi: 'D', beaB: '包み陰', shoot: '上ヒゲ', upth: 'UT', b50: '50日割れ', climax: 'クライマックス'};
  const LEVELS = {lead: ['先導株'], stock: ['先導株', '個別銘柄'], etf: ['指数', 'セクター', '業種', 'テーマ', 'コモディティ'], all: null};
  const mk = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const P = () => { const d = dash.data('pa'); return d.status === 'ok' && d.data.length ? d.data[0] : null; };
  const status = () => dash.data('pa').status;
  const cls = (side) => (side > 0 ? 'p' : side < 0 ? 'n' : 'z');
  const badge = (p, i) => { const s = p.sigs[i]; const b = mk('span', 'pab ' + cls(s.side), s.name); b.title = s.rule; return b; };
  const n1 = (v) => (v == null ? '—' : d3.format('.1f')(v));
  const n2 = (v) => (v == null ? '—' : d3.format('.2f')(v));
  const sgn = (v) => (v == null ? '—' : `${v >= 0 ? '+' : ''}${d3.format('.1f')(v)}%`);
  const sigIdx = (p, id) => p.sigs.findIndex((s) => s.id === id);

  const filtered = () => {
    const p = P(); if (!p) return null;
    const lv = LEVELS[PA.lvl];
    const q = ((document.querySelector('#pa-q') || {}).value || '').trim().toLowerCase();
    const si = PA.sig == null ? -1 : sigIdx(p, PA.sig);
    let rs = p.rows.filter((r) => (q || !lv || lv.includes(r.level)) && (si < 0 || r.today.includes(si)));
    if (q) rs = rs.filter((r) => srchRank(q, r.t, r.name, r.sector) >= 0);
    const key = {score: (r) => -Math.abs(r.score) - (r.today.length ? 100 : 0), vr: (r) => -r.vr, up: (r) => -r.score, dn: (r) => r.score, rs: (r) => -(r.rs || 0)}[PA.sort];
    // 検索中は、ティッカーが完全に一致 → 文字で始まる → 社名の順を先にする(「S」で SentinelOne が埋もれないように)
    if (q) return rs.map((r) => [srchRank(q, r.t, r.name, r.sector), r]).sort((a, b) => a[0] - b[0] || key(a[1]) - key(b[1])).map((x) => x[1]);
    return rs.slice().sort((a, b) => key(a) - key(b));
  };

  // ---- 対象外の銘柄:make_price_action.py と同じ条件を、ブラウザで日足(約300日)から計算する ----
  const PAC = new Map(); // ティッカー → 計算済みの行
  const roll = (a, n, minp, f) => a.map((_, i) => { const w = a.slice(Math.max(0, i - n + 1), i + 1).filter((x) => x != null && isFinite(x)); return w.length >= minp ? f(w) : null; });
  const shift = (a, k) => a.map((_, i) => (i - k >= 0 && i - k < a.length ? a[i - k] : null));
  const mean = (w) => w.reduce((x, y) => x + y, 0) / w.length;
  const mx = (w) => Math.max(...w), mn = (w) => Math.min(...w);
  function analyseJS(bs) {
    const n = bs.length, o = bs.map((b) => b.open), h = bs.map((b) => b.high), l = bs.map((b) => b.low), c = bs.map((b) => b.close), v = bs.map((b) => b.volume);
    const pc = shift(c, 1), pv = shift(v, 1), po = shift(o, 1), ph = shift(h, 1);
    const rng = h.map((x, i) => x - l[i]);
    const avgv = shift(roll(v, 50, 50, mean), 1), avgr = shift(roll(rng, 20, 20, mean), 1);
    const s10 = roll(c, 10, 10, mean), s50 = roll(c, 50, 50, mean), s50p10 = shift(s50, 10), s50p1 = shift(s50, 1);
    const hi252 = roll(h, 252, 120, mx), lo20p = shift(roll(l, 20, 20, mn), 1), hi20p = shift(roll(h, 20, 20, mx), 1);
    const downv = v.map((x, i) => (pc[i] != null && c[i] < pc[i] ? x : null));
    const maxdown10 = shift(roll(downv, 10, 1, mx), 1).map((x) => x ?? 0);
    const dcp = c.map((x, i) => (pc[i] == null ? null : x - pc[i]));
    const dmax120 = roll(dcp, 120, 60, mx), vmax60 = roll(v, 60, 30, mx);
    const c3 = shift(c, 3), c5 = shift(c, 5), c10 = shift(c, 10);
    const sig = {}; SIG_IDS.forEach((k) => { sig[k] = new Array(n).fill(false); });
    const st = [];
    for (let i = 0; i < n; i++) {
      const ok = (x) => x != null && isFinite(x);
      const chg = ok(pc[i]) ? (c[i] / pc[i] - 1) * 100 : null, vr = ok(avgv[i]) && avgv[i] > 0 ? v[i] / avgv[i] : null, rr = ok(avgr[i]) && avgr[i] > 0 ? rng[i] / avgr[i] : null;
      const clv = rng[i] > 0 ? (c[i] - l[i]) / rng[i] : 0.5;
      const upTr = ok(s50[i]) && ok(s50p10[i]) && c[i] > s50[i] && s50[i] > s50p10[i], dnTr = ok(s50[i]) && ok(s50p10[i]) && c[i] < s50[i] && s50[i] < s50p10[i];
      const up = ok(pc[i]) && c[i] > pc[i];
      st.push({chg, vr, rr, clv, upTr, dnTr, up, v: v[i]});
      if (!(v[i] > 0) || !ok(avgv[i]) || chg == null || vr == null || rr == null) continue;
      const body = Math.abs(c[i] - o[i]), upw = h[i] - Math.max(o[i], c[i]), loww = Math.min(o[i], c[i]) - l[i];
      const g = (k, cond) => { if (cond) sig[k][i] = true; };
      g('pp', up && v[i] > maxdown10[i] && vr >= 1 && ok(s10[i]) && ok(s50[i]) && c[i] >= s10[i] && c[i] >= s50[i] && c[i] <= s10[i] * 1.06 && maxdown10[i] > 0);
      g('bv', chg >= 1 && vr >= 1.5 && clv >= 0.6 && rr >= 0.75);
      g('gap', o[i] > ph[i] && vr >= 1.5 && c[i] > ph[i]);
      g('vdu', vr <= 0.5 && rr <= 0.7 && ok(s50[i]) && c[i] > s50[i] && ok(hi252[i]) && c[i] >= hi252[i] * 0.85);
      const pb = Math.abs(po[i] - pc[i]);
      g('benB', pc[i] < po[i] && c[i] > o[i] && o[i] <= pc[i] && c[i] >= po[i] && body > pb && pb > 0 && ok(c5[i]) && c[i] < c5[i]);
      g('beaB', pc[i] > po[i] && c[i] < o[i] && o[i] >= pc[i] && c[i] <= po[i] && body > pb && pb > 0 && ok(c5[i]) && c[i] > c5[i]);
      const afterDip = (ok(c3[i]) && c[i] < c3[i]) || (ok(s50[i]) && l[i] <= s50[i] * 1.02);
      g('ham', loww >= 2 * body && loww >= 0.5 * rng[i] && upw <= 0.25 * rng[i] && rr >= 0.8 && afterDip);
      const afterRun = (ok(c5[i]) && c[i] > c5[i]) || (ok(hi20p[i]) && h[i] >= hi20p[i] * 0.98);
      g('shoot', upw >= 2 * body && upw >= 0.5 * rng[i] && loww <= 0.25 * rng[i] && rr >= 0.8 && afterRun);
      g('spring', ok(lo20p[i]) && l[i] < lo20p[i] && c[i] > lo20p[i] && clv >= 0.5);
      g('upth', ok(hi20p[i]) && h[i] > hi20p[i] && c[i] < hi20p[i] && clv <= 0.5 && vr >= 1);
      const heavy = vr >= 1.5 && rr <= 0.75 && Math.abs(c[i] - pc[i]) <= 0.4 * avgr[i] && Math.abs(chg) <= 1.5;
      g('stop', heavy && dnTr);
      g('churn', heavy && ok(s50[i]) && c[i] > s50[i] && ok(c10[i]) && c[i] > c10[i] && !dnTr);
      g('thin', rr >= 1.5 && vr <= 0.8);
      g('dist', chg <= -1 && vr >= 1.5 && clv <= 0.4);
      g('b50', ok(s50p1[i]) && ok(s50[i]) && pc[i] >= s50p1[i] && c[i] < s50[i] && vr >= 1.4);
      g('climax', ok(s50[i]) && c[i] >= s50[i] * 1.25 && up && ok(dmax120[i]) && dcp[i] >= dmax120[i] && vr >= 2 && ok(vmax60[i]) && v[i] >= vmax60[i] * 0.9);
    }
    return {sig, st};
  }
  const SIG_IDS = ['pp', 'bv', 'gap', 'vdu', 'benB', 'ham', 'spring', 'stop', 'churn', 'thin', 'dist', 'ddi', 'beaB', 'shoot', 'upth', 'b50', 'climax'];
  function noteJS(p, s, today, recent, ud, trend) {
    const {vr, rr, chg} = s;
    const tw = {上昇: '上昇トレンド中(50日線の上で、50日線が上向き)', 下降: '下降トレンド中(50日線の下で、50日線が下向き)', 横ばい: 'はっきりしたトレンドはない(50日線の向きと位置がそろっていない)'}[trend];
    const vol = vr >= 0.8 && vr < 1.25 ? '平均並み' : vr >= 1.25 ? '多い' : '少ない';
    const rg = rr >= 0.75 && rr < 1.3 ? '平均並み' : rr >= 1.3 ? '大きい' : '小さい';
    let t = `${tw}。今日は${chg > 0 ? '上げ' : chg < 0 ? '下げ' : '変わらず'}(${chg >= 0 ? '+' : ''}${chg.toFixed(1)}%)、出来高は50日平均の${vr.toFixed(1)}倍で${vol}、値幅は平均の${rr.toFixed(1)}倍で${rg}。`;
    const has = (k) => today.includes(k);
    if (has('churn') || has('stop')) t += has('churn') ? '上昇中なのに、出来高が多いわりに値が動かない。売りと買いがぶつかっていて、利益確定の売りが出始めた可能性があります。' : '下落中なのに、出来高が多いわりに値が崩れない。下で買い向かう人が増えてきた可能性があります。';
    else if (vr >= 1.5 && rr <= 0.75 && Math.abs(chg) < 1) t += '出来高が多いわりに値が動かず、売りと買いが拮抗しています。';
    else if (rr >= 1.5 && vr <= 0.8) t += chg > 0 ? '値幅は大きいのに出来高が少ない。上げに買いの裏付けが弱く、続くかは疑問です。' : '値幅は大きいのに出来高が少ない。大口の投げ売りではなさそうです。';
    else if (vr >= 1.5 && chg > 0) t += '出来高を伴った上げで、買いの裏付けがあります。';
    else if (vr >= 1.5 && chg < 0) t += trend === '上昇' ? '上昇中なのに出来高を伴って下げました。利益確定の売りが出ています。' : '出来高を伴った下げで、売りの勢いが強い日です。';
    else if (vr <= 0.6 && trend === '上昇' && chg <= 0) t += '上昇中の押しで出来高が細っています。売りが少ない健全な押しの形です。';
    if (today.length) t += '今日のシグナル:' + today.map((k) => p.sigs[sigIdx(p, k)].name).join('、') + '。';
    const parts = [['pp', 'ポケットピボット'], ['bv', '出来高を伴う上昇'], ['dist', '大商いの下落'], ['churn', '大商いなのに動かない']].filter(([k]) => recent[k]).map(([k, lab]) => `${lab}${recent[k]}回`);
    if (parts.length) t += '直近の流れ(10営業日):' + parts.join('、') + '。';
    if (ud != null) t += `50日の上げ下げ出来高比は${ud.toFixed(2)}` + (ud >= 1.2 ? '(上げの日の出来高が多い=買い集め寄り)。' : ud <= 0.8 ? '(下げの日の出来高が多い=売り寄り)。' : '(中立)。');
    return t;
  }
  // 検索の一覧(サイト全体の銘柄一覧)
  const SXrows = () => { const d = dash.data('search'); return d.status === 'ok' ? d.data : null; };
  const pxStatus = (t) => { const rs = SXrows(); const r = rs && rs.find((x) => x.t === t); return r ? dash.data('px' + r.k).status : 'error'; };
  function clientRow(t, p) {
    if (PAC.has(t)) return PAC.get(t);
    const ix = (SXrows() || []).find((x) => x.t === t);
    if (!ix || typeof window.bars !== 'function') return null;
    let bs = []; try { bs = window.bars(t, 'd').filter((b) => b.time <= p.base_date); } catch (e) { bs = []; }
    if (!bs.length) return pxStatus(t) === 'loading' ? {loading: true, t} : null;
    const base = {t, name: ix.n || t, level: '検索した銘柄', sector: ix.sec || '', rs: ix.rs, result: '', client: true, close: bs[bs.length - 1].close, today: [], ev: [], evD: [], recent: {}, chg: null, vr: null, rr: null, clv: null, ud: null, trend: '—', score: 0};
    if (bs.length < 70 || bs[bs.length - 1].time !== p.base_date) { base.note = bs.length < 70 ? '日足が70日に満たないため、シグナルは計算していません。' : `基準日(${p.base_date})の日足がないため、シグナルは計算していません。`; PAC.set(t, base); return base; }
    const {sig, st} = analyseJS(bs);
    const L = bs.length - 1, s = st[L];
    if (s.vr == null || s.rr == null) { base.note = '出来高の平均が計算できないため、シグナルは計算していません。'; PAC.set(t, base); return base; }
    const today = SIG_IDS.filter((k) => sig[k][L]);
    const cnt = (k, nd) => sig[k].slice(-nd).filter(Boolean).length;
    const recent = {pp: cnt('pp', 10), bv: cnt('bv', 10), dist: cnt('dist', 10), churn: cnt('churn', 10)};
    const w50 = st.slice(-50); const upv = w50.filter((x) => x.up).reduce((a, x) => a + (x.v || 0), 0), dnv = w50.filter((x) => !x.up).reduce((a, x) => a + (x.v || 0), 0);
    const ud = dnv > 0 ? upv / dnv : null;
    const trend = s.upTr ? '上昇' : s.dnTr ? '下降' : '横ばい';
    const evD = []; bs.forEach((b, i) => { SIG_IDS.forEach((k) => { if (sig[k][i]) evD.push([b.time, sigIdx(p, k)]); }); });
    const row = {...base, chg: s.chg, vr: s.vr, rr: s.rr, clv: s.clv, ud, trend, today: today.map((k) => sigIdx(p, k)), recent, evD, note: noteJS(p, s, today, recent, ud, trend)};
    PAC.set(t, row); return row;
  }
  window.paCalc = (t) => { const p = P(); PAC.delete(t); return p ? clientRow(t, p) : null; }; // 確認用(計算をやり直す)
  const rowOf = (p, t) => p.rows.find((x) => x.t === t) || clientRow(t, p);
  // 見ている銘柄 = 銘柄分析のチャートの銘柄
  const curT = () => (typeof window.clTicker === 'function' ? window.clTicker() : PA.t);
  const openT = (t) => { if (typeof window.clOpen === 'function') window.clOpen(t); else { PA.t = t; dash.draw('padetail'); } dash.draw('palist'); };
  // シグナルを [日付, 番号] の並びで
  const evList = (r) => (r.evD ? r.evD : r.ev.map(([di, si]) => [((dash.data('summary').data[0] || {}).price_dates || [])[di], si]).filter((e) => e[0]));
  const redraw = () => ['pasum', 'palist', 'pacount', 'padetail'].forEach((n) => dash.draw(n));
  window.paOpen = (t) => { PA.t = t; PA.sig = null; PA.lvl = 'all'; const q = document.querySelector('#pa-q'); if (q) q.value = ''; markSeg(); redraw(); };

  // 今日のシグナルの件数(押すと絞り込み)
  dash.draw('pasum', (el) => {
    el.replaceChildren();
    const p = P(); if (!p) { el.textContent = status() === 'error' ? 'データを読み込めませんでした' : '読み込み中…'; return; }
    const lv = LEVELS[PA.lvl];
    const pool = p.rows.filter((r) => !lv || lv.includes(r.level));
    const cnt = p.sigs.map((_, i) => pool.filter((r) => r.today.includes(i)).length);
    [[1, '買い方向'], [-1, '売り方向'], [0, '注意']].forEach(([side, lab]) => {
      const row = mk('div', 'row'); row.append(mk('span', 'lab', lab));
      p.sigs.forEach((s, i) => {
        if (s.side !== side) return;
        const b = mk('button', 'pab ' + cls(side), `${s.name} ${cnt[i]}`); b.type = 'button'; b.title = s.rule;
        b.setAttribute('aria-pressed', String(PA.sig === s.id)); b.disabled = !cnt[i] && PA.sig !== s.id;
        b.addEventListener('click', () => { PA.sig = PA.sig === s.id ? null : s.id; redraw(); });
        row.append(b);
      });
      el.append(row);
    });
  });
  dash.draw('pacount', (el) => { const f = filtered(); el.textContent = f ? String(f.length) : '—'; });
  dash.draw('palist', (el) => {
    el.replaceChildren();
    const f = filtered(); if (!f) { el.append(mk('p', 'muted', '読み込み中…')); return; }
    const p = P();
    const q = ((document.querySelector('#pa-q') || {}).value || '').trim().toLowerCase();
    const ext = [];
    if (q) {
      const have = new Set(p.rows.map((r) => r.t)), sx = SXrows();
      if (sx) sx.forEach((r) => { if (ext.length < 40 && !have.has(r.t) && srchRank(q, r.t, r.n) >= 0) ext.push(r); });
      ext.sort((a, b) => (a.t.toLowerCase() === q ? -1 : b.t.toLowerCase() === q ? 1 : (b.rs || 0) - (a.rs || 0)));
    }
    if (!f.length && !ext.length) { el.append(mk('p', 'muted', q && !SXrows() ? '銘柄の一覧を読み込み中…' : '当てはまる銘柄はありません')); return; }
    const cur = curT();
    f.slice(0, 300).forEach((r) => {
      const b = mk('button'); b.type = 'button'; b.setAttribute('aria-current', String(r.t === cur));
      b.append(mk('b', null, r.t.replace(/^\^/, '')), mk('span', 'nm', r.name), mk('span', 'vr', `${sgn(r.chg)} 出来高${n1(r.vr)}倍`));
      if (r.today.length) { const sg = mk('span', 'sg'); r.today.forEach((i) => sg.append(badge(p, i))); b.append(sg); }
      b.addEventListener('click', () => openT(r.t));
      el.append(b);
    });
    if (ext.length) {
      el.append(mk('p', 'pacap pasep', 'そのほかの銘柄(選ぶと、その場で同じ条件で計算します)'));
      ext.forEach((r) => {
        const b = mk('button'); b.type = 'button'; b.setAttribute('aria-current', String(r.t === cur));
        b.append(mk('b', null, r.t), mk('span', 'nm', r.n || ''), mk('span', 'vr', r.rs ? `RS ${r.rs}` : ''));
        b.addEventListener('click', () => openT(r.t));
        el.append(b);
      });
    }
  });

  const ohlcOf = (t) => {
    const o = dash.data('ohlc'), s = dash.data('summary');
    if (o.status !== 'ok' || s.status !== 'ok') return null;
    const r = o.data.find((x) => x.t === t); if (!r) return [];
    const dates = s.data[0].price_dates || [];
    const out = [];
    dates.forEach((d, i) => { const c = r.c[i]; if (c == null) return; const op = r.o[i] ?? c; out.push({i, time: d, open: op, high: r.h[i] ?? Math.max(op, c), low: r.l[i] ?? Math.min(op, c), close: c, volume: r.v[i]}); });
    return out;
  };
  const sma = (a, n) => a.map((_, i) => (i + 1 < n ? null : a.slice(i + 1 - n, i + 1).reduce((x, y) => x + y, 0) / n));

  // 時間足ごとの設定:移動平均(期間・色)、出来高の平均の期間、単位
  const TF = {
    d: {label: '日足', ma: [[10, '#f59e0b'], [21, '#c2410c'], [50, '#1f6feb'], [150, '#7c3aed'], [200, '#64748b']], vol: 50, unit: '日'},
    w: {label: '週足', ma: [[10, '#c2410c'], [30, '#1f6feb'], [40, '#7c3aed']], vol: 10, unit: '週'},
    m: {label: '月足', ma: [[10, '#c2410c'], [20, '#1f6feb']], vol: 10, unit: 'か月'},
    q: {label: '四半期足', ma: [[4, '#c2410c'], [8, '#1f6feb']], vol: 4, unit: '四半期'},
  };
  PA.tf = 'd'; PA.hide = new Set();
  const groupBy = (bs, keyOf, timeOf) => {
    const out = []; let key = null;
    for (const b of bs) {
      const k = keyOf(b.time);
      if (k !== key) { out.push({...b, time: timeOf ? timeOf(b.time) : b.time}); key = k; }
      else { const x = out[out.length - 1]; x.high = Math.max(x.high, b.high); x.low = Math.min(x.low, b.low); x.close = b.close; x.volume = (x.volume || 0) + (b.volume || 0); }
    }
    return out;
  };
  const weekKey = (t) => Math.floor((Date.parse(t + 'T00:00:00Z') / 864e5 + 3) / 7);
  const qOf = (t) => `${t.slice(0, 4)}-${String(Math.floor((+t.slice(5, 7) - 1) / 3) * 3 + 1).padStart(2, '0')}-01`;
  const moStatus = (t) => { let sum = 0; for (const ch of t) sum += ch.charCodeAt(0); return dash.data('mo' + (sum % 10)).status; };
  // 足の並びを作る。日足・週足はサイトの日足(約2年)から、月足・四半期足は月足ファイル(直近10年)があればそれも使う
  function barsFor(t, tf, base) {
    let daily = ohlcOf(t);
    if (daily == null) return null;
    if (!daily.length && typeof window.bars === 'function') { try { daily = window.bars(t, 'd'); } catch (e) { daily = []; } }
    const d = daily.filter((b) => b.time <= base);
    if (tf === 'd') return d;
    if (tf === 'w') return groupBy(d, weekKey);
    let mo = null;
    if (!t.startsWith('^') && typeof window.bars === 'function') {
      try { mo = window.bars(t, 'm'); } catch (e) { mo = null; }
      if (moStatus(t) === 'loading') PA.moWait = true;
    }
    if (!mo || !mo.length) mo = groupBy(d, (x) => x.slice(0, 7), (x) => x.slice(0, 7) + '-01');
    mo = mo.filter((b) => b.time <= base);
    return tf === 'm' ? mo : groupBy(mo, qOf, qOf);
  }

  // ---- オリジナルのチャート(canvas)。ローソク足・移動平均・出来高と、シグナルが出た足の点灯 ----
  // 銘柄分析のチャートもこれを使う(インジケーター・Pivot/損切りの線・ベースの帯・下の段のRSIなど)
  const COL = {up: '#0f9f6e', dn: '#e5484d', buy: '#10b981', sell: '#ef4444', warn: '#f59e0b', vol: '#6366f1'};
  const SIDE = {1: 'buy', '-1': 'sell', 0: 'warn'};
  PA.layers = PA.layers || {buy: true, sell: true, warn: true, vol: true};
  const rgbaOf = (hex, a) => (/^#[0-9a-f]{6}$/i.test(hex) ? `rgba(${parseInt(hex.slice(1, 3), 16)},${parseInt(hex.slice(3, 5), 16)},${parseInt(hex.slice(5, 7), 16)},${a})` : hex);
  // 平均足
  const haBars = (bs) => { const out = []; bs.forEach((b, i) => { const c = (b.open + b.high + b.low + b.close) / 4; const o = i ? (out[i - 1].open + out[i - 1].close) / 2 : (b.open + b.close) / 2; out.push({...b, open: o, close: c, high: Math.max(b.high, o, c), low: Math.min(b.low, o, c)}); }); return out; };
  function paChart(box, o) {
    // o: {bars, mas:[{name,color,width,vals,dash,hidden}], vavg, unit, tf, sigs, ev: Map(time -> [sigIdx]) | null, view, home,
    //     ctype: candle|ha|bar|line|area, scale: '0'普通|'1'対数|'2'% (無ければ右下のボタンで切り替え), showVol,
    //     hlines:[{price,color,label}], rects:[{a,b,top,bot,color,label}], marks:[{i,below,color,text,shape}],
    //     panes:[{name,lines:[{name,vals,color,width,dash}],hist,levels,range,digits}], height, onView}
    box.replaceChildren();
    box.classList.add('pacv');
    if (o.height) box.style.height = o.height + 'px';
    const cv = document.createElement('canvas'); const tip = mk('div', 'patip'); tip.hidden = true;
    const zb = mk('div', 'pazoom');
    const zbtn = (t, lab, f) => { const b = mk('button', null, t); b.type = 'button'; b.setAttribute('aria-label', lab); b.addEventListener('click', f); zb.append(b); };
    box.append(cv, tip, zb);
    const n = o.bars.length;
    const home = o.home || o.view;
    const st = {s: o.view ? o.view[0] : 0, e: o.view ? o.view[1] : n, hover: -1, hy: null};
    const AX = 62, BX = 22, TOP = 8, GAP = 12;
    const mas = o.mas || [], panes = o.panes || [], hlines = o.hlines || [], rects = o.rects || [], marks = o.marks || [];
    const showVol = o.showVol !== false, vavg = o.vavg || [];
    const ctype = o.ctype || 'candle', dbars = ctype === 'ha' ? haBars(o.bars) : o.bars;
    const ev = o.ev || new Map(), sigs = o.sigs || [];
    const ctx = cv.getContext('2d');
    let W = 0, H = 0, dpr = 1;
    const css = () => { const c = getComputedStyle(box).color || 'rgb(120,120,120)'; const m = c.match(/\d+(\.\d+)?/g) || [120, 120, 120]; return (a) => `rgba(${m[0]},${m[1]},${m[2]},${a})`; };
    let fgA = css();
    const clamp = () => { const span = Math.max(12, Math.min(n + 6, st.e - st.s)); if (st.s < -4) st.s = -4; st.e = st.s + span; if (st.e > n + 6) { st.e = n + 6; st.s = st.e - span; } };
    const fmtP = (v) => (v == null ? '—' : Math.abs(v) >= 1000 ? d3.format(',.0f')(v) : Math.abs(v) >= 10 ? d3.format(',.2f')(v) : d3.format('.3f')(v));
    const fmtV = (v) => (v >= 1e9 ? (v / 1e9).toFixed(2) + 'B' : v >= 1e6 ? (v / 1e6).toFixed(1) + 'M' : v >= 1e3 ? (v / 1e3).toFixed(0) + 'K' : String(Math.round(v)));
    const sideOf = (ids) => new Set(ids.map((i) => sigs[i].side));
    const isLog = () => (o.scale != null ? o.scale === '1' : PA.log == null ? o.tf === 'm' || o.tf === 'q' : PA.log);
    const label1 = (text, xx, yy, c, below) => {   // 背景つきの小さな文字
      ctx.font = '600 10.5px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const w = ctx.measureText(text).width + 8;
      ctx.fillStyle = 'rgba(255,255,255,.82)'; ctx.fillRect(xx - w / 2, yy - 7, w, 14);
      ctx.fillStyle = c; ctx.fillText(text, xx, yy);
    };
    function draw() {
      fgA = css();
      const r = box.getBoundingClientRect(); W = Math.max(280, r.width); H = Math.max(260, r.height); dpr = window.devicePixelRatio || 1;
      cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      const pw = W - AX, ph = H - BX;
      const PNH = panes.length ? Math.max(64, Math.min(110, Math.round((ph - TOP) * 0.18))) : 0;
      const mainB = ph - panes.length * (PNH + GAP);
      const pH = showVol ? Math.round((mainB - TOP) * 0.74) : mainB - TOP - 4, vT = TOP + pH + 10, vH = showVol ? mainB - vT : 0;
      const step = pw / (st.e - st.s), x = (i) => (i - st.s + 0.5) * step;
      const i0 = Math.max(0, Math.floor(st.s)), i1 = Math.min(n - 1, Math.ceil(st.e));
      if (i1 < i0) return;
      let lo = Infinity, hi = -Infinity, vmax = 0;
      for (let i = i0; i <= i1; i++) {
        const b = dbars[i];
        if (ctype === 'line' || ctype === 'area') { lo = Math.min(lo, b.close); hi = Math.max(hi, b.close); } else { lo = Math.min(lo, b.low); hi = Math.max(hi, b.high); }
        vmax = Math.max(vmax, b.volume || 0);
        mas.forEach((m) => { const v = m.hidden ? null : m.vals[i]; if (v != null && isFinite(v) && v > 0) { lo = Math.min(lo, v); hi = Math.max(hi, v); } });
      }
      if (!isFinite(lo)) return;
      // 対数目盛りは価格の比率が同じなら同じ高さ(長い期間の上昇率を比べやすい)
      const LOG = isLog() && lo > 0, PCT = o.scale === '2';
      const f = LOG ? Math.log : (v) => v, fi = LOG ? Math.exp : (v) => v;
      let flo = f(lo), fhi = f(hi);
      const pad = (fhi - flo) * 0.08 || Math.abs(fhi) * 0.02 || 0.01; flo -= pad; fhi += pad * 1.6;
      lo = fi(flo); hi = fi(fhi);
      const y = (v) => TOP + (fhi - f(Math.max(v, 1e-9))) / (fhi - flo) * pH;
      const vy = (v) => vT + vH - (v / (vmax || 1)) * vH * 0.92;
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, pw, ph); ctx.clip();
      // 格子と価格の目盛り(%表示は、画面の左端の足の終値からの変化率)
      ctx.font = '11px system-ui, sans-serif'; ctx.textBaseline = 'middle';
      const base0 = o.bars[i0].close;
      let ticks, tlab;
      if (PCT) { const pl = (lo / base0 - 1) * 100, phh = (hi / base0 - 1) * 100; ticks = d3.ticks(pl, phh, 6).map((p) => base0 * (1 + p / 100)); tlab = (t) => `${t >= base0 ? '+' : ''}${d3.format('.1f')((t / base0 - 1) * 100)}%`; }
      else {
        ticks = d3.scaleLinear().domain([lo, hi]).ticks(6);
        if (LOG) { const lg = d3.scaleLog().domain([lo, hi]); ticks = lg.ticks(8).filter((t, k, a) => a.length <= 9 || k % Math.ceil(a.length / 8) === 0); if (ticks.length < 3) ticks = d3.scaleLinear().domain([lo, hi]).ticks(6); }
        tlab = fmtP;
      }
      ctx.restore();
      ctx.strokeStyle = fgA(0.08); ctx.lineWidth = 1; ctx.fillStyle = fgA(0.7); ctx.textAlign = 'left';
      ticks.forEach((t) => { const yy = Math.round(y(t)) + 0.5; if (yy < TOP || yy > TOP + pH) return; ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(pw, yy); ctx.stroke(); ctx.fillText(tlab(t), pw + 6, yy); });
      if (showVol) {
        ctx.beginPath(); ctx.moveTo(0, vT - 5 + 0.5); ctx.lineTo(W, vT - 5 + 0.5); ctx.strokeStyle = fgA(0.15); ctx.stroke();
        ctx.fillStyle = fgA(0.55); ctx.fillText('出来高', pw + 6, vT + 8);
      }
      // 日付の目盛り(月か年の変わり目)
      const unitKey = (t) => (o.tf === 'd' || o.tf === 'w' ? t.slice(0, 7) : t.slice(0, 4));
      ctx.textAlign = 'center'; let lastX = -99;
      for (let i = Math.max(1, i0); i <= i1; i++) {
        if (unitKey(o.bars[i].time) === unitKey(o.bars[i - 1].time)) continue;
        const xx = x(i); if (xx - lastX < 64 || xx < 20 || xx > pw - 10) continue; lastX = xx;
        ctx.strokeStyle = fgA(0.06); ctx.beginPath(); ctx.moveTo(Math.round(xx) + 0.5, TOP); ctx.lineTo(Math.round(xx) + 0.5, ph); ctx.stroke();
        const t = o.bars[i].time; ctx.fillStyle = fgA(0.7);
        ctx.fillText(o.tf === 'd' || o.tf === 'w' ? (t.slice(5, 7) === '01' ? t.slice(0, 4) + '年' : (+t.slice(5, 7)) + '月') : t.slice(0, 4) + '年', xx, ph + 12);
      }
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, pw, mainB); ctx.clip();
      // シグナルの点灯(足の背景を縦に塗る)
      const bw = Math.max(1, Math.min(14, step * 0.68));
      for (let i = i0; i <= i1; i++) {
        const ids = o.tf === 'd' ? (ev.get(o.bars[i].time) || []).filter((k) => PA.layers[SIDE[sigs[k].side]]) : [];
        const hiV = showVol && PA.layers.vol && vavg[i] && o.bars[i].volume >= 1.5 * vavg[i];
        if (!ids.length && !hiV) continue;
        const ss = sideOf(ids);
        const c = ss.has(1) && ss.has(-1) ? COL.warn : ss.has(1) ? COL.buy : ss.has(-1) ? COL.sell : ss.has(0) ? COL.warn : COL.vol;
        const xx = x(i), w = Math.max(step, 3);
        const g = ctx.createLinearGradient(0, TOP, 0, mainB);
        g.addColorStop(0, c + '00'); g.addColorStop(0.5, c + (ids.length ? '22' : '14')); g.addColorStop(1, c + (ids.length ? '38' : '24'));
        ctx.fillStyle = g; ctx.fillRect(xx - w / 2, TOP, w, mainB - TOP);
      }
      // ベースの帯(調整前の高値=Pivotから安値まで)
      rects.forEach((rc) => {
        const x1 = x(rc.a) - step / 2, x2 = x(rc.b) + step / 2, y1 = y(rc.top), y2 = y(rc.bot);
        if (x2 < 0 || x1 > pw) return;
        ctx.fillStyle = rgbaOf(rc.color, 0.13); ctx.fillRect(x1, Math.min(y1, y2), x2 - x1, Math.abs(y2 - y1));
        ctx.strokeStyle = rgbaOf(rc.color, 0.55); ctx.lineWidth = 1; ctx.strokeRect(x1 + 0.5, Math.min(y1, y2) + 0.5, x2 - x1 - 1, Math.abs(y2 - y1) - 1);
        if (rc.label && x2 - x1 > 40) { ctx.font = '600 10.5px system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'bottom'; ctx.fillStyle = rgbaOf(rc.color, 1); ctx.fillText(rc.label, Math.max(2, x1 + 3), Math.min(y1, y2) - 2); }
      });
      // 移動平均などの線
      mas.forEach((m) => {
        if (m.hidden) return;
        ctx.strokeStyle = m.color; ctx.lineWidth = m.width || 1.6; ctx.lineJoin = 'round'; ctx.setLineDash(m.dash ? [5, 4] : []); ctx.beginPath(); let on = false;
        for (let i = Math.max(0, i0 - 1); i <= Math.min(n - 1, i1 + 1); i++) { const v = m.vals[i]; if (v == null || !isFinite(v) || (LOG && v <= 0)) { on = false; continue; } const xx = x(i), yy = y(v); if (!on) { ctx.moveTo(xx, yy); on = true; } else ctx.lineTo(xx, yy); }
        ctx.stroke(); ctx.setLineDash([]);
      });
      // 株価(ローソク足・平均足・バー・ライン・エリア)
      if (ctype === 'line' || ctype === 'area') {
        ctx.beginPath(); for (let i = i0; i <= i1; i++) { const xx = x(i), yy = y(o.bars[i].close); if (i === i0) ctx.moveTo(xx, yy); else ctx.lineTo(xx, yy); }
        ctx.strokeStyle = '#2962FF'; ctx.lineWidth = 2; ctx.stroke();
        if (ctype === 'area') { ctx.lineTo(x(i1), TOP + pH); ctx.lineTo(x(i0), TOP + pH); ctx.closePath(); const g = ctx.createLinearGradient(0, TOP, 0, TOP + pH); g.addColorStop(0, 'rgba(41,98,255,0.30)'); g.addColorStop(1, 'rgba(41,98,255,0.02)'); ctx.fillStyle = g; ctx.fill(); }
      } else {
        for (let i = i0; i <= i1; i++) {
          const b = dbars[i], up = b.close >= b.open, c = up ? COL.up : COL.dn, xx = x(i);
          ctx.strokeStyle = c; ctx.lineWidth = step > 6 ? 1.4 : 1; ctx.beginPath(); ctx.moveTo(Math.round(xx) + 0.5, y(b.high)); ctx.lineTo(Math.round(xx) + 0.5, y(b.low)); ctx.stroke();
          if (ctype === 'bar') { const t = Math.max(2, bw / 2); ctx.beginPath(); ctx.moveTo(xx - t, y(b.open)); ctx.lineTo(xx, y(b.open)); ctx.moveTo(xx, y(b.close)); ctx.lineTo(xx + t, y(b.close)); ctx.stroke(); continue; }
          const yt = y(Math.max(b.open, b.close)), yb = y(Math.min(b.open, b.close));
          ctx.fillStyle = c; ctx.fillRect(xx - bw / 2, yt, bw, Math.max(1, yb - yt));
        }
      }
      // 出来高(平均の1.5倍以上は濃く、外枠つき)
      if (showVol) {
        for (let i = i0; i <= i1; i++) {
          const b = o.bars[i], up = b.close >= b.open, c = up ? COL.up : COL.dn, xx = x(i), hiV = vavg[i] && b.volume >= 1.5 * vavg[i];
          const yt = vy(b.volume || 0);
          ctx.fillStyle = hiV ? c : c + '55'; ctx.fillRect(xx - bw / 2, yt, bw, vT + vH - yt);
          if (hiV && PA.layers.vol && step > 4) { ctx.strokeStyle = COL.vol; ctx.lineWidth = 1.5; ctx.strokeRect(xx - bw / 2 - 1, yt - 1, bw + 2, vT + vH - yt + 1); }
        }
        ctx.strokeStyle = fgA(0.55); ctx.lineWidth = 1.2; ctx.setLineDash([4, 3]); ctx.beginPath(); let on = false;
        for (let i = i0; i <= i1; i++) { const v = vavg[i]; if (v == null) { on = false; continue; } const xx = x(i), yy = vy(v); if (!on) { ctx.moveTo(xx, yy); on = true; } else ctx.lineTo(xx, yy); }
        ctx.stroke(); ctx.setLineDash([]);
      }
      // シグナルの印(買い方向は足の下に▲、売り方向は足の上に▼、注意は足の上に●)。拡大していれば名前も
      const showLab = step >= 9;
      const labR = {1: -1e9, '-1': -1e9, 0: -1e9};   // 名前が隣と重なるときは出さない(触れた足は必ず出す)
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '600 10.5px system-ui, sans-serif';
      for (let i = i0; i <= i1; i++) {
        const ids = (ev.get(o.bars[i].time) || []).filter((k) => PA.layers[SIDE[sigs[k].side]]); if (!ids.length) continue;
        const b = dbars[i], xx = x(i), sz = Math.max(5, Math.min(8, step * 0.5));
        const grp = (side) => ids.filter((k) => sigs[k].side === side);
        const draw1 = (list, side) => {
          if (!list.length) return;
          const below = side > 0, c = COL[SIDE[side]];
          let yy = below ? y(b.low) + 8 + sz : y(b.high) - 8 - sz;
          if (side === 0 && grp(-1).length) yy -= 2 * sz + 6;
          ctx.fillStyle = c; ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 1.2; ctx.beginPath();
          if (side > 0) { ctx.moveTo(xx, yy - sz); ctx.lineTo(xx + sz, yy + sz * 0.8); ctx.lineTo(xx - sz, yy + sz * 0.8); }
          else if (side < 0) { ctx.moveTo(xx, yy + sz); ctx.lineTo(xx + sz, yy - sz * 0.8); ctx.lineTo(xx - sz, yy - sz * 0.8); }
          else ctx.arc(xx, yy, sz * 0.8, 0, Math.PI * 2);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          if (list.length > 1 && step > 7) { ctx.fillStyle = '#fff'; ctx.font = '700 8px system-ui'; ctx.fillText(String(list.length), xx, yy + (side > 0 ? 2 : side < 0 ? -2 : 0)); ctx.font = '600 10.5px system-ui, sans-serif'; }
          if (showLab || i === st.hover) {
            const t = list.map((k) => SHORT[sigs[k].id]).join('・'), tw = ctx.measureText(t).width;
            if (i === st.hover || xx - tw / 2 > labR[side] + 6) {
              labR[side] = xx + tw / 2;
              ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.fillRect(xx - tw / 2 - 2, (below ? yy + sz + 9 : yy - sz - 8) - 7, tw + 4, 14);
              ctx.fillStyle = c; ctx.fillText(t, xx, below ? yy + sz + 9 : yy - sz - 8);
            }
          }
        };
        draw1(grp(1), 1); draw1(grp(-1), -1); draw1(grp(0), 0);
      }
      // ベースなどの印(▲は足の下、▼と●は足の上)
      marks.forEach((m) => {
        if (m.i < i0 || m.i > i1) return;
        const b = dbars[m.i], xx = x(m.i), sz = 6;
        const yy = m.below ? y(b.low) + 10 + sz : y(b.high) - 10 - sz;
        ctx.fillStyle = m.color; ctx.beginPath();
        if (m.shape === 'circle') ctx.arc(xx, yy, sz * 0.8, 0, Math.PI * 2);
        else if (m.below) { ctx.moveTo(xx, yy - sz); ctx.lineTo(xx + sz, yy + sz * 0.8); ctx.lineTo(xx - sz, yy + sz * 0.8); }
        else { ctx.moveTo(xx, yy + sz); ctx.lineTo(xx + sz, yy - sz * 0.8); ctx.lineTo(xx - sz, yy - sz * 0.8); }
        ctx.closePath(); ctx.fill();
        if (m.text) label1(m.text, xx, m.below ? yy + sz + 10 : yy - sz - 10, m.color);
      });
      ctx.restore();
      // 横線(Pivot・損切りなど)。線の名前は右の目盛りに
      ctx.font = '600 10.5px system-ui, sans-serif'; ctx.textBaseline = 'middle';
      hlines.forEach((h) => {
        const yy = Math.round(y(h.price)) + 0.5; if (yy < TOP || yy > TOP + pH) return;
        ctx.strokeStyle = h.color; ctx.lineWidth = 1.2; ctx.setLineDash([6, 4]); ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(pw, yy); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = h.color; ctx.fillRect(pw, yy - 9, AX, 18); ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.fillText(fmtP(h.price), pw + 5, yy);
        if (h.label) { ctx.textAlign = 'right'; const w = ctx.measureText(h.label).width + 8; ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fillRect(pw - w - 4, yy - 16, w, 13); ctx.fillStyle = h.color; ctx.fillText(h.label, pw - 8, yy - 9.5); }
      });
      // 最新値
      ctx.textAlign = 'left';
      const last = o.bars[Math.min(n - 1, i1)];
      const ly = y(last.close);
      if (ly >= TOP && ly <= TOP + pH) { ctx.fillStyle = last.close >= last.open ? COL.up : COL.dn; ctx.fillRect(pw, ly - 9, AX, 18); ctx.fillStyle = '#fff'; ctx.fillText(PCT ? tlab(last.close) : fmtP(last.close), pw + 5, ly); }
      // 下の段(RSI・MACD・ストキャス・ATR・RSライン)
      panes.forEach((pn, k) => {
        const pT = mainB + GAP + k * (PNH + GAP), pB = pT + PNH;
        let a = Infinity, z = -Infinity;
        const vis = (arr) => { for (let i = i0; i <= i1; i++) { const v = arr[i]; if (v != null && isFinite(v)) { a = Math.min(a, v); z = Math.max(z, v); } } };
        (pn.lines || []).forEach((l) => vis(l.vals)); if (pn.hist) vis(pn.hist);
        if (pn.range) { a = Math.min(a, pn.range[0]); z = Math.max(z, pn.range[1]); }
        if (!isFinite(a)) return;
        if (pn.hist) { a = Math.min(a, 0); z = Math.max(z, 0); }
        const pd = (z - a) * 0.08 || Math.abs(z) * 0.05 || 1; a -= pd; z += pd;
        const py = (v) => pT + (z - v) / (z - a) * PNH;
        ctx.strokeStyle = fgA(0.15); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, pT - GAP / 2 + 0.5); ctx.lineTo(W, pT - GAP / 2 + 0.5); ctx.stroke();
        const dg = pn.digits != null ? pn.digits : 2;
        ctx.fillStyle = fgA(0.7); ctx.textAlign = 'left'; ctx.font = '11px system-ui, sans-serif';
        (pn.levels && pn.levels.length ? pn.levels : d3.ticks(a, z, 3)).forEach((t) => { const yy = Math.round(py(t)) + 0.5; if (yy < pT || yy > pB) return; ctx.strokeStyle = fgA(pn.levels ? 0.3 : 0.08); ctx.setLineDash(pn.levels ? [4, 3] : []); ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(pw, yy); ctx.stroke(); ctx.setLineDash([]); ctx.fillText(d3.format(`.${dg}f`)(t), pw + 6, yy); });
        ctx.save(); ctx.beginPath(); ctx.rect(0, pT, pw, PNH); ctx.clip();
        if (pn.hist) for (let i = i0; i <= i1; i++) { const v = pn.hist[i]; if (v == null) continue; const y0 = py(0), y1 = py(v); ctx.fillStyle = v >= 0 ? 'rgba(15,159,110,.55)' : 'rgba(229,72,77,.55)'; ctx.fillRect(x(i) - bw / 2, Math.min(y0, y1), bw, Math.max(1, Math.abs(y1 - y0))); }
        (pn.lines || []).forEach((l) => {
          ctx.strokeStyle = l.color; ctx.lineWidth = l.width || 1.5; ctx.setLineDash(l.dash ? [4, 3] : []); ctx.beginPath(); let on = false;
          for (let i = Math.max(0, i0 - 1); i <= Math.min(n - 1, i1 + 1); i++) { const v = l.vals[i]; if (v == null || !isFinite(v)) { on = false; continue; } const xx = x(i), yy = py(v); if (!on) { ctx.moveTo(xx, yy); on = true; } else ctx.lineTo(xx, yy); }
          ctx.stroke(); ctx.setLineDash([]);
        });
        ctx.restore();
        ctx.font = '600 11px system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillStyle = fgA(0.75); ctx.fillText(pn.name, 6, pT + 2); ctx.textBaseline = 'middle';
      });
      // 十字線と吹き出し
      if (st.hover >= i0 && st.hover <= i1 && o.bars[st.hover]) {
        const i = st.hover, b = o.bars[i], xx = x(i);
        ctx.strokeStyle = fgA(0.45); ctx.lineWidth = 1; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(Math.round(xx) + 0.5, TOP); ctx.lineTo(Math.round(xx) + 0.5, ph); ctx.stroke();
        if (st.hy != null && st.hy < TOP + pH) { ctx.beginPath(); ctx.moveTo(0, st.hy + 0.5); ctx.lineTo(pw, st.hy + 0.5); ctx.stroke(); const pv = fi(fhi - (st.hy - TOP) / pH * (fhi - flo)); ctx.setLineDash([]); ctx.fillStyle = fgA(0.85); ctx.fillRect(pw, st.hy - 9, AX, 18); ctx.fillStyle = getComputedStyle(document.body).backgroundColor || '#fff'; ctx.textAlign = 'left'; ctx.fillText(PCT ? tlab(pv) : fmtP(pv), pw + 5, st.hy); }
        ctx.setLineDash([]);
        const pc = i ? o.bars[i - 1].close : null, chg = pc ? (b.close / pc - 1) * 100 : null;
        const ids = ev.get(b.time) || [];
        tip.replaceChildren();
        tip.append(mk('b', null, o.tf === 'd' || o.tf === 'w' ? b.time : b.time.slice(0, 7)));
        const row = (k, v, c, col) => { const d = mk('div'); const s = mk('span', null, k); if (col) s.style.color = col; d.append(s, mk('em', c || null, v)); tip.append(d); };
        row('始値', fmtP(b.open)); row('高値', fmtP(b.high)); row('安値', fmtP(b.low)); row('終値', fmtP(b.close));
        if (chg != null) row('前の足比', `${chg >= 0 ? '+' : ''}${chg.toFixed(2)}%`, chg >= 0 ? 'pos' : 'neg');
        if (showVol) row('出来高', fmtV(b.volume || 0) + (vavg[i] ? `(平均の${(b.volume / vavg[i]).toFixed(1)}倍)` : ''), vavg[i] && b.volume >= 1.5 * vavg[i] ? 'hot' : null);
        if (W >= 520) {
          mas.forEach((m) => { if (!m.hidden && !m.noTip && m.vals[i] != null) row(m.name, fmtP(m.vals[i]), null, m.color); });
          panes.forEach((pn) => (pn.lines || []).forEach((l) => { const v = l.vals[i]; if (v != null && isFinite(v)) row(l.name || pn.name, d3.format(`.${pn.digits != null ? pn.digits : 2}f`)(v), null, l.color); }));
        }
        if (ids.length) { const s = mk('div', 'tsig'); ids.forEach((k) => s.append(badge({sigs}, k))); tip.append(s); }
        tip.hidden = false;
        tip.style.left = (xx > pw / 2 ? 8 : pw - tip.offsetWidth - 8) + 'px';
      } else tip.hidden = true;
      if (o.onView) o.onView([st.s, st.e]);
    }
    let raf = 0; const req = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; draw(); }); };
    const idxAt = (px) => { const pw = W - AX; return Math.round(st.s + px / (pw / (st.e - st.s)) - 0.5); };
    const zoom = (f, cx) => { const pw = W - AX; const at = st.s + (cx == null ? pw / 2 : cx) / pw * (st.e - st.s); st.s = at - (at - st.s) * f; st.e = at + (st.e - at) * f; clamp(); req(); };
    const goHome = () => { st.s = home ? home[0] : 0; st.e = home ? home[1] : n; req(); };
    const fitAll = () => { st.s = -1; st.e = n + 3; clamp(); req(); };
    if (o.scale == null) {
      const lb = mk('button', 'palog'); lb.type = 'button';
      const markLog = () => { lb.textContent = isLog() ? '対数' : '普通'; lb.title = '価格の目盛り(押すと対数と普通を切り替え)'; lb.setAttribute('aria-pressed', String(isLog())); };
      lb.addEventListener('click', () => { PA.log = !isLog(); markLog(); req(); }); markLog(); zb.append(lb);
    }
    zbtn('−', '縮小', () => zoom(1.4)); zbtn('＋', '拡大', () => zoom(1 / 1.4)); zbtn('全体', '全期間を表示', fitAll); zbtn('直近', '直近に戻す', goHome);
    const pts = new Map(); let drag = null, pinch = null;
    cv.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') { st.hover = e.offsetX < W - AX ? idxAt(e.offsetX) : -1; st.hy = e.offsetY; req(); } cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, e.offsetX); if (pts.size === 1) drag = {x: e.offsetX, s: st.s, e: st.e}; else if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = {d: Math.abs(a - b) || 1, s: st.s, e: st.e, c: (a + b) / 2}; drag = null; } });
    cv.addEventListener('pointermove', (e) => {
      if (pts.has(e.pointerId)) pts.set(e.pointerId, e.offsetX);
      if (pinch && pts.size === 2) { const [a, b] = [...pts.values()]; const f = pinch.d / (Math.abs(a - b) || 1); const pw = W - AX; const at = pinch.s + pinch.c / pw * (pinch.e - pinch.s); st.s = at - (at - pinch.s) * f; st.e = at + (pinch.e - at) * f; clamp(); req(); return; }
      if (drag && Math.abs(e.offsetX - drag.x) > 3) { const pw = W - AX; const d = (e.offsetX - drag.x) / (pw / (drag.e - drag.s)); st.s = drag.s - d; st.e = drag.e - d; clamp(); st.hover = -1; req(); return; }
      st.hover = e.offsetX < W - AX ? idxAt(e.offsetX) : -1; st.hy = e.offsetY; req();
    });
    const up = (e) => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; if (!pts.size) drag = null; };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { st.hover = -1; req(); } });
    cv.addEventListener('wheel', (e) => { e.preventDefault(); if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { const pw = W - AX; const d = e.deltaX / (pw / (st.e - st.s)); st.s += d; st.e += d; clamp(); req(); } else zoom(e.deltaY > 0 ? 1.12 : 1 / 1.12, e.offsetX); }, {passive: false});
    cv.addEventListener('dblclick', goHome);
    const ro = new ResizeObserver(req); ro.observe(box);
    draw();
    return {redraw: req, fit: fitAll, home: goHome, remove: () => { ro.disconnect(); box.replaceChildren(); }};
  }

  function chart(box, r, p, legend) {
    if (PA.chart) { try { PA.chart.remove(); } catch (e) { /* 消えている */ } PA.chart = null; }
    box.replaceChildren(); legend.replaceChildren();
    const cfg = TF[PA.tf];
    const all = barsFor(r.t, PA.tf, p.base_date);
    if (all == null) { box.append(mk('p', 'muted', '価格データを読み込み中…')); return; }
    if (!all.length) { box.append(mk('p', 'muted', '価格データがありません')); return; }
    const closes = all.map((b) => b.close);
    const mas = cfg.ma.map(([n, col]) => ({id: PA.tf + n, name: `${n}${cfg.unit}線`, color: col, width: n >= 150 ? 2.6 : n >= 30 ? 2.2 : 1.8, vals: sma(closes, n), hidden: PA.hide.has(PA.tf + n)}));
    const vols = all.map((b) => b.volume || 0), vN = sma(vols, cfg.vol), vavg = vN.map((v, i) => (i ? vN[i - 1] : null));
    // シグナル:日足はそのまま、週足・月足・四半期足は期間の中の日足のシグナルをまとめる
    const keyOf = PA.tf === 'd' ? (t) => t : PA.tf === 'w' ? (t) => weekKey(t) : PA.tf === 'm' ? (t) => t.slice(0, 7) : (t) => qOf(t);
    const at = new Map(all.map((b) => [keyOf(b.time), b.time]));
    const ev = new Map();
    evList(r).forEach(([d, si]) => { const t = at.get(keyOf(d)); if (!t) return; if (!ev.has(t)) ev.set(t, []); ev.get(t).push(si); });
    if (PA.tf !== 'd') {
      // 週足より長い足は、期間の中で買い方向か売り方向のシグナルが2回以上多かったときだけ印を出す
      for (const [t, ids] of [...ev]) {
        const nb = ids.filter((k) => p.sigs[k].side > 0).length, ns = ids.filter((k) => p.sigs[k].side < 0).length;
        const keep = nb - ns >= 2 ? ids.filter((k) => p.sigs[k].side > 0) : ns - nb >= 2 ? ids.filter((k) => p.sigs[k].side < 0) : [];
        if (keep.length) ev.set(t, keep); else ev.delete(t);
      }
    }
    const fit = Math.max(40, Math.round((box.getBoundingClientRect().width || 700) / 6.5));
    const view = PA.tf === 'd' ? [Math.max(-1, all.length - Math.min(130, fit)), all.length + 3] : PA.tf === 'w' ? [Math.max(-1, all.length - Math.min(90, fit)), all.length + 2] : [Math.max(-1, all.length - Math.max(fit, 40)), all.length + 2];
    const ch = paChart(box, {bars: all, mas, vavg, unit: cfg.unit, tf: PA.tf, sigs: p.sigs, ev, view});
    PA.chart = ch;
    // 凡例:線の表示切り替えと、点灯の種類の切り替え
    mas.forEach((m) => {
      const btn = mk('button', 'pama'); btn.type = 'button'; const i = mk('i'); i.style.background = m.color; i.style.height = Math.round(m.width) + 'px'; btn.append(i, m.name);
      btn.setAttribute('aria-pressed', String(!m.hidden));
      btn.addEventListener('click', () => { m.hidden = !m.hidden; if (m.hidden) PA.hide.add(m.id); else PA.hide.delete(m.id); btn.setAttribute('aria-pressed', String(!m.hidden)); ch.redraw(); });
      legend.append(btn);
    });
    const sep = mk('span', 'pasep2'); legend.append(sep);
    [['buy', '▲ 買い方向', COL.buy], ['sell', '▼ 売り方向', COL.sell], ['warn', '● 注意', COL.warn], ['vol', `■ 出来高急増(前${cfg.vol}${cfg.unit}平均の1.5倍以上)`, COL.vol]].forEach(([k, lab, c]) => {
      const b = mk('button', 'pama'); b.type = 'button'; b.textContent = lab; b.style.color = c; b.setAttribute('aria-pressed', String(PA.layers[k]));
      b.addEventListener('click', () => { PA.layers[k] = !PA.layers[k]; b.setAttribute('aria-pressed', String(PA.layers[k])); ch.redraw(); });
      legend.append(b);
    });
    legend.append(mk('span', 'pahelp', PA.tf === 'd' ? 'ドラッグで移動、ホイールかピンチで拡大・縮小、ダブルクリックで直近に戻ります。拡大するとシグナルの名前が出ます。'
      : `${all[0].time.slice(0, 7)} 〜 ${all[all.length - 1].time.slice(0, 7)}、${all.length}本。▲▼は、期間の中で買い方向か売り方向の日足のシグナルが2回以上多かった足(日足があるのは直近約2年)。数字はその回数。`));
  }
  // 銘柄分析のチャートから使う:チャート本体と、その銘柄・足のシグナル
  window.PAX = {
    chart: paChart, COL, layers: PA.layers,
    sigFor(t, tf, bs) {
      const p = P(); if (!p || !bs || !bs.length) return null;
      const r = p.rows.find((x) => x.t === t) || clientRow(t, p);
      if (!r || r.loading) return {sigs: p.sigs, ev: new Map(), loading: !!(r && r.loading)};
      const keyOf = tf === 'd' ? (x) => x : tf === 'w' ? (x) => weekKey(x) : tf === 'm' ? (x) => x.slice(0, 7) : (x) => qOf(x);
      const at = new Map(bs.map((b) => [keyOf(b.time), b.time]));
      const ev = new Map();
      evList(r).forEach(([d, si]) => { if (!d) return; const tm = at.get(keyOf(d)); if (!tm) return; if (!ev.has(tm)) ev.set(tm, []); ev.get(tm).push(si); });
      if (tf !== 'd') {
        for (const [tm, ids] of [...ev]) {
          const nb = ids.filter((k) => p.sigs[k].side > 0).length, ns = ids.filter((k) => p.sigs[k].side < 0).length;
          const keep = nb - ns >= 2 ? ids.filter((k) => p.sigs[k].side > 0) : ns - nb >= 2 ? ids.filter((k) => p.sigs[k].side < 0) : [];
          if (keep.length) ev.set(tm, keep); else ev.delete(tm);
        }
      }
      return {sigs: p.sigs, ev, row: r};
    },
  };
  const drawChart = () => { const w = document.querySelector('#pa .pachart'); const p = P(); if (!w || !p) return; const r = rowOf(p, PA.t); if (!r || r.loading) return;
    w.querySelectorAll('.patf button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === PA.tf)));
    PA.moWait = false; chart(w.querySelector('.pabox'), r, p, w.querySelector('.palegend')); };
  // 検索した銘柄の日足や、銘柄一覧を読み終えたら描き直す
  dash.onData(() => { const t = curT(); const p = P(); if (t && p && !PAC.has(t) && !p.rows.some((x) => x.t === t) && pxStatus(t) === 'ok') { dash.draw('padetail'); dash.draw('tvchart'); } });
  // 月足ファイルを読み終えたら、月足・四半期足を描き直す
  dash.onData(() => { if (PA.moWait && (PA.tf === 'm' || PA.tf === 'q') && PA.t && moStatus(PA.t) !== 'loading') requestAnimationFrame(drawChart); });

  // 銘柄分析ページへの入口。決算のまとめがある銘柄(先導株)は「決算・見通し」の欄へ、ほかはチャートの先頭へ開く
  function fillRsLink(h) {
    const t = h.dataset.t, d = dash.data('rsch');
    h.replaceChildren();
    if (typeof window.showCompany !== 'function') return;
    const has = d.status === 'ok' && d.data.some((x) => x.t === t);
    const a = mk('button', 'rsbtn', has ? '銘柄分析で決算・見通しを見る →' : '銘柄分析で開く(チャート・財務・ニュース)→'); a.type = 'button';
    a.addEventListener('click', () => (has || typeof openChart !== 'function' ? window.showCompany(t) : openChart(t))); h.append(a);
  }
  dash.onData(() => document.querySelectorAll('#pa .parsl').forEach(fillRsLink));
  dash.draw('padetail', (el) => {
    const p = P();
    if (!p) { el.replaceChildren(mk('p', 'muted', status() === 'error' ? 'データを読み込めませんでした' : '読み込み中…')); return; }
    const t = curT();
    const r = t ? rowOf(p, t) : null;
    if (!r) { el.replaceChildren(mk('p', 'muted', t ? `${t.replace(/^\^/, '')} は値動きと出来高の判定ができません(日足がないなど)` : '上のチャートで銘柄を選んでください')); return; }
    if (r.loading) { el.replaceChildren(mk('p', 'muted', `${r.t} の日足を読み込み中…`)); return; }
    el.replaceChildren();
    const today = mk('div', 'palegend'); today.append(mk('span', null, `${r.t.replace(/^\^/, '')} ・ ${p.base_date} のシグナル:`));
    if (r.today.length) r.today.forEach((i) => today.append(badge(p, i))); else today.append(mk('span', null, 'なし'));
    el.append(today);
    el.append(mk('p', 'panote', r.note));
    if (r.client) el.append(mk('p', 'pacap', 'この銘柄は毎日の判定の対象外なので、サイトの日足(約300日)からブラウザで同じ条件を計算しています。'));
    const k = mk('div', 'pakpi');
    const kpi = (lab, val, sub) => { const d = mk('div'); d.append(mk('span', null, lab), mk('b', null, val)); if (sub) d.append(mk('small', null, sub)); k.append(d); };
    kpi('前日比', sgn(r.chg), `終値 ${r.close}`);
    kpi('出来高', `${n1(r.vr)}倍`, '50日平均との比');
    kpi('値幅(高値−安値)', `${n1(r.rr)}倍`, '20日平均との比');
    kpi('引けの位置', r.clv == null ? '—' : `${Math.round(r.clv * 100)}%`, '0%=安値引け、100%=高値引け');
    kpi('上げ下げ出来高比', n2(r.ud), '50日。1より大きいと上げの日の出来高が多い');
    kpi('トレンド', r.trend, '50日線の位置と向き');
    el.append(k);
    // 直近20営業日のシグナル
    const pdates = (dash.data('summary').data[0] || {}).price_dates || [];
    const since = pdates.filter((d) => d <= p.base_date).slice(-40)[0] || '';
    const ev = evList(r).filter((e) => e[0] >= since).sort((a, b) => (a[0] < b[0] ? 1 : a[0] > b[0] ? -1 : 0));
    if (ev.length) {
      el.append(mk('h4', 'mh3', 'このところのシグナル(直近40営業日、新しい順に20件まで)'));
      const w = mk('div', 'pawrap'); const t = mk('table', 'patab');
      const hr = mk('tr'); ['日付', 'シグナル', '考え方', '条件'].forEach((h) => hr.append(mk('th', null, h))); t.append(hr);
      ev.slice(0, 20).forEach(([d, si]) => { const s = p.sigs[si]; const tr = mk('tr'); const td = mk('td'); td.append(badge(p, si)); const c3 = mk('td', null, s.school); c3.dataset.l = '考え方'; tr.append(mk('td', 'num', d), td, c3, mk('td', 'rule', s.rule)); t.append(tr); });
      w.append(t); el.append(w);
    }
  });

  // シグナルの一覧(条件と、過去の値動き)
  dash.draw('palearn', (el) => {
    el.replaceChildren();
    const p = P(); if (!p) { el.textContent = '読み込み中…'; return; }
    const bt = p.bt;
    const w = mk('div', 'pawrap'); const t = mk('table', 'patab');
    const hr = mk('tr'); ['シグナル', '考え方', '条件', '20日後の平均', '上がった割合', '回数'].forEach((h) => hr.append(mk('th', null, h))); t.append(hr);
    const base = bt && bt.base ? bt.base.all_20 : null;
    p.sigs.forEach((s, i) => {
      const tr = mk('tr'); const td = mk('td'); td.append(badge(p, i));
      const x = s.bt ? s.bt.all_20 : null;
      const d = x && base && x.avg != null ? x.avg - base.avg : null;
      const a = mk('td', 'num ' + (d == null ? '' : d >= 0.3 ? 'pos' : d <= -0.3 ? 'neg' : ''), x && x.avg != null ? sgn(x.avg) : '—');
      const c2 = mk('td', null, s.school), c5 = mk('td', 'num', x && x.win != null ? `${n1(x.win)}%` : '—'), c6 = mk('td', 'num', x ? d3.format(',')(x.n) : '—');
      c2.dataset.l = '考え方'; a.dataset.l = '20日後の平均'; c5.dataset.l = '上がった割合'; c6.dataset.l = '回数';
      tr.append(td, c2, mk('td', 'rule', s.rule), a, c5, c6);
      t.append(tr);
    });
    w.append(t); el.append(w);
    if (bt && base) {
      el.append(mk('p', 'pacap', `過去の値動き:全上場銘柄 ${d3.format(',')(bt.universe)} 社の日足(主に ${bt.period[0]} 〜 ${bt.period[1]})で、シグナルが出た日の終値から20営業日後までの騰落率。比べる基準はすべての日の平均 ${sgn(base.avg)}、上がった割合 ${n1(base.win)}%。終値5ドル以上、売買代金が50日平均で500万ドル以上の日だけ。上場廃止の銘柄は入っていないので目安です。基準より0.3ポイント以上高いものを緑、低いものを赤にしています。ディストリビューション日は指数用なので集計していません。`));
      el.append(mk('p', 'pacap', '読み方:どのシグナルも、1日だけでは基準との差が小さく、それだけで売買を決められるほどの力はありません。はっきり差が出たのは「伸び切りでの大陽線」(その後に下がりやすい)と、上昇トレンド中に出た「値幅は大きいのに出来高が少ない」日(その後が弱め)くらいです。売り方向のシグナルの後でも平均では上がっており、1回の大商いの下落で慌てて売る理由にはなりません。複数のシグナルが同じ向きにそろうか、何日も続くかで見てください。'));
    }
  });

  const markSeg = () => {
    document.querySelectorAll('#pa-lv button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === PA.lvl)));
    document.querySelectorAll('#pa-sort button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === PA.sort)));
  };
  document.addEventListener('DOMContentLoaded', () => {
    markSeg();
    const lv = document.querySelector('#pa-lv'); if (lv) lv.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; PA.lvl = b.dataset.v; markSeg(); redraw(); });
    const so = document.querySelector('#pa-sort'); if (so) so.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; PA.sort = b.dataset.v; markSeg(); dash.draw('palist'); });
    const q = document.querySelector('#pa-q'); if (q) q.addEventListener('input', () => { dash.draw('palist'); dash.draw('pacount'); dash.draw('padetail'); });
  });
})();

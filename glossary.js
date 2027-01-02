// 学ぶページの「用語チャット」(2026-12-29 ユーザーの依頼)。page.html の本体と methods.js のあとに読む(ROUTE・go を使う)。
// 中身は glossary.json(make_glossary.py が glossary_terms.py と glossary_charts.py から作る)。外部のAIは使わず、用意した用語から答える。
(() => {
  const VER = '8b7c1c7738';
  const G = {data: null, loading: false, byId: {}, items: []};
  const SEC = `
  <section id="learn-chat" data-page="learn">
    <h2>用語チャット</h2>
    <p class="lead">分からない言葉を入れると、意味・具体例・このサイトでの使われ方を答えます。チャートの形の言葉は、実際の銘柄の過去のチャートに書き込んで説明します。</p>
    <div class="gchat">
      <div class="gclog" id="gc-log" aria-live="polite"></div>
      <form class="gcform" id="gc-form" autocomplete="off">
        <input class="search" id="gc-q" type="search" placeholder="例:FTDとは? ピボット 売り抜け日とフォロースルーデイの違い" aria-label="知りたい言葉">
        <button type="submit" class="btn gcsend">聞く</button>
      </form>
      <div class="gcsug" id="gc-sug"></div>
    </div>
    <p class="muted">答えは、このサイトで用意した約100語の用語集からだけ出します(AIが文章を作るのではありません)。数字や日付は、IBD・CBOE・CFTC・FRB・BLSなどの公表資料や当時の報道と照らし合わせ、チャートはYahoo Financeの日足から計算しています。投資の助言ではありません。</p>
  </section>`;

  // ---------- 文字のゆれをそろえる ----------
  const kata = (s) => s.replace(/[\u3041-\u3096]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x60));
  const norm = (s) => kata(String(s || '').normalize('NFKC').toLowerCase())
    .replace(/[\s・、。,.!?!?「」『』()()\-ー〜~:]/g, '')
    .replace(/(とはなんですか|とはなに|ってなに|ってなんですか|とは|って何|ってなん|の意味|意味|について|おしえて|教えて|をしりたい|を知りたい|ですか|なに|何)$/g, '');
  const bigr = (s) => { const o = new Set(); for (let i = 0; i < s.length - 1; i++) o.add(s.slice(i, i + 2)); if (s.length === 1) o.add(s); return o; };
  const dice = (a, b) => { if (!a.size || !b.size) return 0; let n = 0; a.forEach((x) => { if (b.has(x)) n++; }); return 2 * n / (a.size + b.size); };

  function index(data) {
    G.data = data; G.items = data.terms;
    G.items.forEach((t) => {
      G.byId[t.id] = t;
      t._keys = [t.t, ...(t.a || [])].map(norm).filter(Boolean);
      // 見出しの括弧の中も別名として使う(例:ギャップアップ(窓開け))
      const m = String(t.t).match(/^(.+?)[((](.+)[))]$/); if (m) t._keys.push(norm(m[1]), norm(m[2]));
      t._bi = t._keys.map(bigr);
      t._text = norm([t.s, t.b, t.ex, t.site].join(' '));
    });
    G.charts = Object.fromEntries((data.charts || []).map((c) => [c.id, c]));
  }

  function score(q) {
    const qn = norm(q); if (!qn) return [];
    const qb = bigr(qn);
    const out = [];
    G.items.forEach((t) => {
      let s = 0;
      t._keys.forEach((k, i) => {
        if (!k) return;
        if (k === qn) s = Math.max(s, 100);
        else if (qn.includes(k) && k.length >= 2) s = Math.max(s, 70 + Math.min(20, k.length));
        else if (k.includes(qn) && qn.length >= 2) s = Math.max(s, 55 + Math.min(10, qn.length));
        else s = Math.max(s, dice(qb, t._bi[i]) * 60);
      });
      if (s < 30 && qn.length >= 2 && t._text.includes(qn)) s = 30;
      if (s >= 24) out.push({t, s});
    });
    return out.sort((a, b) => b.s - a.s);
  }

  // 「AとBの違い」「A vs B」
  function compare(q) {
    const m = String(q).normalize('NFKC').match(/^(.+?)(?:と|vs\.?|VS|対|&)(.+?)(?:の)?(?:違い|ちがい|差|比較)?[??]*$/);
    if (!m || !/(違い|ちがい|差|比較|vs|VS|対)/.test(q)) return null;
    const a = score(m[1])[0], b = score(m[2])[0];
    if (a && b && a.t.id !== b.t.id && a.s >= 55 && b.s >= 55) return [a.t, b.t];
    return null;
  }

  // ---------- 表示 ----------
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const log = () => document.querySelector('#gc-log');
  function scrollTo(node) { const lg = log(); if (!lg || !node) return; lg.scrollTop = node.offsetTop - lg.offsetTop - 8; }
  function say(who, node) {
    const lg = log(); const row = el('div', 'gcmsg ' + who); row.append(node); lg.append(row);
    if (who === 'bot') scrollTo(row); else lg.scrollTop = lg.scrollHeight;
    return row;
  }
  function chip(label, fn, cls) { const b = el('button', 'chip' + (cls ? ' ' + cls : ''), label); b.type = 'button'; b.addEventListener('click', fn); return b; }
  const ask = (q) => { const i = document.querySelector('#gc-q'); if (i) i.value = ''; answer(q); };

  function termCard(t, compact) {
    const c = el('div', 'gcans');
    const h = el('div', 'gchead'); h.append(el('b', 'gcterm', t.t), el('span', 'tag m', t.cat)); c.append(h);
    c.append(el('p', 'gcshort', t.s));
    if (t.b) c.append(el('p', 'gcbody', t.b));
    if (t.calc && t.calc.length) {
      const k = el('div', 'gccalc'); k.append(el('span', 'gclab', '計算の流れ'));
      const ol = el('ol'); t.calc.forEach((x) => ol.append(el('li', null, x))); k.append(ol); c.append(k);
    }
    if (t.ex && t.ex !== '—') { const ex = el('div', 'gcex'); ex.append(el('span', 'gclab', '具体例'), el('p', null, t.ex)); c.append(ex); }
    if (!compact && t.ch && G.charts[t.ch]) c.append(chartBox(G.charts[t.ch]));
    if (t.site && t.site !== '—') { const s = el('div', 'gcsite'); s.append(el('span', 'gclab', 'このサイトでは'), el('p', null, t.site)); c.append(s); }
    const foot = el('div', 'gcfoot');
    if (t.go && window.PAGES_OK !== false) foot.append(chip(pageName(t.go) + 'を開く', () => { try { go(t.go); } catch (e) {} }, 'gcgo'));
    if (compact && t.ch) foot.append(chip('くわしく(チャートつき)', () => answer(t.t)));
    if (t.rel && t.rel.length) {
      const r = el('div', 'gcrel'); r.append(el('span', 'gclab', '関連'));
      t.rel.map((id) => G.byId[id]).filter(Boolean).forEach((x) => r.append(chip(x.t, () => ask(x.t))));
      foot.append(r);
    }
    c.append(foot);
    if (t.src && t.src.length && t.src[0] !== '—') c.append(el('p', 'gcsrc', '確認した資料:' + t.src.filter((x) => x !== '—').join(' / ')));
    return c;
  }
  const PN = {home: 'ホーム', market: '市場', sectors: 'セクター・テーマ', macro: '金利・経済指標', methods: '手法別スクリーニング', chart: '銘柄分析', learn: '学ぶ', msum: 'マーケットサマリー', commod: 'コモディティ'};
  const pageName = (p) => PN[p] || p;

  function answer(q) {
    q = String(q || '').trim(); if (!q) return;
    say('me', el('div', 'gcbubble', q));
    if (!G.data) { say('bot', el('div', 'gcbubble', '用語集を読み込んでいます。少し待ってからもう一度どうぞ。')); load(); return; }
    const qn = norm(q);
    if (/^(一覧|用語一覧|全部|すべて|なにがある|何がある|help|ヘルプ|使い方)/.test(qn) || /^(一覧|用語一覧)/.test(q)) { say('bot', catList()); return; }
    const cat = G.data.cats.find((c) => norm(c) === qn);
    if (cat) { say('bot', catTerms(cat)); return; }
    const cmp = compare(q);
    if (cmp) {
      const box = el('div', 'gccmp'); box.append(el('p', 'gcnote', `「${cmp[0].t}」と「${cmp[1].t}」を並べます。`));
      const two = el('div', 'gctwo'); cmp.forEach((t) => two.append(termCard(t, true))); box.append(two);
      say('bot', box); return;
    }
    const hits = score(q);
    if (!hits.length || hits[0].s < 40) {
      const b = el('div', 'gcbubble');
      b.append(el('p', null, `「${q}」は、まだこの用語集にありません。`));
      if (hits.length) { b.append(el('p', 'gcnote', '近い言葉:')); const r = el('div', 'gcrel'); hits.slice(0, 5).forEach((h) => r.append(chip(h.t.t, () => ask(h.t.t)))); b.append(r); }
      const r2 = el('div', 'gcrel'); r2.append(el('span', 'gclab', '分類から探す')); G.data.cats.forEach((c) => r2.append(chip(c, () => ask(c)))); b.append(r2);
      say('bot', b); return;
    }
    const top = hits[0].t;
    const node = termCard(top);
    const others = hits.slice(1).filter((h) => h.s >= Math.max(55, hits[0].s - 25)).slice(0, 4);
    if (others.length) { const r = el('div', 'gcrel gcalt'); r.append(el('span', 'gclab', 'ほかの候補')); others.forEach((h) => r.append(chip(h.t.t, () => ask(h.t.t)))); node.append(r); }
    say('bot', node);
  }

  function catList() {
    const b = el('div', 'gcbubble');
    b.append(el('p', null, `収録している言葉は${G.items.length}語です。分類を選ぶと一覧が出ます。`));
    const r = el('div', 'gcrel'); G.data.cats.forEach((c) => r.append(chip(`${c}(${G.items.filter((t) => t.cat === c).length})`, () => ask(c)))); b.append(r);
    return b;
  }
  function catTerms(cat) {
    const b = el('div', 'gcbubble'); b.append(el('p', null, `「${cat}」の言葉:`));
    const r = el('div', 'gcrel'); G.items.filter((t) => t.cat === cat).forEach((t) => r.append(chip(t.t + (t.ch ? ' 📈' : ''), () => ask(t.t)))); b.append(r);
    return b;
  }

  // ---------- 実際のチャートに書き込んだ図(SVG) ----------
  const NS = 'http://www.w3.org/2000/svg';
  const MA_C = ['#d97706', '#2563eb', '#7c3aed', '#0891b2'];
  const CC = {ok: 'var(--color-ok)', bad: 'var(--color-bad)', acc: 'var(--nd-accent)'};
  const STG_C = {1: 'var(--color-fg-muted)', 2: 'var(--color-ok)', 3: '#d97706', 4: 'var(--color-bad)'};
  const STG_N = {1: 'ステージ1', 2: 'ステージ2', 3: 'ステージ3', 4: 'ステージ4'};

  function chartBox(ch) {
    const box = el('figure', 'gcchart');
    box.append(el('figcaption', 'gcctitle', ch.title));
    const lg = el('div', 'gclegend');
    if (ch.cl) { const s = el('span'); const i = el('i'); i.style.background = 'var(--color-fg)'; s.append(i, ch.cl); lg.append(s); }
    (ch.ma || []).forEach((m) => { const s = el('span'); const i = el('i'); i.style.background = MA_C[m.k || 0]; s.append(i, m.l); lg.append(s); });
    if (ch.stg) [2, 3, 4, 1].forEach((k) => { const s = el('span'); const i = el('i', 'blk'); i.style.background = STG_C[k]; i.style.opacity = '.35'; s.append(i, STG_N[k]); lg.append(s); });
    box.append(lg);
    const wrap = el('div', 'gcsvg'); box.append(wrap);
    const tip = el('div', 'gctip'); tip.hidden = true; wrap.append(tip);
    const draw = () => { const w = Math.max(300, Math.round(wrap.clientWidth || 600)); if (wrap._w === w) return; wrap._w = w; wrap.querySelector('svg')?.remove(); wrap.prepend(svgChart(ch, w, tip)); };
    requestAnimationFrame(draw);
    try { new ResizeObserver(() => draw()).observe(wrap); } catch (e) { window.addEventListener('resize', draw); }
    const ol = el('ol', 'gcnotes');
    (ch.notes || []).forEach((n) => { const li = el('li'); const m = n.match(/^([①②③④⑤⑥⑦⑧⑨])\s*(.*)$/); if (m) { li.append(el('b', 'gcnum', String('①②③④⑤⑥⑦⑧⑨'.indexOf(m[1]) + 1)), m[2]); } else { li.classList.add('plain'); li.textContent = n; } ol.append(li); });
    box.append(ol);
    box.append(el('p', 'gcsrc', '出典:' + ch.src));
    return box;
  }

  function svgChart(ch, W, tip) {
    const n = ch.d.length;
    const small = W < 520;
    const PL = 6, PR = small ? 46 : 56, PT = 22;
    const H1 = small ? 210 : 270, HV = ch.novol ? 0 : (small ? 44 : 56), HS = ch.sub ? (small ? 64 : 80) : 0, HO = ch.ann.some((a) => a.k === 'okbar') ? 10 : 0, HX = 20, GAP = 8;
    const H = PT + H1 + HO + (HV ? GAP + HV : 0) + (HS ? GAP + HS : 0) + HX;
    const cw = (W - PL - PR) / n;
    const X = (i) => PL + (i + 0.5) * cw;
    // 価格の範囲(注記の価格も入れる)
    let lo = Infinity, hi = -Infinity;
    for (let i = 0; i < n; i++) { const l = ch.nocandle ? ch.c[i] : ch.l[i], h = ch.nocandle ? ch.c[i] : ch.h[i]; if (l != null) lo = Math.min(lo, l); if (h != null) hi = Math.max(hi, h); }
    (ch.ma || []).forEach((m) => m.v.forEach((v) => { if (v != null) { lo = Math.min(lo, v); hi = Math.max(hi, v); } }));
    ch.ann.filter((a) => a.pane !== 'sub').forEach((a) => ['p', 'p0', 'p1'].forEach((k) => { if (a[k] != null) { lo = Math.min(lo, a[k]); hi = Math.max(hi, a[k]); } }));
    const pad = (hi - lo) * 0.1; lo -= pad; hi += pad * 1.3;
    const Y = (p) => PT + (hi - p) / (hi - lo) * H1;
    const yV0 = PT + H1 + HO + GAP, vmax = Math.max(...ch.v) || 1;
    const YV = (v) => yV0 + HV - v / vmax * HV;
    const yS0 = PT + H1 + HO + (HV ? GAP + HV : 0) + GAP;
    let slo = Infinity, shi = -Infinity; if (ch.sub) { ch.sub.v.forEach((v) => { if (v != null) { slo = Math.min(slo, v); shi = Math.max(shi, v); } }); if (ch.sub.z != null) { slo = Math.min(slo, ch.sub.z); shi = Math.max(shi, ch.sub.z); } ch.ann.filter((a) => a.k === 'seg' && a.pane === 'sub').forEach((a) => { slo = Math.min(slo, a.p0, a.p1); shi = Math.max(shi, a.p0, a.p1); }); (ch.sub.refs || []).forEach((v) => { slo = Math.min(slo, v); shi = Math.max(shi, v); }); const sp = (shi - slo) * 0.12; slo -= sp; shi += sp; }
    const YS = (v) => yS0 + (shi - v) / (shi - slo) * HS;

    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('width', W); svg.setAttribute('height', H); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', ch.title);
    const add = (tag, at, parent) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); (parent || svg).append(e); return e; };
    const txt = (x, y, s, at) => { const e = add('text', {x, y, ...at}); e.textContent = s; return e; };
    const FS = small ? 10 : 11;

    // ステージの背景
    (ch.stg || []).forEach(([i0, i1, k]) => {
      if (!k) return;
      add('rect', {x: PL + i0 * cw, y: PT, width: (i1 - i0 + 1) * cw, height: H1, fill: STG_C[k], opacity: 0.1});
      if ((i1 - i0 + 1) * cw > 44) txt(PL + i0 * cw + 3, PT + 11, STG_N[k], {'font-size': FS - 1, fill: STG_C[k], 'font-weight': 700});
    });
    // 目盛り(価格)
    const step = niceStep((hi - lo) / 5);
    for (let p = Math.ceil(lo / step) * step; p <= hi; p += step) {
      add('line', {x1: PL, x2: W - PR, y1: Y(p), y2: Y(p), stroke: 'var(--nd-line)', 'stroke-width': 1});
      txt(W - PR + 4, Y(p) + 3.5, fmtP(p), {'font-size': FS, fill: 'var(--color-fg-muted)'});
    }
    // 月の目盛り
    let last = -99, lastY = null;
    for (let i = 0; i < n; i++) {
      const [yy, mm] = ch.d[i].split('-'); const key = yy + mm;
      if (i > 0 && key === ch.d[i - 1].slice(0, 4) + ch.d[i - 1].slice(5, 7)) continue;
      if (X(i) - last < (small ? 44 : 54)) continue;
      last = X(i);
      const lab = (lastY !== yy ? `${yy}/` : '') + `${+mm}月`; lastY = yy;
      add('line', {x1: X(i), x2: X(i), y1: PT, y2: H - HX, stroke: 'var(--nd-line)', 'stroke-width': 1, opacity: 0.6});
      txt(X(i) + 2, H - 6, lab, {'font-size': FS, fill: 'var(--color-fg-muted)'});
    }
    // 帯・箱(ろうそく足より奥)
    ch.ann.filter((a) => a.k === 'band' || a.k === 'box').forEach((a) => {
      const x0 = a.i0 != null ? PL + a.i0 * cw : PL, x1 = a.i1 != null ? PL + (a.i1 + 1) * cw : W - PR;
      const col = CC[a.c] || CC.acc;
      add('rect', {x: x0, y: Y(a.p1), width: x1 - x0, height: Math.max(1, Y(a.p0) - Y(a.p1)), fill: col, opacity: a.k === 'band' ? 0.16 : 0.07, stroke: a.k === 'box' ? col : 'none', 'stroke-dasharray': '4 3', 'stroke-width': 1});
      if (a.l && !small) {
        const at = {'font-size': FS, fill: col, 'font-weight': 600, 'paint-order': 'stroke', stroke: 'var(--color-panel)', 'stroke-width': 3};
        if (a.lp === 'below-end') txt(x1 - 2, Y(a.p0) + FS + 3, a.l, {...at, 'text-anchor': 'end'});
        else if (a.lp === 'below') txt(x0 + 18, Y(a.p0) + FS + 3, a.l, at);
        else if (a.lp === 'right') txt(x1 + 4, (Y(a.p0) + Y(a.p1)) / 2 + 4, a.l, at);
        else txt(x0 + 3, a.k === 'box' ? Y(a.p0) + FS + 3 : Y(a.p1) - 4, a.l, at);
      }
    });
    // ろうそく足/終値の線
    if (ch.nocandle) {
      add('path', {d: line(ch.c, X, Y), fill: 'none', stroke: 'var(--color-fg)', 'stroke-width': 1.4});
    } else {
      const bw = Math.max(1, Math.min(9, cw * 0.65));
      for (let i = 0; i < n; i++) {
        if (ch.c[i] == null) continue;
        const up = ch.c[i] >= ch.o[i], col = up ? 'var(--color-ok)' : 'var(--color-bad)';
        add('line', {x1: X(i), x2: X(i), y1: Y(ch.h[i]), y2: Y(ch.l[i]), stroke: col, 'stroke-width': 1});
        const y0 = Y(Math.max(ch.o[i], ch.c[i])), y1 = Y(Math.min(ch.o[i], ch.c[i]));
        add('rect', {x: X(i) - bw / 2, y: y0, width: bw, height: Math.max(1, y1 - y0), fill: up && bw > 3 ? 'var(--color-panel)' : col, stroke: col, 'stroke-width': 1});
      }
    }
    (ch.ma || []).forEach((m) => add('path', {d: line(m.v, X, Y), fill: 'none', stroke: MA_C[m.k || 0], 'stroke-width': 1.6, 'stroke-dasharray': m.k === 0 ? '5 3' : 'none'}));
    // 水平線
    ch.ann.filter((a) => a.k === 'hl').forEach((a) => {
      const col = CC[a.c] || CC.acc, x0 = a.i0 != null ? X(a.i0) : PL;
      add('line', {x1: x0, x2: W - PR, y1: Y(a.p), y2: Y(a.p), stroke: col, 'stroke-width': 1.4, 'stroke-dasharray': a.dash ? '5 3' : 'none'});
      if (a.l) { const t = txt(W - PR - 3, Y(a.p) - 4, a.l, {'font-size': FS, fill: col, 'text-anchor': 'end', 'font-weight': 700, 'paint-order': 'stroke', stroke: 'var(--color-panel)', 'stroke-width': 3}); }
    });
    // 2点を結ぶ線(ダイバージェンスなど)と短い文字
    const segs = (pane, YY) => ch.ann.filter((a) => a.k === 'seg' && (a.pane || 'p') === pane).forEach((a) => {
      const col = CC[a.c] || CC.acc;
      add('line', {x1: X(a.i0), x2: X(a.i1), y1: YY(a.p0), y2: YY(a.p1), stroke: col, 'stroke-width': 2, 'stroke-dasharray': a.dash ? '5 3' : 'none'});
      [[a.i0, a.p0], [a.i1, a.p1]].forEach(([i, p]) => add('circle', {cx: X(i), cy: YY(p), r: 3, fill: col}));
      if (a.l && !small) txt((X(a.i0) + X(a.i1)) / 2, Math.min(YY(a.p0), YY(a.p1)) - 6, a.l, {'font-size': FS, fill: col, 'text-anchor': 'middle', 'font-weight': 700, 'paint-order': 'stroke', stroke: 'var(--color-panel)', 'stroke-width': 3});
    });
    segs('p', Y);
    ch.ann.filter((a) => a.k === 'tx').forEach((a) => {
      const col = CC[a.c] || 'var(--color-fg)', x = X(a.i), y = Y(a.p), up = a.at !== 'below';
      add('circle', {cx: x, cy: y, r: 2.6, fill: col});
      txt(x, up ? y - 6 : y + FS + 4, a.l, {'font-size': FS, fill: col, 'text-anchor': a.i < n * 0.08 ? 'start' : a.i > n * 0.92 ? 'end' : 'middle', 'font-weight': 700, 'paint-order': 'stroke', stroke: 'var(--color-panel)', 'stroke-width': 3});
    });
    // 期間の矢印(8週ルールなど)
    ch.ann.filter((a) => a.k === 'span').forEach((a) => {
      const y = PT + 4, x0 = X(a.i0), x1 = X(a.i1);
      add('line', {x1: x0, x2: x1, y1: y + 6, y2: y + 6, stroke: 'var(--color-ok)', 'stroke-width': 2});
      add('line', {x1: x0, x2: x0, y1: y + 2, y2: y + 10, stroke: 'var(--color-ok)', 'stroke-width': 2});
      add('line', {x1: x1, x2: x1, y1: y + 2, y2: y + 10, stroke: 'var(--color-ok)', 'stroke-width': 2});
      txt((x0 + x1) / 2, y + 2, a.l, {'font-size': FS, fill: 'var(--color-ok)', 'text-anchor': 'middle', 'font-weight': 700, 'paint-order': 'stroke', stroke: 'var(--color-panel)', 'stroke-width': 3});
    });
    // 条件がそろった日の帯
    ch.ann.filter((a) => a.k === 'okbar').forEach((a) => {
      const y = PT + H1 + 2;
      a.v.forEach((v, i) => { if (v) add('rect', {x: PL + i * cw, y, width: cw + 0.5, height: 6, fill: 'var(--color-ok)'}); });
    });
    // 出来高
    if (HV) {
      const hiV = {}; ch.ann.filter((a) => a.k === 'vb').forEach((a) => { hiV[a.i] = CC[a.c] || CC.acc; });
      const bw = Math.max(1, cw * 0.7);
      for (let i = 0; i < n; i++) {
        const base = ch.vcol && i > 0 && ch.c[i] != null && ch.c[i - 1] != null ? (ch.c[i] >= ch.c[i - 1] ? 'var(--color-ok)' : 'var(--color-bad)') : 'var(--color-fg-muted)';
        add('rect', {x: X(i) - bw / 2, y: YV(ch.v[i]), width: bw, height: yV0 + HV - YV(ch.v[i]), fill: hiV[i] || base, opacity: hiV[i] ? 0.95 : (ch.vcol ? 0.35 : 0.3)});
      }
      if (ch.vma) add('path', {d: line(ch.vma.map((v) => (v == null ? null : Math.min(v, vmax))), X, YV), fill: 'none', stroke: 'var(--color-fg)', 'stroke-width': 1.2, opacity: 0.7});
      ch.ann.filter((a) => a.k === 'vmk').forEach((a) => {
        const x = X(a.i), y = YV(ch.v[a.i]) - 3, col = CC[a.c] || CC.acc;
        add('path', {d: `M${x - 4},${y - 6} L${x + 4},${y - 6} L${x},${y} Z`, fill: col});
        if (a.n) badge(add, txt, x, y - 16, a.n, col, FS);
      });
      txt(PL + 2, yV0 + 10, '出来高', {'font-size': FS - 1, fill: 'var(--color-fg-muted)'});
    }
    // 下の段
    if (HS) {
      add('rect', {x: PL, y: yS0, width: W - PL - PR, height: HS, fill: 'none', stroke: 'var(--nd-line)'});
      if (ch.sub.z != null) add('line', {x1: PL, x2: W - PR, y1: YS(ch.sub.z), y2: YS(ch.sub.z), stroke: 'var(--color-fg-muted)', 'stroke-dasharray': '3 3'});
      (ch.sub.refs || []).forEach((v) => { add('line', {x1: PL, x2: W - PR, y1: YS(v), y2: YS(v), stroke: 'var(--color-bad)', 'stroke-dasharray': '4 3'}); txt(W - PR + 4, YS(v) + 3.5, String(v), {'font-size': FS, fill: 'var(--color-bad)'}); });
      add('path', {d: line(ch.sub.v, X, YS), fill: 'none', stroke: '#2563eb', 'stroke-width': 1.5});
      segs('sub', YS);
      txt(PL + 4, yS0 + 11, ch.sub.l, {'font-size': FS - 1, fill: 'var(--color-fg-muted)'});
      if (ch.sub.z != null) txt(W - PR + 4, YS(ch.sub.z) + 3.5, String(ch.sub.z), {'font-size': FS, fill: 'var(--color-fg-muted)'});
    }
    // 番号の印
    const placed = [];
    const free = (x, y, dir) => { let k = 0; while (k < 6 && placed.some((q) => Math.abs(q[0] - x) < 19 && Math.abs(q[1] - y) < 19)) { y += dir * 19; k++; } placed.push([x, y]); return y; };
    ch.ann.filter((a) => a.k === 'mk').forEach((a) => {
      const col = CC[a.c] || CC.acc, x = X(a.i);
      if (a.at === 'sub') { const y = free(x, YS(ch.sub.v[a.i]) - 12, -1); badge(add, txt, x, y, a.n, col, FS); return; }
      const top = a.at === 'h';
      const py = top ? Y(ch.nocandle ? ch.c[a.i] : ch.h[a.i]) : Y(ch.nocandle ? ch.c[a.i] : ch.l[a.i]);
      if (a.sm) { const y = py - 5; add('path', {d: `M${x - 4},${y - 6} L${x + 4},${y - 6} L${x},${y} Z`, fill: col}); return; }
      const y = free(x, top ? py - 18 : py + 18, top ? -1 : 1);
      add('path', {d: top ? `M${x - 4},${py - 8} L${x + 4},${py - 8} L${x},${py - 3} Z` : `M${x - 4},${py + 8} L${x + 4},${py + 8} L${x},${py + 3} Z`, fill: col});
      if (Math.abs(y - py) > 22) add('line', {x1: x, x2: x, y1: top ? y + 8 : y - 8, y2: top ? py - 8 : py + 8, stroke: col, 'stroke-width': 1});
      badge(add, txt, x, y, a.n, col, FS);
    });
    // なぞると日付と値
    const hair = add('line', {x1: 0, x2: 0, y1: PT, y2: H - HX, stroke: 'var(--color-fg-muted)', 'stroke-width': 1, opacity: 0});
    const hit = add('rect', {x: PL, y: PT, width: W - PL - PR, height: H - PT - HX, fill: 'transparent'});
    const mv = (ev) => {
      const r = svg.getBoundingClientRect(); const i = Math.max(0, Math.min(n - 1, Math.floor((ev.clientX - r.left - PL) / cw)));
      hair.setAttribute('x1', X(i)); hair.setAttribute('x2', X(i)); hair.setAttribute('opacity', 0.6);
      const p = (v) => (v == null ? '—' : fmtP(v));
      tip.textContent = (ch.nocandle ? `${ch.d[i]} ${ch.cl || '終値'} ${p(ch.c[i])}` : `${ch.d[i]} 始${p(ch.o[i])} 高${p(ch.h[i])} 安${p(ch.l[i])} 終${p(ch.c[i])}`) + (ch.sub && ch.sub.tip ? ` / ${ch.sub.tip} ${ch.sub.v[i] == null ? '—' : ch.sub.v[i]}` : '');
      tip.hidden = false;
    };
    hit.addEventListener('pointermove', mv); hit.addEventListener('pointerdown', mv);
    hit.addEventListener('pointerleave', () => { hair.setAttribute('opacity', 0); tip.hidden = true; });
    return svg;
  }
  function badge(add, txt, x, y, s, col, FS) {
    add('circle', {cx: x, cy: y, r: 8.5, fill: col, stroke: 'var(--color-panel)', 'stroke-width': 1.5});
    txt(x, y + 3.8, s, {'font-size': FS, fill: '#fff', 'text-anchor': 'middle', 'font-weight': 700});
  }
  function line(v, X, Y) { let d = '', pen = false; v.forEach((y, i) => { if (y == null) { pen = false; return; } d += (pen ? 'L' : 'M') + X(i).toFixed(1) + ',' + Y(y).toFixed(1); pen = true; }); return d; }
  function niceStep(x) { const p = Math.pow(10, Math.floor(Math.log10(x))); const m = x / p; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p; }
  function fmtP(v) { const a = Math.abs(v); return a >= 1000 ? Math.round(v).toLocaleString('en-US') : a >= 100 ? v.toFixed(0) : a >= 10 ? v.toFixed(1) : v.toFixed(2); }

  // ---------- 読み込みと最初のあいさつ ----------
  function greet() {
    const lg = log(); if (!lg || lg.childElementCount) return;
    const b = el('div', 'gcbubble');
    b.append(el('p', null, '知りたい言葉を入れてください。「FTDとは?」「ピボット」「売り抜け日とフォロースルーデイの違い」のように聞けます。📈の付いた言葉は、実際のチャートで説明します。'));
    const r = el('div', 'gcrel');
    ['ステージ', 'フォロースルーデイ', 'ピボット', 'フラットベース', '出来高', 'ATR', '損切り', 'RS線', 'トレンドテンプレート', '用語一覧'].forEach((q) => r.append(chip(q, () => ask(q))));
    b.append(r);
    say('bot', b);
  }
  function load() {
    if (G.data || G.loading) return; G.loading = true;
    fetch('glossary.json?v=' + VER).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then((j) => { index(j); G.loading = false; greet(); })
      .catch(() => { G.loading = false; const lg = log(); if (lg && !lg.childElementCount) say('bot', el('div', 'gcbubble', '用語集を読み込めませんでした。電波の良いところで開き直してください。')); });
  }
  function mount() {
    if (document.querySelector('#learn-chat')) return true;
    const first = document.querySelector('#learn-intro');
    if (!first) return false;
    first.insertAdjacentHTML('beforebegin', SEC);
    const sec = document.querySelector('#learn-chat');
    sec.hidden = typeof ROUTE !== 'undefined' ? ROUTE.page !== 'learn' : true;
    document.querySelector('#gc-form').addEventListener('submit', (e) => { e.preventDefault(); const i = document.querySelector('#gc-q'); const q = i.value; i.value = ''; answer(q); });
    const sug = document.querySelector('#gc-sug');
    const inp = document.querySelector('#gc-q');
    inp.addEventListener('input', () => {
      sug.replaceChildren(); if (!G.data) return; const q = inp.value.trim(); if (!q) return;
      score(q).slice(0, 6).forEach((h) => sug.append(chip(h.t.t, () => ask(h.t.t))));
    });
    // 下の「用語集」の言葉を押すと、チャットで答える
    document.querySelectorAll('#learn-terms .lrnterms dt').forEach((dt) => {
      dt.classList.add('gclink'); dt.tabIndex = 0; dt.title = '用語チャットでくわしく';
      const go2 = () => { load(); sec.scrollIntoView({behavior: 'smooth', block: 'start'}); const t = () => (G.data ? ask(dt.textContent) : setTimeout(t, 150)); t(); };
      dt.addEventListener('click', go2); dt.addEventListener('keydown', (e) => { if (e.key === 'Enter') go2(); });
    });
    const vis = () => { if (!sec.hidden) load(); };
    new MutationObserver(vis).observe(sec, {attributes: true, attributeFilter: ['hidden']});
    vis();
    return true;
  }
  if (!mount()) { let k = 0; const t = setInterval(() => { if (mount() || ++k > 40) clearInterval(t); }, 250); }
  window.GLOSSARY = {answer, score, norm};
})();

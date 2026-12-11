/* 迟宵 DM 字卡机 + 初雪 auto tweets. No AI, no network: replies are picked from the preset line library (zika-data.js). */
(function () {
  const LIB_KEY = 'chixiao_zika_lib_v1', CHAT_KEY = 'chixiao_zika_chat_v1', TW_KEY = 'chixiao_zika_tw_v1';
  const CX = { n: '迟宵', h: 'chixiao_cy', get av() { return A ? A.src(A.cxAv()) : 'idphoto.jpg'; }, bio: '烛夜资本。不画画。', joined: '2011年3月', fol: '3.2万' };
  let A = null; // app internals, set by init
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const rnd = a => a[Math.random() * a.length | 0];
  const ls = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
  const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { A && A.toast('存储空间已满'); return false; } };

  // ---------------- bad drawings (wobbly SVG) ----------------
  let R = Math.random;
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const j = a => (R() - .5) * 2 * a, f = n => Math.round(n * 10) / 10;
  function sm(pts, closed) { const n = pts.length; let d = 'M' + f(pts[0][0]) + ' ' + f(pts[0][1]); const last = closed ? n : n - 1;
    for (let i = 0; i < last; i++) { const p0 = closed ? pts[(i - 1 + n) % n] : (pts[i - 1] || pts[i]), p1 = pts[i], p2 = pts[(i + 1) % n], p3 = closed ? pts[(i + 2) % n] : (pts[i + 2] || p2);
      d += 'C' + f(p1[0] + (p2[0] - p0[0]) / 6) + ' ' + f(p1[1] + (p2[1] - p0[1]) / 6) + ' ' + f(p2[0] - (p3[0] - p1[0]) / 6) + ' ' + f(p2[1] - (p3[1] - p1[1]) / 6) + ' ' + f(p2[0]) + ' ' + f(p2[1]); }
    return d + (closed ? 'Z' : ''); }
  let O = [];
  const INK = '#3b3330';
  function shp(pts, fill, w, closed) { closed = closed !== false; const jt = a => pts.map(p => [p[0] + j(a), p[1] + j(a)]);
    if (fill) { const dx = j(4), dy = j(4); O.push('<path d="' + sm(jt(3).map(p => [p[0] + dx, p[1] + dy]), closed) + '" fill="' + fill + '"/>'); }
    if (w !== 0) { O.push('<path d="' + sm(jt(2.2), closed) + '" fill="none" stroke="' + INK + '" stroke-width="' + (w || 3) + '" stroke-linecap="round" stroke-linejoin="round"/>');
      O.push('<path d="' + sm(jt(3).slice(0, Math.ceil(pts.length * .6)), false) + '" fill="none" stroke="' + INK + '" stroke-width="1.6" opacity=".4" stroke-linecap="round"/>'); } }
  function ell(cx, cy, rx, ry, fill, w) { const n = Math.max(10, Math.round((rx + ry) / 7)), a0 = R() * 6.28, p = []; for (let i = 0; i < n; i++) { const a = a0 + i / n * 6.283; p.push([cx + Math.cos(a) * rx * (1 + j(.05)), cy + Math.sin(a) * ry * (1 + j(.05))]); } shp(p, fill, w); }
  function ln(pts, w, col) { O.push('<path d="' + sm(pts.map(p => [p[0] + j(2), p[1] + j(2)]), false) + '" fill="none" stroke="' + (col || INK) + '" stroke-width="' + (w || 3) + '" stroke-linecap="round"/>'); }
  function txt(x, y, s, sz, col) { O.push('<text x="' + x + '" y="' + y + '" font-size="' + (sz || 22) + '" fill="' + (col || INK) + '" font-family="Kaiti SC,STKaiti,KaiTi,Comic Sans MS,cursive" transform="rotate(' + f(j(5)) + ' ' + x + ' ' + y + ')">' + s + '</text>'); }
  function bg(a, b) { O.push('<rect width="400" height="300" fill="' + a + '"/>'); if (b) O.push('<rect y="' + (200 + j(10)) + '" width="400" height="120" fill="' + b + '"/>'); }
  function heart(cx, cy, s, fill) { const p = []; for (let i = 0; i < 24; i++) { const t = i / 24 * 6.283, x = 16 * Math.pow(Math.sin(t), 3), y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)); p.push([cx + x * s * (1 + j(.06)), cy + y * s * (1 + j(.06))]); } shp(p, fill || '#ff8fab', 3); }
  function star(cx, cy, r, fill) { const p = []; for (let i = 0; i < 10; i++) { const a = -1.57 + i * .628, rr = i % 2 ? r * .45 : r; p.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); } shp(p, fill || '#ffd84d', 3); }
  function face(cx, cy, r, mood) { ell(cx, cy, r, r * 1.05, '#ffe3cf'); ell(cx - r * .35, cy - r * .1, 2.5, 3, INK, 0); ell(cx + r * .35, cy - r * .1, 2.5, 3, INK, 0); ell(cx - r * .55, cy + r * .2, 6, 3, '#ffb3b3', 0); ell(cx + r * .55, cy + r * .2, 6, 3, '#ffb3b3', 0);
    if (mood === 'cry') { ln([[cx - r * .2, cy + r * .5], [cx, cy + r * .38], [cx + r * .2, cy + r * .5]], 2.5); ln([[cx - r * .35, cy], [cx - r * .4, cy + r * .6]], 4, '#7cc4ff'); ln([[cx + r * .35, cy], [cx + r * .42, cy + r * .7]], 4, '#7cc4ff'); }
    else ln([[cx - r * .22, cy + r * .35], [cx, cy + r * .5], [cx + r * .22, cy + r * .35]], 2.5); }
  function person(x, y, s, hair, label) { // y = feet
    const h = 150 * s; face(x, y - h, 26 * s);
    if (hair === 'long') { ln([[x - 24 * s, y - h - 14 * s], [x - 30 * s, y - h + 30 * s], [x - 26 * s, y - h + 80 * s]], 7 * s, '#1b1b1b'); ln([[x + 24 * s, y - h - 14 * s], [x + 30 * s, y - h + 30 * s], [x + 26 * s, y - h + 80 * s]], 7 * s, '#1b1b1b'); ln([[x - 25 * s, y - h - 12 * s], [x, y - h - 30 * s], [x + 25 * s, y - h - 12 * s]], 8 * s, '#1b1b1b'); ell(x - 9 * s, y - h + 20 * s, 1.4, 1.4, INK, 0); }
    else ln([[x - 25 * s, y - h - 8 * s], [x - 10 * s, y - h - 28 * s], [x + 12 * s, y - h - 26 * s], [x + 26 * s, y - h - 6 * s]], 7 * s, '#6b4a3a');
    shp([[x, y - h + 26 * s], [x - 34 * s, y - 40 * s], [x + 34 * s, y - 40 * s]], hair === 'long' ? '#3d4250' : '#ffb7c9', 3);
    ln([[x - 12 * s, y - 40 * s], [x - 14 * s, y]], 3); ln([[x + 12 * s, y - 40 * s], [x + 15 * s, y]], 3);
    if (label) txt(x - 20, y + 22, label, 20); }
  const DR = {
    heart() { bg('#fff8fa'); heart(200, 150, 7.5); heart(90, 70, 1.6, '#ffc2d1'); heart(320, 230, 1.8, '#ffc2d1'); txt(150, 270, '给你的', 26); },
    you() { bg('#fffdf6', '#f3efe6'); person(200, 255, 1.1, 'short', ''); [[90, 80], [310, 70], [330, 170]].forEach(p => heart(p[0], p[1], 1.4)); txt(250, 284, '宝宝(像吗)', 19); },
    hug() { bg('#fffaf3', '#efe9dc'); person(165, 265, 1.25, 'long'); person(240, 265, 0.95, 'short'); ln([[175, 140], [215, 150], [238, 160]], 3); heart(205, 50, 1.6); txt(120, 292, '我　和　你', 18); },
    cat() { bg('#fffdf8', '#f1ede4'); ell(200, 205, 95, 55, '#ffb766'); ell(130, 145, 52, 46, '#ffb766'); shp([[95, 115], [92, 70], [122, 103]], '#ffb766'); shp([[140, 101], [168, 68], [170, 112]], '#ffb766'); ell(115, 140, 4, 5, INK, 0); ell(145, 140, 4, 5, INK, 0); ln([[123, 158], [130, 162], [137, 158]], 2.5); [[100, 152, 60, 145], [100, 160, 62, 165], [160, 152, 200, 145], [160, 160, 198, 168]].forEach(a => ln([[a[0], a[1]], [a[2], a[3]]], 2)); ln([[290, 200], [330, 160], [340, 120]], 10, '#ffb766'); txt(250, 285, '猫（真的）', 20); },
    marimo() { bg('#f6fbff'); shp([[130, 70], [270, 70], [255, 260], [145, 260]], '#e6f3fb', 3); ln([[135, 120], [265, 120]], 2, '#8ec8e8'); ell(200, 205, 45, 43, '#4f9a4f'); for (let i = 0; i < 9; i++) ell(175 + R() * 50, 180 + R() * 50, 3, 3, '#2f6f33', 0); ell(185, 198, 3, 3, INK, 0); ell(212, 198, 3, 3, INK, 0); txt(280, 240, '小球', 26); },
    lamp() { bg('#2a3042'); O.push('<circle cx="200" cy="140" r="130" fill="#ffd98a" opacity=".22"/><circle cx="200" cy="140" r="80" fill="#ffd98a" opacity=".3"/>'); shp([[160, 90], [240, 90], [265, 150], [135, 150]], '#ffcf6b', 3); ln([[200, 150], [200, 250]], 5, '#c9b9a0'); shp([[160, 250], [240, 250], [235, 265], [165, 265]], '#c9b9a0'); txt(40, 60, '不黑了', 28, '#ffe7b0'); },
    moon() { bg('#2b3350'); O.push('<circle cx="250" cy="110" r="60" fill="#fff1a8"/><circle cx="278" cy="92" r="55" fill="#2b3350"/>'); for (let i = 0; i < 6; i++) star(40 + R() * 320, 30 + R() * 230, 8 + R() * 6, '#fff1a8'); txt(60, 270, '月亮，陪我一下', 22, '#fff1a8'); },
    sun() { bg('#eaf6ff', '#c6e6a6'); ell(200, 120, 50, 50, '#ffd447'); for (let i = 0; i < 10; i++) { const a = i * .628; ln([[200 + Math.cos(a) * 65, 120 + Math.sin(a) * 65], [200 + Math.cos(a) * 92, 120 + Math.sin(a) * 92]], 4, '#f2b400'); } ell(185, 112, 3, 4, INK, 0); ell(215, 112, 3, 4, INK, 0); ln([[185, 132], [200, 140], [215, 132]], 2.5); },
    food() { bg('#fffaf2'); ell(200, 160, 150, 95, '#ffffff'); ell(200, 160, 110, 65, '#f7f2ea', 2); for (let i = 0; i < 6; i++) ell(150 + R() * 100, 135 + R() * 50, 18, 14, '#e94b3c'); for (let i = 0; i < 5; i++) ell(150 + R() * 100, 135 + R() * 50, 20, 13, '#ffd34d'); ln([[300, 40], [360, 120]], 5, '#a0764b'); ln([[315, 35], [372, 110]], 5, '#a0764b'); txt(30, 280, '番茄炒蛋（有点糊）', 20); },
    cake() { bg('#fffaf7'); shp([[110, 170], [290, 170], [295, 260], [105, 260]], '#ffe0e8'); shp([[130, 120], [270, 120], [275, 170], [125, 170]], '#fff3c4'); ln([[115, 200], [145, 210], [175, 198], [205, 212], [235, 198], [265, 210], [290, 200]], 4, '#ff8fab'); ln([[205, 120], [215, 70]], 8, '#8fc4ff'); ell(217, 58, 7, 12, '#ffb020'); txt(140, 290, '许愿中……', 20); },
    snowman() { bg('#eef6ff', '#ffffff'); ell(200, 215, 70, 62, '#ffffff'); ell(205, 120, 45, 42, '#ffffff'); ell(190, 112, 3, 4, INK, 0); ell(218, 110, 3, 4, INK, 0); shp([[205, 122], [245, 128], [206, 132]], '#ff8a3d'); ln([[160, 150], [205, 160], [250, 150]], 12, '#8a8f98'); ln([[235, 158], [245, 195]], 10, '#8a8f98'); ln([[140, 200], [90, 170]], 3, '#7a5534'); ln([[260, 200], [310, 165]], 3, '#7a5534'); for (let i = 0; i < 18; i++) ell(R() * 400, R() * 200, 3, 3, '#cfe3ff', 0); },
    tree() { bg('#fbfdff'); shp([[200, 70], [270, 150], [130, 150]], '#4caf50'); shp([[200, 115], [295, 215], [105, 215]], '#43a047'); shp([[200, 165], [320, 270], [80, 270]], '#3d8b40'); star(200, 60, 38); ['#ff5a5a', '#ffd84d', '#6ab7ff', '#ff9ad0'].forEach(c => { for (let i = 0; i < 2; i++) ell(140 + R() * 120, 140 + R() * 110, 8, 8, c); }); },
    snow() { bg('#e9f2fb', '#fbfdff'); for (let i = 0; i < 40; i++) ell(R() * 400, R() * 300, 3 + R() * 3, 3 + R() * 3, '#ffffff', 0); person(220, 270, .8, 'long'); ln([[205, 160], [235, 160]], 8, '#8a8f98'); txt(40, 60, '初雪', 34); },
    sea() { bg('#dff1ff'); O.push('<rect y="130" width="400" height="120" fill="#5aa9e6"/><rect y="235" width="400" height="70" fill="#f3dfb3"/>'); for (let k = 0; k < 4; k++) ln([[0, 150 + k * 22], [60, 140 + k * 22], [120, 152 + k * 22], [180, 140 + k * 22], [240, 152 + k * 22], [300, 140 + k * 22], [400, 150 + k * 22]], 3, '#ffffff'); ell(320, 70, 28, 28, '#ffd447'); txt(40, 280, '南湾', 26); },
    horse() { bg('#f4fbef', '#bfe3a0'); ell(190, 170, 90, 42, '#ffffff'); shp([[255, 160], [290, 95], [315, 100], [285, 175]], '#ffffff'); ell(315, 95, 32, 17, '#ffffff'); ell(322, 90, 2.5, 3, INK, 0); [130, 160, 220, 250].forEach(x => ln([[x, 200], [x + j(6), 255]], 9)); ln([[100, 160], [75, 210]], 6, '#bbb'); txt(30, 60, '午好', 30); },
    piano() { bg('#fffdf8'); shp([[60, 110], [340, 110], [340, 230], [60, 230]], '#ffffff'); for (let i = 0; i < 11; i++) ln([[60 + i * 26, 110], [60 + i * 26 + j(3), 230]], 2); for (let i = 0; i < 7; i++) if (i !== 2) shp([[78 + i * 38, 110], [94 + i * 38, 110], [94 + i * 38, 175], [78 + i * 38, 175]], '#222', 1.5); txt(110, 70, '♪ 夜曲 ♪', 28); },
    cry() { bg('#f7fbff'); face(200, 140, 80, 'cry'); txt(120, 280, '对不起……', 28); },
    qq() { bg('#fffaf5'); face(150, 130, 45); ln([[150, 175], [150, 230]], 3); ln([[120, 195], [180, 195]], 3); ln([[150, 230], [130, 270]], 3); ln([[150, 230], [170, 270]], 3); shp([[260, 270], [240, 200], [270, 225], [280, 160], [300, 220], [320, 195], [305, 270]], '#ff9a3c'); txt(30, 50, 'QQ人（已烧）', 22); },
    cup() { bg('#fffaf3'); shp([[130, 110], [270, 110], [255, 250], [145, 250]], '#ffffff'); ell(200, 112, 70, 14, '#8b5a3c'); ln([[270, 140], [310, 150], [300, 200], [262, 205]], 5); for (let i = 0; i < 3; i++) ln([[175 + i * 25, 90], [185 + i * 25, 70], [175 + i * 25, 50]], 3, '#bbb'); },
    star() { bg('#fffef6'); star(200, 150, 100); star(80, 70, 22); star(330, 230, 26); txt(150, 285, '送你', 24); }
  };
  const DNAMES = Object.keys(DR);
  function drawSVG(name, seed) { if (!DR[name]) name = 'heart'; R = rng(seed || 1); O = []; DR[name](); return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="800" height="600">' + O.join('') + '</svg>'; }
  const dcache = {};
  function drawURL(key) { if (!dcache[key]) { const [n, s] = key.split('_'); dcache[key] = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(drawSVG(n, +s || 7)); } return dcache[key]; }
  // let art: zk_<name>_<seed> work everywhere the app shows images
  if (window.Art) { const h0 = Art.has, u0 = Art.url; Art.has = n => /^zk_/.test(n) || h0(n); Art.url = n => /^zk_/.test(n) ? drawURL(n.slice(3)) : u0(n); }

  // ---------------- line library ----------------
  const ZD = window.ZKD;
  const clone = o => JSON.parse(JSON.stringify(o));
  const AUTO = ['question', 'emoji', 'short', 'latenight', 'morningauto', 'fallback', 'photo'].concat(ZD.AUTO || []);
  let LIB = ls(LIB_KEY, null);
  if (!LIB || !LIB.cats) LIB = { v: ZD.VER, cats: clone(ZD.CATS) };
  else if ((LIB.v || 1) < ZD.VER) { // merge new defaults by version; never wipe user edits
    Object.keys(ZD.CATS).forEach(k => { const d = ZD.CATS[k], c = LIB.cats[k];
      if (!c) { if (ZD.NEWCATS[k]) LIB.cats[k] = clone(d); return; }
      (ZD.ADD[k] || []).forEach(l => c.lines.includes(l) || c.lines.push(l)); });
    LIB.v = ZD.VER; put(LIB_KEY, LIB); }
  const saveLib = () => put(LIB_KEY, LIB);
  function order() { const o = ZD.ORDER.filter(k => LIB.cats[k] && k !== 'question'); Object.keys(LIB.cats).forEach(k => { if (!o.includes(k) && !AUTO.includes(k)) o.push(k); }); if (LIB.cats.question) o.push('question'); return o; }
  const totalLines = () => Object.values(LIB.cats).reduce((a, c) => a + c.lines.length, 0);

  let CH = ls(CHAT_KEY, null); if (!CH || !CH.m) CH = { m: [], recent: [], unread: 0 };
  CH.st = Object.assign({ md: { c: 0, j: 0, h: 0, p: 0 }, topic: null, topicN: 0, lastCat: null, sc: null, scGap: 0, dbl: 0, read: 1, turns: 0, prevU: '' }, CH.st || {});
  const ST = CH.st;
  const saveChat = () => put(CHAT_KEY, CH);
  const EMO_ONLY = /^[\s\p{Extended_Pictographic}\u200d\ufe0f\u{1F3FB}-\u{1F3FF}]+$/u;
  const Q_RE = /[吗嘛呢？?]\s*$|什么|为什么|几点|怎么|哪|多少|是不是|会不会|要不要|能不能|有没有|好不好|可不可以|对不对/;
  const YN_RE = /吗[？?]?\s*$|是不是|会不会|要不要|能不能|有没有|好不好|可不可以|对不对/;
  const T_RE = /几点|什么时候|现在几|多晚|时间/;
  function classify(text) { const t = text.trim().toLowerCase();
    if (!t) return 'fallback';
    if (EMO_ONLY.test(t)) return LIB.cats.react && reactLine(t) ? 'react' : (LIB.cats.emoji ? 'emoji' : 'fallback');
    if ([...t].length <= 2 && /^[嗯哦噢喔好哈啊呃唔行ok额恩]+[。.!！~～]*$/.test(t) && LIB.cats.short) return 'short';
    for (const k of order()) { if (k === 'question') continue; const c = LIB.cats[k]; if (c && c.kw && c.kw.some(w => w && t.includes(w.toLowerCase()))) return k === 'greeting' && ST.lastCat === 'greeting' && LIB.cats.greet2 ? 'greet2' : k; }
    if (T_RE.test(t) && Q_RE.test(t) && LIB.cats.qtime) return 'qtime';
    if (YN_RE.test(t) && LIB.cats.qyn) return 'qyn';
    if (Q_RE.test(t) && LIB.cats.question) return 'question';
    const h = new Date().getHours();
    if (h < 5 && LIB.cats.latenight && Math.random() < .6) return 'latenight';
    if (h >= 6 && h < 10 && LIB.cats.morningauto && Math.random() < .35) return 'morningauto';
    return 'fallback'; }
  function reactLine(t) { const ls_ = (LIB.cats.react || {}).lines || []; const e = [...t.replace(/\s/g, '')]; const hit = ls_.filter(l => { const k = l.split('>>')[0].trim(); return k && e.join('').includes(k); }); return hit.length ? rnd(hit).split('>>').slice(1).join('>>') : null; }
  // never repeat a line within the last 30 used
  function pick(cat, filt) { let pool = (LIB.cats[cat] || {}).lines || []; if (filt) pool = pool.filter(filt); if (!pool.length) pool = (LIB.cats.fallback || {}).lines || ['嗯。'];
    let fresh = pool.filter(l => !CH.recent.includes(l)); if (!fresh.length) fresh = pool.filter(l => CH.recent.lastIndexOf(l) < CH.recent.length - 8); if (!fresh.length) fresh = pool; const l = rnd(fresh);
    CH.recent.push(l); CH.recent = CH.recent.slice(-30); return l; }
  function quote(s) { s = String(s || '').replace(/[\s。，,.!！~～…？?「」"']+/g, ' ').trim(); if (!s) return ''; const parts = s.split(' ').filter(Boolean); const q = parts.find(p => [...p].length >= 2 && [...p].length <= 8); return q || ''; }
  function uname() { const n = A && A.S.me && A.S.me.name; return n && n !== '你' ? n : '宝宝'; }
  function fill(line, ctx) { const h = new Date(); const time = (h.getHours() < 12 ? '上午' : h.getHours() < 18 ? '下午' : '晚上') + ((h.getHours() % 12) || 12) + '点' + (h.getMinutes() ? h.getMinutes() + '分' : '');
    return line.replace(/\{x\}/g, ctx.x || '宝宝').replace(/\{p\}/g, ctx.p || ctx.x || '刚才那句').replace(/\{n\}/g, uname()).replace(/\{time\}/g, time); }
  // long one-bubble lines sometimes get split into 2–4 short bubbles, like real texting
  function splitHuman(line) { if (line.includes('|') || line.includes('[') || [...line].length < 13 || Math.random() > .45) return line; const ps = line.split(/(?<=[，。…！？])/).map(s => s.replace(/，$/, '')).filter(s => s.trim()); return ps.length > 1 ? ps.slice(0, 4).join('|') : line; }
  function toBubbles(line) { return line.split('|').map(s => s.trim()).filter(Boolean).map(s => { let m = s.match(/^\[s:(.+)\]$/); if (m) return { k: 's', x: m[1] }; m = s.match(/^\[d:(\w+)\]$/); if (m) return { k: 'd', x: m[1] + '_' + (Math.random() * 1e6 | 0) }; return { k: 't', x: s }; }); }

  // ---------------- engine: mood + context + scripts ----------------
  const MOOD = { insult: { h: 3 }, fight: { h: 3, c: 1 }, jealous: { j: 3 }, sad: { c: 2 }, love: { p: 2, c: 1 }, hug: { c: 2, p: 1 }, miss: { c: 2, p: 1 }, praise: { p: 3 }, sorry: { h: -4, p: 1, j: -1 }, goodnight: { c: 2 }, dark: { c: 2 }, leave: { c: 2 }, lonely: { c: 1 }, latenight: { c: 1 }, sick: { c: 1 } };
  const MOOD_NAME = { c: '粘人', j: '吃醋', h: '委屈', p: '开心' };
  function bumpMood(cat, text) { const md = ST.md; Object.keys(md).forEach(k => md[k] = Math.max(0, md[k] - 1)); const d = MOOD[cat] || {}; Object.keys(d).forEach(k => md[k] = Math.min(6, Math.max(0, md[k] + d[k])));
    if (/哈哈|嘻嘻|开心|好耶|😊|🥰|❤/.test(text)) md.p = Math.min(6, md.p + 1); if (/不要你|走开|不想理/.test(text)) md.h = Math.min(6, md.h + 2); }
  function topMood() { const md = ST.md; let b = null; Object.keys(md).forEach(k => { if (md[k] >= 2 && (!b || md[k] > md[b])) b = k; }); return b; }
  function moodLabel() { const m = topMood(); if (m) return MOOD_NAME[m] + (ST.md[m] >= 4 ? '中' : '一点'); return busyNow() ? '开会中' : new Date().getHours() < 5 ? '没睡' : '在线'; }
  const busyNow = () => { const d = new Date(), h = d.getHours() + d.getMinutes() / 60, w = d.getDay(); return w > 0 && w < 6 && ((h >= 9.5 && h < 12) || (h >= 14 && h < 18)); };
  const YES = /^(好|嗯|是|对(?!不起)|要|可以|行|当然|会|想|喜欢|有|帅|吃了|ok|好的|好呀|好啊|愿意|嗯嗯|yes|当然了)|好呀|可以啊|愿意|想你|帅的/i, NO = /^(不|没|别|算了|才不|no|不要|不行|不会|没有|不想)|不要|不行|没有|不想|才不/i;
  function compose(text, isImg) { const ctx = { x: quote(text), p: quote(ST.prevU) }; let out = [];
    const cat = isImg ? (LIB.cats.photo ? 'photo' : 'fallback') : classify(text);
    bumpMood(cat, text || '');
    // 1) a pending mini-script: react to the answer
    if (ST.sc && !isImg && Date.now() - ST.sc.ts < 15 * 60e3 && !(Q_RE.test(text.trim()) && !YES.test(text.trim())) && !(cat !== 'greeting' && !AUTO.includes(cat) && !YES.test(text.trim()) && !NO.test(text.trim()))) { const tt = text.trim(); const parts = ST.sc.l.split('>>'); const br = [...tt].length > 12 ? 4 : NO.test(tt) ? 3 : YES.test(tt) ? 2 : 4; // order: ask>>yes>>no>>other
      const ans = parts[br === 2 ? 1 : br === 3 ? 2 : 3] || parts[parts.length - 1]; ST.sc = null; out.push(fill(ans, ctx));
      if (['insult', 'fight', 'jealous', 'sad'].includes(cat)) out.push(pick(cat)); }
    else { ST.sc = null;
      let main = cat === 'react' ? reactLine(text) : pick(cat);
      // context: same topic again → follow-up; vague message after a topic → refer back
      if (!isImg && ST.topic && ((cat === ST.topic && !AUTO.includes(cat)) || (cat === 'fallback' && ST.topicN < 3)) && LIB.cats.follow && Math.random() < .45) out.push(pick('follow', l => ctx.p || !l.includes('{p}')));
      out.push(main);
      // echo the user's words
      if (!isImg && ctx.x && [...ctx.x].length >= 2 && ['fallback', 'love', 'miss', 'praise', 'hug', 'draw', 'eat', 'bored', 'snow', 'pet', 'game', 'study', 'weather', 'work', 'marimo', 'haters', 'height', 'music', 'sea', 'birthday'].includes(cat) && LIB.cats.echo && Math.random() < .28) { const e = pick('echo'); Math.random() < .5 ? out.unshift(e) : out.push(e); } }
    if (cat !== 'fallback' && !AUTO.includes(cat)) { ST.topicN = cat === ST.topic ? ST.topicN : 0; ST.topic = cat; } else ST.topicN++;
    ST.lastCat = cat === 'greet2' ? 'greeting' : cat; ST.prevU = text || ST.prevU;
    // mood colors the reply for several turns
    const m = topMood(); if (m && LIB.cats['m_' + ({ c: 'cling', j: 'jeal', h: 'hurt', p: 'happy' })[m]] && Math.random() < .42) { const ml = pick('m_' + ({ c: 'cling', j: 'jeal', h: 'hurt', p: 'happy' })[m]); m === 'j' || m === 'h' ? out.unshift(ml) : out.push(ml); }
    if (LIB.cats.name && Math.random() < .1) out.push(pick('name'));
    const h = new Date().getHours();
    if (h < 5 && cat !== 'latenight' && LIB.cats.latenight && Math.random() < .3) out.push(pick('latenight'));
    const busy = busyNow() && Math.random() < .55; if (busy && LIB.cats.busy) out.unshift(pick('busy'));
    let parts = out.map(l => toBubbles(splitHuman(fill(l, ctx)))); const n = () => parts.reduce((a, x) => a + x.length, 0); const big = parts.reduce((bi, x, i) => x.length > parts[bi].length ? i : bi, 0);
    while (n() > 6 && parts.length > 1) { const k = parts.length - 1 === big ? 0 : parts.length - 1; parts.splice(k, 1); } let bubbles = [].concat(...parts);
    if (Math.random() < .06) bubbles.push({ k: 's', x: rnd(['🥺', '🫂', '❤️', '🐱', '❄️', '😳', '🥰', '👀']) });
    if (Math.random() < .05 && !bubbles.some(b => b.k === 'd')) bubbles.push({ k: 'd', x: rnd(['heart', 'cat', 'you', 'hug', 'star']) + '_' + (Math.random() * 1e6 | 0) });
    
    // human slips: a typo then 「*」correction, or a recalled message
    const r = Math.random();
    if (r < .12 && LIB.cats.typo) { const map = LIB.cats.typo.lines.map(l => l.split('>>').map(z => z.trim())).filter(z => z[0] && z[1]); const bi = bubbles.findIndex(z => z.k === 't' && map.some(([ok]) => z.x.includes(ok)));
      if (bi >= 0) { const opts = map.filter(([ok]) => bubbles[bi].x.includes(ok)); const [ok, bad] = rnd(opts); const at = bubbles[bi].x.lastIndexOf(ok); bubbles.splice(bi + 1, 0, { k: 't', x: '*' + ok }); bubbles[bi] = { k: 't', x: bubbles[bi].x.slice(0, at) + bad + bubbles[bi].x.slice(at + ok.length) }; } }
    else if (r < .17 && LIB.cats.recall && !['insult', 'fight', 'sad', 'sick'].includes(cat)) { const [a, b] = pick('recall').split('>>'); bubbles = [{ k: 't', x: a.trim(), rc: 1 }].concat(toBubbles(fill(b || '嗯。', ctx))).concat(bubbles.slice(0, 2)); }
    // sometimes end with a question that starts a mini-script
    ST.scGap++; if (!ST.sc && ST.scGap >= 3 && LIB.cats.script && Math.random() < .22 && !['insult', 'fight'].includes(cat)) { const l = pick('script'); ST.sc = { l, ts: Date.now() }; ST.scGap = 0; bubbles.push({ k: 't', x: fill(l.split('>>')[0], ctx) }); }
    return { cat, bubbles: bubbles.slice(0, 7), busy }; }
  let busyN = 0, typingOn = false, gen = 0, dblT = null;
  function deliver(bubbles, cat, opt) { opt = opt || {}; busyN++; const my = ++gen; let i = 0;
    const next = () => { if (i >= bubbles.length) { busyN--; typingOn = false; redraw(); maybeTweet(cat); armDouble(); return; }
      const b = bubbles[i++]; const len = b.k === 't' ? [...b.x].length : 6; const wait = /^\*/.test(b.x || '') ? 500 + Math.random() * 500 : Math.min(2600, Math.max(550, 400 + len * 90 + Math.random() * 600));
      typingOn = true; redraw(); setTimeout(() => { const msg = Object.assign({ d: 'in', ts: Date.now() }, b); CH.m.push(msg); if (!inChat()) { CH.unread++; A && A.toast('迟宵 发来一条私信'); badge(); } saveChat(); typingOn = false; redraw();
        if (b.rc) { setTimeout(() => { msg.k = 'rc'; saveChat(); redraw(); setTimeout(next, 900 + Math.random() * 900); }, 1400 + Math.random() * 1200); return; }
        setTimeout(next, i < bubbles.length ? 300 + Math.random() * 700 : 0); }, wait); };
    // read receipt: 已发送 → 已读 after a varied delay (longer when he is in a meeting)
    ST.read = 0; redraw(); const rd = opt.busy ? 9e3 + Math.random() * 14e3 : 700 + Math.random() * (Math.random() < .25 ? 6000 : 2200);
    setTimeout(() => { ST.read = 1; saveChat(); redraw(); setTimeout(next, opt.busy ? 1500 : 500 + Math.random() * 1500); }, rd); }
  // if you go quiet after his reply, he double-texts (max twice)
  function armDouble() { clearTimeout(dblT); if (ST.dbl >= 2 || !LIB.cats.double) return; dblT = setTimeout(() => { if (busyN || document.hidden) return armDouble(); ST.dbl++; const l = ST.dbl === 1 ? pick('double', x => !x.includes('人呢')) : pick('double', x => x.includes('人呢') || x.includes('去哪') || x.includes('睡着') || x.includes('说错')); deliverNoRead(toBubbles(fill(l, {}))); }, (60 + Math.random() * 60) * 1e3); }
  function deliverNoRead(b) { busyN++; typingOn = true; redraw(); setTimeout(() => { busyN--; typingOn = false; b.forEach(z => CH.m.push(Object.assign({ d: 'in', ts: Date.now() }, z))); if (!inChat()) { CH.unread += b.length; A && A.toast('迟宵：' + (b[0].x || '…')); badge(); } saveChat(); redraw(); armDouble(); }, 1200 + Math.random() * 1200); }
  function userSend(text, img) { clearTimeout(dblT); ST.dbl = 0; ST.turns++; CH.m.push(img ? { d: 'out', k: 'img', x: img, ts: Date.now() } : { d: 'out', k: 't', x: text, ts: Date.now() }); saveChat(); redraw(true);
    if (busyN) { pend = (pend || '') + ' ' + (text || ''); pendImg = pendImg || !!img; return; } // he answers several quick messages together
    const r = compose(text || '', !!img); deliver(r.bubbles, r.cat, r); }
  let pend = '', pendImg = false;
  setInterval(() => { if (!busyN && (pend || pendImg)) { const t = pend.trim(), im = pendImg; pend = ''; pendImg = false; const r = compose(t, im && !t); deliver(r.bubbles, r.cat, r); } }, 1500);

  // ---------------- auto tweets ----------------
  let TW = ls(TW_KEY, null); if (!TW) TW = { used: [], next: Date.now() + 90e3, lastTrig: 0, n: 0 };
  const saveTw = () => put(TW_KEY, TW);
  function postTweet(filter) { const pool = ZD.TWEETS.map((t, i) => [t, i]).filter(([t, i]) => (!filter || t.t === filter) && !TW.used.includes(i)); let cand = pool.length ? pool : ZD.TWEETS.map((t, i) => [t, i]).filter(([t]) => !filter || t.t === filter);
    if (!cand.length) return false; const [t, i] = rnd(cand); TW.used.push(i); if (TW.used.length > ZD.TWEETS.length - 5) TW.used = TW.used.slice(-20);
    const ts = Date.now(), p = { id: 'z' + ts, u: 'me', ts, x: t.x, img: t.d ? ['art:zk_' + t.d + '_' + (Math.random() * 1e6 | 0)] : [], l: Math.random() * 40 | 0, r: Math.random() * 6 | 0, q: Math.random() * 2 | 0, v: 80 + Math.random() * 900 | 0, bm: Math.random() * 5 | 0, c: [] };
    A.addPost(p); TW.n++; saveTw(); A.toast('初雪 发布了新帖子'); pill(); return true; }
  function maybeTweet(cat) { if (!A || !cat) return; if (!ZD.TWEETS.some(t => t.t === cat)) return; if (Date.now() - TW.lastTrig < 45e3) return; const p = { miss: .7, love: .55, hug: .5, dark: .7, cantsleep: .5, sad: .45, jealous: .5, fight: .4, snow: .5 }[cat] || .25; if (Math.random() > p) return;
    TW.lastTrig = Date.now(); saveTw(); setTimeout(() => postTweet(cat), 6e3 + Math.random() * 9e3); }
  function tick() { if (document.hidden || !A) return; if (Date.now() >= TW.next) { postTweet(); TW.next = Date.now() + (3 + Math.random() * 3) * 60e3; saveTw(); } }
  function pill() { const h = location.hash; if (!(h === '' || h === '#/' || h.startsWith('#/home'))) return; document.querySelectorAll('.zk-pill').forEach(e => e.remove()); const b = document.createElement('button'); b.className = 'zk-pill'; b.innerHTML = '<img src="' + A.src(A.S.pf.avatar) + '">↑ 新帖子'; b.onclick = () => { b.remove(); A.route(); scrollTo({ top: 0, behavior: 'smooth' }); }; document.body.appendChild(b); setTimeout(() => b.remove(), 12000); }

  // ---------------- DM views ----------------
  const inChat = () => location.hash === '#/messages/cx';
  function tstr(ts) { const t = new Date(ts), h = t.getHours(); return (h < 12 ? '上午 ' : '下午 ') + ((h % 12) || 12) + ':' + String(t.getMinutes()).padStart(2, '0'); }
  function dstr(ts) { const t = new Date(ts), n = new Date(); const d0 = new Date(n.getFullYear(), n.getMonth(), n.getDate()).getTime(); if (ts >= d0) return '今天'; if (ts >= d0 - 864e5) return '昨天'; return (t.getMonth() + 1) + '月' + t.getDate() + '日'; }
  function badge() { const b = document.querySelector('.nav [data-r="messages"]'); if (!b) return; let d = b.querySelector('.dot'); if (CH.unread > 0) { if (!d) { d = document.createElement('span'); d.className = 'dot'; b.appendChild(d); } d.textContent = CH.unread; } else if (d) d.remove(); }
  function listRow() { const l = CH.m[CH.m.length - 1]; const prev = !l ? '开始和迟宵聊天吧' : (l.d === 'out' ? '你：' : '') + (l.k === 't' ? l.x : l.k === 'img' ? '[图片]' : l.k === 'd' ? '[画]' : l.k === 'rc' ? '对方撤回了一条消息' : l.x);
    return '<div class="li zk-row' + (CH.unread ? ' unread' : '') + '" data-act="go" data-r="messages/cx"><img class="av" src="' + CX.av + '"><div class="bd"><div class="t1"><b>' + CX.n + '</b><span class="g">@' + CX.h + (l ? ' · ' + A.rel(l.ts) : '') + '</span></div><div class="t2">' + esc(prev) + '</div></div>' + (CH.unread ? '<i class="zk-ub"></i>' : '') + '</div>'; }
  function msgHTML() { const cav = CX.av, mav = A.uAv('you'); let h = '<div class="zk-pc"><img src="' + cav + '" data-zk="avcx"><b>' + CX.n + '</b><div class="g">@' + CX.h + '</div><p>' + CX.bio + '</p><div class="g">加入于 ' + CX.joined + ' · ' + CX.fol + ' 关注者</div><div class="g zk-mut">你们互相关注</div></div>';
    let lastDay = '', lastOutIdx = -1; CH.m.forEach((m, i) => { if (m.d === 'out') lastOutIdx = i; });
    CH.m.forEach((m, i) => { const day = dstr(m.ts); if (day !== lastDay) { h += '<div class="zk-day">' + day + '</div>'; lastDay = day; }
      if (m.k === 'rc') { h += '<div class="zk-rc">对方撤回了一条消息</div>'; return; }
      const nx = CH.m[i + 1], endGrp = !nx || nx.d !== m.d || nx.ts - m.ts > 3e5 || dstr(nx.ts) !== day;
      const body = m.k === 's' ? '<div class="zk-stk">' + esc(m.x) + '</div>' : m.k === 'd' ? '<img class="zk-img" src="' + drawURL(m.x) + '" data-zv="1">' : m.k === 'img' ? '<img class="zk-img" src="' + m.x + '" data-zv="1">' : '<div class="zk-b">' + esc(m.x) + '</div>';
      h += '<div class="zk-m ' + m.d + (endGrp ? ' end' : '') + (m.k !== 't' ? ' zm' : '') + '">' + (m.d === 'in' ? (endGrp ? '<img class="zk-av" src="' + cav + '" data-zk="avcx">' : '<i class="zk-av"></i>') : '') + body + (m.d === 'out' ? (endGrp ? '<img class="zk-av zk-me" src="' + mav + '" data-zk="avme">' : '<i class="zk-av zk-me"></i>') : '') + '</div>';
      if (endGrp) h += '<div class="zk-t ' + m.d + '">' + tstr(m.ts) + (i === lastOutIdx && m.d === 'out' ? ' · ' + (ST.read || CH.m.slice(i + 1).some(z => z.d === 'in') ? '已读' : '已发送') : '') + '</div>'; });
    if (typingOn) h += '<div class="zk-m in end"><img class="zk-av" src="' + cav + '"><div class="zk-b zk-typ"><i></i><i></i><i></i></div></div>';
    if (!CH.m.length && !typingOn) h += '<div class="zk-hint">迟宵只会用他提前准备好的字卡回复你。<br>点右上角 ⓘ 可以编辑字卡库。</div>';
    return h; }
  function redraw(force) { if (!inChat()) { badge(); return; } const box = document.getElementById('zkmsgs'); if (!box) return; const atBottom = force || box.scrollHeight - box.scrollTop - box.clientHeight < 140; box.innerHTML = msgHTML(); const md = document.getElementById('zkmood'); if (md) md.textContent = moodLabel(); const hi = document.getElementById('zkhav'); if (hi && hi.getAttribute('src') !== CX.av) hi.src = CX.av; if (atBottom) box.scrollTop = box.scrollHeight; }
  const EMOJIS = ['🥺', '❤️', '😘', '🫂', '😭', '😡', '🥰', '😳', '🐱', '🐴', '❄️', '🎄', '🌙', '☀️', '🍰', '👀', '😴', '🤍'];
  function chat() { CH.unread = 0; saveChat(); const app = A.app; document.body.classList.add('zk-on');
    app.innerHTML = '<div class="zk"><div class="zk-hd"><button class="ib" data-zk="back" aria-label="返回">' + A.ic('back') + '</button><div class="zk-who" data-zk="info"><img id="zkhav" src="' + CX.av + '" data-zk="avcx"><b>' + CX.n + '</b><span class="zk-mood" id="zkmood">' + moodLabel() + '</span></div><button class="ib" data-zk="info" aria-label="信息"><svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg></button></div>' +
      '<div class="zk-msgs" id="zkmsgs"></div><div class="zk-emo" id="zkemo" hidden>' + EMOJIS.map(e => '<button data-e="' + e + '">' + e + '</button>').join('') + '</div>' +
      '<div class="zk-in"><button class="ib" data-zk="img" aria-label="图片"><svg class="i" viewBox="0 0 24 24"><rect x="3.5" y="4.5" width="17" height="15" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="m4 18 5-5 4 4 3-3 4 4"/></svg></button><button class="ib" data-zk="emo" aria-label="表情"><svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M8.5 14.5c1 1.3 2.2 2 3.5 2s2.5-.7 3.5-2"/><circle cx="9.3" cy="10" r=".9" fill="currentColor"/><circle cx="14.7" cy="10" r=".9" fill="currentColor"/></svg></button><div class="zk-field"><textarea id="zkin" rows="1" placeholder="开始写私信" enterkeyhint="send"></textarea></div><button class="ib zk-send" data-zk="send" aria-label="发送" disabled><svg class="i" viewBox="0 0 24 24"><path d="M4 12 20 4l-5 16-3-7z" fill="currentColor"/></svg></button></div><input type="file" accept="image/*" id="zkf" hidden></div>';
    redraw(true); const t = document.getElementById('zkin'), sb = app.querySelector('.zk-send');
    const fit = () => { t.style.height = 'auto'; t.style.height = Math.min(120, t.scrollHeight) + 'px'; sb.disabled = !t.value.trim(); };
    t.oninput = fit; t.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); send(); } };
    const send = () => { const x = t.value.trim(); if (!x) return; t.value = ''; fit(); userSend(x); };
    app.querySelector('.zk').onclick = e => { const z = e.target.closest('[data-zk]'), em = e.target.closest('[data-e]'), zv = e.target.closest('[data-zv]');
      if (em) { t.value += em.dataset.e; fit(); return; }
      if (zv) { A.viewer([{ s: zv.src }], 0); return; }
      if (!z) return; const k = z.dataset.zk;
      if (k === 'back') history.length > 1 ? history.back() : A.go('messages');
      else if (k === 'send') send();
      else if (k === 'emo') { const p = document.getElementById('zkemo'); p.hidden = !p.hidden; }
      else if (k === 'img') document.getElementById('zkf').click();
      else if (k === 'info') info();
      else if (k === 'avcx') avSheet('cx');
      else if (k === 'avme') avSheet('me'); };
    document.getElementById('zkf').onchange = e => { const fl = e.target.files[0]; e.target.value = ''; if (fl) A.shrink(fl, 900).then(u => userSend('', u)); };
    vv(); }
  function info() { A.sheet('<div class="zk-ih"><img src="' + CX.av + '"><div><b>' + CX.n + '</b><div class="g">@' + CX.h + ' · 字卡 ' + totalLines() + ' 张</div></div></div>', [
    { t: '字卡库（查看 / 编辑台词）', ic: 'copy', f: libPanel },
    { t: '更换迟宵的头像', ic: 'cam', f: () => avSheet('cx') },
    { t: '修改我的头像和名字', ic: 'user', f: () => A.meEdit() },
    { t: '去看初雪的主页', ic: 'home', f: () => A.go('') },
    { t: '让初雪现在发一条帖子', ic: 'plus', f: () => { postTweet(); } },
    { t: '清空聊天记录', ic: 'trash', red: 1, f() { if (confirm('清空和迟宵的全部私信？')) { CH.m = []; CH.recent = []; CH.st.sc = null; CH.st.topic = null; CH.st.prevU = ''; CH.st.md = { c: 0, j: 0, h: 0, p: 0 }; saveChat(); redraw(true); A.toast('聊天记录已清空'); } } }]); }

  // ---------------- avatars (both sides) ----------------
  function avSheet(who) { const cx = who === 'cx'; const cur = cx ? CX.av : A.uAv('you'); const custom = cx ? !!A.S.cxav : !!A.S.me.av;
    A.sheet('<div class="zk-ih zk-avh"><img src="' + cur + '"><div><b>' + (cx ? '迟宵的头像' : '我的头像') + '</b><div class="g">' + (cx ? '换了以后主页、帖子、私信、评论都会一起变' : '用于私信、回复和喜欢') + '</div></div></div>', [
      { t: '从相册选择（方形裁剪）', ic: 'cam', f: () => pickPhoto(who) },
      { t: cx ? '恢复默认证件照' : '恢复默认头像', ic: 'reset', f() { if (cx) A.setCxAv(null); else A.setMeAv(null); redraw(); A.toast('已恢复默认头像'); } },
      { t: '查看大图', ic: 'search', f: () => A.viewer([{ s: cur }], 0) }].filter((x, i) => i !== 1 || custom || cx && A.S.pf.avatar !== 'idphoto.jpg')); }
  function pickPhoto(who) { const f = document.createElement('input'); f.type = 'file'; f.accept = 'image/*'; f.style.display = 'none'; document.body.appendChild(f);
    f.onchange = () => { const fl = f.files[0]; f.remove(); if (!fl) return; A.shrink(fl, 1400).then(u => A.cropper(u, 1, true, out => { if (who === 'cx') A.setCxAv(out); else A.setMeAv(out); redraw(); A.toast(who === 'cx' ? '迟宵的头像已更换' : '你的头像已更换'); })); }; f.click(); }
  function whatsNew() { const K = 'chixiao_whatsnew_v2'; if (localStorage.getItem(K)) return; localStorage.setItem(K, '1'); const o = document.createElement('div'); o.className = 'ovl zk-wn';
    o.innerHTML = '<div class="sheet"><div class="grab"></div><h3>更新了什么</h3><ul><li><b>两边头像都能换</b>：私信里点迟宵或你自己的头像 → 更换头像（相册方形裁剪 / 恢复默认证件照）。迟宵的新头像会同步到主页、帖子和评论。</li><li><b>迟宵更像真人了</b>：字卡 ' + totalLines() + ' 张，会记得你刚说的话、引用你的原话、追问、连着发几条、偶尔打错字再更正、撤回消息。</li><li><b>有心情了</b>：粘人 / 吃醋 / 委屈 / 开心，会持续好几句，名字下面能看到。</li><li><b>小剧本</b>：他会问你问题，再根据你说好、不好或别的回答接话。</li><li>开会时回得慢、深夜会怕黑、你不回他会追问「宝宝？」。</li><li>仍然没有 AI，全是预设字卡；你改过的字卡都还在，新字卡已合并进去。</li></ul><button class="cancel">知道了</button></div>';
    o.onclick = e => { if (e.target === o || e.target.closest('.cancel')) o.remove(); }; document.body.appendChild(o); }

  // ---------------- 字卡库 editor ----------------
  function libPanel() { const o = document.createElement('div'); o.className = 'full zk-lib'; document.body.appendChild(o); let open = null;
    const draw = () => { const ks = Object.keys(LIB.cats);
      o.innerHTML = '<div class="bar"><button class="ib" data-l="x">' + A.ic('x') + '</button><h2 style="flex:1;font-size:17px">字卡库</h2><button class="btn-b" data-l="done">完成</button></div><div class="scroll">' +
        '<p class="zk-sum">共 <b>' + totalLines() + '</b> 张字卡 · ' + ks.length + ' 类。迟宵只会从这里挑话回你；关键词命中哪一类，就从哪一类里抽。</p>' +
        '<div class="zk-tools"><button data-l="exp">导出 JSON</button><button data-l="imp">导入 JSON</button><button data-l="addc">＋ 新类别</button><button data-l="reset" class="red">恢复默认</button></div>' +
        ks.map(k => { const c = LIB.cats[k], op = open === k; return '<div class="zk-cat' + (op ? ' op' : '') + '"><button class="zk-ch" data-l="tog" data-k="' + k + '"><b>' + esc(c.name) + '</b><span class="g">' + c.lines.length + ' 张</span><svg class="i" viewBox="0 0 24 24"><path d="m8 10 4 4 4-4"/></svg></button>' + (op ? '<div class="zk-cb"><div class="zk-kw">' + (c.kw.length ? c.kw.map((w, i) => '<span>' + esc(w) + '<button data-l="dkw" data-k="' + k + '" data-i="' + i + '">×</button></span>').join('') : '<em class="g">' + (AUTO.includes(k) ? '自动触发，无需关键词' + (/>>/.test(c.lines[0] || '') ? '（格式：用 >> 分段）' : '') : '还没有关键词') + '</em>') + '<button class="zk-add" data-l="akw" data-k="' + k + '">＋ 关键词</button></div>' +
          c.lines.map((l, i) => '<div class="zk-ln"><span>' + esc(l).replace(/\|/g, '<i class="zk-sep">｜</i>') + '</span><button data-l="dln" data-k="' + k + '" data-i="' + i + '" aria-label="删除">' + A.ic('trash') + '</button></div>').join('') +
          '<div class="zk-new"><textarea rows="2" placeholder="新字卡。用 | 分成几条气泡，[s:🥺] 发表情，[d:heart] 发画" data-k="' + k + '"></textarea><button class="btn-blue" data-l="aln" data-k="' + k + '">添加</button></div>' + (ZD.CATS[k] ? '' : '<button class="zk-delc" data-l="delc" data-k="' + k + '">删除这个类别</button>') + '</div>' : '') + '</div>'; }).join('') +
        '<p class="zk-sum g">可用的画：' + DNAMES.join('、') + '</p><div style="height:40px"></div></div><input type="file" accept="application/json,.json" hidden id="zkj">';
      o.querySelector('#zkj').onchange = e => { const fl = e.target.files[0]; e.target.value = ''; if (!fl) return; fl.text().then(s => { const d = JSON.parse(s); const cats = d.cats || d; if (!cats || typeof cats !== 'object' || !Object.values(cats).every(c => c && Array.isArray(c.lines))) throw 0; Object.values(cats).forEach(c => { c.kw = c.kw || []; c.name = c.name || '未命名'; }); LIB = { v: ZD.VER, cats }; saveLib(); draw(); A.toast('已导入 ' + totalLines() + ' 张字卡'); }).catch(() => A.toast('文件格式不对')); }; };
    o.onclick = e => { const b = e.target.closest('[data-l]'); if (!b) return; const k = b.dataset.k, c = LIB.cats[k], L = b.dataset.l;
      if (L === 'x' || L === 'done') { o.remove(); if (inChat()) redraw(); return; }
      if (L === 'tog') { open = open === k ? null : k; draw(); return; }
      if (L === 'dln') { if (c.lines.length <= 1) return A.toast('每类至少留一张'); c.lines.splice(+b.dataset.i, 1); saveLib(); draw(); A.toast('已删除'); return; }
      if (L === 'aln') { const ta = o.querySelector('textarea[data-k="' + k + '"]'); const v = ta.value.trim(); if (!v) return ta.focus(); c.lines.push(v.replace(/\n/g, '|')); saveLib(); draw(); A.toast('已添加字卡'); return; }
      if (L === 'akw') { const v = prompt('新关键词（用户消息里包含它就会触发「' + c.name + '」）'); if (v && v.trim()) { v.split(/[,，\s]+/).filter(Boolean).forEach(w => c.kw.includes(w) || c.kw.push(w)); saveLib(); draw(); } return; }
      if (L === 'dkw') { c.kw.splice(+b.dataset.i, 1); saveLib(); draw(); return; }
      if (L === 'addc') { const n = prompt('新类别名称'); if (!n || !n.trim()) return; const id = 'u' + Date.now(); LIB.cats[id] = { name: n.trim(), kw: [], lines: ['嗯。|宝宝……抱抱……'] }; open = id; saveLib(); draw(); return; }
      if (L === 'delc') { if (confirm('删除类别「' + c.name + '」？')) { delete LIB.cats[k]; open = null; saveLib(); draw(); } return; }
      if (L === 'reset') { if (confirm('恢复默认字卡库？你的修改会丢失。')) { LIB = { v: ZD.VER, cats: clone(ZD.CATS) }; saveLib(); open = null; draw(); A.toast('已恢复默认'); } return; }
      if (L === 'imp') { o.querySelector('#zkj').click(); return; }
      if (L === 'exp') { const blob = new Blob([JSON.stringify(LIB, null, 1)], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = '迟宵字卡库.json'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); A.toast('已导出'); } };
    draw(); }

  // keep the input above the on-screen keyboard
  function vv() { const v = window.visualViewport; const set = () => { const kb = v ? Math.max(0, innerHeight - v.height - v.offsetTop) : 0; document.documentElement.style.setProperty('--kb', kb + 'px'); document.documentElement.style.setProperty('--vh', (v ? v.height : innerHeight) + 'px'); document.documentElement.style.setProperty('--vt', (v ? v.offsetTop : 0) + 'px'); const b = document.getElementById('zkmsgs'); if (b && kb) b.scrollTop = b.scrollHeight; };
    if (v && !vv.on) { v.addEventListener('resize', set); v.addEventListener('scroll', set); vv.on = 1; } set(); }

  window.XZ = {
    init(a) { A = a; setTimeout(whatsNew, 900); setInterval(tick, 20e3); setTimeout(tick, 5e3); addEventListener('hashchange', () => { if (!inChat()) document.body.classList.remove('zk-on'); }); },
    chat, listRow, badge, unread: () => CH.unread, drawURL, totalLines, postTweet, libPanel, _classify: classify
  };
})();

// 卡匣导入 · 把酒馆角色卡直接送进「卡匣」
// SillyTavern / TauriTavern 第三方前端扩展（纯前端，无服务器插件）
const MODULE = 'kaxia_tt';
const DEFAULT_URL = 'https://xingxingxingxiao44-create.github.io/xiaoshouji2/kaxia/';
const READY_TIMEOUT = 30000;
const DONE_TIMEOUT = 90000;

const ICON = {
    box: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8l-9-5-9 5v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    reload: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
};

function ctx() { return SillyTavern.getContext(); }

function settings() {
    const c = ctx();
    const all = c.extensionSettings;
    if (!all[MODULE] || typeof all[MODULE] !== 'object') all[MODULE] = {};
    const s = all[MODULE];
    if (!s.url) s.url = DEFAULT_URL;
    return s;
}
function saveSettings() { try { ctx().saveSettingsDebounced(); } catch (e) { /* ignore */ } }

function esc(s) {
    return String(s ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}
function toast(msg, kind = 'info') {
    try { if (window.toastr) return window.toastr[kind](msg, '卡匣导入'); } catch (e) { /* ignore */ }
    console.log('[卡匣导入]', msg);
}
function el(html) { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; }

function kaxiaUrl(hash = true) {
    let u = String(settings().url || DEFAULT_URL).trim();
    if (!/^https?:\/\//i.test(u)) u = 'https://' + u;
    u = u.replace(/#.*$/, '');
    return hash ? u + '#from=tt' : u;
}

function charList() {
    const c = ctx();
    return (c.characters || []).map((ch, index) => ({ ch, index })).filter(x => x.ch && x.ch.avatar);
}
function currentChar() {
    const c = ctx();
    const id = c.characterId;
    if (id === undefined || id === null || id === '') return null;
    const ch = (c.characters || [])[Number(id)];
    return ch && ch.avatar ? ch : null;
}
function thumb(avatar) {
    try { const c = ctx(); if (typeof c.getThumbnailUrl === 'function') return c.getThumbnailUrl('avatar', avatar); } catch (e) { /* ignore */ }
    return '/thumbnail?type=avatar&file=' + encodeURIComponent(avatar);
}
function safeName(s) {
    return (String(s || 'card').replace(/[\\/:*?"<>|\u0000-\u001f]+/g, '_').trim().slice(0, 80)) || 'card';
}

// ---------- 导出 ----------
function isPng(buf) {
    const u = new Uint8Array(buf, 0, Math.min(8, buf.byteLength));
    return u.length === 8 && u[0] === 0x89 && u[1] === 0x50 && u[2] === 0x4e && u[3] === 0x47;
}
async function post(url, body) {
    return fetch(url, { method: 'POST', headers: ctx().getRequestHeaders(), body: JSON.stringify(body) });
}
async function exportOne(ch) {
    const base = safeName(ch.name || String(ch.avatar).replace(/\.[^.]+$/, ''));
    // 1) 标准 PNG 导出（与酒馆「导出 PNG」一样，世界书 / 正则都写在卡里）
    try {
        const r = await post('/api/characters/export', { format: 'png', avatar_url: ch.avatar });
        if (r.ok) {
            const buf = await r.arrayBuffer();
            if (buf.byteLength > 64 && isPng(buf)) return { name: ch.name, filename: base + '.png', mime: 'image/png', data: buf, via: 'png' };
        }
    } catch (e) { console.warn('[卡匣导入] PNG 导出失败', ch.name, e); }
    // 2) JSON 导出兜底
    try {
        const r = await post('/api/characters/export', { format: 'json', avatar_url: ch.avatar });
        if (r.ok) {
            const txt = await r.text();
            JSON.parse(txt);
            return { name: ch.name, filename: base + '.json', mime: 'application/json', data: new TextEncoder().encode(txt).buffer, via: 'json' };
        }
    } catch (e) { console.warn('[卡匣导入] JSON 导出失败', ch.name, e); }
    // 3) 读取完整角色数据，自己拼一份 chara_card_v2
    let full = ch;
    try {
        const r = await post('/api/characters/get', { avatar_url: ch.avatar });
        if (r.ok) full = await r.json();
    } catch (e) { /* use in-memory */ }
    const d = Object.assign({}, full.data || {});
    for (const k of ['name', 'description', 'personality', 'scenario', 'first_mes', 'mes_example', 'creator_notes', 'tags']) {
        if (d[k] === undefined && full[k] !== undefined) d[k] = full[k];
    }
    if (!d.name && !d.description && !d.first_mes) throw new Error('导出失败');
    const card = { spec: 'chara_card_v2', spec_version: '2.0', data: d };
    return { name: ch.name, filename: base + '.json', mime: 'application/json', data: new TextEncoder().encode(JSON.stringify(card)).buffer, via: 'data' };
}
async function exportMany(chars, onStep) {
    const out = [], errs = [];
    for (let i = 0; i < chars.length; i++) {
        onStep && onStep(i, chars.length, chars[i]);
        try { out.push(await exportOne(chars[i])); } catch (e) { errs.push((chars[i].name || chars[i].avatar) + '：' + (e.message || '导出失败')); }
    }
    onStep && onStep(chars.length, chars.length);
    return { cards: out, errors: errs };
}

function downloadCards(cards) {
    cards.forEach((c, i) => setTimeout(() => {
        const blob = new Blob([c.data], { type: c.mime });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = c.filename;
        document.body.appendChild(a);
        a.click();
        setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
    }, i * 350));
}
async function exportAndDownload(chars) {
    if (!chars.length) return toast('先选几张卡', 'warning');
    toast('正在导出 ' + chars.length + ' 张…');
    const { cards, errors } = await exportMany(chars);
    if (cards.length) downloadCards(cards);
    if (errors.length) toast(errors.length + ' 张导出失败：' + errors.slice(0, 3).join('；'), 'error');
    else toast('已下载 ' + cards.length + ' 个文件，去卡匣「从文件导入」就行', 'success');
}

// ---------- 全屏卡匣 ----------
let OV = null; // { root, frame, ready:Promise, readyOk, status(), ... }

function closeOverlay() {
    if (!OV) return;
    const o = OV; OV = null;
    window.removeEventListener('message', o.onMsg);
    clearInterval(o.pinger);
    o.root.classList.remove('kxt-on');
    setTimeout(() => o.root.remove(), 220);
    document.documentElement.classList.remove('kxt-lock');
}

function openOverlay() {
    if (OV) return OV;
    const root = el(`<div class="kxt-ov" data-tt-mobile-surface="fullscreen-window">
        <div class="kxt-bar">
            <div class="kxt-logo">${ICON.box}</div>
            <div class="kxt-tt"><b>卡匣</b><span class="kxt-st">正在打开…</span></div>
            <button class="kxt-ib kxt-rl" title="重新加载">${ICON.reload}</button>
            <button class="kxt-ib kxt-x" title="关闭">${ICON.close}</button>
        </div>
        <div class="kxt-prog"><i></i></div>
        <div class="kxt-fw"><iframe class="kxt-if" allow="clipboard-read; clipboard-write" referrerpolicy="no-referrer"></iframe>
            <div class="kxt-msg"></div></div>
    </div>`);
    document.body.appendChild(root);
    document.documentElement.classList.add('kxt-lock');
    const frame = root.querySelector('iframe');
    const o = { root, frame, readyOk: false, waiters: [], done: {} };
    o.status = (t, kind) => { const s = root.querySelector('.kxt-st'); s.textContent = t; s.className = 'kxt-st' + (kind ? ' kxt-' + kind : ''); };
    o.progress = (p) => { const b = root.querySelector('.kxt-prog'); b.classList.toggle('kxt-show', p !== null); b.querySelector('i').style.width = Math.round((p || 0) * 100) + '%'; };
    o.msg = (html) => { const m = root.querySelector('.kxt-msg'); m.innerHTML = html || ''; m.classList.toggle('kxt-show', !!html); return m; };
    o.onMsg = (ev) => {
        if (!o.frame.contentWindow || ev.source !== o.frame.contentWindow) return;
        const d = ev.data;
        if (!d || typeof d !== 'object') return;
        if (d.type === 'kaxia-ready') {
            if (!o.readyOk) { o.readyOk = true; clearInterval(o.pinger); o.waiters.splice(0).forEach(f => f(true)); }
        } else if (d.type === 'kaxia-import-done') {
            const f = o.done[d.id]; if (f) { delete o.done[d.id]; f(d); }
        }
    };
    window.addEventListener('message', o.onMsg);
    o.load = () => {
        o.readyOk = false;
        o.status('正在打开…');
        o.msg('');
        frame.src = 'about:blank';
        setTimeout(() => { frame.src = kaxiaUrl(true); }, 30);
        clearInterval(o.pinger);
        o.pinger = setInterval(() => { try { frame.contentWindow && frame.contentWindow.postMessage({ type: 'kaxia-ping' }, '*'); } catch (e) { /* ignore */ } }, 700);
    };
    o.waitReady = (ms = READY_TIMEOUT) => o.readyOk ? Promise.resolve(true) : new Promise(res => {
        const t = setTimeout(() => res(false), ms);
        o.waiters.push(v => { clearTimeout(t); res(v); });
    });
    frame.addEventListener('load', () => { if (!o.readyOk && frame.src !== 'about:blank' && !o.busy) o.status('卡匣'); });
    root.querySelector('.kxt-x').onclick = closeOverlay;
    root.querySelector('.kxt-rl').onclick = () => o.load();
    OV = o;
    o.load();
    requestAnimationFrame(() => root.classList.add('kxt-on'));
    o.waitReady().then(ok => { if (OV === o && !o.busy) o.status(ok ? '已连接' : '卡匣没有回应', ok ? 'ok' : 'err'); });
    return o;
}

let reqSeq = 0;
async function sendToKaxia(chars) {
    chars = (chars || []).filter(Boolean);
    if (!chars.length) return toast('先选几张卡', 'warning');
    const o = openOverlay();
    o.busy = true;
    o.progress(0);
    const { cards, errors } = await exportMany(chars, (i, n) => { o.status(`正在导出 ${Math.min(i + 1, n)}/${n}`); o.progress(i / n * 0.6); });
    if (OV !== o) return;
    if (!cards.length) {
        o.busy = false; o.progress(null); o.status('导出失败', 'err');
        o.msg(`<b>没能导出角色卡</b><p>${esc(errors.slice(0, 5).join('\n'))}</p>`);
        return;
    }
    o.status('等待卡匣就绪…');
    const ok = await o.waitReady();
    if (OV !== o) return;
    if (!ok) {
        o.busy = false; o.progress(null); o.status('卡匣没有回应', 'err');
        const m = o.msg(`<b>卡匣没有回应</b><p>可能是网络慢、卡匣链接不对，或者这个卡匣还是旧版（需要 v7.2 以上）。</p>
            <div class="kxt-row"><button class="kxt-btn kxt-dk kxt-retry">再试一次</button><button class="kxt-btn kxt-dl">下载卡片文件</button></div>`);
        m.querySelector('.kxt-retry').onclick = () => { o.load(); sendToKaxia(chars); };
        m.querySelector('.kxt-dl').onclick = () => downloadCards(cards);
        return;
    }
    const id = 'tt' + Date.now() + '_' + (++reqSeq);
    o.status(`正在送入 ${cards.length} 张…`); o.progress(0.75);
    const result = await new Promise(res => {
        const t = setTimeout(() => { delete o.done[id]; res(null); }, DONE_TIMEOUT);
        o.done[id] = d => { clearTimeout(t); res(d); };
        o.frame.contentWindow.postMessage({ type: 'kaxia-import', id, source: 'tauritavern', cards: cards.map(c => ({ name: c.name, filename: c.filename, mime: c.mime, data: c.data })) }, '*');
    });
    if (OV !== o) return;
    o.busy = false;
    o.progress(1); setTimeout(() => OV === o && o.progress(null), 600);
    if (!result) { o.status('卡匣没有回复结果', 'err'); toast('卡匣没有回复结果，打开卡匣看看是否已导入', 'warning'); return; }
    const errs = errors.concat(result.errors || []);
    const n = result.count || 0;
    o.status(`已送到卡匣 ${n} 张` + (errs.length ? `，${errs.length} 张失败` : ''), errs.length ? 'warn' : 'ok');
    toast(`已送到卡匣 ${n} 张` + (errs.length ? `，${errs.length} 张失败` : ''), errs.length ? 'warning' : 'success');
    if (errs.length) console.warn('[卡匣导入] 失败', errs);
}

// ---------- 选卡 ----------
function openPicker(preselect) {
    const list = charList();
    if (!list.length) return toast('酒馆里还没有角色卡', 'warning');
    const sel = new Set(preselect ? [preselect] : []);
    const root = el(`<div class="kxt-pk" data-tt-mobile-surface="fullscreen-window">
        <div class="kxt-pkb">
            <div class="kxt-pkh"><b>送到卡匣</b><span class="kxt-cnt"></span><button class="kxt-ib kxt-x" title="关闭">${ICON.close}</button></div>
            <div class="kxt-sr">${ICON.search}<input type="search" placeholder="搜索角色名、作者、标签" autocomplete="off"></div>
            <div class="kxt-tools"><label class="kxt-all"><span class="kxt-cb"></span>全选</label><span class="kxt-tip">共 ${list.length} 张</span></div>
            <div class="kxt-list"></div>
            <div class="kxt-ft"><button class="kxt-btn kxt-dl">下载卡片文件</button><button class="kxt-btn kxt-dk kxt-go">发送</button></div>
        </div></div>`);
    document.body.appendChild(root);
    const L = root.querySelector('.kxt-list'), q = root.querySelector('input');
    const rows = list.map(({ ch }) => {
        const tags = Array.isArray(ch.tags) ? ch.tags : (ch.data && Array.isArray(ch.data.tags) ? ch.data.tags : []);
        const creator = (ch.data && ch.data.creator) || ch.creator || '';
        const r = el(`<div class="kxt-it" data-a="${esc(ch.avatar)}"><span class="kxt-cb"></span>
            <span class="kxt-av" data-i="${esc(String(ch.name || '?').trim().slice(0, 1))}"><img loading="lazy" alt="" src="${esc(thumb(ch.avatar))}" onerror="this.remove()"></span>
            <div class="kxt-nm"><b>${esc(ch.name || ch.avatar)}</b><small>${esc([creator, tags.slice(0, 3).join(' · ')].filter(Boolean).join(' · ') || ch.avatar)}</small></div></div>`);
        r._ch = ch; r._hay = [ch.name, creator, tags.join(' '), ch.avatar].join(' ').toLowerCase();
        r.onclick = () => { sel.has(ch) ? sel.delete(ch) : sel.add(ch); paint(); };
        L.appendChild(r);
        return r;
    });
    const visible = () => rows.filter(r => !r.hidden);
    function paint() {
        rows.forEach(r => r.classList.toggle('kxt-sel', sel.has(r._ch)));
        const v = visible();
        root.querySelector('.kxt-all').classList.toggle('kxt-sel', v.length > 0 && v.every(r => sel.has(r._ch)));
        root.querySelector('.kxt-cnt').textContent = sel.size ? `已选 ${sel.size}` : '';
        root.querySelector('.kxt-go').textContent = sel.size ? `发送 ${sel.size} 张` : '发送';
        root.querySelector('.kxt-go').disabled = root.querySelector('.kxt-dl').disabled = !sel.size;
    }
    q.oninput = () => {
        const k = q.value.trim().toLowerCase();
        rows.forEach(r => { r.hidden = !!k && !r._hay.includes(k); });
        root.querySelector('.kxt-tip').textContent = k ? `找到 ${visible().length} 张` : `共 ${list.length} 张`;
        paint();
    };
    root.querySelector('.kxt-all').onclick = () => {
        const v = visible(); const all = v.length && v.every(r => sel.has(r._ch));
        v.forEach(r => all ? sel.delete(r._ch) : sel.add(r._ch)); paint();
    };
    const close = () => { root.classList.remove('kxt-on'); setTimeout(() => root.remove(), 220); };
    root.querySelector('.kxt-x').onclick = close;
    root.addEventListener('click', e => { if (e.target === root) close(); });
    const chosen = () => rows.filter(r => sel.has(r._ch)).map(r => r._ch);
    root.querySelector('.kxt-go').onclick = () => { const c = chosen(); close(); sendToKaxia(c); };
    root.querySelector('.kxt-dl').onclick = () => exportAndDownload(chosen());
    paint();
    requestAnimationFrame(() => root.classList.add('kxt-on'));
    const first = preselect && rows.find(r => r._ch === preselect);
    if (first) setTimeout(() => first.scrollIntoView({ block: 'center' }), 60);
}

// ---------- 挂到酒馆界面 ----------
function settingsHtml() {
    return `<div class="kxt-set">
    <div class="inline-drawer">
        <div class="inline-drawer-toggle inline-drawer-header"><b>卡匣导入</b><div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div></div>
        <div class="inline-drawer-content">
            <div class="kxt-card">
                <label class="kxt-lb" for="kxt_url">卡匣地址</label>
                <input id="kxt_url" class="kxt-in" type="url" inputmode="url" spellcheck="false" placeholder="${DEFAULT_URL}">
                <div class="kxt-hint">默认是 GitHub 上的卡匣；用自己部署的卡匣（比如 workers.dev 的链接）就改成那个，需要卡匣 v7.2 以上。</div>
                <div class="kxt-row">
                    <button class="kxt-btn kxt-dk" id="kxt_open">打开卡匣</button>
                    <button class="kxt-btn" id="kxt_pick">选卡送到卡匣</button>
                </div>
                <div class="kxt-row">
                    <button class="kxt-btn kxt-sm" id="kxt_dl">下载卡片文件</button>
                    <button class="kxt-btn kxt-sm kxt-ghost" id="kxt_reset">恢复默认地址</button>
                </div>
                <div class="kxt-hint">酒馆里打开的卡匣，和手机浏览器里的卡匣是分开存的。想放进浏览器那份，用「下载卡片文件」再去卡匣导入。</div>
            </div>
        </div>
    </div></div>`;
}

function mountSettings() {
    if (document.getElementById('kxt_url')) return true;
    const host = document.getElementById('extensions_settings2') || document.getElementById('extensions_settings');
    if (!host) return false;
    const box = el(settingsHtml());
    host.appendChild(box);
    const inp = box.querySelector('#kxt_url');
    inp.value = settings().url;
    inp.addEventListener('change', () => { settings().url = inp.value.trim() || DEFAULT_URL; inp.value = settings().url; saveSettings(); toast('卡匣地址已保存', 'success'); });
    box.querySelector('#kxt_open').onclick = () => openOverlay();
    box.querySelector('#kxt_pick').onclick = () => openPicker(currentChar());
    box.querySelector('#kxt_dl').onclick = () => openPicker(currentChar());
    box.querySelector('#kxt_reset').onclick = () => { settings().url = DEFAULT_URL; inp.value = DEFAULT_URL; saveSettings(); toast('已恢复默认地址', 'success'); };
    return true;
}

function mountCharButton() {
    if (document.getElementById('kxt_char_btn')) return true;
    const exp = document.getElementById('export_button');
    const block = (exp && exp.parentElement) || document.querySelector('#avatar_controls .form_create_bottom_buttons_block') || document.querySelector('.form_create_bottom_buttons_block');
    if (!block) return false;
    const b = el(`<div id="kxt_char_btn" class="menu_button kxt-charbtn" title="送到卡匣" role="button" tabindex="0">${ICON.box}<span>送到卡匣</span></div>`);
    if (exp && exp.nextSibling) block.insertBefore(b, exp.nextSibling); else block.appendChild(b);
    b.addEventListener('click', (e) => {
        e.preventDefault(); e.stopPropagation();
        const ch = currentChar();
        if (ch) sendToKaxia([ch]); else openPicker(null);
    });
    b.addEventListener('contextmenu', (e) => { e.preventDefault(); openPicker(currentChar()); });
    return true;
}

function mountWand() {
    if (document.getElementById('kxt_wand')) return true;
    const menu = document.getElementById('extensionsMenu');
    if (!menu) return false;
    const it = el(`<div id="kxt_wand" class="list-group-item flex-container flexGap5 interactable" tabindex="0" role="listitem"><div class="extensionsMenuExtensionButton kxt-wandic">${ICON.box}</div><span>送到卡匣</span></div>`);
    it.onclick = () => { try { document.getElementById('extensionsMenu').style.display = 'none'; } catch (e) { /* ignore */ } openPicker(currentChar()); };
    menu.appendChild(it);
    return true;
}

function mountAll() {
    let tries = 0;
    const tick = () => {
        const a = mountSettings(), b = mountCharButton(), c = mountWand();
        if (!(a && b && c) && ++tries < 40) setTimeout(tick, 500);
    };
    tick();
}

function init() {
    settings();
    mountAll();
    window.KaxiaTT = { open: openOverlay, pick: openPicker, send: sendToKaxia, download: exportAndDownload, exportOne };
    try {
        const c = ctx();
        const ev = c.eventTypes || c.event_types;
        if (c.eventSource && ev && ev.APP_READY) c.eventSource.on(ev.APP_READY, mountAll);
    } catch (e) { /* ignore */ }
}

if (window.jQuery) jQuery(init); else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

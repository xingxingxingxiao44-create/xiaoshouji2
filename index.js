// 角色小手机 · X —— SillyTavern / TauriTavern 前端扩展
// 仿 X(推特) 的角色手机：时间线、角色主页、私信、通知；自动发推；画廊；自定义 API
import './art.js';

const MOD = 'x_phone';
const ART = window.Art;

/* ---------------- 基础工具 ---------------- */
const ctx = () => SillyTavern.getContext();
const esc = s => String(s ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const rnd = (a, b) => Math.floor(a + Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
function hash(s) { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function toast(msg, kind = 'info') { try { if (window.toastr) return window.toastr[kind](msg, '小手机'); } catch (e) { /* */ } console.log('[小手机]', msg); }
function fmtN(n) { n = n || 0; return n >= 10000 ? (n / 10000).toFixed(1).replace(/\.0$/, '') + '万' : String(n); }
function fmtT(ts) {
    const d = (Date.now() - ts) / 1000;
    if (d < 60) return '刚刚'; if (d < 3600) return Math.floor(d / 60) + '分钟'; if (d < 86400) return Math.floor(d / 3600) + '小时';
    const t = new Date(ts); return (t.getMonth() + 1) + '月' + t.getDate() + '日';
}
function clock(ts) { const t = new Date(ts); return String(t.getHours()).padStart(2, '0') + ':' + String(t.getMinutes()).padStart(2, '0'); }

const I = {
    back: '<path d="M20 12H5M11 5l-7 7 7 7"/>',
    reply: '<path d="M4 11.5C4 7.4 7.4 4.5 12 4.5h1c4 0 7 3 7 6.8 0 4-3.2 6.7-7.5 6.7H12l-5 3v-3.6C5.2 16.2 4 14 4 11.5z"/>',
    rt: '<path d="M5 9V7.5A2.5 2.5 0 0 1 7.5 5H17M14 2l3 3-3 3M19 15v1.5a2.5 2.5 0 0 1-2.5 2.5H7M10 22l-3-3 3-3"/>',
    heart: '<path d="M12 20s-7.5-4.4-8.6-9.6C2.7 7 5 4.5 7.8 4.5c1.8 0 3.2 1 4.2 2.5 1-1.5 2.4-2.5 4.2-2.5 2.8 0 5.1 2.5 4.4 5.9C19.5 15.6 12 20 12 20z"/>',
    views: '<path d="M5 20V12M10 20V5M15 20v-9M20 20V8"/>',
    home: '<path d="M3.5 10.5 12 3.5l8.5 7V20a1 1 0 0 1-1 1h-5v-6h-5v6h-5a1 1 0 0 1-1-1z"/>',
    bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20.5a2.2 2.2 0 0 0 4 0"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 6 8.5 7 8.5-7"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>',
    img: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><circle cx="9" cy="10" r="1.8"/><path d="m4 18 5.5-5 4 3.5 2.5-2 4 3.5"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    min: '<path d="M5 12h14"/>', send: '<path d="M4 12 20 4l-6 16-3-7z"/><path d="m11 13 9-9"/>',
    cam: '<path d="M4 8h3l2-2.5h6L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    feather: '<path d="M20 4c-7 0-12 5-13 12l-2 4M7 16c5 0 9-3 10-8"/>',
    cal: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>', dl: '<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 20h14"/>',
    spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>',
};
const ic = (n, c = '') => '<svg class="xi ' + c + '" viewBox="0 0 24 24">' + I[n] + '</svg>';
const XLOGO = '<svg class="xlogo" viewBox="0 0 24 24"><path fill="currentColor" d="M18.2 2.3h3.4l-7.4 8.4 8.7 11.5h-6.8l-5.3-7-6.1 7H1.3l7.9-9L.9 2.3h7l4.8 6.4zm-1.2 17.9h1.9L7.1 4.2H5.1z"/></svg>';
const VERI = '<svg class="xveri" viewBox="0 0 22 22"><path fill="#1d9bf0" d="M20.4 11c0-1.4-.8-2.6-2-3.2.4-1.3.2-2.7-.8-3.6-1-1-2.4-1.3-3.6-.9C13.5 2.1 12.3 1.3 11 1.3S8.5 2.1 7.9 3.3c-1.3-.4-2.7-.1-3.6.9-1 1-1.2 2.3-.8 3.6C2.3 8.4 1.5 9.6 1.5 11s.8 2.6 2 3.2c-.4 1.3-.1 2.7.8 3.6 1 1 2.4 1.2 3.6.8.6 1.2 1.8 2 3.1 2s2.6-.8 3.2-2c1.3.4 2.7.2 3.6-.8 1-1 1.2-2.3.8-3.6 1.2-.6 2-1.8 2-3.2z"/><path fill="#fff" d="m9.6 14.9-3.4-3.4 1.3-1.3 2.1 2.1 4.8-5.2 1.4 1.3z"/></svg>';

/* 画作标签（供 API 选图） */
const ART_TAGS = {
    banner: '头图/横幅', cat_avatar: '猫猫头像', cat_sleep: '睡觉的猫', cat_belly: '翻肚皮的猫', cat_sit: '坐着的猫', cat_box: '纸箱里的猫', cat_test: '猫(练笔)', cat_pumpkin: '南瓜猫/万圣节',
    horse: '白马', horse_carrot: '马吃胡萝卜', marimo_cup: '杯子里的海藻球', marimo_face: '海藻球表情', piano: '钢琴/弹琴', xmas_tree: '圣诞树', snow_window: '窗外下雪/初雪',
    cake: '蛋糕/甜品', macaron: '马卡龙', cooking: '做饭(失败)', self: '自画像', partner: '睡着的恋人', couple: '两个人/情侣', qq: 'QQ人(讨厌的人)', lamp: '暖黄夜灯/怕黑',
    pc: '电脑/打游戏', hair: '护发', sea: '海边/看海', guitar: '吉他/摇滚', snowman: '雪人',
    p_cat: '照片风:橘猫', p_score: '照片风:乐谱', p_stage: '照片风:演出舞台', p_marimo: '照片风:海藻球瓶', p_tiramisu: '照片风:提拉米苏', p_horse: '照片风:马场',
};
const ART_LIST = (ART && ART.all) ? ART.all.filter(n => ART_TAGS[n]) : [];
const artUrl = n => (ART && ART.has(n)) ? ART.url(n) : '';
const imgSrc = v => !v ? '' : v.startsWith('art:') ? artUrl(v.slice(4)) : v;

/* 迟宵人设（API 失败时兜底 / 卡太短时补充） */
const CX_PERSONA = `迟宵，34岁男，烛夜资本董事长；及腰黑长直，细长上挑眼，左嘴角下有痣。温润儒雅、高情商、边界分明的"黑心莲"。恋爱后黏人、爱哭、撒娇、老婆奴、患得患失；占有欲强但克制。线上话少。小癖好：X 小画师「初雪」（画很烂、黑粉多，以为没人知道）；把讨厌的人画成QQ人再烧掉；做饭难吃但坚持；杯里养海藻球（其实是塑料的）。喜欢小猫、马、端游、护发、古典乐和摇滚；怕黑怕鬼，夜里开暖黄灯；不会喝酒。难过时去海边看海抽烟。`;
const CX_FB = {
    dm: [['在。', '刚开完会。'], ['想你了。'], ['宝宝……', '抱抱。'], ['乖，等我回家。'], ['今天吃饭了没'], ['嗯。', '我在听。'], ['灯开着呢，不怕。']],
    tweet: [['今天画了一张。画得不好，但想发。', 'cat_sleep'], ['加班到很晚。灯开着。', 'lamp'], ['海藻球今天也很圆。', 'marimo_cup'], ['做饭失败了。明天再试。', 'cooking'], ['下雪了。', 'snow_window'], ['想看海。', 'sea']],
    reply: ['谢谢。', '嗯。', '会继续画的。', '不要凶。'],
};
const FANS = [
    ['喵喵今天也很乖', 'miaomiao_guai', '#f4a6c0', 'fan'], ['桃子汽水', 'taozi_soda', '#ff9e7a', 'fan'], ['小羊不吃草', 'xiaoyang_buchi', '#86c59a', 'fan'],
    ['月亮邮差', 'moon_postman', '#8fa8ff', 'fan'], ['白桃乌龙', 'baitao_oolong', '#f2a28d', 'fan'], ['雪中送炭', 'xzst_2019', '#6fb8c9', 'fan'],
    ['专业劝退', 'quantui_pro', '#6b7280', 'hater'], ['美术生路过', 'meishusheng_lg', '#4b5563', 'hater'], ['阴阳师傅', 'yinyang_shifu', '#5b6b8c', 'hater'], ['路人甲乙丙', 'lurenjia_yb', '#9ca3af', 'neutral'],
];
const FAN_FB = { fan: ['好可爱！！', '今天也来打卡', '老师我爱你', '哭了，好温柔', '收藏了'], hater: ['这也能发？', '劝退，真的', '笑死，认真的吗', '又来了'], neutral: ['路过', '？', '围观'] };
const COLORS = ['#8fa8ff', '#f4a6c0', '#86c59a', '#ffb347', '#c58cf0', '#6fb8c9', '#9ca3af', '#f2a28d'];

/* ---------------- 设置与存储 ---------------- */
const DEF = { api: { mode: 'tavern', url: '', key: '', model: '', temp: 0.9, maxTokens: 700 }, auto: true, prob: 60, cooldown: 2, artist: false, meAvatar: '', meHandle: '', fab: null, chars: {} };
function S() {
    const all = ctx().extensionSettings;
    if (!all[MOD] || typeof all[MOD] !== 'object') all[MOD] = {};
    const s = all[MOD];
    for (const k in DEF) if (s[k] === undefined) s[k] = JSON.parse(JSON.stringify(DEF[k]));
    for (const k in DEF.api) if (s.api[k] === undefined) s.api[k] = DEF.api[k];
    return s;
}
function save() { try { ctx().saveSettingsDebounced(); } catch (e) { /* */ } }

function curChar() {
    const c = ctx(); const id = c.characterId;
    if (id === undefined || id === null || id === '') return null;
    return (c.characters || [])[Number(id)] || null;
}
const charName = () => { const ch = curChar(); return ch ? ch.name : (ctx().name2 || '角色'); };
const userName = () => ctx().name1 || '我';
const isCX = () => /迟宵|初雪/.test(charName());
const artistOn = () => isCX() || !!S().artist;
function charKey() { const ch = curChar(); return ch ? (ch.avatar || ch.name) : ''; }
function D() {
    const k = charKey(); if (!k) return null;
    const s = S();
    if (!s.chars[k]) s.chars[k] = { name: '', handle: '', bio: '', banner: '', avatar: '', tweets: [], dm: [], notifs: [], counter: 0, unread: 0, followers: rnd(800, 9000) };
    const d = s.chars[k];
    ['tweets', 'dm', 'notifs'].forEach(x => { if (!Array.isArray(d[x])) d[x] = []; });
    return d;
}
function thumb(av) {
    try { const c = ctx(); if (typeof c.getThumbnailUrl === 'function') return c.getThumbnailUrl('avatar', av); } catch (e) { /* */ }
    return '/thumbnail?type=avatar&file=' + encodeURIComponent(av);
}
function letterAv(name, color) {
    const ch = esc(String(name || '?').trim().charAt(0) || '?');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" fill="${color}"/><text x="40" y="52" font-size="34" text-anchor="middle" fill="#fff" font-family="sans-serif">${ch}</text></svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}
function charAv() { const d = D(); if (d && d.avatar) return d.avatar; const ch = curChar(); return ch && ch.avatar && ch.avatar !== 'none' ? thumb(ch.avatar) : letterAv(charName(), '#8b98a5'); }
function meAv() {
    const s = S(); if (s.meAvatar) return s.meAvatar;
    try { const img = document.querySelector('#chat .mes[is_user="true"] .avatar img'); if (img && img.src) return img.src; } catch (e) { /* */ }
    try { const ua = window.user_avatar || ctx().user_avatar; if (ua) return 'User Avatars/' + ua; } catch (e) { /* */ }
    return letterAv(userName(), '#aab8c2');
}
const charDisp = () => { const d = D(); return (d && d.name) || charName(); };
function charHandle() { const d = D(); if (d && d.handle) return d.handle; return isCX() ? 'chixiao' : 'u' + (hash(charName()) % 100000); }
const meHandle = () => S().meHandle || 'me_' + (hash(userName()) % 10000);

/* ---------------- 上下文 & 提示词 ---------------- */
function sub(t) { return String(t || '').replace(/\{\{char\}\}/gi, charName()).replace(/\{\{user\}\}/gi, userName()); }
function stripTags(t) { return String(t || '').replace(/<[^>]+>/g, '').replace(/\n{3,}/g, '\n\n').trim(); }
function cardText() {
    const ch = curChar(); if (!ch) return '';
    const dd = ch.data || {};
    let t = [ch.description || dd.description, ch.personality || dd.personality, ch.scenario || dd.scenario].filter(Boolean).map(sub).join('\n');
    t = t.slice(0, 2500);
    if (isCX() && t.length < 300) t += '\n' + CX_PERSONA;
    return t || '（无角色卡描述）';
}
function recentChat(n = 12) {
    const chat = ctx().chat || [];
    return chat.filter(m => m && !m.is_system && m.mes).slice(-n).map(m => (m.is_user ? userName() : (m.name || charName())) + '：' + stripTags(m.mes).slice(0, 350)).join('\n') || '（暂无剧情）';
}
function dmHistory(n = 20) {
    const d = D(); return (d ? d.dm : []).slice(-n).map(m => (m.from === 'me' ? userName() : charName()) + '：' + (m.img ? '[图片]' : '') + (m.text || '')).join('\n') || '（还没有私信）';
}
const artHint = () => ART_LIST.map(n => n + '=' + ART_TAGS[n]).join('；');
function baseSys(scene) {
    return `你在扮演「${charName()}」。${scene}\n【角色设定】\n${cardText()}\n【${userName()}】是和你在故事中相处的人（用户）。\n【最近剧情（酒馆聊天）】\n${recentChat()}\n`;
}

/* ---------------- API 调用 ---------------- */
function apiBase(u) {
    u = String(u || '').trim().replace(/\/+$/, '').replace(/\/chat\/completions$/, '');
    if (!u) return '';
    if (!/^https?:\/\//i.test(u)) u = 'https://' + u;
    try { const p = new URL(u); if (p.pathname === '/' || p.pathname === '') u += '/v1'; } catch (e) { /* */ }
    return u;
}
function errMsg(status, body) {
    const m = { 400: '请求格式错误或模型不支持(400)', 401: 'API Key 无效或未填写(401)', 403: '没有权限访问该模型(403)', 404: '地址或模型不存在(404)，检查 Base URL 是否带 /v1', 429: '请求太频繁或额度不足(429)', 500: 'API 服务器出错(500)', 502: 'API 网关错误(502)', 503: 'API 服务暂不可用(503)' };
    return (m[status] || ('API 请求失败(' + status + ')')) + (body ? '：' + String(body).slice(0, 120) : '');
}
async function customFetch(path, opt) {
    const a = S().api; const base = apiBase(a.url);
    if (!base) throw new Error('请先在设置里填写 Base URL');
    let r;
    try { r = await fetch(base + path, { ...opt, headers: { 'Content-Type': 'application/json', ...(a.key ? { Authorization: 'Bearer ' + a.key } : {}) } }); }
    catch (e) { throw new Error('无法连接 API：网络错误或跨域(CORS)被拦截，请检查 Base URL'); }
    if (!r.ok) { let b = ''; try { b = await r.text(); } catch (e) { /* */ } throw new Error(errMsg(r.status, b.replace(/\s+/g, ' '))); }
    try { return await r.json(); } catch (e) { throw new Error('API 返回的不是有效 JSON'); }
}
async function fetchModels() {
    const j = await customFetch('/models', { method: 'GET' });
    const list = (j.data || j.models || []).map(m => typeof m === 'string' ? m : (m.id || m.name)).filter(Boolean);
    if (!list.length) throw new Error('没有获取到模型列表');
    return list;
}
function clean(t) { return String(t || '').replace(/<think>[\s\S]*?<\/think>/gi, '').replace(/^[\s\S]*?<\/think>/i, '').trim(); }
async function llm(system, user) {
    const a = S().api; let out = '';
    if (a.mode === 'custom') {
        if (!a.model) throw new Error('请先选择或填写模型名');
        const j = await customFetch('/chat/completions', { method: 'POST', body: JSON.stringify({ model: a.model, temperature: Number(a.temp) || 0.9, max_tokens: Number(a.maxTokens) || 700, messages: [{ role: 'system', content: system }, { role: 'user', content: user }] }) });
        out = j?.choices?.[0]?.message?.content ?? j?.choices?.[0]?.text ?? '';
        if (j?.error) throw new Error('API 错误：' + (j.error.message || JSON.stringify(j.error)).slice(0, 120));
    } else {
        const c = ctx();
        try {
            if (typeof c.generateRaw === 'function') {
                out = c.generateRaw.length <= 1
                    ? await c.generateRaw({ prompt: user, systemPrompt: system })
                    : await c.generateRaw(user, null, false, false, system);
            } else if (typeof c.generateQuietPrompt === 'function') {
                const q = system + '\n\n' + user;
                out = c.generateQuietPrompt.length <= 1 ? await c.generateQuietPrompt({ quietPrompt: q }) : await c.generateQuietPrompt(q, false, true);
            } else throw new Error('当前酒馆版本不支持后台生成，请改用自定义 API');
        } catch (e) { throw new Error('酒馆 API 生成失败：' + (e && e.message ? e.message : e)); }
    }
    out = clean(out);
    if (!out) throw new Error('API 没有返回内容（请确认已连接 API）');
    return out;
}
function parseJSON(t) {
    t = String(t).replace(/```(?:json)?/gi, '');
    const a = t.indexOf('{'), b = t.lastIndexOf('}');
    if (a < 0 || b <= a) return null;
    try { return JSON.parse(t.slice(a, b + 1)); } catch (e) { try { return JSON.parse(t.slice(a, b + 1).replace(/,\s*([}\]])/g, '$1').replace(/[“”]/g, '"')); } catch (e2) { return null; } }
}
function fixArt(n) { n = String(n || '').trim().replace(/^art:/, ''); return ART_LIST.includes(n) ? n : ''; }
function fanFrom(c) {
    const type = /hater|黑/.test(c.type || '') ? 'hater' : /neutral|路人/.test(c.type || '') ? 'neutral' : 'fan';
    const name = String(c.name || '').slice(0, 16) || pick(FANS)[0];
    const handle = String(c.handle || '').replace(/[^\w]/g, '').slice(0, 15) || 'user' + rnd(1000, 99999);
    return { n: name, h: handle, c: COLORS[hash(handle) % COLORS.length], t: type };
}
function fbComments(k = 3) { const out = []; const pool = FANS.slice().sort(() => Math.random() - 0.5); for (let i = 0; i < k; i++) { const f = pool[i]; out.push({ id: uid(), who: { n: f[0], h: f[1], c: f[2], t: f[3] }, text: pick(FAN_FB[f[3]]), ts: Date.now(), likes: rnd(0, 40) }); } return out; }

/* ---------------- 生成：私信 / 推文 / 评论 ---------------- */
const busy = { dm: false, tweet: false };
async function genDM() {
    const d = D(); if (!d || busy.dm) return; busy.dm = true; render();
    try {
        let lines;
        try {
            const sys = baseSys(`现在你们在 X（推特）上私信聊天，你用手机在回复${userName()}。`) +
                `【规则】像真人发私信：口语、短句、符合人设的语气；不要动作描写、旁白、括号心理活动；不要加名字前缀和引号；可以发1~4条，每条单独一行。` +
                (artistOn() ? `如果想给对方发一张自己的画，单独一行写 [画:id]，id 只能从这里选：${artHint()}。` : '');
            const raw = await llm(sys, `【私信记录】\n${dmHistory()}\n\n请以${charName()}的身份回复最新的私信，只输出消息内容：`);
            lines = raw.split(/\n+/).map(x => x.replace(new RegExp('^\\s*(' + charName() + ')\\s*[:：]\\s*'), '').replace(/^["“「]|["”」]$/g, '').trim()).filter(Boolean).slice(0, 5);
        } catch (e) {
            toast(e.message, 'error');
            if (!isCX()) { busy.dm = false; render(); return; }
            lines = pick(CX_FB.dm).slice();
        }
        for (const l of lines) {
            await new Promise(r => setTimeout(r, 450 + Math.min(1600, l.length * 60)));
            const m = l.match(/^\[画[:：]\s*([\w]+)\s*\]$/);
            if (m) { const n = fixArt(m[1]); if (n) d.dm.push({ id: uid(), from: 'c', img: 'art:' + n, ts: Date.now() }); continue; }
            d.dm.push({ id: uid(), from: 'c', text: l.replace(/\[画[:：][^\]]*\]/g, '').trim(), ts: Date.now() });
            if (!(UI.open && UI.tab === 'dm' && UI.sub === 'chat')) { d.unread++; }
            save(); render();
        }
        if (!(UI.open && UI.tab === 'dm' && UI.sub === 'chat')) notify('dm', charDisp() + ' 给你发来私信');
    } finally { busy.dm = false; save(); render(); }
}
async function genTweet(trigger = '手动') {
    const d = D(); if (!d || busy.tweet) return; busy.tweet = true; render();
    try {
        let j = null;
        try {
            const sys = baseSys(`你在用自己的 X（推特）账号 @${charHandle()} 发推。`) +
                `【规则】写一条符合人设口吻的推文，自然地反映最近剧情里的心情或小事（像真人随手发，不要复述剧情，不暴露隐私细节），不超过100字，不要话题标签堆砌。同时写3~5条路人评论（粉丝和黑粉都有，说话像真实网友）。` +
                (artistOn() ? `你是会在 X 上发自己画的小画师，可以给推文配一张画，art 从以下 id 选择最贴合的一个（不配图就留空）：${artHint()}。` : 'art 字段留空。') +
                `\n只输出 JSON：{"text":"推文","art":"id或空","comments":[{"name":"网名","handle":"英文id","type":"fan或hater","text":"评论"}]}`;
            const raw = await llm(sys, `触发：${trigger}。最近的推文：${d.tweets.filter(t => t.by === 'c').slice(-3).map(t => t.text).join(' / ') || '无'}\n请输出 JSON：`);
            j = parseJSON(raw);
            if (!j || !j.text) j = { text: raw.replace(/[{}"]/g, '').slice(0, 140), art: '', comments: [] };
        } catch (e) {
            toast(e.message, 'error');
            if (!isCX()) { busy.tweet = false; render(); return; }
            const f = pick(CX_FB.tweet); j = { text: f[0], art: f[1], comments: [] };
        }
        let art = artistOn() ? fixArt(j.art) : '';
        if (artistOn() && !art && S().artist !== false && Math.random() < 0.35 && isCX()) art = pick(ART_LIST.filter(n => !n.startsWith('p_')));
        const comments = (Array.isArray(j.comments) && j.comments.length ? j.comments.slice(0, 6).map(c => ({ id: uid(), who: fanFrom(c), text: String(c.text || '').slice(0, 140), ts: Date.now(), likes: rnd(0, 60) })) : fbComments(rnd(2, 4))).filter(c => c.text);
        const t = { id: uid(), by: 'c', text: String(j.text).trim().slice(0, 280), img: art ? 'art:' + art : '', ts: Date.now(), likes: rnd(20, 800), rts: rnd(0, 60), views: rnd(800, 20000), liked: false, comments };
        d.tweets.push(t); if (d.tweets.length > 200) d.tweets.splice(0, d.tweets.length - 200);
        notify('tweet', charDisp() + ' 发了新推文', t.id);
        save();
    } finally { busy.tweet = false; render(); }
}
async function genCharReply(tw, cm) {
    const d = D(); if (!d) return;
    let text;
    try {
        const sys = baseSys(`你在 X（推特）上回复${userName()}的评论。`) + `【规则】只输出一句简短的回复（不超过40字），口语，符合人设，不加名字前缀。`;
        text = await llm(sys, `推文（${tw.by === 'c' ? '你发的' : userName() + '发的'}）：${tw.text}\n${userName()}的评论：${cm.text}\n你的回复：`);
        text = text.split('\n')[0].replace(/^["“「]|["”」]$/g, '').slice(0, 140);
    } catch (e) { toast(e.message, 'error'); if (!isCX()) return; text = pick(CX_FB.reply); }
    tw.comments.push({ id: uid(), who: { n: charDisp(), h: charHandle(), me: 'c' }, text, ts: Date.now(), likes: rnd(1, 30), re: meHandle() });
    notify('reply', charDisp() + ' 回复了你：' + text, tw.id);
    save(); render();
}
async function genOnUserTweet(tw) {
    let j = null;
    try {
        const sys = baseSys(`${userName()}在 X（推特）发了一条推文，你和路人网友在下面评论。`) + `【规则】输出 JSON：{"char":"${charName()}的评论(符合人设，简短，可留空)","comments":[{"name":"网名","handle":"英文id","type":"fan或hater","text":"评论"}]}，路人评论2~4条。只输出 JSON。`;
        j = parseJSON(await llm(sys, `推文：${tw.text || ''}${tw.img ? '（附图）' : ''}`));
    } catch (e) { toast(e.message, 'error'); }
    const cs = j && Array.isArray(j.comments) ? j.comments.slice(0, 5).map(c => ({ id: uid(), who: fanFrom(c), text: String(c.text || ''), ts: Date.now(), likes: rnd(0, 20) })).filter(c => c.text) : fbComments(2);
    if (j && j.char) { cs.unshift({ id: uid(), who: { n: charDisp(), h: charHandle(), me: 'c' }, text: String(j.char).slice(0, 140), ts: Date.now(), likes: rnd(1, 30) }); notify('reply', charDisp() + ' 评论了你的推文', tw.id); }
    tw.comments.push(...cs); tw.likes += rnd(3, 60); tw.views += rnd(50, 900);
    save(); render();
}
function notify(kind, text, ref) {
    const d = D(); if (!d) return;
    d.notifs.unshift({ id: uid(), kind, text, ref, ts: Date.now(), read: false });
    if (d.notifs.length > 100) d.notifs.length = 100;
    updFab();
}

/* ---------------- 图片：压缩 / 裁剪 ---------------- */
function readFile(f) { return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => rej(new Error('读取图片失败')); r.readAsDataURL(f); }); }
function loadImg(src) { return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('图片加载失败')); i.src = src; }); }
async function shrink(file, max = 900) {
    const img = await loadImg(await readFile(file));
    const k = Math.min(1, max / Math.max(img.width, img.height));
    const cv = document.createElement('canvas'); cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k);
    cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
    return cv.toDataURL('image/jpeg', 0.82);
}
function pickFile(multiple = false) {
    return new Promise(res => { const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.multiple = multiple; i.onchange = () => res(Array.from(i.files || [])); i.click(); });
}
/* 方形 / 横幅 裁剪器 */
async function cropper(file, ratio = 1, outW = 320) {
    const src = await readFile(file); const img = await loadImg(src);
    return new Promise(resolve => {
        const box = document.createElement('div'); box.className = 'xph-crop';
        box.innerHTML = `<div class="xph-bar"><button class="xph-ib" data-c="x">${ic('x')}</button><b class="xph-h2">裁剪</b><span class="xph-sp"></span><button class="xph-btn" data-c="ok">完成</button></div>
            <div class="xph-cwrap"><div class="xph-cv" style="aspect-ratio:${ratio}"><img src="${src}" draggable="false"></div></div>
            <div class="xph-cz"><span>缩放</span><input type="range" min="1" max="4" step="0.01" value="1"></div>`;
        ROOT.querySelector('.xph-screen').appendChild(box);
        const cv = box.querySelector('.xph-cv'), im = cv.querySelector('img'), zr = box.querySelector('input');
        let z = 1, x = 0, y = 0, base = 1, W = 0, H = 0;
        function lay() {
            W = cv.clientWidth; H = cv.clientHeight; base = Math.max(W / img.width, H / img.height);
            const s = base * z, iw = img.width * s, ih = img.height * s;
            x = Math.min(0, Math.max(W - iw, x)); y = Math.min(0, Math.max(H - ih, y));
            im.style.width = iw + 'px'; im.style.height = ih + 'px'; im.style.transform = `translate(${x}px,${y}px)`;
        }
        requestAnimationFrame(() => { const s = base; lay(); x = (W - img.width * base) / 2; y = (H - img.height * base) / 2; lay(); });
        let drag = null;
        cv.addEventListener('pointerdown', e => { drag = [e.clientX - x, e.clientY - y]; cv.setPointerCapture(e.pointerId); });
        cv.addEventListener('pointermove', e => { if (!drag) return; x = e.clientX - drag[0]; y = e.clientY - drag[1]; lay(); });
        cv.addEventListener('pointerup', () => { drag = null; });
        zr.addEventListener('input', () => { const cx = W / 2, cy = H / 2, oz = z; z = Number(zr.value); x = cx - (cx - x) * z / oz; y = cy - (cy - y) * z / oz; lay(); });
        box.addEventListener('click', e => {
            const b = e.target.closest('[data-c]'); if (!b) return;
            if (b.dataset.c === 'ok') {
                const s = base * z, c = document.createElement('canvas'); c.width = outW; c.height = Math.round(outW / ratio);
                c.getContext('2d').drawImage(img, -x / s, -y / s, W / s, H / s, 0, 0, c.width, c.height);
                box.remove(); resolve(c.toDataURL('image/jpeg', 0.85));
            } else { box.remove(); resolve(null); }
        });
    });
}

/* ---------------- 界面 ---------------- */
const UI = { open: false, tab: 'home', sub: null, tw: null, draft: { text: '', imgs: [] } };
let ROOT = null, FAB = null;

function avImg(src, cls = '', act = '') { return `<img class="xph-av ${cls}" src="${esc(src)}" ${act ? 'data-a="' + act + '"' : ''} alt="">`; }
function whoAv(w) { if (w.me === 'c') return charAv(); if (w.me === 'u') return meAv(); return letterAv(w.n, w.c || '#9ca3af'); }
function tweetAuthor(t) { return t.by === 'u' ? { n: userName(), h: meHandle(), me: 'u' } : { n: charDisp(), h: charHandle(), me: 'c', v: true }; }
function linkify(t) { return esc(t).replace(/(#[^\s#]+)/g, '<span class="xph-link">$1</span>').replace(/(@\w+)/g, '<span class="xph-link">$1</span>'); }

function tweetHTML(t, detail = false) {
    const a = tweetAuthor(t);
    const img = t.img ? `<div class="xph-media"><img src="${esc(imgSrc(t.img))}" data-a="view" data-src="${esc(t.img)}" alt=""></div>` : '';
    const acts = `<div class="xph-acts">
        <button class="xph-act" data-a="open" data-id="${t.id}">${ic('reply')}<span>${fmtN(t.comments.length)}</span></button>
        <button class="xph-act rt">${ic('rt')}<span>${fmtN(t.rts)}</span></button>
        <button class="xph-act lk ${t.liked ? 'on' : ''}" data-a="like" data-id="${t.id}">${ic('heart')}<span>${fmtN(t.likes)}</span></button>
        <button class="xph-act">${ic('views')}<span>${fmtN(t.views)}</span></button></div>`;
    if (detail) return `<div class="xph-detail"><div class="xph-row">${avImg(whoAv(a))}<div class="xph-nm"><b>${esc(a.n)}${a.v ? VERI : ''}</b><span class="xph-g">@${esc(a.h)}</span></div></div>
        <div class="xph-text big">${linkify(t.text)}</div>${img}<div class="xph-g xph-meta">${clock(t.ts)} · ${new Date(t.ts).toLocaleDateString('zh-CN')} · <b>${fmtN(t.views)}</b> 查看</div>${acts}</div>`;
    return `<article class="xph-post" data-a="open" data-id="${t.id}">${avImg(whoAv(a), '', a.me === 'c' ? 'goprofile' : '')}<div class="xph-pb">
        <div class="xph-ph"><b>${esc(a.n)}</b>${a.v ? VERI : ''}<span class="xph-g">@${esc(a.h)} · ${fmtT(t.ts)}</span></div>
        <div class="xph-text">${linkify(t.text)}</div>${img}${acts}</div></article>`;
}
function commentHTML(c, tw) {
    const w = c.who;
    return `<div class="xph-post xph-cm">${avImg(whoAv(w))}<div class="xph-pb"><div class="xph-ph"><b>${esc(w.n)}</b>${w.me === 'c' ? VERI : ''}<span class="xph-g">@${esc(w.h)} · ${fmtT(c.ts)}</span></div>
        <div class="xph-g xph-re">回复 <span class="xph-link">@${esc(c.re || tweetAuthor(tw).h)}</span></div><div class="xph-text">${linkify(c.text)}</div></div></div>`;
}

function barHTML(title, back = false, right = '') {
    return `<div class="xph-bar">${back ? `<button class="xph-ib" data-a="back">${ic('back')}</button>` : avImg(meAv(), 'sm', 'meav')}
        ${title ? `<b class="xph-h2">${title}</b>` : `<span class="xph-sp xph-c">${XLOGO}</span>`}<span class="xph-sp"></span>${right}
        <button class="xph-ib" data-a="settings" title="设置">${ic('gear')}</button><button class="xph-ib" data-a="min" title="最小化">${ic('min')}</button></div>`;
}
function navHTML() {
    const d = D(); const nU = d ? d.notifs.filter(n => !n.read).length : 0; const dU = d ? d.unread : 0;
    return `<nav class="xph-nav">${[['home', 'home'], ['profile', 'user'], ['dm', 'mail'], ['notif', 'bell']].map(([t, i]) =>
        `<button class="${UI.tab === t && !UI.sub ? 'on' : ''}" data-a="tab" data-t="${t}">${ic(i)}${t === 'dm' && dU ? `<span class="xph-dot">${dU}</span>` : ''}${t === 'notif' && nU ? `<span class="xph-dot">${nU}</span>` : ''}</button>`).join('')}</nav>`;
}

function viewHome(d) {
    const list = d.tweets.slice().sort((a, b) => b.ts - a.ts);
    return barHTML('') + `<div class="xph-tabs"><button class="on">为你推荐</button><button>正在关注</button></div>
        <div class="xph-scroll">
        <div class="xph-gen"><span class="xph-g">${busy.tweet ? `${esc(charDisp())} 正在输入推文…` : '想看 TA 现在在想什么？'}</span><button class="xph-btn ol" data-a="gentweet" ${busy.tweet ? 'disabled' : ''}>${ic('spark')}让他发一条</button></div>
        ${list.length ? list.map(t => tweetHTML(t)).join('') : `<div class="xph-empty"><b>还没有推文</b><span>酒馆里角色回复后会自动发推，也可以点上方「让他发一条」。</span></div>`}
        </div><button class="xph-fab" data-a="compose">${ic('feather')}</button>`;
}
function viewProfile(d) {
    const mine = d.tweets.filter(t => t.by === 'c').sort((a, b) => b.ts - a.ts);
    const banner = d.banner ? `style="background-image:url('${esc(d.banner)}')"` : (artistOn() ? `style="background-image:url('${artUrl('banner')}')"` : '');
    const ptab = UI.ptab || 'posts';
    const gal = ptab === 'media' ? `<div class="xph-grid">${(artistOn() ? ART_LIST : []).map(n => `<img src="${artUrl(n)}" data-a="view" data-src="art:${n}" alt="">`).join('')}${mine.filter(t => t.img && !t.img.startsWith('art:')).map(t => `<img src="${esc(t.img)}" data-a="view" data-src="${esc(t.img)}" alt="">`).join('')}</div>${!artistOn() ? '<div class="xph-empty"><span>开启「画师模式」后这里会出现画廊。</span></div>' : ''}` : (mine.map(t => tweetHTML(t)).join('') || '<div class="xph-empty"><span>还没有发过推文</span></div>');
    return barHTML(esc(charDisp()), false) + `<div class="xph-scroll">
        <div class="xph-banner" ${banner}></div>
        <div class="xph-prof"><div class="xph-pav">${avImg(charAv(), 'lg')}</div><button class="xph-btn ol xph-edit" data-a="editprof">编辑资料</button>
        <div class="xph-pn"><b>${esc(charDisp())}</b>${VERI}</div><div class="xph-g">@${esc(charHandle())}</div>
        <div class="xph-bio">${linkify(d.bio || (isCX() ? '随便画画。画得不好，别骂。' : '这个人很懒，什么都没写。'))}</div>
        <div class="xph-g xph-joined">${ic('cal')}2026年加入</div>
        <div class="xph-ff"><span><b>${d.following || (d.following = rnd(60, 300))}</b> <span class="xph-g">正在关注</span></span><span><b>${fmtN(d.followers)}</b> <span class="xph-g">关注者</span></span></div></div>
        <div class="xph-tabs"><button class="${ptab === 'posts' ? 'on' : ''}" data-a="ptab" data-t="posts">帖子</button><button class="${ptab === 'media' ? 'on' : ''}" data-a="ptab" data-t="media">画廊</button></div>
        ${gal}</div><button class="xph-fab" data-a="gentweet" title="让他发一条">${ic('spark')}</button>`;
}
function viewDMList(d) {
    const last = d.dm[d.dm.length - 1];
    return barHTML('私信') + `<div class="xph-scroll"><div class="xph-li" data-a="dmchat">${avImg(charAv())}<div class="xph-bd">
        <div class="xph-t1"><b>${esc(charDisp())}</b><span class="xph-g">@${esc(charHandle())}${last ? ' · ' + fmtT(last.ts) : ''}</span></div>
        <div class="xph-t2 ${d.unread ? 'un' : ''}">${last ? esc(last.img ? '[图片]' : last.text) : '开始聊天吧'}</div></div>${d.unread ? '<i class="xph-ud"></i>' : ''}</div></div>`;
}
function viewDMChat(d) {
    let prevDay = '';
    const ms = d.dm.map((m, i) => {
        const day = new Date(m.ts).toLocaleDateString('zh-CN'); const sep = day !== prevDay ? `<div class="xph-day">${day}</div>` : ''; prevDay = day;
        const out = m.from === 'me'; const next = d.dm[i + 1]; const tail = !next || next.from !== m.from;
        const body = m.img ? `<img class="xph-dimg" src="${esc(imgSrc(m.img))}" data-a="view" data-src="${esc(m.img)}" alt="">` : `<div class="xph-bub ${out ? 'out' : 'in'}">${esc(m.text)}</div>`;
        return sep + `<div class="xph-msg ${out ? 'out' : 'in'} ${tail ? 'tail' : ''}">${tail ? avImg(out ? meAv() : charAv(), 'dav') : '<i class="xph-avsp"></i>'}<div class="xph-mcol">${body}${tail ? `<span class="xph-g xph-mt">${clock(m.ts)}</span>` : ''}</div></div>`;
    }).join('');
    return `<div class="xph-bar xph-dmh"><button class="xph-ib" data-a="back">${ic('back')}</button>${avImg(charAv(), 'sm')}<div class="xph-dmn"><b>${esc(charDisp())}</b><span class="xph-g">@${esc(charHandle())}</span></div><span class="xph-sp"></span><button class="xph-ib" data-a="min" title="最小化">${ic('min')}</button></div>
        <div class="xph-scroll xph-chat" id="xph-chat"><div class="xph-dmtop">${avImg(charAv(), 'lg')}<b>${esc(charDisp())}</b><span class="xph-g">@${esc(charHandle())}</span></div>${ms}
        ${busy.dm ? `<div class="xph-msg in tail">${avImg(charAv(), 'dav')}<div class="xph-mcol"><div class="xph-bub in xph-typing"><i></i><i></i><i></i></div></div></div>` : ''}</div>
        <div class="xph-inp"><button class="xph-ib blue" data-a="dmimg">${ic('img')}</button><div class="xph-field"><textarea id="xph-dmt" rows="1" placeholder="开始一条新消息"></textarea></div><button class="xph-ib blue" data-a="dmsend">${ic('send')}</button></div>`;
}
function viewNotif(d) {
    d.notifs.forEach(n => n.read = true); save(); setTimeout(updFab, 0);
    const icon = { dm: 'mail', tweet: 'spark', reply: 'reply', like: 'heart' };
    return barHTML('通知') + `<div class="xph-scroll">${d.notifs.map(n => `<div class="xph-li xph-nt" data-a="${n.kind === 'dm' ? 'dmchat' : 'open'}" data-id="${n.ref || ''}"><span class="xph-nic ${n.kind}">${ic(icon[n.kind] || 'bell')}</span><div class="xph-bd">${avImg(n.kind === 'like' ? letterAv('♥', '#f4a6c0') : charAv(), 'sm')}<div class="xph-t3">${esc(n.text)}</div><div class="xph-g xph-small">${fmtT(n.ts)}</div></div></div>`).join('') || '<div class="xph-empty"><b>暂无通知</b></div>'}</div>`;
}
function viewTweet(d) {
    const t = d.tweets.find(x => x.id === UI.tw); if (!t) { UI.sub = null; return viewHome(d); }
    return barHTML('帖子', true) + `<div class="xph-scroll">${tweetHTML(t, true)}${t.comments.map(c => commentHTML(c, t)).join('')}<div style="height:70px"></div></div>
        <div class="xph-inp">${avImg(meAv(), 'sm')}<div class="xph-field"><textarea id="xph-cmt" rows="1" placeholder="发布你的回复"></textarea></div><button class="xph-btn" data-a="comment" data-id="${t.id}">回复</button></div>`;
}
function viewCompose() {
    const dr = UI.draft;
    return `<div class="xph-bar"><button class="xph-ib" data-a="back">${ic('x')}</button><span class="xph-sp"></span><button class="xph-btn" data-a="post">发帖</button></div>
        <div class="xph-scroll"><div class="xph-cmp">${avImg(meAv())}<textarea id="xph-ct" placeholder="有什么新鲜事？">${esc(dr.text)}</textarea></div>
        <div class="xph-thumbs">${dr.imgs.map((s, i) => `<div><img src="${esc(imgSrc(s))}" alt=""><button data-a="rmimg" data-i="${i}">${ic('x')}</button></div>`).join('')}</div>
        <div class="xph-g xph-lbl">从画廊选一张</div><div class="xph-pick">${ART_LIST.map(n => `<img src="${artUrl(n)}" data-a="pickart" data-n="${n}" title="${esc(ART_TAGS[n])}" alt="">`).join('')}</div></div>
        <div class="xph-ctool"><button class="xph-ib blue" data-a="upimg">${ic('img')}</button><span class="xph-sp"></span><span class="xph-g">${280 - (dr.text || '').length}</span></div>`;
}
function viewEdit(d) {
    return `<div class="xph-bar"><button class="xph-ib" data-a="back">${ic('x')}</button><b class="xph-h2">编辑个人资料</b><span class="xph-sp"></span><button class="xph-btn" data-a="saveprof">保存</button></div>
        <div class="xph-scroll"><div class="xph-banner ed" data-a="upbanner" style="${d.banner ? `background-image:url('${esc(d.banner)}')` : artistOn() ? `background-image:url('${artUrl('banner')}')` : ''}"><span>${ic('cam')}</span></div>
        <div class="xph-prof"><div class="xph-pav ed" data-a="upcav">${avImg(charAv(), 'lg')}<span>${ic('cam')}</span></div></div>
        <div class="xph-form"><label>名字<input id="xph-en" value="${esc(d.name || charName())}" maxlength="30"></label>
        <label>用户名（@后面）<input id="xph-eh" value="${esc(charHandle())}" maxlength="15"></label>
        <label>简介<textarea id="xph-eb" rows="3" maxlength="160">${esc(d.bio || '')}</textarea></label>
        <div class="xph-rowb"><button class="xph-btn ol" data-a="resetav">恢复酒馆头像</button><button class="xph-btn ol" data-a="resetbanner">清除头图</button></div></div></div>`;
}
function viewSettings() {
    const s = S(), a = s.api;
    return `<div class="xph-bar"><button class="xph-ib" data-a="back">${ic('back')}</button><b class="xph-h2">设置</b><span class="xph-sp"></span><button class="xph-btn" data-a="savesettings">保存</button></div>
    <div class="xph-scroll xph-form">
        <h4>API 连接</h4>
        <div class="xph-seg"><button class="${a.mode === 'tavern' ? 'on' : ''}" data-a="mode" data-m="tavern">使用酒馆当前 API</button><button class="${a.mode === 'custom' ? 'on' : ''}" data-a="mode" data-m="custom">自定义 API</button></div>
        <div class="xph-custom" ${a.mode === 'custom' ? '' : 'hidden'}>
        <label>Base URL（OpenAI 兼容）<input id="xph-url" value="${esc(a.url)}" placeholder="https://api.example.com/v1"></label>
        <label>API Key（只保存在本地）<input id="xph-key" type="password" value="${esc(a.key)}" placeholder="sk-..." autocomplete="off"></label>
        <label>模型<div class="xph-rowb"><input id="xph-model" value="${esc(a.model)}" placeholder="模型名" list="xph-models"><button class="xph-btn ol" data-a="models">获取</button></div><datalist id="xph-models"></datalist><select id="xph-msel" hidden></select></label>
        <label>温度 <span id="xph-tv">${a.temp}</span><input id="xph-temp" type="range" min="0" max="2" step="0.05" value="${a.temp}"></label>
        <label>最大回复长度<input id="xph-mt" type="number" min="100" max="4000" value="${a.maxTokens}"></label></div>
        <div class="xph-rowb"><button class="xph-btn ol" data-a="test">测试连接</button><span class="xph-g" id="xph-tres"></span></div>
        <h4>自动发推</h4>
        <label class="xph-sw"><span>酒馆角色回复后自动发推</span><input type="checkbox" id="xph-auto" ${s.auto ? 'checked' : ''}></label>
        <label>发推概率 <span id="xph-pv">${s.prob}%</span><input id="xph-prob" type="range" min="0" max="100" step="5" value="${s.prob}"></label>
        <label>冷却（至少隔几条回复）<input id="xph-cd" type="number" min="0" max="50" value="${s.cooldown}"></label>
        <label class="xph-sw"><span>画师模式（推文可以配画；迟宵自动开启）</span><input type="checkbox" id="xph-artist" ${s.artist ? 'checked' : ''}></label>
        <h4>我的账号</h4>
        <div class="xph-rowb">${avImg(meAv(), 'sm')}<button class="xph-btn ol" data-a="upmeav">更换我的头像</button><button class="xph-btn ol" data-a="resetmeav">恢复默认</button></div>
        <label>我的用户名（@后面）<input id="xph-mh" value="${esc(meHandle())}" maxlength="15"></label>
        <h4>数据（当前角色：${esc(charName())}）</h4>
        <div class="xph-rowb"><button class="xph-btn ol" data-a="export">${ic('dl')}导出</button><button class="xph-btn ol" data-a="import">导入</button><button class="xph-btn ol warn" data-a="clear">${ic('trash')}清空</button></div>
        <p class="xph-g xph-small">数据按角色分别保存在本地扩展设置中。v1.0.0</p>
    </div>`;
}

function render() {
    if (!ROOT || !UI.open) { updFab(); return; }
    const scr = ROOT.querySelector('.xph-screen');
    const d = D();
    const keepScroll = scr.querySelector('.xph-scroll:not(.xph-chat)'); const st = keepScroll ? keepScroll.scrollTop : 0;
    const prevKey = scr.dataset.v; const vkey = UI.tab + '|' + (UI.sub || '') + '|' + (UI.tw || '');
    const dmVal = scr.querySelector('#xph-dmt')?.value, cmVal = scr.querySelector('#xph-cmt')?.value, ctVal = scr.querySelector('#xph-ct')?.value;
    if (ctVal !== undefined) UI.draft.text = ctVal;
    if (UI.sub === 'settings') { scr.innerHTML = viewSettings(); scr.dataset.v = vkey; return; }
    if (!d) { scr.innerHTML = barHTML('') + `<div class="xph-scroll"><div class="xph-empty"><b>还没有打开角色</b><span>先在酒馆里打开一个角色聊天，小手机会变成 TA 的 X。</span></div></div>`; return; }
    let h;
    if (UI.sub === 'tweet') h = viewTweet(d) + navHTML();
    else if (UI.sub === 'compose') h = viewCompose();
    else if (UI.sub === 'edit') h = viewEdit(d);
    else if (UI.tab === 'dm' && UI.sub === 'chat') { d.unread = 0; save(); h = viewDMChat(d); }
    else h = ({ home: viewHome, profile: viewProfile, dm: viewDMList, notif: viewNotif }[UI.tab] || viewHome)(d) + navHTML();
    scr.innerHTML = h; scr.dataset.v = vkey;
    if (prevKey === vkey) { const ns = scr.querySelector('.xph-scroll:not(.xph-chat)'); if (ns) ns.scrollTop = st; }
    const chat = scr.querySelector('#xph-chat'); if (chat) chat.scrollTop = chat.scrollHeight;
    if (dmVal && scr.querySelector('#xph-dmt')) scr.querySelector('#xph-dmt').value = dmVal;
    if (cmVal && scr.querySelector('#xph-cmt')) scr.querySelector('#xph-cmt').value = cmVal;
    updFab();
}

function updFab() {
    if (!FAB) return; const d = D();
    const n = d ? d.unread + d.notifs.filter(x => !x.read).length : 0;
    const b = FAB.querySelector('.xph-badge'); b.textContent = n > 99 ? '99+' : n; b.hidden = !n || UI.open;
}
function openPhone(v) { UI.open = v; ROOT.classList.toggle('show', v); FAB.classList.toggle('hide', v); if (v) render(); else updFab(); }

async function onClick(e) {
    const t = e.target.closest('[data-a]'); if (!t || !ROOT.contains(t)) return;
    const a = t.dataset.a; const d = D();
    e.stopPropagation();
    switch (a) {
        case 'min': openPhone(false); break;
        case 'tab': UI.tab = t.dataset.t; UI.sub = null; render(); break;
        case 'back': UI.sub = UI.sub === 'settings' ? (UI.prevSub || null) : null; UI.prevSub = null; render(); break;
        case 'settings': UI.prevSub = UI.sub; UI.sub = 'settings'; render(); break;
        case 'meav': UI.prevSub = UI.sub; UI.sub = 'settings'; render(); break;
        case 'goprofile': UI.tab = 'profile'; UI.sub = null; render(); break;
        case 'ptab': UI.ptab = t.dataset.t; render(); break;
        case 'open': if (!t.dataset.id) break; UI.tw = t.dataset.id; UI.sub = 'tweet'; render(); break;
        case 'like': { const tw = d.tweets.find(x => x.id === t.dataset.id); if (tw) { tw.liked = !tw.liked; tw.likes += tw.liked ? 1 : -1; save(); render(); } break; }
        case 'view': showViewer(imgSrc(t.dataset.src)); break;
        case 'gentweet': genTweet('用户点了「让他发一条」'); break;
        case 'dmchat': UI.tab = 'dm'; UI.sub = 'chat'; render(); break;
        case 'dmsend': { const ta = ROOT.querySelector('#xph-dmt'); const v = ta.value.trim(); if (!v) break; d.dm.push({ id: uid(), from: 'me', text: v, ts: Date.now() }); ta.value = ''; save(); render(); genDM(); break; }
        case 'dmimg': { const [f] = await pickFile(); if (!f) break; try { d.dm.push({ id: uid(), from: 'me', img: await shrink(f, 800), ts: Date.now() }); save(); render(); genDM(); } catch (err) { toast(err.message, 'error'); } break; }
        case 'comment': { const ta = ROOT.querySelector('#xph-cmt'); const v = ta.value.trim(); if (!v) break; const tw = d.tweets.find(x => x.id === t.dataset.id); const cm = { id: uid(), who: { n: userName(), h: meHandle(), me: 'u' }, text: v, ts: Date.now(), likes: 0 }; tw.comments.push(cm); ta.value = ''; save(); render(); if (tw.by === 'c' || Math.random() < 0.7) genCharReply(tw, cm); break; }
        case 'compose': UI.sub = 'compose'; render(); break;
        case 'pickart': UI.draft.text = ROOT.querySelector('#xph-ct').value; if (UI.draft.imgs.length < 4) UI.draft.imgs.push('art:' + t.dataset.n); render(); break;
        case 'rmimg': UI.draft.text = ROOT.querySelector('#xph-ct').value; UI.draft.imgs.splice(Number(t.dataset.i), 1); render(); break;
        case 'upimg': { UI.draft.text = ROOT.querySelector('#xph-ct').value; const fs = await pickFile(true); for (const f of fs.slice(0, 4 - UI.draft.imgs.length)) { try { UI.draft.imgs.push(await shrink(f)); } catch (err) { toast(err.message, 'error'); } } render(); break; }
        case 'post': {
            const txt = ROOT.querySelector('#xph-ct').value.trim(); if (!txt && !UI.draft.imgs.length) { toast('写点什么再发吧', 'warning'); break; }
            const tw = { id: uid(), by: 'u', text: txt, img: UI.draft.imgs[0] || '', ts: Date.now(), likes: 0, rts: 0, views: rnd(10, 200), liked: false, comments: [] };
            d.tweets.push(tw); UI.draft = { text: '', imgs: [] }; UI.sub = null; UI.tab = 'home'; save(); render(); genOnUserTweet(tw); break;
        }
        case 'editprof': UI.sub = 'edit'; render(); break;
        case 'saveprof': d.name = ROOT.querySelector('#xph-en').value.trim(); d.handle = ROOT.querySelector('#xph-eh').value.replace(/[^\w]/g, ''); d.bio = ROOT.querySelector('#xph-eb').value.trim(); save(); UI.sub = null; render(); toast('资料已保存', 'success'); break;
        case 'upcav': { const [f] = await pickFile(); if (!f) break; const r = await cropper(f, 1, 320); if (r) { d.avatar = r; save(); render(); } break; }
        case 'upbanner': { const [f] = await pickFile(); if (!f) break; const r = await cropper(f, 3, 900); if (r) { d.banner = r; save(); render(); } break; }
        case 'resetav': d.avatar = ''; save(); render(); break;
        case 'resetbanner': d.banner = ''; save(); render(); break;
        case 'upmeav': { const [f] = await pickFile(); if (!f) break; const r = await cropper(f, 1, 320); if (r) { S().meAvatar = r; save(); render(); } break; }
        case 'resetmeav': S().meAvatar = ''; save(); render(); break;
        case 'mode': S().api.mode = t.dataset.m; readSettingsForm(); render(); break;
        case 'models': {
            readSettingsForm(); t.disabled = true; t.textContent = '获取中…';
            try {
                const list = await fetchModels(); const dl = ROOT.querySelector('#xph-models'); const sel = ROOT.querySelector('#xph-msel');
                dl.innerHTML = list.map(m => `<option value="${esc(m)}">`).join('');
                sel.innerHTML = '<option value="">从列表选择模型（' + list.length + '）</option>' + list.map(m => `<option>${esc(m)}</option>`).join(''); sel.hidden = false;
                sel.onchange = () => { if (sel.value) ROOT.querySelector('#xph-model').value = sel.value; };
                toast('获取到 ' + list.length + ' 个模型', 'success');
            } catch (err) { toast(err.message, 'error'); }
            t.disabled = false; t.textContent = '获取'; break;
        }
        case 'test': {
            readSettingsForm(); const res = ROOT.querySelector('#xph-tres'); res.textContent = '测试中…';
            try { const r = await llm('你是连接测试助手。', '请只回复：连接成功'); res.textContent = '✓ ' + r.slice(0, 30); } catch (err) { res.textContent = '✗ ' + err.message; toast(err.message, 'error'); }
            break;
        }
        case 'savesettings': readSettingsForm(); save(); toast('设置已保存', 'success'); UI.sub = UI.prevSub || null; render(); break;
        case 'export': {
            const blob = new Blob([JSON.stringify({ app: 'x-phone', ver: 1, char: charName(), data: d }, null, 1)], { type: 'application/json' });
            const u = URL.createObjectURL(blob); const l = document.createElement('a'); l.href = u; l.download = 'x-phone-' + charName() + '.json'; document.body.appendChild(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 3000); break;
        }
        case 'import': {
            const i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json';
            i.onchange = async () => { try { const j = JSON.parse(await i.files[0].text()); if (!j.data || !Array.isArray(j.data.tweets)) throw new Error(); S().chars[charKey()] = j.data; save(); render(); toast('导入成功', 'success'); } catch (err) { toast('导入失败：文件格式不对', 'error'); } };
            i.click(); break;
        }
        case 'clear': if (confirm('确定清空「' + charName() + '」的推文、私信和通知吗？此操作不能撤销。')) { Object.assign(d, { tweets: [], dm: [], notifs: [], unread: 0, counter: 0 }); save(); render(); toast('已清空', 'success'); } break;
    }
}
function readSettingsForm() {
    const s = S(), a = s.api, q = id => ROOT.querySelector('#' + id);
    if (!q('xph-auto')) return;
    if (q('xph-url')) { a.url = q('xph-url').value.trim(); a.key = q('xph-key').value.trim(); a.model = q('xph-model').value.trim(); a.temp = Number(q('xph-temp').value); a.maxTokens = Number(q('xph-mt').value) || 700; }
    s.auto = q('xph-auto').checked; s.prob = Number(q('xph-prob').value); s.cooldown = Math.max(0, Number(q('xph-cd').value) || 0); s.artist = q('xph-artist').checked;
    s.meHandle = q('xph-mh').value.replace(/[^\w]/g, '');
}
function showViewer(src) {
    const v = document.createElement('div'); v.className = 'xph-viewer'; v.innerHTML = `<button class="xph-ib">${ic('x')}</button><img src="${esc(src)}" alt="">`;
    v.addEventListener('click', () => v.remove()); ROOT.querySelector('.xph-screen').appendChild(v);
}

/* ---------------- 悬浮按钮 ---------------- */
function buildFab() {
    FAB = document.createElement('div'); FAB.id = 'xph-fab-btn'; FAB.className = 'xph-float';
    FAB.innerHTML = `${XLOGO}<span class="xph-badge" hidden></span>`; FAB.title = '角色小手机 · X';
    document.body.appendChild(FAB);
    const p = S().fab;
    const place = () => { const r = S().fab; if (!r) return; FAB.style.left = Math.min(window.innerWidth - 52, Math.max(4, r.x)) + 'px'; FAB.style.top = Math.min(window.innerHeight - 52, Math.max(4, r.y)) + 'px'; FAB.style.right = 'auto'; FAB.style.bottom = 'auto'; };
    if (p) place();
    window.addEventListener('resize', place);
    let st = null, moved = false;
    FAB.addEventListener('pointerdown', e => { st = { x: e.clientX, y: e.clientY, l: FAB.getBoundingClientRect().left, t: FAB.getBoundingClientRect().top }; moved = false; FAB.setPointerCapture(e.pointerId); });
    FAB.addEventListener('pointermove', e => {
        if (!st) return; const dx = e.clientX - st.x, dy = e.clientY - st.y;
        if (!moved && Math.hypot(dx, dy) < 6) return; moved = true;
        S().fab = { x: st.l + dx, y: st.t + dy }; place();
    });
    FAB.addEventListener('pointerup', () => { if (st && !moved) openPhone(true); else if (moved) save(); st = null; });
}
function buildRoot() {
    ROOT = document.createElement('div'); ROOT.id = 'xph-root'; ROOT.className = 'xph';
    ROOT.innerHTML = '<div class="xph-frame"><div class="xph-screen"></div></div>';
    document.body.appendChild(ROOT);
    ROOT.addEventListener('click', onClick);
    ROOT.addEventListener('input', e => {
        const id = e.target.id;
        if (id === 'xph-temp') ROOT.querySelector('#xph-tv').textContent = e.target.value;
        if (id === 'xph-prob') ROOT.querySelector('#xph-pv').textContent = e.target.value + '%';
        if (e.target.tagName === 'TEXTAREA' && id !== 'xph-ct' && id !== 'xph-eb') { e.target.style.height = 'auto'; e.target.style.height = Math.min(120, e.target.scrollHeight) + 'px'; }
    });
    ROOT.addEventListener('keydown', e => {
        if (e.key === 'Enter' && !e.shiftKey && e.target.id === 'xph-dmt' && !e.isComposing && window.matchMedia('(pointer:fine)').matches) { e.preventDefault(); ROOT.querySelector('[data-a="dmsend"]').click(); }
        e.stopPropagation(); // 不让酒馆快捷键吃掉输入
    });
}
function settingsPanel() {
    const host = document.querySelector('#extensions_settings2') || document.querySelector('#extensions_settings');
    if (!host || document.querySelector('#xph-ext-panel')) return;
    const el = document.createElement('div'); el.id = 'xph-ext-panel';
    el.innerHTML = `<div class="inline-drawer"><div class="inline-drawer-toggle inline-drawer-header"><b>角色小手机 · X</b><div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div></div>
        <div class="inline-drawer-content"><div class="flex-container"><div class="menu_button" id="xph-open-btn">打开小手机</div><div class="menu_button" id="xph-fab-reset">按钮位置复位</div></div>
        <small>API、自动发推、画师模式等设置在小手机里的齿轮。</small></div></div>`;
    host.appendChild(el);
    el.querySelector('#xph-open-btn').addEventListener('click', () => openPhone(true));
    el.querySelector('#xph-fab-reset').addEventListener('click', () => { S().fab = null; save(); FAB.removeAttribute('style'); });
}

/* ---------------- 酒馆事件 ---------------- */
function onAIMessage() {
    const s = S(); const d = D(); if (!d || !s.auto) return;
    d.counter = (d.counter || 0) + 1;
    if (d.counter < Math.max(1, s.cooldown)) { save(); return; }
    if (Math.random() * 100 >= s.prob) { save(); return; }
    d.counter = 0; save();
    setTimeout(() => genTweet('酒馆剧情刚更新'), 1500);
}

function init() {
    if (document.getElementById('xph-root')) return;
    S(); buildRoot(); buildFab(); updFab();
    try { settingsPanel(); } catch (e) { /* */ }
    const c = ctx(); const ev = c.eventSource, et = c.event_types || c.eventTypes || {};
    if (ev && et.MESSAGE_RECEIVED) ev.on(et.MESSAGE_RECEIVED, () => { try { onAIMessage(); } catch (e) { console.warn('[小手机]', e); } });
    if (ev && et.CHAT_CHANGED) ev.on(et.CHAT_CHANGED, () => { UI.sub = null; render(); updFab(); });
    window.XPhone = { open: () => openPhone(true), close: () => openPhone(false), tweet: () => genTweet('手动'), _ui: UI };
}
if (window.jQuery) jQuery(init); else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

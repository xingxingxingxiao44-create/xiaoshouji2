// 角色小手机 · X —— SillyTavern / TauriTavern 前端扩展  v1.1.0
// 仿 X(推特) 的角色手机：时间线、搜索、社群、通知、私信；小窗；长按操作；请求队列与 429 处理；预设/世界书注入
import './art.js';

const VER = '1.1.7';
const MOD = 'x_phone';
const ART = window.Art;

/* ---------------- 基础工具 ---------------- */
const ctx = () => SillyTavern.getContext();
const esc = s => String(s ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const rnd = (a, b) => Math.floor(a + Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function hash(s) { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function toast(msg, kind = 'info') { try { if (window.toastr) return window.toastr[kind](msg, '小手机', { timeOut: 2200 }); } catch (e) { /* */ } console.log('[小手机]', msg); }
function fmtN(n) { n = n || 0; return n >= 10000 ? (n / 10000).toFixed(1).replace(/\.0$/, '') + '万' : String(n); }
function fmtT(ts) {
    const d = (Date.now() - ts) / 1000;
    if (d < 60) return '刚刚'; if (d < 3600) return Math.floor(d / 60) + '分钟'; if (d < 86400) return Math.floor(d / 3600) + '小时';
    const t = new Date(ts); return (t.getMonth() + 1) + '月' + t.getDate() + '日';
}
function clock(ts) { const t = new Date(ts); return String(t.getHours()).padStart(2, '0') + ':' + String(t.getMinutes()).padStart(2, '0'); }
const normT = t => String(t || '').replace(/[\s\p{P}\p{S}]/gu, '').toLowerCase();

/* X 风格细线图标；tab 图标有描边/实心两套 */
const I = {
    back: '<path d="M20 12H5M11 5l-7 7 7 7"/>',
    reply: '<path d="M4 11.5C4 7.4 7.4 4.5 12 4.5h1c4 0 7 3 7 6.8 0 4-3.2 6.7-7.5 6.7H12l-5 3v-3.6C5.2 16.2 4 14 4 11.5z"/>',
    rt: '<path d="M5 9V7.5A2.5 2.5 0 0 1 7.5 5H17M14 2l3 3-3 3M19 15v1.5a2.5 2.5 0 0 1-2.5 2.5H7M10 22l-3-3 3-3"/>',
    heart: '<path d="M12 20s-7.5-4.4-8.6-9.6C2.7 7 5 4.5 7.8 4.5c1.8 0 3.2 1 4.2 2.5 1-1.5 2.4-2.5 4.2-2.5 2.8 0 5.1 2.5 4.4 5.9C19.5 15.6 12 20 12 20z"/>',
    views: '<path d="M5 20V12M10 20V5M15 20v-9M20 20V8"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    img: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="9" cy="10" r="1.6"/><path d="m4 18 5.5-5 4 3.5 2.5-2 4 3.5"/>',
    gif: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><path d="M10 10H8.2c-.7 0-1.2.5-1.2 1.2v1.6c0 .7.5 1.2 1.2 1.2h.6c.7 0 1.2-.5 1.2-1.2V12H8.8M12.5 10v4M15.5 14v-4H18M15.5 12h2"/>',
    emoji: '<circle cx="12" cy="12" r="8.5"/><path d="M8.5 14.2c.9 1.3 2.1 2 3.5 2s2.6-.7 3.5-2"/><circle cx="9.2" cy="10" r=".9" fill="currentColor"/><circle cx="14.8" cy="10" r=".9" fill="currentColor"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    min: '<path d="M5 12h14"/>', send: '<path d="M4 12 20 4l-6 16-3-7z"/><path d="m11 13 9-9"/>',
    cam: '<path d="M4 8h3l2-2.5h6L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    feather: '<path d="M20 4c-7 0-12 5-13 12l-2 4M7 16c5 0 9-3 10-8"/>',
    cal: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>', dl: '<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 20h14"/>',
    spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.6v.2"/>',
    expand: '<path d="M14 4h6v6M10 20H4v-6M20 4l-6.5 6.5M4 20l6.5-6.5"/>',
    shrink: '<path d="M4 14h6v6M20 10h-6V4M14 10l6.5-6.5M10 14l-6.5 6.5"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
    undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
    regen: '<path d="M20 12a8 8 0 1 1-2.3-5.7M20 4v5h-5"/>',
    quote: '<path d="M10 11H6.5A2.5 2.5 0 0 1 9 8.5V7a4 4 0 0 0-4 4v5h5zM20 11h-3.5A2.5 2.5 0 0 1 19 8.5V7a4 4 0 0 0-4 4v5h5z"/>',
    list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
    book: '<path d="M5 4.5h11a3 3 0 0 1 3 3V20H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/>',
    chev: '<path d="m9 6 6 6-6 6"/>',
};
const ic = (n, c = '') => '<svg class="xi ' + c + '" viewBox="0 0 24 24">' + I[n] + '</svg>';
const TAB_IC = {
    home: ['<path d="M3.5 10.2 12 3.3l8.5 6.9V20.5h-5.6v-6.3H9.1v6.3H3.5z"/>', '<path class="f" d="M3.5 10.2 12 3.3l8.5 6.9V20.5h-5.6v-6.3H9.1v6.3H3.5z"/>'],
    search: ['<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/>', '<circle cx="10.5" cy="10.5" r="6.5" stroke-width="2.6"/><path d="m15.5 15.5 5 5" stroke-width="2.6"/>'],
    comm: ['<circle cx="9" cy="8.5" r="3.4"/><path d="M2.8 19.5c.6-3.6 3.1-5.6 6.2-5.6s5.6 2 6.2 5.6z"/><path d="M15.2 5.4a3.3 3.3 0 1 1 1.4 6.3M17.5 13.9c2 .5 3.4 2.3 3.8 5.6h-3.2"/>',
        '<circle class="f" cx="9" cy="8.5" r="3.4"/><path class="f" d="M2.8 19.5c.6-3.6 3.1-5.6 6.2-5.6s5.6 2 6.2 5.6z"/><path d="M15.2 5.4a3.3 3.3 0 1 1 1.4 6.3M17.5 13.9c2 .5 3.4 2.3 3.8 5.6h-3.2"/>'],
    notif: ['<path d="M5.5 17V11a6.5 6.5 0 0 1 13 0v6l1.6 1.8H3.9zM9.8 21a2.3 2.3 0 0 0 4.4 0"/>', '<path class="f" d="M5.5 17V11a6.5 6.5 0 0 1 13 0v6l1.6 1.8H3.9zM9.8 21a2.3 2.3 0 0 0 4.4 0"/>'],
    dm: ['<rect x="3" y="5" width="18" height="14" rx="2.2"/><path d="m3.5 6.5 8.5 6.5 8.5-6.5"/>', '<rect class="f" x="3" y="5" width="18" height="14" rx="2.2"/><path stroke="#fff" d="m4.5 7 7.5 5.8L19.5 7"/>'],
};
const tabIc = (t, on) => '<svg class="xi xt" viewBox="0 0 24 24">' + TAB_IC[t][on ? 1 : 0] + '</svg>';
const XLOGO = '<svg class="xlogo" viewBox="0 0 24 24"><path fill="currentColor" d="M18.2 2.3h3.4l-7.4 8.4 8.7 11.5h-6.8l-5.3-7-6.1 7H1.3l7.9-9L.9 2.3h7l4.8 6.4zm-1.2 17.9h1.9L7.1 4.2H5.1z"/></svg>';
const VERI = '<svg class="xveri" viewBox="0 0 22 22"><path fill="#1d9bf0" d="M20.4 11c0-1.4-.8-2.6-2-3.2.4-1.3.2-2.7-.8-3.6-1-1-2.4-1.3-3.6-.9C13.5 2.1 12.3 1.3 11 1.3S8.5 2.1 7.9 3.3c-1.3-.4-2.7-.1-3.6.9-1 1-1.2 2.3-.8 3.6C2.3 8.4 1.5 9.6 1.5 11s.8 2.6 2 3.2c-.4 1.3-.1 2.7.8 3.6 1 1 2.4 1.2 3.6.8.6 1.2 1.8 2 3.1 2s2.6-.8 3.2-2c1.3.4 2.7.2 3.6-.8 1-1 1.2-2.3.8-3.6 1.2-.6 2-1.8 2-3.2z"/><path fill="#fff" d="m9.6 14.9-3.4-3.4 1.3-1.3 2.1 2.1 4.8-5.2 1.4 1.3z"/></svg>';
const REACTS = ['❤️', '😂', '😲', '😢', '🔥', '👍', '👎'];
const EMOJIS = '😀😂🥹😊😍🥰😘😭😢😤😳🙄😴🤔🤗🫠😶‍🌫️😇🙃😏👍👎👏🙏💪🫶❤️💔✨🔥🌙⭐❄️☃️🎄🐱🐴🌊🎹🎸🍰🍵☕🌸💤💬'.match(/\p{Extended_Pictographic}(\u200d\p{Extended_Pictographic}|\ufe0f)*/gu) || [];

/* 画作标签（供 API 选图） */
const ART_TAGS = {
    banner: '头图/横幅', cat_avatar: '猫猫头像', cat_sleep: '睡觉的猫', cat_belly: '翻肚皮的猫', cat_sit: '坐着的猫', cat_box: '纸箱里的猫', cat_test: '猫(练笔)', cat_pumpkin: '南瓜猫/万圣节',
    horse: '白马', horse_carrot: '马吃胡萝卜', marimo_cup: '杯子里的海藻球', marimo_face: '海藻球表情', piano: '钢琴/弹琴', xmas_tree: '圣诞树', snow_window: '窗外下雪/初雪',
    cake: '蛋糕/甜品', macaron: '马卡龙', cooking: '做饭(失败)', self: '自画像', partner: '睡着的恋人', couple: '两个人/情侣', qq: 'QQ人(讨厌的人)', lamp: '暖黄夜灯/怕黑',
    pc: '电脑/打游戏', hair: '护发', sea: '海边/看海', guitar: '吉他/摇滚', snowman: '雪人',
    p_cat: '照片风:橘猫', p_score: '照片风:乐谱', p_stage: '照片风:演出舞台', p_marimo: '照片风:海藻球瓶', p_tiramisu: '照片风:提拉米苏', p_horse: '照片风:马场',
};
const artMeta = n => (ART && ART.meta && ART.meta(n)) || null;
const artTag = n => ART_TAGS[n] || (artMeta(n) ? artMeta(n).tag : '');
const ART_LIST = (ART && ART.all) ? ART.all.filter(n => artTag(n)) : [];
/* 角色自己的画（不含照片风/头像/头图），用来随机发图、不重复轮换 */
const CHAR_ART = ART_LIST.filter(n => !/^p_/.test(n) && n !== 'banner' && n !== 'cat_avatar');
const PICK_ART = CHAR_ART.filter(n => !/_\d$/.test(n));
const artBase = n => (artMeta(n) ? artMeta(n).base : n);
const artKw = n => { const m = artMeta(n); return m ? m.tag + ' ' + m.kw : (ART_TAGS[n] || ''); };
const ART_THEMES = '雪/猫/海藻球/咖啡/办公/加班/城市/夜/雨/伞/月亮/星星/电车/信/礼物/圣诞/食物/甜品/水果/茶/植物/花/自画像/音乐/钢琴/马/兔子/熊/鸟/鱼/海/家/睡/书/画画/晴/云/彩虹';
/* 选一张没发过的画：主题匹配优先，否则随机；全部发过一轮才重置 */
function pickArt(d, theme) {
    if (!CHAR_ART.length) return '';
    if (!Array.isArray(d.artUsed)) d.artUsed = [];
    let used = new Set(d.artUsed);
    let free = CHAR_ART.filter(n => !used.has(n));
    if (!free.length) { d.artUsed = []; used = new Set(); free = CHAR_ART.slice(); }
    const recent = new Set(d.artUsed.slice(-15).map(artBase));
    let pool = free.filter(n => !recent.has(artBase(n))); if (!pool.length) pool = free;
    theme = String(theme || '').replace(/^art:/, '').replace(/^\[?画[:：]?/, '').replace(/\]$/, '').trim();
    let cand = [];
    if (theme) {
        if (ART_LIST.includes(theme)) { cand = pool.filter(n => artBase(n) === artBase(theme)); if (!cand.length) theme = artKw(theme); }
        if (!cand.length) {
            const words = theme.split(/[\s\/,，、;；|]+/).filter(Boolean);
            let best = 0;
            pool.forEach(n => { const kw = artKw(n).split(/[\s\/（）()]+/).filter(Boolean); let sc = 0;
                words.forEach(w => kw.forEach(k => { if (k === w) sc += 3; else if (w.includes(k) || k.includes(w)) sc += 1; }));
                if (sc > best) { best = sc; cand = [n]; } else if (sc && sc === best) cand.push(n); });
        }
    }
    const n = pick(cand.length ? cand : pool);
    d.artUsed.push(n);
    return n;
}
const artUrl = n => (ART && ART.has(n)) ? ART.url(n) : '';
const imgSrc = v => !v ? '' : v.startsWith('art:') ? artUrl(v.slice(4)) : v;

/* 迟宵人设（卡太短时补充；离线回复仅在用户开启时使用） */
const CX_PERSONA = `迟宵，34岁男，烛夜资本董事长；及腰黑长直，细长上挑眼，左嘴角下有痣。温润儒雅、高情商、边界分明的"黑心莲"。恋爱后黏人、爱哭、撒娇、老婆奴、患得患失；占有欲强但克制。线上话少。小癖好：X 小画师「初雪」（画很烂、黑粉多，以为没人知道）；把讨厌的人画成QQ人再烧掉；做饭难吃但坚持；杯里养海藻球（其实是塑料的）。喜欢小猫、马、端游、护发、古典乐和摇滚；怕黑怕鬼，夜里开暖黄灯；不会喝酒。难过时去海边看海抽烟。`;
const CX_FB = {
    dm: [['刚开完会，手机才拿起来。', '你说的我都看到了，晚点认真回你。'], ['想你了。今天有没有好好吃饭？'], ['宝宝……', '我这边信号不好，先抱一下。'], ['灯开着呢，不怕。', '你早点睡，别熬。']],
    tweet: [['今天画了一张。画得不好，但想发。', 'cat_sleep'], ['加班到很晚。灯开着。', 'lamp'], ['海藻球今天也很圆。', 'marimo_cup'], ['下雪了。', 'snow_window']],
    reply: ['被你说中了，我再练练。', '抽象也是一种风格吧……不许笑。', '谢谢你还愿意看。'],
};
const FANS = [
    ['喵喵今天也很乖', 'miaomiao_guai', '#f4a6c0', 'fan'], ['桃子汽水', 'taozi_soda', '#ff9e7a', 'fan'], ['小羊不吃草', 'xiaoyang_buchi', '#86c59a', 'fan'],
    ['月亮邮差', 'moon_postman', '#8fa8ff', 'fan'], ['白桃乌龙', 'baitao_oolong', '#f2a28d', 'fan'], ['雪中送炭', 'xzst_2019', '#6fb8c9', 'fan'],
    ['专业劝退', 'quantui_pro', '#6b7280', 'hater'], ['美术生路过', 'meishusheng_lg', '#4b5563', 'hater'], ['阴阳师傅', 'yinyang_shifu', '#5b6b8c', 'hater'], ['路人甲乙丙', 'lurenjia_yb', '#9ca3af', 'neutral'],
];
const FAN_FB = { fan: ['好可爱！！', '哭了，好温柔', '收藏了', '这个配色我好喜欢'], hater: ['这也能发？', '劝退，真的', '笑死，认真的吗'], neutral: ['路过', '围观一下'] };
const COLORS = ['#8fa8ff', '#f4a6c0', '#86c59a', '#ffb347', '#c58cf0', '#6fb8c9', '#9ca3af', '#f2a28d'];

/* ---------------- 设置与存储 ---------------- */
const DEF = {
    api: { mode: 'tavern', method: 'stream', url: '', key: '', model: '', temp: 0.9, maxTokens: 900, stream: true, tempFollow: true },
    auto: false, prob: 25, ctxTokens: 3000, retry429: true, cooldownMin: 10, minInterval: 8, backoff: 5000, offline: false, replyLen: 'mid', extra: '',
    usePresets: false, presets: [], artist: false, meAvatar: '', meHandle: '', fab: null, win: null, full: false, chars: {},
};
function verLt(a, b) { const x = String(a || '0').split('.').map(Number), y = String(b).split('.').map(Number); for (let i = 0; i < 3; i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) < (y[i] || 0); } return false; }
function S() {
    const all = ctx().extensionSettings;
    if (!all[MOD] || typeof all[MOD] !== 'object') all[MOD] = {};
    const s = all[MOD];
    if (s.ver !== VER) { // 升级：1.1.1 起自动发推默认关闭，减少请求；清理旧版卡住的状态
        if (verLt(s.ver, '1.1.2')) {
            if (s.prob === undefined || s.prob > 25) s.prob = 25;
            if (s.cooldownMin === undefined || s.cooldownMin < 10) s.cooldownMin = 10;
            delete s.cooldown; s.auto = false; s.retry429 = false;
            if (s.api && typeof s.api === 'object') s.api.method = 'quiet';
        }
        if (verLt(s.ver, '1.1.4')) s.retry429 = true;
        if (verLt(s.ver, '1.1.5') && s.api && typeof s.api === 'object') s.api.method = 'stream'; // 1.1.5：默认改走和主聊天一样的流式连接
        if (s.chars && typeof s.chars === 'object') for (const k in s.chars) { const d = s.chars[k]; if (!d) continue;
            (d.dm || []).forEach(m => { if (m && m.err && typeof m.err !== 'string') m.err = '生成失败'; });
            (d.tweets || []).forEach(t => { if (!t) return; if (t.pending) { t.pending = false; t.err = t.err || '上次没完成'; }
                (t.comments || []).forEach(c => { if (c && c.pending) { c.pending = false; c.err = c.err || '上次没完成'; } }); }); }
        s.ver = VER;
    }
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
    if (!s.chars[k]) s.chars[k] = { name: '', handle: '', bio: '', banner: '', avatar: '', tweets: [], dm: [], notifs: [], unread: 0, followers: rnd(800, 9000) };
    const d = s.chars[k];
    ['tweets', 'dm', 'notifs'].forEach(x => { if (!Array.isArray(d[x])) d[x] = []; });
    if (!d.wi || typeof d.wi !== 'object') d.wi = { books: {} };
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

/* ---------------- 酒馆接口（预设 / 世界书） ---------------- */
function reqHeaders() { try { const c = ctx(); if (typeof c.getRequestHeaders === 'function') return c.getRequestHeaders(); } catch (e) { /* */ } return { 'Content-Type': 'application/json' }; }
let ST_SETTINGS = null;
async function stSettings() {
    if (ST_SETTINGS) return ST_SETTINGS;
    const r = await fetch('/api/settings/get', { method: 'POST', headers: reqHeaders(), body: '{}' });
    if (!r.ok) throw new Error('settings ' + r.status);
    ST_SETTINGS = await r.json(); setTimeout(() => { ST_SETTINGS = null; }, 60000); return ST_SETTINGS;
}
let PRESETS = null;
async function listPresets(force = false) {
    if (PRESETS && !force) return PRESETS;
    const out = {};
    try {
        const c = ctx(); const pm = typeof c.getPresetManager === 'function' ? c.getPresetManager('openai') : null;
        if (pm) {
            const names = (typeof pm.getAllPresets === 'function' ? pm.getAllPresets() : []) || [];
            for (const n of names) { let p = null; try { p = pm.getCompletionPresetByName ? pm.getCompletionPresetByName(n) : null; } catch (e) { /* */ } out[n] = p; }
        }
    } catch (e) { /* */ }
    if (!Object.keys(out).length || Object.values(out).every(v => !v)) {
        try {
            const j = await stSettings();
            (j.openai_setting_names || []).forEach((n, i) => { let p = (j.openai_settings || [])[i]; try { p = typeof p === 'string' ? JSON.parse(p) : p; } catch (e) { p = null; } if (!out[n]) out[n] = p; });
        } catch (e) { /* */ }
    }
    PRESETS = out; return out;
}
function presetParts(p) {
    if (!p) return { sys: '', prefill: '' };
    const prompts = Array.isArray(p.prompts) ? p.prompts : [];
    let order = null;
    if (Array.isArray(p.prompt_order)) { const o = p.prompt_order.find(x => String(x.character_id) === '100001') || p.prompt_order[0]; if (o && Array.isArray(o.order)) order = o.order; }
    const en = order ? new Map(order.map(x => [x.identifier, x.enabled !== false])) : null;
    const list = order ? order.map(o => prompts.find(x => x.identifier === o.identifier)).filter(Boolean) : prompts;
    const txt = list.filter(pr => !pr.marker && pr.content && String(pr.content).trim() && (!en || en.get(pr.identifier) !== false) && pr.enabled !== false)
        .map(pr => macro(pr.content)).join('\n');
    return { sys: txt, prefill: p.assistant_prefill ? macro(p.assistant_prefill) : '' };
}
async function presetBlock() {
    const s = S(); if (!s.usePresets || !s.presets.length) return { sys: '', prefill: '' };
    const all = await listPresets(); const parts = s.presets.map(n => presetParts(all[n]));
    return { sys: parts.map(x => x.sys).filter(Boolean).join('\n\n').slice(0, 12000), prefill: parts.map(x => x.prefill).filter(Boolean).pop() || '' };
}
const WIC = {};
async function wiNames() {
    try { const c = ctx(); if (Array.isArray(c.world_names) && c.world_names.length) return c.world_names; } catch (e) { /* */ }
    try { if (Array.isArray(window.world_names) && window.world_names.length) return window.world_names; } catch (e) { /* */ }
    try { const j = await stSettings(); return j.world_names || []; } catch (e) { return []; }
}
async function wiLoad(name) {
    if (WIC[name]) return WIC[name];
    let data = null;
    try { const c = ctx(); if (typeof c.loadWorldInfo === 'function') data = await c.loadWorldInfo(name); } catch (e) { /* */ }
    if (!data) { try { const r = await fetch('/api/worldinfo/get', { method: 'POST', headers: reqHeaders(), body: JSON.stringify({ name }) }); if (r.ok) data = await r.json(); } catch (e) { /* */ } }
    WIC[name] = data || { entries: {} }; return WIC[name];
}
const wiEntries = data => Object.values((data && data.entries) || {}).filter(e => e && e.content);
const entryLabel = e => (e.comment || (Array.isArray(e.key) ? e.key.join('、') : '') || ('条目 ' + e.uid));
function keyHit(keys, text) {
    for (const k of keys || []) {
        const key = String(k || '').trim(); if (!key) continue;
        const m = key.match(/^\/(.+)\/([a-z]*)$/);
        if (m) { try { if (new RegExp(m[1], m[2]).test(text)) return true; } catch (e) { /* */ } continue; }
        if (text.toLowerCase().includes(key.toLowerCase())) return true;
    }
    return false;
}
async function wiBlock(scanText) {
    const d = D(); const books = d && d.wi && d.wi.books ? d.wi.books : {};
    const names = Object.keys(books);
    if (names.length) {
        const out = [];
        for (const n of names) {
            const set = new Set((books[n] || []).map(String)); if (!set.size) continue;
            const data = await wiLoad(n);
            for (const e of wiEntries(data)) {
                if (!set.has(String(e.uid)) || e.disable) continue;
                if (e.constant || keyHit(e.key, scanText) || keyHit(e.keysecondary, scanText)) out.push(macro(e.content));
            }
        }
        return out.join('\n').slice(0, 8000);
    }
    // 未手动选择时：尽力读取酒馆当前激活的世界书
    try {
        const c = ctx(); if (typeof c.getWorldInfoPrompt !== 'function') return '';
        const chat = (c.chat || []).filter(m => m && m.mes).slice(-15).map(m => (m.name || '') + ': ' + stripTags(m.mes)).reverse();
        const r = await Promise.race([c.getWorldInfoPrompt(chat, 8192, true), sleep(3000).then(() => null)]);
        if (!r) return '';
        return String(r.worldInfoString || [r.worldInfoBefore, r.worldInfoAfter].filter(Boolean).join('\n') || '').slice(0, 8000);
    } catch (e) { return ''; }
}

/* ---------------- 上下文 & 提示词 ---------------- */
function sub(t) { return String(t || '').replace(/\{\{char\}\}/gi, charName()).replace(/\{\{user\}\}/gi, userName()); }
function macro(t) { try { const c = ctx(); if (typeof c.substituteParams === 'function') return String(c.substituteParams(String(t || ''))); } catch (e) { /* */ } return sub(t); }
function stripTags(t) { return String(t || '').replace(/<[^>]+>/g, '').replace(/\n{3,}/g, '\n\n').trim(); }
function cardText() {
    const ch = curChar(); if (!ch) return '';
    const dd = ch.data || {};
    const parts = [['描述', ch.description || dd.description], ['性格', ch.personality || dd.personality], ['场景', ch.scenario || dd.scenario],
        ['开场白', ch.first_mes || dd.first_mes], ['对话示例', ch.mes_example || dd.mes_example], ['作者备注', dd.creator_notes || ch.creatorcomment],
        ['角色指令', dd.system_prompt], ['补充指令', dd.post_history_instructions]];
    let t = parts.filter(p => p[1] && String(p[1]).trim()).map(p => `〔${p[0]}〕\n${macro(p[1]).slice(0, 3500)}`).join('\n').slice(0, 12000);
    if (isCX() && t.length < 300) t += '\n' + CX_PERSONA;
    return t || '（无角色卡描述）';
}
function personaText() {
    try {
        const c = ctx(); const pu = c.powerUserSettings || window.power_user || {};
        let t = pu.persona_description || '';
        const ua = c.user_avatar || window.user_avatar;
        if (!t && ua && pu.persona_descriptions && pu.persona_descriptions[ua]) t = pu.persona_descriptions[ua].description || '';
        return macro(t).slice(0, 3000);
    } catch (e) { return ''; }
}
function recentChat(n = 15) {
    const chat = ctx().chat || [];
    return chat.filter(m => m && !m.is_system && m.mes).slice(-n).map(m => (m.is_user ? userName() : (m.name || charName())) + '：' + stripTags(m.mes).slice(0, 500)).join('\n') || '（暂无剧情）';
}
function dmLine(m, d) {
    if (m.recalled) return null;
    const who = m.from === 'me' ? userName() : charName();
    let q = '';
    if (m.q) q = `（引用了${m.q.from === 'me' ? userName() : charName()}的「${String(m.q.text).slice(0, 40)}」）`;
    return who + '：' + q + (m.img ? '[图片]' : '') + (m.text || '') + (m.react ? `（被回应了 ${m.react}）` : '');
}
function dmHistory(list, n = 24) { return list.slice(-n).map(m => dmLine(m)).filter(Boolean).join('\n') || '（还没有私信）'; }
const LEN = { short: '1~2 句，简短但有内容', mid: '1~4 句自然的话', long: '3~6 句，可以展开说' };
const artHint = () => ART_THEMES;
/* ---- 不重复：角色自己说过的话 ---- */
function ownLines(d, n = 40) {
    if (!d) return [];
    const a = [];
    (d.dm || []).forEach(m => { if (m && m.from === 'c' && m.text && !m.recalled) a.push([m.ts || 0, m.text]); });
    (d.tweets || []).forEach(t => { if (!t) return; if (t.by === 'c' && t.text) a.push([t.ts || 0, t.text]); (t.comments || []).forEach(c => { if (c && c.who && c.who.me === 'c' && c.text) a.push([c.ts || 0, c.text]); }); });
    return a.sort((x, y) => x[0] - y[0]).slice(-n).map(x => String(x[1]));
}
function bigr(t) { const s = new Set(); if (t.length < 2) { if (t) s.add(t); return s; } for (let i = 0; i < t.length - 1; i++) s.add(t.slice(i, i + 2)); return s; }
function simT(a, b) { const A = bigr(a), B = bigr(b); if (!A.size || !B.size) return 0; let n = 0; A.forEach(x => { if (B.has(x)) n++; }); return n / (A.size + B.size - n); }
function isRep(t, hist) {
    const k = normT(t); if (k.length < 4) return false; // 「嗯」「好」这类短句允许
    return hist.some(h => { const hk = normT(h); if (hk.length < 4) return false; if (hk === k) return true;
        if ((k.length >= 5 && hk.includes(k)) || (hk.length >= 5 && k.includes(hk))) return true; return simT(k, hk) > 0.6; });
}
/* ---- 去人机感：出戏词过滤 ---- */
const AI_RE = /(\bA\.?I\b|ＡＩ|人工智能|语言模型|大模型|\bLLM\b|(AI|智能|语音|虚拟|聊天)助手|我是.{0,6}助手|作为.{0,6}助手|作为一(个|名)|我无法|我不能(提供|回答|协助|帮)|抱歉[，,\s]*我(不能|无法)|prompt|提示词|\bOOC\b|系统提示|系统设定|角色扮演|扮演|人设|设定上|虚拟角色|聊天机器人|机器人程序|ChatGPT|\bGPT|Claude|Gemini|有什么(我)?(可以|能)帮(你|您)|需要(我的)?帮助|乐意(为你|帮)|希望(这|以上)对你有(所)?帮助|作为你的)/i;
const REFUSE_RE = /^[\s，,。]*(抱歉|对不起|很抱歉|不好意思)?[，,。\s]*(我)?(无法|不能)(继续|完成|提供|生成|回应|满足|参与)|I('| a)m sorry|I can(no|')t|as an AI/i;
const aiBad = t => AI_RE.test(String(t || ''));
const deMd = t => String(t || '').replace(/\*\*|__|`+/g, '').replace(/^\s*#+\s*/gm, '').replace(/^\s*[-*•·]\s+/gm, '').replace(/^\s*\d+[.、)]\s+/gm, '').trim();
/* 检查一批台词：去 markdown、丢出戏句和重复句；bad=需要重写一次 */
function checkLines(lines, hist) {
    const kept = []; let rep = 0, ai = 0;
    const refusal = REFUSE_RE.test(lines.join(' '));
    for (const l0 of lines) {
        if (/^\[画[:：]/.test(l0)) { kept.push(l0); continue; }
        const l = deMd(l0); if (!l) continue;
        if (aiBad(l)) { ai++; continue; }
        if (isRep(l, hist) || isRep(l, kept)) { rep++; continue; }
        kept.push(l);
    }
    const words = kept.filter(x => !/^\[画/.test(x));
    return { kept, rep, ai, bad: refusal || !words.length || (rep > 0 && rep * 2 >= lines.length) };
}
const REDO = (why) => `\n【重写】你上一版${why}。这次必须换成完全不同的内容和说法，自然接话，像真人在打字，不要出戏。`;
/* token 估算：中日韩字符≈1 token，其余≈4 字符 1 token */
function estTok(t) { t = String(t || ''); const cjk = (t.match(/[\u3000-\u9fff\uac00-\ud7af\uff00-\uffef]/g) || []).length; return cjk + Math.ceil((t.length - cjk) / 4); }
function capTok(t, n) { t = String(t || ''); if (n <= 0) return ''; if (estTok(t) <= n) return t; let lo = 0, hi = t.length; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (estTok(t.slice(0, m)) <= n) lo = m; else hi = m - 1; } return t.slice(0, lo) + '…'; }
function capTail(t, n) { t = String(t || ''); if (estTok(t) <= n) return t; const ls = t.split('\n'); const out = []; let k = 0; for (let i = ls.length - 1; i >= 0; i--) { const e = estTok(ls[i]) + 1; if (k + e > n) break; out.unshift(ls[i]); k += e; } return out.join('\n'); }
const ctxBudget = () => Math.max(800, Math.min(32000, Number(S().ctxTokens) || 3000));
const quietMode = () => S().api.mode !== 'custom' && S().api.method === 'quiet';
async function baseSys(scene, task, scan = '') {
    const s = S(); const B = ctxBudget(); const said = ownLines(D(), 40);
    let head;
    if (quietMode()) {
        // generateQuietPrompt 走和主聊天完全相同的流程：酒馆自己会带上角色卡、世界书、预设和聊天记录，这里不重复塞
        head = `【小手机任务：${task}】你就是「${charName()}」本人。${scene}\n（角色设定、世界书和剧情见上文，不要续写酒馆正文。）\n`;
    } else {
        const persona = personaText();
        const wi = await wiBlock(recentChat(10) + '\n' + scan);
        const pre = await presetBlock();
        head = (pre.sys ? capTok(pre.sys, Math.round(B * 0.12)) + '\n\n' : '') +
            `【任务】${task}\n你就是「${charName()}」本人。${scene}\n` +
            `【角色卡】\n${capTok(cardText(), Math.round(B * 0.35))}\n` +
            `【用户】${userName()}${persona ? '\n' + capTok(persona, Math.round(B * 0.06)) : '（和你在故事里相处的人）'}\n` +
            (wi ? `【世界书】\n${capTok(wi, Math.round(B * 0.15))}\n` : '') +
            `【最近剧情（酒馆聊天）】\n${capTail(recentChat(10), Math.round(B * 0.2))}\n`;
        s._pre = pre.prefill;
    }
    const sys = head +
        `【要求】始终保持${charName()}的口吻、关系和记忆，像真人在手机上打字；具体回应对方刚说的内容（抓住其中的细节、情绪或调侃来接话），不要敷衍、不要套话；不要旁白和动作描写；回复长度：${LEN[s.replyLen] || LEN.mid}，每次长短随心情变化。` +
        `\n【真实感】你在过自己真实的生活，拿着自己的手机。绝对不要提到 AI、模型、助手、提示词、系统、设定、角色扮演这类词，不要说「作为……」，不要客服腔，不要主动提出帮忙，不要列表和 markdown 符号。口语、短句，可以有情绪、语气词，偶尔打错字也没关系，可以拆成几条短消息。` +
        (said.length ? `\n【你已经说过的话——绝不重复，同样的意思也要换新说法、聊新内容】\n${capTail(said.map(x => '· ' + x.replace(/\n/g, ' ').slice(0, 60)).join('\n'), Math.round(B * 0.1))}` : '') +
        (s.extra ? `\n【额外提示】${macro(s.extra)}` : '');
    const prefill = quietMode() ? '' : (s._pre || ''); delete s._pre;
    return { sys, prefill };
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
/* 酒馆 generateRaw 失败时 throw 的是 response.json() 普通对象，不是 Error；统一转成可读文本 */
function errText(e) {
    if (e == null) return '未知错误';
    if (typeof e === 'string') return e;
    if (e instanceof Error) return e.message || String(e);
    try { const m = e.error?.message || e.message || e.response || (typeof e.error === 'string' ? e.error : ''); const j = JSON.stringify(e); return (m && !j.includes(m) ? m + ' ' : '') + j.slice(0, 600); } catch (x) { return String(e); }
}
const is429 = e => /(^|\D)429(\D|$)|too many requests|resource[ _-]?exhausted|rate[ _-]?limit/i.test(errText(e));
function shortErr(e) {
    const m = errText(e);
    if (is429(e)) return 'API 太忙了，稍后再试';
    if (/401|invalid.*key|key 无效/i.test(m)) return 'API Key 无效';
    if (/403/.test(m)) return '没有权限使用该模型';
    if (/404/.test(m)) return '地址或模型不存在';
    if (/5\d\d|overload/i.test(m)) return 'API 服务器出错了';
    if (/网络|network|fetch|cors/i.test(m)) return '网络连接失败';
    if (/没有返回|empty/i.test(m)) return 'API 没有返回内容';
    if (/Base URL|模型名|不支持|正在生成|重复/.test(m)) return m.slice(0, 30);
    return '生成失败';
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
async function customStream(body, signal) {
    const a = S().api; const base = apiBase(a.url);
    if (!base) throw new Error('请先在设置里填写 Base URL');
    let r;
    try { r = await fetch(base + '/chat/completions', { method: 'POST', signal, body: JSON.stringify({ ...body, stream: true }), headers: { 'Content-Type': 'application/json', ...(a.key ? { Authorization: 'Bearer ' + a.key } : {}) } }); }
    catch (e) { if (e?.name === 'AbortError') throw new Error('请求超时（120 秒无响应）'); throw new Error('无法连接 API：网络错误或跨域(CORS)被拦截，请检查 Base URL'); }
    if (!r.ok) { let b = ''; try { b = await r.text(); } catch (e) { /* */ } throw new Error(errMsg(r.status, b.replace(/\s+/g, ' '))); }
    if (!r.body || typeof r.body.getReader !== 'function') { const j = await r.json(); return j?.choices?.[0]?.message?.content ?? ''; }
    const rd = r.body.getReader(); const dec = new TextDecoder(); let buf = '', text = '';
    const line = l => {
        l = l.trim(); if (!l.startsWith('data:')) { if (l.startsWith('{')) { try { const j = JSON.parse(l); if (j?.error) throw new Error('API 错误：' + errText(j.error)); text += j?.choices?.[0]?.message?.content || ''; } catch (e) { if (/API 错误/.test(e.message)) throw e; } } return; }
        const v = l.slice(5).trim(); if (!v || v === '[DONE]') return;
        let j; try { j = JSON.parse(v); } catch (e) { return; }
        if (j?.error) throw new Error('API 错误：' + errText(j.error));
        const ch = j?.choices?.[0]; const piece = ch?.delta?.content ?? ch?.message?.content ?? ch?.text ?? '';
        if (typeof piece === 'string') text += piece;
    };
    for (;;) { const { done, value } = await rd.read(); if (done) break; buf += dec.decode(value, { stream: true }); const ls = buf.split(/\r?\n/); buf = ls.pop(); ls.forEach(line); }
    if (buf) line(buf);
    return text;
}
async function fetchModels() {
    const j = await customFetch('/models', { method: 'GET' });
    const list = (j.data || j.models || []).map(m => typeof m === 'string' ? m : (m.id || m.name)).filter(Boolean);
    if (!list.length) throw new Error('没有获取到模型列表');
    return list;
}
/* 去掉模型漏出来的函数调用外壳，例如 call:default_api:submit_story_output{response:……} 或 default_api.xxx(response="……") */
function unwrapCall(t) {
    t = t.replace(/<ctrl\d+>|<\/?(start|end)_function_(call|response)>|<\/?tool_(call|code)>/gi, '');
    let m = t.match(/^\s*(?:```\w*\s*)?(?:print\()?\s*(?:call\s*:\s*)?(?:default_api|functions?|tools?)\s*[:.]\s*[\w-]+\s*([({])\s*/i);
    if (!m) m = t.match(/^\s*call\s*:\s*[\w.:-]+\s*([({])\s*/i);
    if (!m) return t;
    let b = t.slice(m[0].length);
    const close = m[1] === '(' ? ')' : '}';
    b = b.replace(new RegExp('\\s*\\' + close + '\\s*\\)?\\s*(?:```)?\\s*$'), '');
    b = b.replace(/^["']?(?:response|text|content|output|reply|message|story)["']?\s*[:=]\s*/i, '');
    b = b.replace(/^["“'](.*)["”']$/s, '$1').replace(/\\n/g, '\n').replace(/\\"/g, '"');
    return b.trim();
}
function clean(t) { return unwrapCall(String(t || '').replace(/<(think|thinking|reasoning)>[\s\S]*?<\/\1>/gi, '').replace(/^[\s\S]*?<\/(think|thinking|reasoning)>/i, '').replace(/<\/?(think|thinking|reasoning)>/gi, '').trim()).trim(); }
/* 我们后台生成时，酒馆自己会弹 toastr 错误；调用期间临时吞掉 error/warning，避免叠两个大弹窗 */
async function quietly(fn) {
    const t = window.toastr; let saved = null;
    if (t) { saved = { error: t.error, warning: t.warning }; t.error = function () { return null; }; t.warning = function () { return null; }; }
    try { return await fn(); } finally { if (t && saved) { t.error = saved.error; t.warning = saved.warning; } }
}
/* 流式（同主聊天连接）：用酒馆当前的聊天补全设置，stream:true，只发小手机自己拼的精简提示 */
const PROXY_SRC = ['claude', 'openai', 'mistralai', 'makersuite', 'vertexai', 'deepseek', 'xai', 'zai', 'moonshot'];
function structErr(m) { const e = new Error(m); e.struct = true; return e; }
function streamPayload(system, user, prefill) {
    const c = ctx(); const o = c.chatCompletionSettings; const a = S().api;
    if (!o || typeof o !== 'object' || !o.chat_completion_source) throw structErr('酒馆没有聊天补全设置（chatCompletionSettings 缺失）');
    if (c.mainApi && c.mainApi !== 'openai') throw structErr('主连接不是聊天补全（' + c.mainApi + '）');
    const src = o.chat_completion_source;
    let model = '';
    try { if (typeof c.getChatCompletionModel === 'function') model = c.getChatCompletionModel(); } catch (e) { /* */ }
    if (!model) model = src === 'custom' ? o.custom_model : (o.openai_model || o.custom_model || '');
    const sub = t => { t = t || ''; try { return typeof c.substituteParams === 'function' ? c.substituteParams(t) : t; } catch (e) { return t; } };
    const messages = [{ role: 'system', content: system }, { role: 'user', content: user }];
    if (prefill) messages.push({ role: 'assistant', content: prefill });
    const t = Number(o.temp_openai);
    const useStream = a.stream !== false;
    const d = { stream: useStream, messages, model, chat_completion_source: src, max_tokens: Number(a.maxTokens) || 900,
        temperature: (a.tempFollow !== false && Number.isFinite(t)) ? t : (Number.isFinite(Number(a.temp)) ? Number(a.temp) : 0.9), custom_prompt_post_processing: o.custom_prompt_post_processing,
        char_name: charName(), user_name: userName(), include_reasoning: false };
    if (src === 'custom') { d.custom_url = o.custom_url; d.custom_include_body = sub(o.custom_include_body); d.custom_exclude_body = sub(o.custom_exclude_body); d.custom_include_headers = sub(o.custom_include_headers); }
    if (o.reverse_proxy && PROXY_SRC.includes(src)) { d.reverse_proxy = o.reverse_proxy; d.proxy_password = o.proxy_password; }
    for (const k in d) if (d[k] === undefined) delete d[k];
    return d;
}
async function streamGen(system, user, prefill, signal) {
    const c = ctx(); const data = streamPayload(system, user, prefill); const CCS = c.ChatCompletionService;
    let text = '';
    if (CCS && typeof CCS.processRequest === 'function') {
        LOGC.method = 'stream';
        LOGC.method = data.stream ? 'stream' : 'direct';
        const r = await CCS.processRequest(data, {}, true, signal);
        if (typeof r === 'function') { for await (const ch of r()) { if (ch && typeof ch.text === 'string') text = ch.text; } }
        else text = r?.content ?? r?.text ?? (typeof r === 'string' ? r : '');
        return text;
    }
    LOGC.method = data.stream ? 'stream/fetch' : 'direct/fetch';
    const h = typeof c.getRequestHeaders === 'function' ? c.getRequestHeaders() : reqHeaders();
    let res;
    try { res = await fetch('/api/backends/chat-completions/generate', { method: 'POST', headers: h, cache: 'no-cache', body: JSON.stringify(data), signal }); }
    catch (e) { if (e?.name === 'AbortError') throw new Error('请求超时（120 秒无响应）'); throw new Error('无法连接酒馆后端：' + errText(e)); }
    if (!res.ok) { let b = ''; try { b = await res.text(); } catch (e) { /* */ } throw new Error(errMsg(res.status, b.replace(/\s+/g, ' '))); }
    if (!data.stream || !res.body || typeof res.body.getReader !== 'function') { const j = await res.json(); if (j?.error) throw new Error('API 错误：' + errText(j.error)); return j?.choices?.[0]?.message?.content ?? ''; }
    const rd = res.body.getReader(); const dec = new TextDecoder(); let buf = '';
    const line = l => {
        l = l.trim(); if (!l.startsWith('data:')) return; const v = l.slice(5).trim(); if (!v || v === '[DONE]') return;
        let j; try { j = JSON.parse(v); } catch (e) { return; }
        if (j?.error) throw new Error('API 错误：' + errText(j.error));
        const ch = j?.choices?.[0]; const piece = ch?.delta?.content ?? ch?.message?.content ?? ch?.text ?? '';
        if (typeof piece === 'string') text += piece; else if (Array.isArray(piece)) text += piece.map(x => x?.text || '').join('');
    };
    for (;;) { const { done, value } = await rd.read(); if (done) break; buf += dec.decode(value, { stream: true }); const ls = buf.split(/\r?\n/); buf = ls.pop(); ls.forEach(line); }
    if (buf) line(buf);
    return text;
}
async function llmRaw(system, user, prefill = '', signal = null, force = '') {
    const a = force ? { ...S().api, method: force } : S().api; let out = '';
    if (a.mode !== 'custom' && a.method === 'stream') {
        try {
            GEN.self++;
            try { out = await quietly(() => streamGen(system, user, prefill, signal)); } finally { GEN.self--; GEN.lastSelf = Date.now(); }
        } catch (e) {
            const structural = e?.struct || (e instanceof TypeError && /is not a function|undefined|null/i.test(e.message || ''));
            if (!structural || is429(e)) throw e;
            console.warn('[x-phone] 流式不可用，改用 generateQuietPrompt：', errText(e));
            out = ''; return await llmRaw(system, user, prefill, signal, 'quiet');
        }
        if (out && typeof out === 'object') out = out.text || out.content || '';
        out = clean(out);
        if (!out) throw new Error('API 没有返回内容（请确认已连接 API）');
        return out;
    }
    if (a.mode === 'custom') {
        if (!a.model) throw new Error('请先选择或填写模型名');
        const messages = [{ role: 'system', content: system }, { role: 'user', content: user }];
        if (prefill) messages.push({ role: 'assistant', content: prefill });
        const body = { model: a.model, temperature: Number.isFinite(Number(a.temp)) ? Number(a.temp) : 0.9, max_tokens: Number(a.maxTokens) || 900, messages };
        if (a.stream !== false) { LOGC.method = 'custom/stream'; out = await customStream(body, signal); }
        else {
            LOGC.method = 'custom';
            const j = await customFetch('/chat/completions', { method: 'POST', body: JSON.stringify(body), signal });
            if (j?.error) throw new Error('API 错误：' + (j.error.message || JSON.stringify(j.error)).slice(0, 160));
            out = j?.choices?.[0]?.message?.content ?? j?.choices?.[0]?.text ?? '';
        }
    } else {
        const c = ctx(); const rl = Number(a.maxTokens) || 900;
        const hasQ = typeof c.generateQuietPrompt === 'function', hasR = typeof c.generateRaw === 'function';
        // 新版酒馆两者都是对象参数（解构参数的 fn.length === 0）；旧版是位置参数
        let use = a.method === 'raw' ? (hasR ? 'raw' : hasQ ? 'quiet' : '') : (hasQ ? 'quiet' : hasR ? 'raw' : '');
        if (!use) throw new Error('当前酒馆版本不支持后台生成，请改用自定义 API');
        LOGC.method = use === 'quiet' ? 'generateQuietPrompt' : 'generateRaw';
        out = await quietly(async () => {
            GEN.self++;
            try {
                if (use === 'quiet') {
                    const q = system + '\n\n' + user;
                    return c.generateQuietPrompt.length === 0
                        ? await c.generateQuietPrompt({ quietPrompt: q, skipWIAN: false, responseLength: rl, removeReasoning: true })
                        : await c.generateQuietPrompt(q, false, false);
                }
                return c.generateRaw.length === 0
                    ? await c.generateRaw({ prompt: user, systemPrompt: system, prefill, responseLength: rl })
                    : await c.generateRaw(user, null, false, false, system, rl);
            } finally { GEN.self--; GEN.lastSelf = Date.now(); }
        });
    }
    if (out && typeof out === 'object') out = out.text || out.content || '';
    out = clean(out);
    if (!out) throw new Error('API 没有返回内容（请确认已连接 API）');
    return out;
}
/* 酒馆主聊天生成状态：主聊天生成时小手机绝不发请求，等它结束 */
const GEN = { main: false, self: 0, lastMainEnd: 0, lastSelf: 0 };
function tavernBusy() {
    if (GEN.main && Date.now() - (GEN.mainStart || 0) > 90000) GEN.main = false; // 事件丢失时不永久卡住
    return GEN.main;
}
/* 调试日志：最近 30 次请求 */
const LOGK = 'xph_debug_log';
let LOGS = []; try { LOGS = JSON.parse(localStorage.getItem(LOGK) || '[]'); } catch (e) { LOGS = []; }
const LOGC = { method: '' };
function addLog(x) { LOGS.push(x); LOGS = LOGS.slice(-30); try { localStorage.setItem(LOGK, JSON.stringify(LOGS)); } catch (e) { /* */ } if (UI.sub === 'debug') render(); }
function logText() {
    const s = S(); const c = ctx(); let src = '';
    try { src = (c.mainApi || '') + '/' + (c.chatCompletionSettings?.chat_completion_source || '') + ' ' + (c.chatCompletionSettings?.custom_model || c.chatCompletionSettings?.openai_model || ''); } catch (e) { /* */ }
    return `小手机 v${VER} · 模式 ${s.api.mode}/${s.api.method} · 上下文上限 ${s.ctxTokens} · 自动发推 ${s.auto ? '开' : '关'} · 酒馆 ${src}\n` +
        (LOGS.length ? LOGS.slice().reverse().map(l => `${new Date(l.t).toLocaleTimeString()} [${l.tag}] ${l.method} 提示≈${l.tok}tok/${l.len}字${l.method === "generateQuietPrompt" ? "(+酒馆上下文)" : ""} ${l.ms}ms ${l.ok ? '✓ ' + l.res : '✗ ' + l.err}${l.wait ? ' (等待酒馆' + Math.round(l.wait / 1000) + 's)' : ''}`).join('\n') : '（还没有请求）');
}
/* 请求队列：一次只跑一个；最小间隔；等待酒馆主生成结束；429 默认不自动重试（用户点重试），并冷却自动发推 */
const Q = { running: false, list: [], last: 0, cool: 0, calls: 0 };
const qBusy = () => Q.running || Q.list.length > 0;
function llm(system, user, prefill = '', tag = '') { return new Promise((res, rej) => { Q.list.push({ system, user, prefill, tag, res, rej }); pump(); }); }
async function pump() {
    if (Q.running) return; const it = Q.list.shift(); if (!it) return;
    Q.running = true;
    try {
        const w0 = Date.now();
        while (tavernBusy() && Date.now() - w0 < 30000) await sleep(500);
        if (Date.now() - GEN.lastMainEnd < 3000) await sleep(3000 - (Date.now() - GEN.lastMainEnd));
        const gap = (Number(S().minInterval) || 0) * 1000 - (Date.now() - Q.last); if (gap > 0) await sleep(gap);
        const wait = Date.now() - w0;
        for (let n = 0; ; n++) {
            const t0 = Date.now(); LOGC.method = S().api.mode === 'custom' ? 'custom' : '';
            const len = (it.system + it.user).length, tok = estTok(it.system + it.user);
            try {
                Q.calls++;
                const ac = new AbortController(); let tm;
                const r = await Promise.race([llmRaw(it.system, it.user, it.prefill, ac.signal), new Promise((_, rj) => { tm = setTimeout(() => { try { ac.abort(); } catch (x) { /* */ } rj(new Error('请求超时（120 秒无响应）')); }, 120000); })]).finally(() => clearTimeout(tm)); Q.last = Date.now();
                addLog({ t: t0, tag: it.tag || '?', method: LOGC.method, len, tok, ms: Date.now() - t0, ok: true, res: r.slice(0, 40).replace(/\n/g, ' '), wait });
                it.res(r); break;
            } catch (e) {
                Q.last = Date.now();
                addLog({ t: t0, tag: it.tag || '?', method: LOGC.method, len, tok, ms: Date.now() - t0, ok: false, err: errText(e).slice(0, 300), wait });
                if (is429(e)) { Q.cool = Date.now() + 120000; if (S().retry429 && n < 4) { await sleep([6000, 12000, 20000, 30000][n]); continue; } }
                it.rej(e); break;
            }
        }
    } finally { Q.running = false; pump(); }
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
/* 评论去重：同文、同人重复都丢掉 */
function dedupeComments(list, existing = []) {
    const seen = existing.map(c => String(c.text || '')); const seenT = new Set(seen.map(normT)); const seenH = new Set();
    return list.filter(c => { c.text = deMd(c.text); const k = normT(c.text); if (!k || aiBad(c.text) || seenT.has(k) || seenH.has(c.who.h) || isRep(c.text, seen)) return false; seenT.add(k); seen.push(c.text); seenH.add(c.who.h); return true; });
}
const allComments = d => [].concat(...(d.tweets || []).map(t => t.comments || []));
function fbComments(k, existing = []) {
    const pool = FANS.slice().sort(() => Math.random() - 0.5); const out = [];
    for (const f of pool) { const opts = FAN_FB[f[3]].filter(x => !out.concat(existing).some(c => c.text === x)); if (!opts.length) continue; out.push({ id: uid(), who: { n: f[0], h: f[1], c: f[2], t: f[3] }, text: pick(opts), ts: Date.now(), likes: rnd(0, 40) }); if (out.length >= k) break; }
    return out;
}
const typingDelay = text => clamp(1200 + String(text || '').length * 110, 1500, 6000);

/* ---------------- 生成：私信 / 推文 / 评论 ---------------- */
const busy = { dm: false, tweet: false };
const chatOpen = () => UI.open && UI.tab === 'dm' && UI.sub === 'chat';
async function genDM(at) {
    const d = D(); if (!d || busy.dm) return;
    if (at === undefined || at > d.dm.length) at = d.dm.length;
    const anchor = d.dm[at - 1]; if (anchor) { delete anchor.err; delete anchor.errRaw; }
    busy.dm = true; render();
    const t0 = Date.now();
    let lines = null, off = false;
    try {
        const hist = d.dm.slice(0, at);
        const lastMe = hist.filter(m => m.from === 'me' && !m.recalled).slice(-3).map(m => m.text || '').join(' ');
        const { sys, prefill } = await baseSys(`现在你们在 X（推特）上私信聊天，你拿着手机回复${userName()}。`, '私信回复',
            lastMe + '\n' + (artistOn() ? '' : ''));
        const rule = `\n【私信格式】口语短句，一条消息一行，这次大概发 ${pick(['1', '1~2', '2~3', '2~4', '3~4'])} 条；不要加名字前缀和引号；不要写动作、旁白、括号心理活动。` +
            (artistOn() ? `偶尔想给对方发一张自己的画时，单独一行写 [画:主题]，主题如：${artHint()}。` : '');
        const said = ownLines(d, 40);
        const ask = async (extra) => {
            const raw = await llm(sys + rule + extra, `【私信记录】\n${dmHistory(hist)}\n\n请以${charName()}的身份，针对${userName()}最新的私信认真回复（只输出消息内容）：`, prefill, extra ? '私信(重写)' : '私信');
            return raw.split(/\n+/).map(x => x.replace(new RegExp('^\\s*(' + charName().replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')\\s*[:：]\\s*'), '').replace(/^["“「]|["”」]$/g, '').trim()).filter(Boolean).slice(0, 5);
        };
        const l1 = await ask('');
        let c1 = checkLines(l1, said);
        if (c1.bad) { // 重复/出戏：只重写一次
            const c2 = checkLines(await ask(REDO(c1.rep ? '和以前说过的话重复了' : '出戏了，像机器在说话')), said);
            if (!c2.bad || c2.kept.length) c1 = c2;
            if (!c1.kept.length) throw new Error('回复和之前说过的重复了，点这里重试');
        }
        lines = c1.kept;
        if (!lines.length) throw new Error('API 没有返回内容');
    } catch (e) {
        if (S().offline && isCX()) { lines = pick(CX_FB.dm).slice(); off = true; }
        else { if (anchor) { anchor.err = shortErr(e); anchor.errRaw = errText(e).slice(0, 600); } busy.dm = false; save(); render(); return; }
    }
    try {
        let p = at;
        for (let i = 0; i < lines.length; i++) {
            const l = lines[i];
            const want = typingDelay(l); const waited = i === 0 ? Date.now() - t0 : 0;
            await sleep(i === 0 ? Math.max(want - waited, 600) : Math.max(900, want * 0.7));
            const m = l.match(/^\[画[:：]\s*([^\]]+?)\s*\]$/);
            let msg;
            if (m) { const n = artistOn() ? pickArt(d, m[1]) : ''; if (!n) continue; msg = { id: uid(), from: 'c', img: 'art:' + n, ts: Date.now() }; }
            else { const tx = l.replace(/\[画[:：][^\]]*\]/g, '').trim(); if (!tx) continue; msg = { id: uid(), from: 'c', text: tx, ts: Date.now() }; }
            if (off) msg.off = true;
            d.dm.splice(p++, 0, msg);
            if (!chatOpen()) d.unread++;
            save(); render();
        }
        if (!chatOpen()) notify('dm', charDisp() + ' 给你发来私信');
    } finally { busy.dm = false; save(); render(); }
}
async function genTweet(trigger = '手动', manual = true) {
    const d = D(); if (!d || busy.tweet) return; busy.tweet = true; UI.tweetErr = ''; render();
    try {
        let j = null, off = false;
        try {
            const recent = d.tweets.filter(t => t.by === 'c').slice(-6).map(t => t.text);
            const said = ownLines(d, 40);
            const { sys, prefill } = await baseSys(`你在用自己的 X（推特）账号 @${charHandle()} 发推。`, '发推');
            const rule = `\n【发推】写一条符合人设口吻的推文，自然地反映最近剧情里的心情或小事（像真人随手发，不复述剧情，不暴露隐私细节），不超过100字。` +
                `同时写 4~5 条网友评论：粉丝、黑粉、路人都有；每条都要紧扣这条推文和配图的具体内容，各不相同、口吻各异、像真实网友，禁止「今天也来打卡」「好可爱」这类空泛套话，也不要重复${recent.length ? '之前推文里' : ''}出现过的评论；每个网友名字和 handle 都不同。` +
                (artistOn() ? `你会在 X 上发自己画的小画，想配图时 art 写一个画的主题词（如 ${artHint()}），不配图就留空；不要每条都配图。` : 'art 字段留空。') +
                `\n只输出 JSON：{"text":"推文","art":"主题或空","comments":[{"name":"网名","handle":"英文id","type":"fan/hater/neutral","text":"评论"}]}`;
            const ask = async (extra) => {
                const raw = await llm(sys + rule + extra, `触发：${trigger}。你最近发过：${recent.join(' / ') || '无'}（不要重复，换新话题）\n请输出 JSON：`, prefill, extra ? '发推(重写)' : '发推');
                let r = parseJSON(raw);
                if (!r || !r.text) r = { text: raw.replace(/[{}"]/g, '').slice(0, 140), art: '', comments: [] };
                r.text = deMd(String(r.text || ''));
                return r;
            };
            const badT = r => !normT(r.text) || aiBad(r.text) || REFUSE_RE.test(r.text) || isRep(r.text, said);
            j = await ask('');
            if (badT(j)) { const j2 = await ask(REDO(isRep(j.text, said) ? '和以前发过的推文/说过的话重复了' : '出戏了')); if (!badT(j2)) j = j2; else throw new Error('这条和以前的推文重复了，再点一次'); }
        } catch (e) {
            if (S().offline && isCX()) { const f = pick(CX_FB.tweet); j = { text: f[0], art: f[1], comments: [] }; off = true; }
            else { if (manual) UI.tweetErr = shortErr(e); return; }
        }
        // 配图：主题匹配一张没发过的；有时不配图，有时随机配
        let art = '';
        if (artistOn()) { const want = String(j.art || '').trim(), r = Math.random(); if (want ? r < 0.85 : r < 0.4) art = pickArt(d, want); }
        const raw = Array.isArray(j.comments) ? j.comments.slice(0, 7).map(c => ({ id: uid(), who: fanFrom(c), text: String(c.text || '').trim().slice(0, 140), ts: Date.now(), likes: rnd(0, 60) })) : [];
        let comments = dedupeComments(raw, allComments(d));
        if (off && !comments.length) comments = fbComments(3);
        const t = { id: uid(), by: 'c', text: String(j.text).trim().slice(0, 280), img: art ? 'art:' + art : '', ts: Date.now(), likes: rnd(20, 800), rts: rnd(0, 60), views: rnd(800, 20000), liked: false, comments, off };
        d.tweets.push(t); if (d.tweets.length > 200) d.tweets.splice(0, d.tweets.length - 200);
        d.lastTweet = Date.now();
        notify('tweet', charDisp() + ' 发了新推文', t.id);
        save();
    } finally { busy.tweet = false; render(); }
}
/* 角色回复评论：1.2 秒内的多条评论合并成一次请求 */
const RB = { list: [], timer: 0, running: false };
function queueCharReply(tw, cm) { cm.pending = true; delete cm.err; RB.list.push({ tw: tw.id, cm: cm.id }); clearTimeout(RB.timer); RB.timer = setTimeout(flushReplies, 1200); render(); }
async function flushReplies() {
    if (RB.running) { RB.timer = setTimeout(flushReplies, 1500); return; }
    const d = D(); const items = RB.list.splice(0); if (!d || !items.length) return;
    RB.running = true;
    const jobs = items.map(x => { const tw = d.tweets.find(t => t.id === x.tw); const cm = tw && tw.comments.find(c => c.id === x.cm); return tw && cm ? { tw, cm } : null; }).filter(Boolean);
    const t0 = Date.now();
    try {
        let replies = null, off = false;
        try {
            const blocks = jobs.map((j, i) => {
                const th = j.tw.comments.filter(c => c.ts <= j.cm.ts).slice(-10).map(c => `${c.who.me === 'u' ? userName() : c.who.me === 'c' ? charName() + '(你)' : c.who.n}：${c.text}`).join('\n');
                return `#${i + 1} 推文（${j.tw.by === 'c' ? '你发的' : userName() + '发的'}${j.tw.img ? '，附图：' + (artTag(j.tw.img.replace('art:', '')) || '图片') : ''}）：${j.tw.text}\n评论区：\n${th}\n→ 需要你回复 ${userName()} 的这条评论：「${j.cm.text}」`;
            }).join('\n\n');
            const { sys, prefill } = await baseSys(`你在 X（推特）评论区回复${userName()}。`, '评论回复', jobs.map(j => j.cm.text).join(' '));
            const raw = await llm(sys + `\n【评论回复】针对每条评论的具体内容认真接话（可以害羞、反驳、撒娇、自嘲，按人设来），1~3 句，不加名字前缀。只输出 JSON：{"replies":[{"n":1,"text":"回复"}]}`, blocks + '\n\n请输出 JSON：', prefill, '评论回复');
            const j = parseJSON(raw);
            const parse = (rw, jj) => jj && Array.isArray(jj.replies) ? jj.replies : (jobs.length === 1 ? [{ n: 1, text: rw.split('\n').filter(Boolean)[0] }] : null);
            replies = parse(raw, j);
            if (!replies || !replies.length) throw new Error('API 没有返回内容');
            const said = ownLines(d, 40);
            const badR = r => { const t = deMd(r && r.text); return !normT(t) || aiBad(t) || REFUSE_RE.test(t) || isRep(t, said); };
            if (replies.some(badR)) { // 只重写一次
                try {
                    const raw2 = await llm(sys + `\n【评论回复】针对每条评论的具体内容认真接话，1~3 句，不加名字前缀。只输出 JSON：{"replies":[{"n":1,"text":"回复"}]}` + REDO('有的回复和以前说过的话重复了或出戏了'), blocks + '\n\n请输出 JSON：', prefill, '评论回复(重写)');
                    const r2 = parse(raw2, parseJSON(raw2)) || [];
                    replies = jobs.map((_, i) => { const a = replies.find(x => Number(x.n) === i + 1) || replies[i]; if (!badR(a)) return { n: i + 1, text: a.text }; const b = r2.find(x => Number(x.n) === i + 1) || r2[i]; return { n: i + 1, text: b && !badR(b) ? b.text : '' }; });
                } catch (e2) { replies = replies.map(r => badR(r) ? { n: r.n, text: '' } : r); }
            }
        } catch (e) {
            if (S().offline && isCX()) { replies = jobs.map((_, i) => ({ n: i + 1, text: pick(CX_FB.reply) })); off = true; }
            else { jobs.forEach(j => { j.cm.pending = false; j.cm.err = shortErr(e); j.cm.errRaw = errText(e).slice(0, 600); }); save(); render(); return; }
        }
        for (let i = 0; i < jobs.length; i++) {
            const { tw, cm } = jobs[i]; const r = replies.find(x => Number(x.n) === i + 1) || replies[i];
            const text = deMd(String(r && r.text || '').replace(/^["“「]|["”」]$/g, '')).slice(0, 200);
            if (!text) { cm.pending = false; cm.err = '回复重复了，点重试'; continue; }
            await sleep(Math.max(600, typingDelay(text) - (i === 0 ? Date.now() - t0 : 0)));
            cm.pending = false;
            const idx = tw.comments.indexOf(cm);
            const rep = { id: uid(), who: { n: charDisp(), h: charHandle(), me: 'c' }, text, ts: Date.now(), likes: rnd(1, 30), re: meHandle(), off };
            tw.comments.splice(idx + 1, 0, rep);
            notify('reply', charDisp() + ' 回复了你：' + text, tw.id);
            save(); render();
        }
    } finally { RB.running = false; jobs.forEach(j => { j.cm.pending = false; }); save(); render(); }
}
async function genOnUserTweet(tw) {
    tw.pending = true; delete tw.err; render();
    let j = null;
    try {
        const { sys, prefill } = await baseSys(`${userName()}在 X（推特）发了一条推文，你和网友在下面评论。`, '评论用户推文', tw.text || '');
        j = parseJSON(await llm(sys + `\n【输出】只输出 JSON：{"char":"${charName()}的评论（紧扣推文内容，按人设，1~3 句；不想评论可留空）","comments":[{"name":"网名","handle":"英文id","type":"fan/hater/neutral","text":"评论"}]}。网友评论 2~4 条，各不相同、具体、像真实网友，不要空泛套话。`,
            `推文：${tw.text || ''}${tw.img ? '（附图）' : ''}\n请输出 JSON：`, prefill, '推文评论'));
        if (!j) throw new Error('API 没有返回内容');
    } catch (e) {
        tw.pending = false;
        if (S().offline) { tw.comments.push(...fbComments(2, tw.comments)); }
        else { tw.err = shortErr(e); tw.errRaw = errText(e).slice(0, 600); }
        save(); render(); return;
    }
    const cs = dedupeComments((Array.isArray(j.comments) ? j.comments : []).slice(0, 5).map(c => ({ id: uid(), who: fanFrom(c), text: String(c.text || '').trim(), ts: Date.now(), likes: rnd(0, 20) })), allComments(D()));
    if (j.char) { j.char = deMd(j.char); if (aiBad(j.char) || REFUSE_RE.test(j.char) || isRep(j.char, ownLines(D(), 40))) j.char = ''; }
    if (j.char) { await sleep(typingDelay(j.char)); cs.unshift({ id: uid(), who: { n: charDisp(), h: charHandle(), me: 'c' }, text: String(j.char).slice(0, 200), ts: Date.now(), likes: rnd(1, 30) }); notify('reply', charDisp() + ' 评论了你的推文', tw.id); }
    tw.pending = false; tw.comments.push(...cs); tw.likes += rnd(3, 60); tw.views += rnd(50, 900);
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
        requestAnimationFrame(() => { lay(); x = (W - img.width * base) / 2; y = (H - img.height * base) / 2; lay(); });
        let drag = null;
        cv.addEventListener('pointerdown', e => { drag = [e.clientX - x, e.clientY - y]; cv.setPointerCapture(e.pointerId); });
        cv.addEventListener('pointermove', e => { if (!drag) return; x = e.clientX - drag[0]; y = e.clientY - drag[1]; lay(); });
        cv.addEventListener('pointerup', () => { drag = null; });
        zr.addEventListener('input', () => { const cx = W / 2, cy = H / 2, oz = z; z = Number(zr.value); x = cx - (cx - x) * z / oz; y = cy - (cy - y) * z / oz; lay(); });
        box.addEventListener('click', e => {
            e.stopPropagation();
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
const UI = { open: false, full: false, tab: 'home', sub: null, tw: null, draft: { text: '', imgs: [] }, quote: null, sheet: null, drawer: false, q: '', tweetErr: '' };
let ROOT = null, FAB = null, FRAME = null;

function avImg(src, cls = '', act = '') { return `<img class="xph-av ${cls}" src="${esc(src)}" ${act ? 'data-a="' + act + '"' : ''} alt="">`; }
function whoAv(w) { if (w.me === 'c') return charAv(); if (w.me === 'u') return meAv(); return letterAv(w.n, w.c || '#9ca3af'); }
function tweetAuthor(t) { return t.by === 'u' ? { n: userName(), h: meHandle(), me: 'u' } : { n: charDisp(), h: charHandle(), me: 'c', v: true }; }
function linkify(t) { return esc(t).replace(/(#[^\s#]+)/g, '<span class="xph-link">$1</span>').replace(/(@\w+)/g, '<span class="xph-link">$1</span>'); }
const errLine = (reason, act, attrs = '', raw = '') => `<div class="xph-errw"><button class="xph-err" data-a="${act}" ${attrs}>发送失败 · 点我重试<span>${esc(reason || '')}</span></button>` +
    (raw ? `<button class="xph-errd" data-a="errdet">详情</button><pre class="xph-errraw" hidden>${esc(raw)}</pre>` : '') + `</div>`;

function tweetHTML(t, detail = false) {
    const a = tweetAuthor(t);
    const img = t.img ? `<div class="xph-media"><img src="${esc(imgSrc(t.img))}" data-a="view" data-src="${esc(t.img)}" alt=""></div>` : '';
    const acts = `<div class="xph-acts">
        <button class="xph-act" data-a="open" data-id="${t.id}">${ic('reply')}<span>${fmtN(t.comments.length)}</span></button>
        <button class="xph-act rt">${ic('rt')}<span>${fmtN(t.rts)}</span></button>
        <button class="xph-act lk ${t.liked ? 'on' : ''}" data-a="like" data-id="${t.id}">${ic('heart')}<span>${fmtN(t.likes)}</span></button>
        <button class="xph-act">${ic('views')}<span>${fmtN(t.views)}</span></button></div>`;
    const off = t.off ? '<span class="xph-off">离线回复</span>' : '';
    const st = t.pending ? `<div class="xph-g xph-small xph-pend">评论加载中…</div>` : t.err ? errLine(t.err, 'retryt', `data-id="${t.id}"`, t.errRaw) : '';
    if (detail) return `<div class="xph-detail"><div class="xph-row">${avImg(whoAv(a), '', a.me === 'c' ? 'goprofile' : '')}<div class="xph-nm"><b>${esc(a.n)}${a.v ? VERI : ''}</b><span class="xph-g">@${esc(a.h)}</span></div></div>
        <div class="xph-text big">${linkify(t.text)}</div>${img}<div class="xph-g xph-meta">${clock(t.ts)} · ${new Date(t.ts).toLocaleDateString('zh-CN')} · <b>${fmtN(t.views)}</b> 查看 ${off}</div>${acts}${st}</div>`;
    return `<article class="xph-post" data-a="open" data-id="${t.id}">${avImg(whoAv(a), '', a.me === 'c' ? 'goprofile' : '')}<div class="xph-pb">
        <div class="xph-ph"><b>${esc(a.n)}</b>${a.v ? VERI : ''}<span class="xph-g">@${esc(a.h)} · ${fmtT(t.ts)}</span></div>
        <div class="xph-text">${linkify(t.text)}</div>${img}${acts}${st}</div></article>`;
}
function commentHTML(c, tw) {
    const w = c.who;
    const st = c.pending ? `<div class="xph-g xph-small xph-pend">${esc(charDisp())} 正在输入…</div>` : c.err ? errLine(c.err, 'retryc', `data-tw="${tw.id}" data-cm="${c.id}"`, c.errRaw) : '';
    return `<div class="xph-post xph-cm">${avImg(whoAv(w))}<div class="xph-pb"><div class="xph-ph"><b>${esc(w.n)}</b>${w.me === 'c' ? VERI : ''}<span class="xph-g">@${esc(w.h)} · ${fmtT(c.ts)}</span></div>
        <div class="xph-g xph-re">回复 <span class="xph-link">@${esc(c.re || tweetAuthor(tw).h)}</span></div><div class="xph-text">${linkify(c.text)}</div>${c.off ? '<span class="xph-off">离线回复</span>' : ''}${st}</div></div>`;
}

function winBtns() { return UI.full ? `<button class="xph-ib" data-a="shrink" title="小窗">${ic('shrink')}</button><button class="xph-ib" data-a="min" title="收起成气泡">${ic('min')}</button>` : ''; }
function barHTML(title, back = false, right = '') {
    return `<div class="xph-bar">${back ? `<button class="xph-ib" data-a="back">${ic('back')}</button>` : avImg(meAv(), 'sm', 'drawer')}
        ${title ? `<b class="xph-h2">${title}</b>` : `<span class="xph-c">${XLOGO}</span>`}<span class="xph-sp"></span>${right}${winBtns()}</div>`;
}
function navHTML() {
    const d = D(); const nU = d ? d.notifs.filter(n => !n.read).length : 0; const dU = d ? d.unread : 0;
    const cur = UI.sub && UI.sub !== 'tweet' && UI.sub !== 'profile' ? '' : UI.tab;
    return `<nav class="xph-nav">${['home', 'search', 'comm', 'notif', 'dm'].map(t => {
        const n = t === 'dm' ? dU : t === 'notif' ? nU : 0; const on = cur === t && !UI.sub;
        return `<button class="${on ? 'on' : ''}" data-a="tab" data-t="${t}" aria-label="${t}">${tabIc(t, on)}${n ? `<span class="xph-dot">${n > 99 ? '99+' : n}</span>` : ''}</button>`;
    }).join('')}</nav>`;
}
function grip() { return UI.full ? '' : `<div class="xph-grip" data-drag="1"><span class="xph-pill"></span><button class="xph-gb" data-a="expand" title="全屏">${ic('expand')}</button><button class="xph-gb" data-a="min" title="收起成气泡">${ic('min')}</button></div>`; }

function viewHome(d) {
    const list = d.tweets.slice().sort((a, b) => b.ts - a.ts);
    const gen = busy.tweet ? `<span class="xph-g">${esc(charDisp())} 正在写推文…</span>` : UI.tweetErr ? errLine(UI.tweetErr, 'gentweet') : '<span class="xph-g">想看 TA 现在在想什么？</span>';
    return barHTML('', false, `<button class="xph-ib" data-a="settings" title="设置">${ic('gear')}</button>`) + `<div class="xph-tabs"><button class="on">为你推荐</button><button>正在关注</button></div>
        <div class="xph-scroll">
        <div class="xph-gen">${gen}<button class="xph-btn ol" data-a="gentweet" ${busy.tweet ? 'disabled' : ''}>${ic('spark')}让 TA 发一条</button></div>
        ${list.length ? list.map(t => tweetHTML(t)).join('') : `<div class="xph-empty"><b>还没有推文</b><span>酒馆里角色回复后偶尔会自动发推，也可以点上方「让 TA 发一条」。</span></div>`}
        </div><button class="xph-fab" data-a="compose">${ic('feather')}</button>`;
}
function searchResults(d, q) {
    q = String(q || '').trim().toLowerCase(); if (!q) return `<div class="xph-empty"><span>搜索推文、评论和账号</span></div>`;
    const accs = new Map();
    const add = w => { const k = w.h; if (!accs.has(k) && ((w.n || '').toLowerCase().includes(q) || k.toLowerCase().includes(q))) accs.set(k, w); };
    add({ n: charDisp(), h: charHandle(), me: 'c' }); add({ n: userName(), h: meHandle(), me: 'u' });
    d.tweets.forEach(t => t.comments.forEach(c => add(c.who)));
    const tws = d.tweets.filter(t => (t.text || '').toLowerCase().includes(q) || t.comments.some(c => (c.text || '').toLowerCase().includes(q))).sort((a, b) => b.ts - a.ts);
    return (accs.size ? `<div class="xph-lbl">账号</div>` + [...accs.values()].slice(0, 8).map(w => `<div class="xph-li" ${w.me === 'c' ? 'data-a="goprofile"' : ''}>${avImg(whoAv(w))}<div class="xph-bd"><div class="xph-t1"><b>${esc(w.n)}</b>${w.me === 'c' ? VERI : ''}</div><div class="xph-g">@${esc(w.h)}</div></div></div>`).join('') : '') +
        (tws.length ? `<div class="xph-lbl">帖子</div>` + tws.map(t => tweetHTML(t)).join('') : '') +
        (!accs.size && !tws.length ? `<div class="xph-empty"><b>没有找到「${esc(q)}」</b></div>` : '');
}
function viewSearch(d) {
    return `<div class="xph-bar">${avImg(meAv(), 'sm', 'drawer')}<div class="xph-sbox"><svg class="xi" viewBox="0 0 24 24">${TAB_IC.search[0]}</svg><input id="xph-q" placeholder="搜索" value="${esc(UI.q)}" autocomplete="off"></div>${winBtns()}</div>
        <div class="xph-scroll" id="xph-sres">${searchResults(d, UI.q)}</div>`;
}
function viewComm(d) {
    const fans = []; d.tweets.slice().sort((a, b) => b.ts - a.ts).forEach(t => t.comments.forEach(c => { if (!c.who.me) fans.push({ c, t }); }));
    const posts = fans.slice(0, 30).map(({ c, t }) => `<article class="xph-post" data-a="open" data-id="${t.id}">${avImg(whoAv(c.who))}<div class="xph-pb"><div class="xph-ph"><b>${esc(c.who.n)}</b><span class="xph-g">@${esc(c.who.h)} · ${fmtT(c.ts)}</span></div><div class="xph-text">${linkify(c.text)}</div><div class="xph-g xph-small">在 ${esc(charDisp())} 的帖子下</div></div></article>`).join('');
    return barHTML('社群') + `<div class="xph-scroll"><div class="xph-comm"><div class="xph-cban" style="${artistOn() ? `background-image:url('${artUrl('banner')}')` : ''}"></div><b>${esc(charDisp())} 的同好会</b><span class="xph-g">${fmtN(d.followers)} 位成员 · 公开</span></div>${posts || '<div class="xph-empty"><span>还没有人在这里聊天</span></div>'}</div>`;
}
function viewProfile(d) {
    const mine = d.tweets.filter(t => t.by === 'c').sort((a, b) => b.ts - a.ts);
    const banner = d.banner ? `style="background-image:url('${esc(d.banner)}')"` : (artistOn() ? `style="background-image:url('${artUrl('banner')}')"` : '');
    const ptab = UI.ptab || 'posts';
    const gal = ptab === 'media' ? `<div class="xph-grid">${(artistOn() ? galleryList(d) : []).map(n => `<img src="${artUrl(n)}" data-a="view" data-src="art:${n}" alt="">`).join('')}${mine.filter(t => t.img && !t.img.startsWith('art:')).map(t => `<img src="${esc(t.img)}" data-a="view" data-src="${esc(t.img)}" alt="">`).join('')}</div>${!artistOn() ? '<div class="xph-empty"><span>开启「画师模式」后这里会出现画廊。</span></div>' : ''}` : (mine.map(t => tweetHTML(t)).join('') || '<div class="xph-empty"><span>还没有发过推文</span></div>');
    return barHTML(esc(charDisp()), true) + `<div class="xph-scroll">
        <div class="xph-banner" ${banner}></div>
        <div class="xph-prof"><div class="xph-pav">${avImg(charAv(), 'lg')}</div><button class="xph-btn ol xph-edit" data-a="editprof">编辑资料</button>
        <div class="xph-pn"><b>${esc(charDisp())}</b>${VERI}</div><div class="xph-g">@${esc(charHandle())}</div>
        <div class="xph-bio">${linkify(d.bio || (isCX() ? '随便画画。画得不好，别骂。' : '这个人很懒，什么都没写。'))}</div>
        <div class="xph-g xph-joined">${ic('cal')}2026年加入</div>
        <div class="xph-ff"><span><b>${d.following || (d.following = rnd(60, 300))}</b> <span class="xph-g">正在关注</span></span><span><b>${fmtN(d.followers)}</b> <span class="xph-g">关注者</span></span></div></div>
        <div class="xph-tabs"><button class="${ptab === 'posts' ? 'on' : ''}" data-a="ptab" data-t="posts">帖子</button><button class="${ptab === 'media' ? 'on' : ''}" data-a="ptab" data-t="media">画廊</button></div>
        ${gal}</div><button class="xph-fab" data-a="gentweet" title="让 TA 发一条">${ic('spark')}</button>`;
}
function viewDMList(d) {
    const last = d.dm.filter(m => !m.recalled).slice(-1)[0];
    return barHTML('私信', false, `<button class="xph-ib" data-a="settings" title="设置">${ic('gear')}</button>`) + `<div class="xph-scroll"><div class="xph-li" data-a="dmchat">${avImg(charAv())}<div class="xph-bd">
        <div class="xph-t1"><b>${esc(charDisp())}</b><span class="xph-g">@${esc(charHandle())}${last ? ' · ' + fmtT(last.ts) : ''}</span></div>
        <div class="xph-t2 ${d.unread ? 'un' : ''}">${last ? esc(last.img ? '[图片]' : last.text) : '开始聊天吧'}</div></div>${d.unread ? '<i class="xph-ud"></i>' : ''}</div></div>`;
}
function quoteBox(q, cls = '') { return `<div class="xph-quo ${cls}"><b>${esc(q.from === 'me' ? userName() : charDisp())}</b><span>${esc(q.img ? '[图片]' : String(q.text || '').slice(0, 60))}</span></div>`; }
function dmMsgsHTML(d) {
    let prevDay = '';
    const vis = d.dm;
    return vis.map((m, i) => {
        const day = new Date(m.ts).toLocaleDateString('zh-CN'); const sep = day !== prevDay ? `<div class="xph-day">${day}</div>` : ''; prevDay = day;
        if (m.recalled) return sep + `<div class="xph-sys">${m.from === 'me' ? '你' : esc(charDisp())}撤回了一条消息</div>` + (m.err ? `<div class="xph-errrow out">${errLine(m.err, 'retry', `data-mid="${m.id}"`, m.errRaw)}</div>` : '');
        const out = m.from === 'me'; let j = i + 1; while (vis[j] && vis[j].recalled) j++; const next = vis[j]; const tail = !next || next.from !== m.from || next.ts - m.ts > 300000 || !!next.q;
        const body = m.img ? `<img class="xph-dimg" src="${esc(imgSrc(m.img))}" data-a="view" data-src="${esc(m.img)}" data-mid="${m.id}" alt="">` : `<div class="xph-bub ${out ? 'out' : 'in'}" data-mid="${m.id}">${esc(m.text)}</div>`;
        const meta = [m.react ? `<span class="xph-react">${m.react}</span>` : '', m.off ? '<span class="xph-off">离线回复</span>' : '', tail ? `<span class="xph-g xph-mt">${clock(m.ts)}</span>` : ''].join('');
        const err = m.err ? errLine(m.err, 'retry', `data-mid="${m.id}"`, m.errRaw) : '';
        return sep + `<div class="xph-msg ${out ? 'out' : 'in'} ${tail ? 'tail' : ''}" data-mid="${m.id}">${tail ? avImg(out ? meAv() : charAv(), 'dav') : '<i class="xph-avsp"></i>'}<div class="xph-mcol">${m.q ? quoteBox(m.q) : ''}${body}${meta ? `<div class="xph-meta2">${meta}</div>` : ''}${err}</div></div>`;
    }).join('') + (busy.dm ? `<div class="xph-msg in tail">${avImg(charAv(), 'dav')}<div class="xph-mcol"><div class="xph-bub in xph-typing"><i></i><i></i><i></i></div><span class="xph-g xph-mt">正在输入…</span></div></div>` : '');
}
function viewDMChat(d) {
    const q = UI.quote ? d.dm.find(m => m.id === UI.quote) : null;
    return `<div class="xph-bar xph-dmh"><button class="xph-ib" data-a="back">${ic('back')}</button>${avImg(charAv(), 'sm', 'goprofile')}<div class="xph-dmn" data-a="goprofile"><b>${esc(charDisp())}</b><span class="xph-g">@${esc(charHandle())}</span></div><span class="xph-sp"></span><button class="xph-ib" data-a="goprofile" title="信息">${ic('info')}</button>${winBtns()}</div>
        <div class="xph-scroll xph-chat" id="xph-chat"><div class="xph-dmtop">${avImg(charAv(), 'lg')}<b>${esc(charDisp())}</b><span class="xph-g">@${esc(charHandle())}</span></div>${dmMsgsHTML(d)}</div>
        <div class="xph-qbar" ${q ? '' : 'hidden'}>${q ? quoteBox({ from: q.from, text: q.text, img: q.img }, 'bar') + `<button class="xph-ib" data-a="unquote">${ic('x')}</button>` : ''}</div>
        <div class="xph-inp xph-dminp"><button class="xph-ib blue" data-a="dmimg" title="图片">${ic('img')}</button><button class="xph-ib blue" data-a="gifs" title="GIF">${ic('gif')}</button><button class="xph-ib blue" data-a="emojis" title="表情">${ic('emoji')}</button><div class="xph-field"><textarea id="xph-dmt" rows="1" placeholder="开始一条新消息"></textarea></div><button class="xph-ib blue" data-a="dmsend">${ic('send')}</button></div>`;
}
function viewNotif(d) {
    d.notifs.forEach(n => n.read = true); save(); setTimeout(updFab, 0);
    const icn = { dm: 'mail', tweet: 'spark', reply: 'reply', like: 'heart' };
    return barHTML('通知', false, `<button class="xph-ib" data-a="settings" title="设置">${ic('gear')}</button>`) + `<div class="xph-scroll">${d.notifs.map(n => `<div class="xph-li xph-nt" data-a="${n.kind === 'dm' ? 'dmchat' : 'open'}" data-id="${n.ref || ''}"><span class="xph-nic ${n.kind}">${n.kind === 'dm' ? tabIc('dm', false) : ic(icn[n.kind] || 'spark')}</span><div class="xph-bd">${avImg(n.kind === 'like' ? letterAv('♥', '#f4a6c0') : charAv(), 'sm')}<div class="xph-t3">${esc(n.text)}</div><div class="xph-g xph-small">${fmtT(n.ts)}</div></div></div>`).join('') || '<div class="xph-empty"><b>暂无通知</b></div>'}</div>`;
}
function viewTweet(d) {
    const t = d.tweets.find(x => x.id === UI.tw); if (!t) { UI.sub = null; return viewHome(d); }
    return barHTML('帖子', true) + `<div class="xph-scroll">${tweetHTML(t, true)}${t.comments.map(c => commentHTML(c, t)).join('')}<div style="height:24px"></div></div>
        <div class="xph-inp">${avImg(meAv(), 'sm')}<div class="xph-field"><textarea id="xph-cmt" rows="1" placeholder="发布你的回复"></textarea></div><button class="xph-btn" data-a="comment" data-id="${t.id}">回复</button></div>`;
}
function viewCompose() {
    const dr = UI.draft;
    return `<div class="xph-bar"><button class="xph-ib" data-a="back">${ic('x')}</button><span class="xph-sp"></span><button class="xph-btn" data-a="post">发帖</button></div>
        <div class="xph-scroll"><div class="xph-cmp">${avImg(meAv())}<textarea id="xph-ct" placeholder="有什么新鲜事？">${esc(dr.text)}</textarea></div>
        <div class="xph-thumbs">${dr.imgs.map((s, i) => `<div><img src="${esc(imgSrc(s))}" alt=""><button data-a="rmimg" data-i="${i}">${ic('x')}</button></div>`).join('')}</div>
        <div class="xph-g xph-lbl">从画廊选一张</div><div class="xph-pick">${PICK_ART.map(n => `<img src="${artUrl(n)}" data-a="pickart" data-n="${n}" title="${esc(artTag(n))}" alt="" loading="lazy">`).join('')}</div></div>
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
function wiCount(d) { return d ? Object.values(d.wi.books).reduce((a, v) => a + (v || []).length, 0) : 0; }
function viewSettings() {
    const s = S(), a = s.api, d = D();
    return `<div class="xph-bar"><button class="xph-ib" data-a="back">${ic('back')}</button><b class="xph-h2">设置</b><span class="xph-sp"></span><button class="xph-btn" data-a="savesettings">保存</button></div>
    <div class="xph-scroll xph-form">
        <h4>API 连接</h4>
        <div class="xph-seg"><button class="${a.mode === 'tavern' ? 'on' : ''}" data-a="mode" data-m="tavern">使用酒馆当前 API</button><button class="${a.mode === 'custom' ? 'on' : ''}" data-a="mode" data-m="custom">自定义 API</button></div>
        <div class="xph-custom" ${a.mode === 'custom' ? '' : 'hidden'}>
        <label>Base URL（OpenAI 兼容）<input id="xph-url" value="${esc(a.url)}" placeholder="https://api.example.com/v1"></label>
        <label>API Key（只保存在本地）<input id="xph-key" type="password" value="${esc(a.key)}" placeholder="sk-..." autocomplete="off"></label>
        <label>模型<div class="xph-rowb"><input id="xph-model" value="${esc(a.model)}" placeholder="模型名" list="xph-models"><button class="xph-btn ol" data-a="models">获取</button></div><datalist id="xph-models"></datalist><select id="xph-msel" hidden></select></label>
</div>
        <div class="xph-tav" ${a.mode === 'custom' ? 'hidden' : ''}><label>调用方式<div class="xph-seg"><button class="${a.method !== 'raw' && a.method !== 'quiet' ? 'on' : ''}" data-a="method" data-v="stream">直连</button><button class="${a.method === 'quiet' ? 'on' : ''}" data-a="method" data-v="quiet">静默生成</button><button class="${a.method === 'raw' ? 'on' : ''}" data-a="method" data-v="raw">精简提示</button></div></label>
        <p class="xph-g xph-small">直连：和主聊天同一个连接，只发精简提示（推荐）。静默生成：带全部酒馆上下文。精简提示：generateRaw。</p></div>
        <label class="xph-sw"><span>流式输出（关掉就是非流式；直连和自定义 API 生效）</span><input type="checkbox" id="xph-stream" ${a.stream !== false ? 'checked' : ''}></label>
        <label class="xph-sw xph-tav" ${a.mode === 'custom' ? 'hidden' : ''}><span>温度跟随酒馆预设</span><input type="checkbox" id="xph-tfollow" ${a.tempFollow !== false ? 'checked' : ''}></label>
        <label>温度 <span id="xph-tv">${a.temp}</span><input id="xph-temp" type="range" min="0" max="2" step="0.05" value="${a.temp}"></label>
        <label>最大回复长度（tokens）<input id="xph-mt" type="number" min="100" max="4000" value="${a.maxTokens}"></label>
        <label>提示词上限（约 tokens，精简/自定义模式）<input id="xph-ctx" type="number" min="800" max="32000" step="100" value="${s.ctxTokens}"></label>
        <label class="xph-sw"><span>遇到 429（接口忙）时自动排队重试，最多 4 次</span><input type="checkbox" id="xph-r429" ${s.retry429 ? 'checked' : ''}></label>
        <div class="xph-rowb"><button class="xph-btn ol" data-a="test">测试连接</button><button class="xph-btn ol" data-a="godebug">调试日志</button></div>
        <pre class="xph-g xph-small xph-tres" id="xph-tres"></pre>
        <h4>回复</h4>
        <label>回复长度<div class="xph-seg">${[['short', '短'], ['mid', '中'], ['long', '长']].map(([k, n]) => `<button class="${s.replyLen === k ? 'on' : ''}" data-a="rlen" data-v="${k}">${n}</button>`).join('')}</div></label>
        <label>额外提示词（会加进所有小手机生成里）<textarea id="xph-extra" rows="3" placeholder="例如：多用颜文字；称呼我为宝宝">${esc(s.extra)}</textarea></label>
        <label>两次请求最少间隔（秒）<input id="xph-mi" type="number" min="0" max="120" value="${s.minInterval}"></label>
        <label class="xph-sw"><span>离线回复（API 失败时用内置台词顶上，带「离线回复」标记）</span><input type="checkbox" id="xph-off" ${s.offline ? 'checked' : ''}></label>
        <h4>酒馆预设与世界书</h4>
        <label class="xph-sw"><span>使用酒馆预设（把所选预设的提示词加到小手机生成前面）</span><input type="checkbox" id="xph-usep" ${s.usePresets ? 'checked' : ''}></label>
        <div class="xph-li xph-set" data-a="gopresets">${ic('list')}<div class="xph-bd"><b>选择预设</b><div class="xph-g xph-small">${s.presets.length ? esc(s.presets.join('、')) : '未选择'}</div></div>${ic('chev')}</div>
        <div class="xph-li xph-set" data-a="gowi">${ic('book')}<div class="xph-bd"><b>世界书</b><div class="xph-g xph-small">${wiCount(d) ? `已勾选 ${wiCount(d)} 个条目（当前角色）` : '未选择：自动读取酒馆当前激活的世界书'}</div></div>${ic('chev')}</div>
        <h4>自动发推</h4>
        <label class="xph-sw"><span>酒馆角色回复后偶尔自动发推（默认关；主聊天生成后 60 秒内不会发，忙碌或限流时跳过）</span><input type="checkbox" id="xph-auto" ${s.auto ? 'checked' : ''}></label>
        <label>发推概率 <span id="xph-pv">${s.prob}%</span><input id="xph-prob" type="range" min="0" max="100" step="5" value="${s.prob}"></label>
        <label>冷却（分钟）<input id="xph-cd" type="number" min="0" max="600" value="${s.cooldownMin}"></label>
        <label class="xph-sw"><span>画师模式（推文可以配画；迟宵自动开启）</span><input type="checkbox" id="xph-artist" ${s.artist ? 'checked' : ''}></label>
        <h4>我的账号</h4>
        <div class="xph-rowb">${avImg(meAv(), 'sm')}<button class="xph-btn ol" data-a="upmeav">更换我的头像</button><button class="xph-btn ol" data-a="resetmeav">恢复默认</button></div>
        <label>我的用户名（@后面）<input id="xph-mh" value="${esc(meHandle())}" maxlength="15"></label>
        <h4>数据（当前角色：${esc(charName())}）</h4>
        <div class="xph-rowb"><button class="xph-btn ol" data-a="export">${ic('dl')}导出</button><button class="xph-btn ol" data-a="import">导入</button><button class="xph-btn ol warn" data-a="clear">${ic('trash')}清空</button></div>
        <p class="xph-g xph-small">数据按角色分别保存在本地扩展设置中。v${VER}</p>
    </div>`;
}
function viewDebug() {
    return `<div class="xph-bar"><button class="xph-ib" data-a="back">${ic('back')}</button><b class="xph-h2">调试日志</b><span class="xph-sp"></span><button class="xph-btn ol" data-a="copylog">复制</button><button class="xph-btn ol" data-a="clearlog">清空</button></div>
    <div class="xph-scroll xph-form"><p class="xph-g xph-small">最近 30 次请求（新的在上）。遇到问题请复制或截图发给作者。</p><pre class="xph-log" id="xph-log">${esc(logText())}</pre></div>`;
}
function viewPresets() {
    const s = S(); const all = UI.presetList;
    if (!all) { listPresets(true).then(p => { UI.presetList = p; render(); }).catch(() => { UI.presetList = {}; render(); }); }
    const names = all ? Object.keys(all) : [];
    return `<div class="xph-bar"><button class="xph-ib" data-a="back">${ic('back')}</button><b class="xph-h2">选择酒馆预设</b></div>
        <div class="xph-scroll xph-form"><p class="xph-g xph-small">可多选。所选预设里启用的提示词（主提示、越狱、自定义条目）和预填会加到小手机生成里。需要在设置里打开「使用酒馆预设」。</p>
        ${!all ? '<div class="xph-empty"><span>读取中…</span></div>' : names.length ? names.map(n => `<label class="xph-chk"><input type="checkbox" data-pre="${esc(n)}" ${s.presets.includes(n) ? 'checked' : ''}><span>${esc(n)}</span></label>`).join('') : '<div class="xph-empty"><span>没有读到聊天补全预设</span></div>'}</div>`;
}
function viewWI(d) {
    if (!UI.wiNames) { wiNames().then(n => { UI.wiNames = n || []; render(); }); }
    const books = d.wi.books; const names = UI.wiNames || [];
    const open = UI.wiOpen;
    let body = '';
    if (!UI.wiNames) body = '<div class="xph-empty"><span>读取中…</span></div>';
    else if (!names.length) body = '<div class="xph-empty"><span>没有找到世界书</span></div>';
    else body = names.map(n => {
        const on = !!books[n]; const isOpen = open === n;
        let inner = '';
        if (isOpen) {
            const data = WIC[n];
            if (!data) { wiLoad(n).then(() => render()); inner = '<div class="xph-g xph-small xph-pad">读取条目中…</div>'; }
            else {
                const es = wiEntries(data); const set = new Set((books[n] || []).map(String));
                inner = `<div class="xph-wtools"><input class="xph-wsearch" data-book="${esc(n)}" placeholder="搜索条目"><button class="xph-btn ol" data-a="wiall" data-book="${esc(n)}">全选</button><button class="xph-btn ol" data-a="winone" data-book="${esc(n)}">全不选</button></div>` +
                    (es.map(e => `<label class="xph-chk xph-went" data-txt="${esc((entryLabel(e) + ' ' + (e.key || []).join(' ') + ' ' + String(e.content).slice(0, 200)).toLowerCase())}"><input type="checkbox" data-book="${esc(n)}" data-uid="${esc(e.uid)}" ${set.has(String(e.uid)) ? 'checked' : ''}><span><b>${esc(entryLabel(e))}</b>${e.constant ? '<i class="xph-tag">常驻</i>' : ''}<em class="xph-g">${esc((e.key || []).join('、') || String(e.content).slice(0, 40))}</em></span></label>`).join('') || '<div class="xph-g xph-small xph-pad">这本世界书没有条目</div>');
            }
        }
        return `<div class="xph-wbook ${isOpen ? 'open' : ''}"><div class="xph-wh"><input type="checkbox" data-wbook="${esc(n)}" ${on ? 'checked' : ''}><b data-a="wiopen" data-book="${esc(n)}">${esc(n)}</b><span class="xph-g xph-small">${on ? (books[n] || []).length + ' 条' : ''}</span><button class="xph-ib" data-a="wiopen" data-book="${esc(n)}">${ic('chev', isOpen ? 'rot' : '')}</button></div>${inner}</div>`;
    }).join('');
    return `<div class="xph-bar"><button class="xph-ib" data-a="back">${ic('back')}</button><b class="xph-h2">世界书</b></div>
        <div class="xph-scroll xph-form"><p class="xph-g xph-small">按角色保存。勾选世界书后展开，勾选要用的条目；只有勾选的条目会进入小手机的提示词（常驻条目总会加入，其余按关键词匹配最近聊天）。都不选时，自动读取酒馆当前激活的世界书。</p>${body}</div>`;
}
function sheetHTML() {
    const sh = UI.sheet; if (!sh) return '';
    const d = D();
    let inner = '';
    if (sh.type === 'msg') {
        const m = d && d.dm.find(x => x.id === sh.id); if (!m) return '';
        const mine = m.from === 'me';
        const items = [['quote', 'reply', '回复'], m.text ? ['copy', 'copy', '复制'] : null, mine ? ['recall', 'undo', '撤回'] : ['regen', 'regen', '重新生成'], ['del', 'trash', '删除']].filter(Boolean);
        inner = `<div class="xph-reacts">${REACTS.map(r => `<button data-a="react" data-r="${r}" class="${m.react === r ? 'on' : ''}">${r}</button>`).join('')}</div>` +
            items.map(([k, i, n]) => `<button class="xph-si ${k === 'del' ? 'warn' : ''}" data-a="m_${k}">${ic(i)}<span>${n}</span></button>`).join('');
    } else if (sh.type === 'emoji') inner = `<div class="xph-emo">${EMOJIS.map(e => `<button data-a="emo" data-e="${e}">${e}</button>`).join('')}</div>`;
    else if (sh.type === 'gif') inner = `<div class="xph-lbl">GIF · 画廊</div><div class="xph-pick">${PICK_ART.map(n => `<img src="${artUrl(n)}" data-a="sendart" data-n="${n}" alt="" loading="lazy">`).join('')}</div>`;
    return `<div class="xph-sheetbg" data-a="closesheet"></div><div class="xph-sheet"><i class="xph-handle"></i>${inner}</div>`;
}
function drawerHTML() {
    if (!UI.drawer) return ''; const d = D();
    return `<div class="xph-sheetbg" data-a="closedrawer"></div><aside class="xph-drawer">${avImg(meAv(), '', 'settings')}<b class="xph-dname">${esc(userName())}</b><span class="xph-g">@${esc(meHandle())}</span>
        <div class="xph-ff"><span><b>${d ? d.following || 128 : 0}</b> <span class="xph-g">正在关注</span></span><span><b>1</b> <span class="xph-g">关注者</span></span></div>
        <nav class="xph-dnav"><button data-a="goprofile">${ic('user')}<span>${esc(charDisp())} 的主页</span></button><button data-a="tab" data-t="dm">${tabIc('dm', false)}<span>私信</span></button><button data-a="gomedia">${ic('img')}<span>画廊</span></button><button data-a="settings">${ic('gear')}<span>设置和隐私</span></button></nav></aside>`;
}

function buildView() {
    const d = D();
    if (UI.sub === 'settings') return viewSettings();
    if (UI.sub === 'presets') return viewPresets();
    if (UI.sub === 'debug') return viewDebug();
    if (!d) return barHTML('') + `<div class="xph-scroll"><div class="xph-empty"><b>还没有打开角色</b><span>先在酒馆里打开一个角色聊天，小手机会变成 TA 的 X。</span></div></div>`;
    if (UI.sub === 'wi') return viewWI(d);
    if (UI.sub === 'tweet') return viewTweet(d) + navHTML();
    if (UI.sub === 'profile') return viewProfile(d) + navHTML();
    if (UI.sub === 'compose') return viewCompose();
    if (UI.sub === 'edit') return viewEdit(d);
    if (UI.tab === 'dm' && UI.sub === 'chat') { d.unread = 0; save(); return viewDMChat(d); }
    return ({ home: viewHome, search: viewSearch, comm: viewComm, dm: viewDMList, notif: viewNotif }[UI.tab] || viewHome)(d) + navHTML();
}
function render() {
    if (!ROOT || !UI.open) { updFab(); return; }
    const scr = ROOT.querySelector('.xph-screen');
    const vkey = UI.tab + '|' + (UI.sub || '') + '|' + (UI.tw || '') + '|' + (UI.full ? 'f' : 'm');
    const same = scr.dataset.v === vkey;
    const ct = scr.querySelector('#xph-ct'); if (ct) UI.draft.text = ct.value;
    const act = document.activeElement; const focusIn = act && scr.contains(act) && (act.tagName === 'TEXTAREA' || (act.tagName === 'INPUT' && /^(text|search|password|url|number|)$/.test(act.type || '')));
    const html = grip() + buildView() + sheetHTML() + drawerHTML();
    const oldScroll = scr.querySelector('.xph-scroll'); const st = oldScroll ? oldScroll.scrollTop : 0;
    const chatEl = scr.querySelector('#xph-chat'); const atBottom = !chatEl || chatEl.scrollHeight - chatEl.scrollTop - chatEl.clientHeight < 80;
    if (same && focusIn) {
        // 正在输入时只换掉没有焦点的部分，避免安卓键盘被收起
        const tmp = document.createElement('div'); tmp.innerHTML = html;
        const oldK = [...scr.children], newK = [...tmp.children];
        const sig = el => el.tagName + '.' + el.className;
        if (oldK.length === newK.length && oldK.every((el, i) => sig(el) === sig(newK[i]) || el.contains(act))) {
            oldK.forEach((el, i) => { if (!el.contains(act)) el.replaceWith(newK[i]); });
        } else { const v = act.value, id = act.id, ss = act.selectionStart; scr.innerHTML = html; const n = id && scr.querySelector('#' + id); if (n) { n.value = v; n.focus(); try { n.setSelectionRange(ss, ss); } catch (e) { /* */ } } }
    } else {
        const keep = {}; scr.querySelectorAll('textarea[id],input[id^="xph-q"]').forEach(t => { if (t.value) keep[t.id] = t.value; });
        scr.innerHTML = html;
        if (same) for (const id in keep) { const n = scr.querySelector('#' + id); if (n && !n.value) n.value = keep[id]; }
    }
    scr.dataset.v = vkey;
    const ns = scr.querySelector('.xph-scroll');
    const chat = scr.querySelector('#xph-chat');
    if (chat) { if (!same || atBottom) chat.scrollTop = chat.scrollHeight; else chat.scrollTop = st; }
    else if (same && ns && ns !== oldScroll) ns.scrollTop = st;
    updFab();
}

function updFab() {
    if (!FAB) return; const d = D();
    const n = d ? d.unread + d.notifs.filter(x => !x.read).length : 0;
    const b = FAB.querySelector('.xph-badge'); b.textContent = n > 99 ? '99+' : n; b.hidden = !n || UI.open;
}

/* ---------------- 小窗 / 全屏 ---------------- */
const isPhone = () => window.innerWidth <= 600;
function defWin() {
    const vw = window.innerWidth, vh = window.innerHeight;
    const w = isPhone() ? Math.round(Math.max(vw * 0.42, Math.min(250, vw * 0.7))) : 360;
    const h = isPhone() ? Math.round(vh * 0.55) : Math.round(Math.min(620, vh * 0.78));
    return { x: vw - w - 8, y: Math.round(vh * (isPhone() ? 0.1 : 0.12)), w, h };
}
function fitWin(persist = false) {
    if (!FRAME) return;
    const vv = window.visualViewport; const vw = window.innerWidth; const vTop = vv ? vv.offsetTop : 0; const vH = vv ? vv.height : window.innerHeight;
    if (UI.full) {
        FRAME.removeAttribute('style');
        if (isPhone() && vv) { FRAME.style.top = vTop + 'px'; FRAME.style.height = vH + 'px'; FRAME.style.bottom = 'auto'; }
        return;
    }
    const s = S(); const w0 = s.win || defWin();
    const w = clamp(w0.w, 200, vw - 8), hMax = Math.max(220, vH - 8);
    let h = clamp(w0.h, 240, hMax);
    let x = clamp(w0.x, 4 - w * 0.5, vw - w * 0.5);
    x = clamp(x, 0, vw - w);
    let y = clamp(w0.y, vTop + 4, vTop + vH - h - 4);
    if (y < vTop + 4) { y = vTop + 4; h = Math.min(h, vH - 8); }
    Object.assign(FRAME.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px', right: 'auto', bottom: 'auto', transform: 'none' });
    if (persist) { s.win = { x, y: y - vTop, w, h }; save(); }
}
function setMode(full) {
    UI.full = full; S().full = full; save();
    ROOT.classList.toggle('full', full); ROOT.classList.toggle('mini', !full);
    fitWin(); render();
}
function openPhone(v) { UI.open = v; ROOT.classList.toggle('show', v); FAB.classList.toggle('hide', v); if (v) { setMode(!!S().full); } else { UI.sheet = null; UI.drawer = false; updFab(); } }
function initWinDrag() {
    let st = null;
    ROOT.addEventListener('pointerdown', e => {
        if (UI.full) return;
        const g = e.target.closest('[data-drag]'), rz = e.target.closest('.xph-rz');
        if ((!g && !rz) || e.target.closest('button')) return;
        const r = FRAME.getBoundingClientRect();
        st = { mode: rz ? rz.dataset.rz : 'move', x: e.clientX, y: e.clientY, l: r.left, t: r.top, w: r.width, h: r.height, id: e.pointerId };
        try { (rz || g).setPointerCapture(e.pointerId); } catch (er) { /* */ }
        FRAME.classList.add('dragging'); e.preventDefault();
    });
    ROOT.addEventListener('pointermove', e => {
        if (!st || e.pointerId !== st.id) return;
        const dx = e.clientX - st.x, dy = e.clientY - st.y; const s = S(); const vv = window.visualViewport; const vTop = vv ? vv.offsetTop : 0;
        if (st.mode === 'move') s.win = { x: st.l + dx, y: st.t + dy - vTop, w: st.w, h: st.h };
        else if (st.mode === 'r') s.win = { x: st.l, y: st.t - vTop, w: Math.max(200, st.w + dx), h: Math.max(240, st.h + dy) };
        else s.win = { x: Math.min(st.l + dx, st.l + st.w - 200), y: st.t - vTop, w: Math.max(200, st.w - dx), h: Math.max(240, st.h + dy) };
        fitWin();
    });
    const end = e => {
        if (!st || (e && e.pointerId !== st.id)) return;
        FRAME.classList.remove('dragging');
        const s = S(); const vw = window.innerWidth; const vh = window.innerHeight; const w = s.win;
        if (st.mode === 'move' && w) { // 吸边
            if (w.x < 24) w.x = 6; if (vw - (w.x + w.w) < 24) w.x = vw - w.w - 6;
            if (w.y < 24) w.y = 6; if (vh - (w.y + w.h) < 24) w.y = vh - w.h - 6;
        }
        st = null; fitWin(true);
    };
    ROOT.addEventListener('pointerup', end); ROOT.addEventListener('pointercancel', end);
    const onVV = () => { if (UI.open) fitWin(); };
    window.addEventListener('resize', onVV);
    if (window.visualViewport) { window.visualViewport.addEventListener('resize', onVV); window.visualViewport.addEventListener('scroll', onVV); }
}

/* ---------------- 私信：长按 / 右键 / 右滑引用 ---------------- */
let suppressClick = 0;
function openMsgSheet(id) { UI.sheet = { type: 'msg', id }; try { navigator.vibrate && navigator.vibrate(12); } catch (e) { /* */ } render(); }
function setQuote(id) { UI.quote = id; render(); const ta = ROOT.querySelector('#xph-dmt'); if (ta) ta.focus(); }
function initMsgGestures() {
    let g = null;
    ROOT.addEventListener('pointerdown', e => {
        const b = e.target.closest('.xph-msg[data-mid]'); if (!b || e.button === 2) return;
        g = { id: b.dataset.mid, x: e.clientX, y: e.clientY, el: b, moved: false, swipe: false, timer: setTimeout(() => { if (g && !g.moved) { suppressClick = Date.now(); openMsgSheet(g.id); g = null; } }, 480) };
    });
    ROOT.addEventListener('pointermove', e => {
        if (!g) return; const dx = e.clientX - g.x, dy = e.clientY - g.y;
        if (Math.hypot(dx, dy) > 8) { g.moved = true; clearTimeout(g.timer); }
        if (dx > 10 && Math.abs(dy) < 30) { g.swipe = true; g.el.style.transform = `translateX(${Math.min(dx, 80)}px)`; g.el.classList.toggle('q', dx > 56); }
    });
    const up = e => {
        if (!g) return; clearTimeout(g.timer);
        const dx = e.clientX - g.x; const el = g.el; el.style.transform = ''; el.classList.remove('q');
        if (g.swipe && dx > 56) { suppressClick = Date.now(); setQuote(g.id); }
        g = null;
    };
    ROOT.addEventListener('pointerup', up); ROOT.addEventListener('pointercancel', up);
    ROOT.addEventListener('contextmenu', e => { const b = e.target.closest('.xph-msg[data-mid]'); if (!b) return; e.preventDefault(); openMsgSheet(b.dataset.mid); });
}
async function copyText(t) {
    try { await navigator.clipboard.writeText(t); return true; } catch (e) {
        const ta = document.createElement('textarea'); ta.value = t; ta.style.cssText = 'position:fixed;left:-9999px'; document.body.appendChild(ta); ta.select();
        let ok = false; try { ok = document.execCommand('copy'); } catch (er) { /* */ } ta.remove(); return ok;
    }
}
function sendDM(d, extra) {
    const ta = ROOT.querySelector('#xph-dmt'); const v = ta ? ta.value.trim() : '';
    if (!v && !extra) return;
    const m = { id: uid(), from: 'me', ts: Date.now(), ...(extra || { text: v }) };
    if (UI.quote) { const q = d.dm.find(x => x.id === UI.quote); if (q) m.q = { id: q.id, from: q.from, text: q.text || '', img: !!q.img }; UI.quote = null; }
    if (!extra && ta) { ta.value = ''; ta.style.height = ''; }
    d.dm.forEach(x => { delete x.err; });
    d.dm.push(m); save(); render(); genDM();
}

async function onClick(e) {
    if (Date.now() - suppressClick < 500 && e.target.closest('.xph-msg')) { e.stopPropagation(); e.preventDefault(); return; }
    const t = e.target.closest('[data-a]'); if (!t || !ROOT.contains(t)) return;
    const a = t.dataset.a; const d = D();
    e.stopPropagation();
    const msg = UI.sheet && UI.sheet.type === 'msg' && d ? d.dm.find(x => x.id === UI.sheet.id) : null;
    switch (a) {
        case 'min': openPhone(false); break;
        case 'expand': setMode(true); break;
        case 'shrink': setMode(false); break;
        case 'tab': UI.drawer = false; UI.tab = t.dataset.t; UI.sub = null; render(); break;
        case 'back': UI.sub = UI.sub === 'settings' ? (UI.prevSub || null) : (UI.sub === 'presets' || UI.sub === 'wi' || UI.sub === 'debug') ? 'settings' : (UI.sub === 'profile' && UI.prevSub2) ? UI.prevSub2 : null; if (UI.sub !== 'settings') UI.prevSub = null; UI.prevSub2 = null; render(); break;
        case 'settings': UI.drawer = false; if (UI.sub !== 'settings') UI.prevSub = UI.sub; UI.sub = 'settings'; render(); break;
        case 'drawer': UI.drawer = true; render(); break;
        case 'closedrawer': UI.drawer = false; render(); break;
        case 'goprofile': UI.drawer = false; UI.prevSub2 = UI.sub === 'tweet' || UI.sub === 'chat' ? UI.sub : null; UI.sub = 'profile'; render(); break;
        case 'gomedia': UI.drawer = false; UI.ptab = 'media'; UI.sub = 'profile'; render(); break;
        case 'ptab': UI.ptab = t.dataset.t; render(); break;
        case 'open': if (!t.dataset.id) break; UI.tw = t.dataset.id; UI.sub = 'tweet'; render(); break;
        case 'like': { const tw = d.tweets.find(x => x.id === t.dataset.id); if (tw) { tw.liked = !tw.liked; tw.likes += tw.liked ? 1 : -1; save(); render(); } break; }
        case 'view': showViewer(imgSrc(t.dataset.src)); break;
        case 'gentweet': genTweet('用户点了「让 TA 发一条」'); break;
        case 'dmchat': UI.tab = 'dm'; UI.sub = 'chat'; render(); break;
        case 'dmsend': sendDM(d); break;
        case 'dmimg': { const [f] = await pickFile(); if (!f) break; try { sendDM(d, { img: await shrink(f, 800) }); } catch (err) { toast(err.message, 'warning'); } break; }
        case 'gifs': UI.sheet = { type: 'gif' }; render(); break;
        case 'emojis': UI.sheet = { type: 'emoji' }; render(); break;
        case 'emo': { const ta = ROOT.querySelector('#xph-dmt'); if (ta) { ta.value += t.dataset.e; } UI.sheet = null; render(); const n = ROOT.querySelector('#xph-dmt'); if (n) n.focus(); break; }
        case 'sendart': UI.sheet = null; sendDM(d, { img: 'art:' + t.dataset.n }); break;
        case 'closesheet': UI.sheet = null; render(); break;
        case 'unquote': UI.quote = null; render(); break;
        case 'react': if (msg) { msg.react = msg.react === t.dataset.r ? '' : t.dataset.r; save(); } UI.sheet = null; render(); break;
        case 'm_quote': UI.sheet = null; if (msg) setQuote(msg.id); else render(); break;
        case 'm_copy': UI.sheet = null; render(); if (msg && msg.text) { const ok = await copyText(msg.text); toast(ok ? '已复制' : '复制失败', ok ? 'success' : 'warning'); } break;
        case 'm_recall': if (msg && msg.from === 'me') { msg.recalled = true; delete msg.text; delete msg.img; delete msg.q; delete msg.react; save(); } UI.sheet = null; render(); break;
        case 'm_del': if (msg) { d.dm.splice(d.dm.indexOf(msg), 1); if (UI.quote === msg.id) UI.quote = null; save(); } UI.sheet = null; render(); break;
        case 'm_regen': {
            UI.sheet = null; if (!msg || msg.from !== 'c' || busy.dm) { render(); break; }
            const i = d.dm.indexOf(msg); let s0 = i, e0 = i;
            while (s0 > 0 && d.dm[s0 - 1].from === 'c' && !d.dm[s0 - 1].recalled) s0--;
            while (e0 < d.dm.length - 1 && d.dm[e0 + 1].from === 'c' && !d.dm[e0 + 1].recalled) e0++;
            d.dm.splice(s0, e0 - s0 + 1); save(); render(); genDM(s0); break;
        }
        case 'retry': { const i = d.dm.findIndex(x => x.id === t.dataset.mid); if (i >= 0) { delete d.dm[i].err; delete d.dm[i].errRaw; genDM(i + 1); } break; }
        case 'retryc': { const tw = d.tweets.find(x => x.id === t.dataset.tw); const cm = tw && tw.comments.find(c => c.id === t.dataset.cm); if (cm) queueCharReply(tw, cm); break; }
        case 'retryt': { const tw = d.tweets.find(x => x.id === t.dataset.id); if (tw) genOnUserTweet(tw); break; }
        case 'comment': {
            const ta = ROOT.querySelector('#xph-cmt'); const v = ta.value.trim(); if (!v) break; const tw = d.tweets.find(x => x.id === t.dataset.id);
            const cm = { id: uid(), who: { n: userName(), h: meHandle(), me: 'u' }, text: v, ts: Date.now(), likes: 0 }; tw.comments.push(cm); ta.value = ''; save();
            if (tw.by === 'c' || Math.random() < 0.7) queueCharReply(tw, cm); else render(); break;
        }
        case 'compose': UI.sub = 'compose'; render(); break;
        case 'pickart': UI.draft.text = ROOT.querySelector('#xph-ct').value; if (UI.draft.imgs.length < 4) UI.draft.imgs.push('art:' + t.dataset.n); render(); break;
        case 'rmimg': UI.draft.text = ROOT.querySelector('#xph-ct').value; UI.draft.imgs.splice(Number(t.dataset.i), 1); render(); break;
        case 'upimg': { UI.draft.text = ROOT.querySelector('#xph-ct').value; const fs = await pickFile(true); for (const f of fs.slice(0, 4 - UI.draft.imgs.length)) { try { UI.draft.imgs.push(await shrink(f)); } catch (err) { toast(err.message, 'warning'); } } render(); break; }
        case 'post': {
            const txt = ROOT.querySelector('#xph-ct').value.trim(); if (!txt && !UI.draft.imgs.length) { toast('写点什么再发吧', 'warning'); break; }
            const tw = { id: uid(), by: 'u', text: txt, img: UI.draft.imgs[0] || '', ts: Date.now(), likes: 0, rts: 0, views: rnd(10, 200), liked: false, comments: [] };
            d.tweets.push(tw); UI.draft = { text: '', imgs: [] }; UI.sub = null; UI.tab = 'home'; save(); render(); genOnUserTweet(tw); break;
        }
        case 'editprof': UI.sub = 'edit'; render(); break;
        case 'saveprof': d.name = ROOT.querySelector('#xph-en').value.trim(); d.handle = ROOT.querySelector('#xph-eh').value.replace(/[^\w]/g, ''); d.bio = ROOT.querySelector('#xph-eb').value.trim(); save(); UI.sub = 'profile'; render(); toast('资料已保存', 'success'); break;
        case 'upcav': { const [f] = await pickFile(); if (!f) break; const r = await cropper(f, 1, 320); if (r) { d.avatar = r; save(); render(); } break; }
        case 'upbanner': { const [f] = await pickFile(); if (!f) break; const r = await cropper(f, 3, 900); if (r) { d.banner = r; save(); render(); } break; }
        case 'resetav': d.avatar = ''; save(); render(); break;
        case 'resetbanner': d.banner = ''; save(); render(); break;
        case 'upmeav': { const [f] = await pickFile(); if (!f) break; const r = await cropper(f, 1, 320); if (r) { S().meAvatar = r; save(); render(); } break; }
        case 'resetmeav': S().meAvatar = ''; save(); render(); break;
        case 'mode': readSettingsForm(); S().api.mode = t.dataset.m; render(); break;
        case 'rlen': readSettingsForm(); S().replyLen = t.dataset.v; render(); break;
        case 'gopresets': readSettingsForm(); UI.presetList = null; UI.sub = 'presets'; render(); break;
        case 'gowi': readSettingsForm(); UI.wiNames = null; UI.sub = 'wi'; render(); break;
        case 'wiopen': UI.wiOpen = UI.wiOpen === t.dataset.book ? null : t.dataset.book; render(); break;
        case 'wiall': case 'winone': {
            const n = t.dataset.book; const data = WIC[n]; if (!data || !d) break;
            d.wi.books[n] = a === 'wiall' ? wiEntries(data).map(x => String(x.uid)) : []; save(); render(); break;
        }
        case 'models': {
            readSettingsForm(); t.disabled = true; t.textContent = '获取中…';
            try {
                const list = await fetchModels(); const dl = ROOT.querySelector('#xph-models'); const sel = ROOT.querySelector('#xph-msel');
                dl.innerHTML = list.map(m => `<option value="${esc(m)}">`).join('');
                sel.innerHTML = '<option value="">从列表选择模型（' + list.length + '）</option>' + list.map(m => `<option>${esc(m)}</option>`).join(''); sel.hidden = false;
                sel.onchange = () => { if (sel.value) ROOT.querySelector('#xph-model').value = sel.value; };
                ROOT.querySelector('#xph-tres').textContent = '获取到 ' + list.length + ' 个模型';
            } catch (err) { ROOT.querySelector('#xph-tres').textContent = '✗ ' + err.message; }
            t.disabled = false; t.textContent = '获取'; break;
        }
        case 'test': {
            readSettingsForm(); save(); const res = ROOT.querySelector('#xph-tres'); if (t.disabled) break; t.disabled = true;
            res.textContent = tavernBusy() ? '等待酒馆主聊天生成结束…' : '测试中…'; const t0 = Date.now();
            try { const r = await llm('这是一次连接测试。', '请只回复四个字：连接成功', '', '测试'); res.textContent = `✓ 成功（${Date.now() - t0}ms，${LOGS.length ? LOGS[LOGS.length - 1].method : ''}）：${r.slice(0, 60)}`; }
            catch (err) { res.textContent = '✗ ' + shortErr(err) + '\n原始错误：' + errText(err).slice(0, 400); }
            t.disabled = false; break;
        }
        case 'method': readSettingsForm(); S().api.method = t.dataset.v; save(); render(); break;
        case 'godebug': readSettingsForm(); UI.sub = 'debug'; render(); break;
        case 'copylog': { const tx = logText(); try { await navigator.clipboard.writeText(tx); toast('已复制', 'success'); } catch (err) { const r = document.createRange(); const el = ROOT.querySelector('#xph-log'); r.selectNodeContents(el); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); toast('请长按复制选中的文字', 'info'); } break; }
        case 'clearlog': LOGS = []; try { localStorage.removeItem(LOGK); } catch (err) { /* */ } render(); break;
        case 'errdet': { const pre = t.nextElementSibling; if (pre) { pre.hidden = !pre.hidden; t.textContent = pre.hidden ? '详情' : '收起'; } break; }
        case 'savesettings': readSettingsForm(); save(); toast('设置已保存', 'success'); UI.sub = UI.prevSub || null; UI.prevSub = null; render(); break;
        case 'export': {
            const blob = new Blob([JSON.stringify({ app: 'x-phone', ver: 1, char: charName(), data: d }, null, 1)], { type: 'application/json' });
            const u = URL.createObjectURL(blob); const l = document.createElement('a'); l.href = u; l.download = 'x-phone-' + charName() + '.json'; document.body.appendChild(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 3000); break;
        }
        case 'import': {
            const i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json';
            i.onchange = async () => { try { const j = JSON.parse(await i.files[0].text()); if (!j.data || !Array.isArray(j.data.tweets)) throw new Error(); S().chars[charKey()] = j.data; save(); render(); toast('导入成功', 'success'); } catch (err) { toast('导入失败：文件格式不对', 'warning'); } };
            i.click(); break;
        }
        case 'clear': if (confirm('确定清空「' + charName() + '」的推文、私信和通知吗？此操作不能撤销。')) { Object.assign(d, { tweets: [], dm: [], notifs: [], unread: 0 }); save(); render(); toast('已清空', 'success'); } break;
    }
}
function readSettingsForm() {
    const s = S(), a = s.api, q = id => ROOT.querySelector('#' + id);
    if (!q('xph-auto')) return;
    if (q('xph-url')) { a.url = q('xph-url').value.trim(); a.key = q('xph-key').value.trim(); a.model = q('xph-model').value.trim(); }
    if (q('xph-temp')) { a.temp = Number(q('xph-temp').value); a.maxTokens = Number(q('xph-mt').value) || 900; }
    if (q('xph-stream')) a.stream = q('xph-stream').checked; if (q('xph-tfollow')) a.tempFollow = q('xph-tfollow').checked;
    s.auto = q('xph-auto').checked; s.prob = Number(q('xph-prob').value); s.cooldownMin = Math.max(0, Number(q('xph-cd').value) || 0); s.artist = q('xph-artist').checked;
    s.meHandle = q('xph-mh').value.replace(/[^\w]/g, '');
    if (q('xph-ctx')) s.ctxTokens = Math.max(800, Math.min(32000, Number(q('xph-ctx').value) || 3000)); if (q('xph-r429')) s.retry429 = q('xph-r429').checked;
    s.extra = q('xph-extra').value; s.minInterval = Math.max(0, Number(q('xph-mi').value) || 0); s.offline = q('xph-off').checked; s.usePresets = q('xph-usep').checked;
}
function showViewer(src) {
    const v = document.createElement('div'); v.className = 'xph-viewer'; v.innerHTML = `<button class="xph-ib">${ic('x')}</button><img src="${esc(src)}" alt="">`;
    v.addEventListener('click', ev => { ev.stopPropagation(); v.remove(); }); ROOT.querySelector('.xph-screen').appendChild(v);
}

/* ---------------- 悬浮按钮 ---------------- */
function buildFab() {
    FAB = document.createElement('div'); FAB.id = 'xph-fab-btn'; FAB.className = 'xph-float';
    FAB.innerHTML = `${XLOGO}<span class="xph-badge" hidden></span>`; FAB.title = '角色小手机 · X';
    document.body.appendChild(FAB);
    const place = () => { const r = S().fab; if (!r) return; FAB.style.left = Math.min(window.innerWidth - 52, Math.max(4, r.x)) + 'px'; FAB.style.top = Math.min(window.innerHeight - 52, Math.max(4, r.y)) + 'px'; FAB.style.right = 'auto'; FAB.style.bottom = 'auto'; };
    if (S().fab) place();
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
    ROOT = document.createElement('div'); ROOT.id = 'xph-root'; ROOT.className = 'xph mini';
    ROOT.innerHTML = '<div class="xph-frame"><div class="xph-screen"></div><i class="xph-rz l" data-rz="l"></i><i class="xph-rz" data-rz="r"></i></div>';
    document.body.appendChild(ROOT);
    FRAME = ROOT.querySelector('.xph-frame');
    ROOT.addEventListener('click', onClick);
    ROOT.addEventListener('input', e => {
        const id = e.target.id;
        if (id === 'xph-temp') ROOT.querySelector('#xph-tv').textContent = e.target.value;
        if (id === 'xph-prob') ROOT.querySelector('#xph-pv').textContent = e.target.value + '%';
        if (id === 'xph-q') { UI.q = e.target.value; const d = D(); const r = ROOT.querySelector('#xph-sres'); if (d && r) r.innerHTML = searchResults(d, UI.q); }
        if (e.target.classList.contains('xph-wsearch')) { const q = e.target.value.trim().toLowerCase(); e.target.closest('.xph-wbook').querySelectorAll('.xph-went').forEach(l => { l.hidden = !!q && !l.dataset.txt.includes(q); }); }
        if (e.target.tagName === 'TEXTAREA' && id !== 'xph-ct' && id !== 'xph-eb' && id !== 'xph-extra') { e.target.style.height = 'auto'; e.target.style.height = Math.min(120, e.target.scrollHeight) + 'px'; }
    });
    ROOT.addEventListener('change', e => {
        const el = e.target; const d = D(); if (!d && !el.dataset.pre) return;
        if (el.dataset.pre !== undefined) { const s = S(); const n = el.dataset.pre; s.presets = s.presets.filter(x => x !== n); if (el.checked) s.presets.push(n); if (el.checked) s.usePresets = true; save(); }
        else if (el.dataset.wbook !== undefined) { const n = el.dataset.wbook; if (el.checked) { d.wi.books[n] = d.wi.books[n] || []; UI.wiOpen = n; } else delete d.wi.books[n]; save(); render(); }
        else if (el.dataset.uid !== undefined) { const n = el.dataset.book; const arr = d.wi.books[n] = d.wi.books[n] || []; const u = String(el.dataset.uid); const i = arr.indexOf(u); if (el.checked && i < 0) arr.push(u); if (!el.checked && i >= 0) arr.splice(i, 1); save(); const cnt = el.closest('.xph-wbook').querySelector('.xph-wh .xph-small'); if (cnt) cnt.textContent = arr.length + ' 条'; const bk = el.closest('.xph-wbook').querySelector('[data-wbook]'); if (bk) bk.checked = true; }
    });
    ROOT.addEventListener('keydown', e => {
        if (e.key === 'Enter' && !e.shiftKey && e.target.id === 'xph-dmt' && !e.isComposing && window.matchMedia('(pointer:fine)').matches) { e.preventDefault(); ROOT.querySelector('[data-a="dmsend"]').click(); }
        e.stopPropagation(); // 不让酒馆快捷键吃掉输入
    });
    initWinDrag(); initMsgGestures();
}
function settingsPanel() {
    const host = document.querySelector('#extensions_settings2') || document.querySelector('#extensions_settings');
    if (!host || document.querySelector('#xph-ext-panel')) return;
    const el = document.createElement('div'); el.id = 'xph-ext-panel';
    el.innerHTML = `<div class="inline-drawer"><div class="inline-drawer-toggle inline-drawer-header"><b>角色小手机 · X</b><div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div></div>
        <div class="inline-drawer-content"><div class="flex-container"><div class="menu_button" id="xph-open-btn">打开小手机</div><div class="menu_button" id="xph-fab-reset">按钮/小窗位置复位</div></div>
        <small>API、预设、世界书、自动发推等设置在小手机里的齿轮。v${VER}</small></div></div>`;
    host.appendChild(el);
    el.querySelector('#xph-open-btn').addEventListener('click', () => openPhone(true));
    el.querySelector('#xph-fab-reset').addEventListener('click', () => { S().fab = null; S().win = null; save(); FAB.removeAttribute('style'); if (UI.open) fitWin(); });
}

/* ---------------- 酒馆事件 ---------------- */
let autoTimer = null;
function onAIMessage() {
    GEN.lastMainEnd = Math.max(GEN.lastMainEnd, Date.now());
    const s = S(); const d = D(); if (!d || !s.auto || autoTimer) return;
    if (qBusy() || busy.tweet || busy.dm || Date.now() < Q.cool) return; // 忙或刚被限流：这次跳过
    if (d.lastTweet && Date.now() - d.lastTweet < Math.max(10, Number(s.cooldownMin) || 0) * 60000) return;
    if (Math.random() * 100 >= s.prob) return;
    const fire = () => {
        autoTimer = null; const s2 = S();
        if (!s2.auto || !D()) return;
        const since = Date.now() - GEN.lastMainEnd;
        if (tavernBusy() || since < 60000) { autoTimer = setTimeout(fire, Math.max(5000, 60000 - since)); return; } // 主聊天生成后 60 秒内不发
        if (qBusy() || busy.tweet || busy.dm || Date.now() < Q.cool) return;
        D().lastTweet = Date.now(); save(); genTweet('酒馆剧情刚更新', false);
    };
    autoTimer = setTimeout(fire, 60000);
}

/* 更新说明：每个版本只弹一次 */
const CHANGELOG = [
    '修复回复里漏出 call:default_api:…{response:…} 这类乱码格式',
    '设置里可以自己选：流式 / 非流式、温度（可跟随酒馆预设，也可以手动拖）、最大回复长度',
    '改用和主聊天一样的流式连接，修复一直 429',
    '接口忙（429）时自动排队重试最多 4 次，不用一直手点重试',
    '去掉回复里漏出来的 <Think> 思考标签',
    '初雪的画库扩充到 300 多张手绘小画（雪、猫、海藻球、咖啡、深夜办公、城市夜景、雨伞、月亮、电车、信、礼物、圣诞、美食、植物、自画像……），每张配字都不一样',
    '发过的画会记住（每个角色分开记），不会重复发；全部发完一轮才重新开始',
    '有的推文不配图，配图也可能是随手挑的一张',
    '私信、推文、评论不会再重复自己说过的话；重复了会自动重写一次（只多请求一次）',
    '网友评论也会和已有评论去重',
    '更像真人：不会提到 AI、模型、设定，不说客服腔；出戏的句子会被自动过滤，整段拒绝会重写一次',
];
function showChangelog() {
    const s = S(); if (s.seenLog === VER || document.getElementById('xph-cl')) return;
    const el = document.createElement('div'); el.id = 'xph-cl';
    el.innerHTML = `<div class="xph-cl-box"><div class="xph-cl-h">${XLOGO}<b>角色小手机 · X 更新到 v${VER}</b></div><ul>${CHANGELOG.map(x => '<li>' + esc(x) + '</li>').join('')}</ul><button type="button" class="xph-cl-ok">知道了</button></div>`;
    el.addEventListener('click', e => { if (e.target === el || e.target.closest('.xph-cl-ok')) { el.remove(); S().seenLog = VER; save(); } });
    document.body.appendChild(el);
}
function galleryList(d) {
    const posted = []; (d && d.tweets || []).forEach(t => { if (t && t.by === 'c' && t.img && t.img.startsWith('art:')) { const n = t.img.slice(4); if (!posted.includes(n)) posted.push(n); } });
    return posted.reverse().concat(PICK_ART.filter(n => !posted.includes(n)).slice(0, Math.max(0, 24 - posted.length)));
}
function init() {
    if (document.getElementById('xph-root')) return;
    S(); buildRoot(); buildFab(); updFab();
    setTimeout(() => { try { showChangelog(); } catch (e) { /* */ } }, 800);
    try { settingsPanel(); } catch (e) { /* */ }
    const c = ctx(); const ev = c.eventSource, et = c.event_types || c.eventTypes || {};
    // 防止重复注册（脚本被重新加载时先移除旧监听）
    const H = window.__xphHandlers || {}; if (ev && typeof ev.removeListener === 'function') for (const k in H) { try { ev.removeListener(et[k], H[k]); } catch (e) { /* */ } }
    const NH = {
        MESSAGE_RECEIVED: () => { try { onAIMessage(); } catch (e) { console.warn('[小手机]', e); } },
        CHAT_CHANGED: () => { UI.sub = null; UI.quote = null; UI.sheet = null; clearTimeout(autoTimer); autoTimer = null; render(); updFab(); },
        GENERATION_STARTED: (type, opt, dry) => { if (dry || GEN.self > 0 || type === 'quiet') return; GEN.main = true; GEN.mainStart = Date.now(); },
        GENERATION_ENDED: () => { if (GEN.self > 0) return; GEN.main = false; GEN.lastMainEnd = Date.now(); },
        GENERATION_STOPPED: () => { if (GEN.self > 0) return; GEN.main = false; GEN.lastMainEnd = Date.now(); },
    };
    if (ev) for (const k in NH) if (et[k]) ev.on(et[k], NH[k]);
    window.__xphHandlers = NH;
    window.XPhone = { open: () => openPhone(true), close: () => openPhone(false), tweet: () => genTweet('手动'), _pickArt: pickArt, _check: checkLines, _artCount: CHAR_ART.length, _ui: UI, _q: Q, _gen: GEN, log: () => logText(), version: VER };
}
if (window.jQuery) jQuery(init); else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

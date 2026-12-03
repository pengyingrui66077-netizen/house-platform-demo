(function () {
'use strict';
var D = window.DATA;
var $ = function (id) { return document.getElementById(id); };
var KEY = 'hp-demo-v2';
var S;
try { S = JSON.parse(sessionStorage.getItem(KEY)); } catch (e) { S = null; }
if (!S) S = { role: 'agent', likes: {}, favs: {}, cands: {}, published: [], bookings: [], grabbed: {}, demands: [], dchat: null, chats: {}, shoots: [JSON.parse(JSON.stringify(D.seedShoot))], sh: { pack: 'full', slot: null, step: 1, lid: 'l2' }, upgraded: {}, pub: { media: 0, sample: 'A', price: 89, step: 1 }, bk: {}, hintClosed: false, evDone: false, protectSeen: false, onboarded: true, guest: false, affiliated: true, anchorOptIn: true, locks: {} };
if (!S.cands) S.cands = {};
if (!S.favs) S.favs = {};
if (S.protectSeen == null) S.protectSeen = false;
if (S.onboarded == null) S.onboarded = true;
if (S.affiliated == null) S.affiliated = true;
if (S.anchorOptIn == null) S.anchorOptIn = true;
if (!S.locks) S.locks = {};
if (!S.revoked) S.revoked = {};
function save() { try { sessionStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

/* ---------- 联系方式拦截（传声筒） ---------- */
var CONTACT_RE = /1[3-9]\d[\d*＊\s-]{5,}|\d{3}\s*[*＊]{2,}|\d{6,}|(微信|vx|wx|v信|weixin|wechat|电话|手机|号码)\s*[:：号]?\s*[A-Za-z0-9_*＊-]{3,}|(加我?|留|发)\s*(微信|电话|手机号?|vx|wx)|(我叫|我姓|客户叫|客户姓|真名)\s*[\u4e00-\u9fa5]/i;
function hasContact(t) { return CONTACT_RE.test(t); }
function maskContact(t) {
  return String(t)
    .replace(/1[3-9]\d[\d*＊\s-]{5,}/g, function (m) { return m.slice(0, 3) + '****'; })
    .replace(/\d{6,}/g, '[已隐藏]')
    .replace(/(微信|vx|wx|v信|weixin|wechat)(\s*[:：号]?\s*)[A-Za-z0-9_*＊-]{3,}/ig, '$1$2****');
}
function EX(code, label) { return '<span class="ex" title="' + code + '：未定，示例值仅供理解，不代表规则">' + (label || '示例') + '</span>'; }
function EXO(code) { return '<span class="ex o" title="' + code + '：未定，演示用示例">示例 ' + code + '</span>'; }
function TAG(code) { return '<span class="ex" title="' + code + '">' + code + '</span>'; }
function isUnaffil() { return !!(S.onboarded && !S.guest && S.affiliated === false); }
function needOnboard() {
  if (S.onboarded && !S.guest) return false;
  sheet('<div style="line-height:1.7"><b>请先入驻</b><p>未入驻可以先刷脱敏后的内容。联系、抢单、发房或生成客户版前，需要完成入驻核验。</p><button class="btn" data-go="#/onboard">去入驻</button><div class="sp"></div><button class="btn line" data-act="closeSheet">先看看</button></div>');
  return true;
}
function protectCardHtml() {
  return '<div class="card pad" style="background:#f3fcf7;border-color:#b7e0c8"><div class="h2">你的客户信息怎么被保护</div><ol style="margin:8px 0 8px 18px;padding:0;line-height:1.7"><li>平台不存客户姓名和电话</li><li>对方看不到你的客户</li><li>数据可随时导出、删除</li></ol><button class="btn" data-go="#/mydata">去「我的数据」看看</button><div class="sp"></div><button class="btn line" data-act="protectOk">知道了</button></div>';
}
function valueBlock() {
  return '<div class="card pad" style="background:#f7f4ee"><div class="h2">平台给你带来了什么</div><div class="drow"><span>同行带看次数</span><b>3 次 ' + EX('') + '</b></div><div class="drow"><span>意向条数</span><b>2 条 ' + EX('') + '</b></div><div class="drow"><span>撮合成交单数</span><b>1 单 ' + EX('') + '</b></div><div class="drow"><span>分到的佣金</span><b>' + EX('T01') + '</b></div><div class="muted" style="margin-top:6px">以上为演示示例，不是真实账单。平台抽成 0。工具费是平台卖软件的收入，经持牌通道进平台公司账户、单独开票；佣金、定金、房款、拍摄费都不经过平台，也不能和工具费抵扣或从佣金里代扣。' + TAG('N101') + ' 需律师核实。</div></div>';
}
function hintProtect() {
  return '<div class="muted" style="margin-top:6px">平台不存客户姓名和电话，对方也看不到你的客户。数据可随时导出、删除。</div>';
}
function timeouts() { return window.__timers || (window.__timers = []); }
function clearTimers() { timeouts().forEach(clearInterval); window.__timers = []; }

function listingsAll() { return S.published.concat(D.listings); }
function getL(id) { var a = listingsAll(); for (var i = 0; i < a.length; i++) if (a[i].id === id) return a[i]; return D.listings[0]; }
function mine(l) { return l.owner === 'me'; }
function ownerName(l) { return mine(l) ? D.me.name : l.owner; }
function tierOf(l) { return S.upgraded[l.id] || l.tier; }
var TIERN = { photo: '仅照片', ai: 'AI 口播短视频', pro: '全景 + 实拍视频', pano: '全景', video: '实拍视频', full: '全景 + 实拍视频' };

/* ---------- 占位图（内联 SVG） ---------- */
var gid = 0;
function cover(hue, cls) {
  var g = 'g' + (++gid);
  return '<svg class="' + (cls || 'bg') + '" viewBox="0 0 390 300" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">' +
    '<defs><linearGradient id="' + g + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(' + hue + ',55%,72%)"/><stop offset="1" stop-color="hsl(' + ((hue + 40) % 360) + ',50%,38%)"/></linearGradient></defs>' +
    '<rect width="390" height="300" fill="url(#' + g + ')"/><circle cx="320" cy="60" r="28" fill="rgba(255,255,255,.35)"/>' +
    '<g fill="rgba(255,255,255,.28)"><rect x="40" y="110" width="70" height="140"/><rect x="120" y="80" width="90" height="170"/><rect x="220" y="125" width="60" height="125"/></g>' +
    '<g fill="rgba(255,255,255,.55)"><rect x="52" y="125" width="14" height="14"/><rect x="82" y="125" width="14" height="14"/><rect x="52" y="155" width="14" height="14"/><rect x="82" y="155" width="14" height="14"/><rect x="134" y="98" width="16" height="16"/><rect x="170" y="98" width="16" height="16"/><rect x="134" y="132" width="16" height="16"/><rect x="170" y="132" width="16" height="16"/><rect x="232" y="140" width="12" height="12"/><rect x="256" y="140" width="12" height="12"/></g>' +
    '<rect x="0" y="250" width="390" height="50" fill="rgba(0,0,0,.15)"/></svg>';
}
function blind(sz) { return '<span class="blind" style="' + (sz ? 'width:' + sz + 'px;height:' + sz + 'px' : '') + '" title="身份已隐藏"><i>🔒</i></span>'; }

/* ---------- 价格参考 ---------- */
function priceRef(l) {
  var a = D.anchors[l.c], w = a.w3 || a.w6;
  if (!w) return '近期同小区真实成交参考：<b>样本不足</b>';
  return '近期同小区真实成交参考：' + EX('T10/T11') + '<b>' + w.lo + '–' + w.hi + '万</b><span class="nowrap">（' + (a.w3 ? '近3个月' : '近6个月') + ' ' + w.n + ' 套）</span>';
}

/* ---------- 路由/外壳 ---------- */
var SHOOTER_OK = { shooter: 1, me: 1, onboard: 1, orders: 1 };
function route() { var h = location.hash.replace(/^#\/?/, '') || 'home'; var p = h.split('/'); return { name: p[0], arg: p[1], arg2: p[2] }; }
function go(h) { location.hash = h; }
window.addEventListener('hashchange', render);
function statusBar() { return '<div class="status"><span>9:41</span><span>5G ▮▮▮ 100%</span></div>'; }
function capsule() { return '<div class="cap"><button data-act="more">···</button><i></i><button data-act="home" title="回首页">◎</button></div>'; }
function setNav(o) {
  var n = $('nav');
  if (o.home) n.innerHTML = statusBar() + '<div class="brand"><b>' + D.brand.mark + '</b>' + D.brand.name + '</div>' + capsule();
  else n.innerHTML = statusBar() + (o.noBack ? '<span class="back"></span>' : '<button class="back" data-act="back">‹</button>') + '<div class="ttl">' + o.title + '</div>' + capsule();
}
function setTabs(cur, hide) {
  var t = $('tabbar'); t.className = 'tabbar' + (hide ? ' hide' : '');
  var items = S.role === 'shooter' ? [['shooter', '⚡', '接单'], ['me', '☺', '我的']] : [['home', '▦', '刷房'], ['publish', '＋', '发布', 1], ['msg', '✉', '消息'], ['me', '☺', '我的']];
  t.innerHTML = items.map(function (i) { return '<button class="' + (i[3] ? 'plus ' : '') + (cur === i[0] ? 'on' : '') + '" data-go="#/' + i[0] + '"><b>' + i[1] + '</b>' + i[2] + '</button>'; }).join('');
}
var toastT, lastHash = '';
function toast(s) { var t = $('toast'); t.innerHTML = s; t.className = 'toast on'; clearTimeout(toastT); toastT = setTimeout(function () { t.className = 'toast'; }, 2200); }
function sheet(html) { var s = $('sheet'); s.innerHTML = '<div class="sheet">' + html + '</div>'; s.className = 'sheet-wrap on'; }
function closeSheet() { $('sheet').className = 'sheet-wrap'; }
function render() {
  clearTimers(); closeSheet();
  if (lastHash !== location.hash) { $('toast').className = 'toast'; lastHash = location.hash; }
  var r = route();
  if (S.role === 'shooter' && !SHOOTER_OK[r.name]) { go('#/shooter'); return; }
  var pg = $('page'); pg.style.overflow = ''; pg.style.padding = '';
  (V[r.name] || V.home)(r, pg);
  pg.scrollTop = 0; save();
}
function steps(names, cur) {
  var h = '<div class="steps">';
  names.forEach(function (n, i) { h += (i ? '<div class="ln ' + (cur > i ? 'on' : '') + '"></div>' : '') + '<div class="s ' + (cur >= i + 1 ? 'on' : '') + '">' + (cur > i + 1 ? '✓' : i + 1) + '</div>'; });
  return h + '</div><div class="steplbl">' + names.map(function (n) { return '<span>' + n + '</span>'; }).join('') + '</div>';
}
function fmt(s) { var a = Math.floor(s / 3600), b = Math.floor(s % 3600 / 60), c = s % 60; var z = function (n) { return (n < 10 ? '0' : '') + n; }; return z(a) + ':' + z(b) + ':' + z(c); }
function tick() { timeouts().push(setInterval(function () { document.querySelectorAll('[data-cd]').forEach(function (e) { var s = parseInt(e.getAttribute('data-cd'), 10) - 1; if (s < 0) s = 0; e.setAttribute('data-cd', s); e.textContent = fmt(s); }); }, 1000)); }
var V = {};

/* ---------- 首页：中介内容流 ---------- */
V.home = function (r, pg) {
  setNav({ home: 1 }); setTabs('home');
  var h = '';
  if (S.guest) h += '<div class="demo-bar">你在浏览脱敏后的内容。联系、抢单、发房前需要先入驻。</div>';
  if (isUnaffil()) h += '<div class="demo-bar">你已注册，但尚未挂靠已备案机构。可以刷脱敏内容；挂靠后才可抢单和锁定分佣。' + TAG('N100') + '</div>';
  else if (!S.hintClosed) h += '<div class="demo-bar">演示原型 · 数据均为模拟 · 带「' + EX('', '示例') + '」的数字还没定。<a data-act="hint" style="color:#a15c00;text-decoration:underline">知道了</a></div>';
  if (!S.protectSeen) h += protectCardHtml();
  listingsAll().forEach(function (l, i) {
    h += listingCard(l);
    if (i === 1) h += dealCard(D.deals[0]);
    if (i === 2) h += matCard();
    if (i === 3) h += dealCard(D.deals[1]);
  });
  h += '<div class="endtip">这一区暂时看完了，下拉回流相似房源</div>';
  pg.innerHTML = h;
};
function listingCard(l) {
  var c = D.communities[l.c], t = tierOf(l);
  var on = function (m, id) { return m[id] ? 'on' : ''; };
  return '<div class="card" data-l="' + l.id + '"><div class="cover" data-go="#/detail/' + l.id + '">' + cover(l.hue) +
    (l.fresh ? '<span class="new">刚发布</span>' : '') + '<span class="tier t-' + t + '">' + TIERN[t] + '</span>' + (mine(l) ? '<span class="mine">我的房源</span>' : '') +
    '<div class="side"><button class="' + on(S.likes, l.id) + '" data-act="like" data-id="' + l.id + '"><b>♡</b>' + (l.likes + (S.likes[l.id] ? 1 : 0)) + '</button>' +
    '<button class="' + on(S.favs, l.id) + '" data-act="fav" data-id="' + l.id + '"><b>☆</b>收藏</button>' +
    '<button class="' + on(S.cands, l.id) + '" data-act="cand" data-id="' + l.id + '"><b>⚑</b>候选' + TAG('N80') + '</button>' +
    '<button data-act="chat" data-id="' + l.id + '"><b>💬</b>咨询</button>' +
    (mine(l) ? '' : '<button data-go="#/share/' + l.id + '"><b>↗</b>客户版</button>') +
    '</div>' +
    '<div class="ov"><div class="pr">' + l.price + '万<small>总价</small></div><div class="cm">' + c.name + ' · ' + c.area + ' · <span class="tag">一房一号</span> ' + EXO('N98') + '</div><div class="hk">' + esc(l.hook) + '</div></div></div>' +
    '<div class="refrow"><span>' + priceRef(l) + '</span></div>' +
    '<div class="linkrow"><a data-go="#/anchor/' + l.c + '">成交价锚 ›</a></div></div>';
}
function dealCard(d) {
  var c = D.communities[d.c];
  return '<div class="card dealc" data-go="#/anchor/' + d.c + '"><div class="ic">✔</div><div style="flex:1"><div class="muted">成交动态 · ' + d.when + '</div><div style="font-weight:600;margin:2px 0">' + c.name + ' ' + d.text + EX('', '示例') + '</div><div class="muted">来自平台内真实成交 · 查看小区成交价锚 ›</div></div></div>';
}
function matCard() {
  return '<div class="card matc"><div class="muted">今日素材包 · 以你的个人品牌包装</div><div style="font-weight:700;font-size:16px;margin:4px 0">小区行情图 + 口播稿 + 朋友圈文案</div><div class="muted" style="margin-bottom:8px">一键转发给你的客户，落款是你本人。</div><button class="btn sm" data-act="fwd">一键转发</button></div>';
}

/* ---------- 房源详情（中介视角） ---------- */
V.detail = function (r, pg) {
  var l = getL(r.arg), c = D.communities[l.c], t = tierOf(l), m = mine(l);
  setNav({ title: '房源详情' }); setTabs('home', true);
  var h = '<div class="detail"><div class="cover">' + cover(l.hue) + '<span class="tier t-' + t + '">' + TIERN[t] + '</span><div class="ov"><div class="pr">' + l.price + '万<small>总价</small></div><div class="cm">' + c.name + ' · ' + c.area + '</div></div></div>' +
    '<div class="card pad" style="margin:0;border-radius:0"><div style="font-weight:700;font-size:16px;margin-bottom:6px">💡 ' + esc(l.hook) + ' <span class="tag">一房一号</span> ' + EXO('N98') + '</div><div class="muted" style="margin-bottom:8px">一句话亮点由 AI 生成、房源负责中介确认</div><div class="kv">' + l.tags.map(function (x) { return '<span class="tag">' + x + '</span>'; }).join('') + ' <span class="tag">公开</span></div><div class="muted" style="margin-top:6px">字段按「公开 / 仅同行 / 仅本店」三级可见，清单 ' + EXO('N96') + '。</div></div>' +
    '<div class="card pad"><div class="h2">价格参考</div><div class="pref">' + priceRef(l) + '<br><span class="muted">只用平台内真实成交，不含挂牌价、评估价</span></div><div class="sp"></div><a style="color:var(--g)" data-go="#/anchor/' + l.c + '">查看 ' + c.name + ' 成交价锚 ›</a></div>' +
    '<div class="card pad"><div class="h2">内容档位</div><div class="row"><span>当前：<b>' + TIERN[t] + '</b></span>' + (t === 'pro' ? '<span class="muted">已是完整内容</span>' : (m ? '<button class="btn sm" data-go="#/shoot/' + l.id + '">下拍摄单补齐</button>' : '')) + '</div><div class="muted" style="margin-top:6px">全景和视频存放在第三方云服务，平台只保存引用。</div></div>' +
    '<div class="card pad"><div class="row" style="gap:10px;justify-content:flex-start"><div class="ava">' + ownerName(l).charAt(0) + '</div><div style="flex:1"><b>' + ownerName(l) + '</b>' + (m ? '' : '<span class="tag g" style="margin:0 0 0 6px">信用等级 A</span>') + '<div class="muted">房源负责中介 · 可经 Bot 传话，也可使用虚拟号通话（合作结束自动解绑）' + EXO('N97') + '</div></div></div>' + (m ? '' : '<button class="btn" data-act="call" style="margin-top:10px">通话 · <span class="nowrap">虚拟号，合作结束自动解绑</span> ' + EXO('N97') + '</button>') +
    (m ? '' : '<div class="blindrow">' + blind() + '<div><b>房东身份已隐藏</b><div class="muted">对方客户身份不对你开放，你的客户也不会被对方看到。</div>' + hintProtect() + '</div></div>') + '</div></div>' +
    '<div class="bottombar">' + (m ? '<button class="btn line" data-go="#/bot/' + l.id + '">试问 Bot 值班员</button><button class="btn" data-go="#/bench">去工作台</button>' : '<button class="btn line" data-act="chat" data-id="' + l.id + '">💬 咨询（Bot 代答）</button><button class="btn" data-go="#/share/' + l.id + '">生成客户版页面</button>') + '</div>';
  pg.innerHTML = h;
};

/* ---------- 房源值班员 + 传声筒（乙向甲咨询） ---------- */
var CHIPS = ['满五唯一吗？', '税费大概多少？', '什么时候能看房？', '和同小区成交比贵不贵？', '最低能到多少？', '以后会涨吗？'];
function chatOf(lid) {
  if (!S.chats[lid]) S.chats[lid] = { msgs: [{ k: 'bot', t: '你好，我是这套房的值班员，全天候替房源负责中介答复。房源资料、税费、成交行情和可约看房时段可以问我；议价和承诺类的问题我不谈判，会转给房源负责中介本人。', basis: '依据：该房源资料 + 小区成交价锚' }], waiting: false };
  return S.chats[lid];
}
function blockMsg(c, text, who) {
  c.msgs.push({ k: 'me', t: maskContact(text) });
  c.msgs.push({ k: 'block', t: '为保护双方合作和分佣，联系方式已隐藏。已提醒发送方：请不要在对话里留电话或微信号。已留痕，并同时提醒双方。Bot 不处罚。', who: who });
}
function ask(lid, text, demoRaw) {
  var c = chatOf(lid), l = getL(lid), a = D.anchors[l.c], w = a.w3 || a.w6;
  if (hasContact(text)) { blockMsg(c, text); save(); return; }
  c.msgs.push({ k: 'me', t: text });
  var b = null, pr = /涨|跌|保证|承诺|稳赚|落户/.test(text), bg = /最低|再降|让|底价|砍价|便宜/.test(text), tm = /看房|时间|什么时候|几点/.test(text);
  if (pr) {
    c.msgs.push({ k: 'bot', t: '成交和价格走势我不做任何承诺，也不替房源负责中介表态，已升级给他本人。', basis: '依据：Bot 只答事实、不谈判、不承诺' });
    c.msgs.push({ k: 'relay', q: '有中介想了解：这套房后续价格走势和成交把握。', note: '承诺类问题不由 Bot 回答，已升级给房源负责中介本人。升级阈值 ' + TAG('T47') });
    c.waiting = 'price'; save(); return;
  }
  if (bg) {
    c.msgs.push({ k: 'bot', t: '价格能不能再让，我不谈判，也不报底价，已升级给房源负责中介本人。', basis: '依据：议价一律升级中介本人' });
    c.msgs.push({ k: 'relay', q: '有中介想了解：这套房的价格是否还有商量空间。', note: '议价一律由房源负责中介本人处理。升级阈值 ' + TAG('T47') });
    c.waiting = 'price'; save(); return;
  }
  if (tm) {
    c.msgs.push({ k: 'bot', t: '这套房的可约时段由房源负责中介维护。下面这些时段可以约，我来帮你协调。', basis: '依据：房源负责中介维护的可约时段' });
    if (!c.msgs.some(function (m) { return m.k === 'book'; })) c.msgs.push({ k: 'book' });
    save(); return;
  }
  if (/满五|唯一|产权/.test(text)) {
    if (l.faq && l.faq.five) b = { t: '这套房' + l.faq.five + '。', basis: '依据：房源资料' };
    else {
      c.msgs.push({ k: 'relay', q: '有中介想了解：这套房是否满五唯一。', note: '房源资料里还没有这项，已转给房源负责中介本人。' });
      c.waiting = 'five'; save(); return;
    }
  }
  else if (/税/.test(text)) b = { t: l.faq.tax, basis: '依据：房源资料' };
  else if (/成交|贵|同小区|行情/.test(text)) b = { t: w ? '同小区近期真实成交区间约 <span class="nowrap">' + w.lo + '–' + w.hi + '万</span>。挂牌价不作估值依据，成交价锚只用真实成交。' : '这个小区近期真实成交样本不足，暂时给不出参考区间，我不乱估。', html: !!w, basis: w ? '依据：小区成交价锚 · 统计窗口 ' + (a.w3 ? '近3个月' : '近6个月') + ' ' + EX('T10') + ' · 成交 ' + w.n + ' 套 ' + EX('T11') : '依据：小区成交价锚 · 样本不足 ' + EX('T11') };
  if (b) { c.msgs.push({ k: 'bot', t: b.t, basis: b.basis, html: b.html }); }
  else {
    c.msgs.push({ k: 'relay', q: '有中介想了解：' + esc(text.replace(/[？?]/g, '')) + '。', note: '这个问题我答不了，已脱敏转给房源负责中介。' });
    c.waiting = 'price';
  }
  save();
}
function demoReply(lid) {
  var c = chatOf(lid); if (!c.waiting) return;
  var five = c.waiting === 'five';
  var who = getL(lid).owner === 'me' ? D.me.name : getL(lid).owner;
  if (five) {
    c.msgs.push({ k: 'peer', t: '这套房资料里补记为「满五唯一」。', who: who });
  } else {
    var raw = '这套房的价格由我本人来谈，你告诉我客户的大致档位就行，细节加我微信 wx**** 聊';
    c.msgs.push({ k: 'check', found: '微信号', clean: maskContact(raw) });
    c.msgs.push({ k: 'peer', t: maskContact(raw), who: who, promise: 1 });
  }
  c.waiting = false; save();
}
V.bot = function (r, pg) {
  if (needOnboard()) { setNav({ title: 'Bot · 房源值班员' }); setTabs('msg', true); pg.innerHTML = '<div class="card pad muted">咨询前请先入驻。未入驻可以先刷脱敏内容。</div>'; return; }
  var l = getL(r.arg), c = D.communities[l.c], ch = chatOf(l.id);
  setNav({ title: 'Bot · 房源值班员' }); setTabs('msg', true);
  pg.style.overflow = 'hidden';
  var h = '<div class="chatwrap"><div class="blindbar">' + blind(24) + '<span>对方客户身份已隐藏，双方客户互不可见；沟通经 Bot 中转，电话、微信号会打码后递送。平台不存你客户的姓名和电话，对方也看不到你的客户。</span></div><div class="chat" id="chatbox">' +
    '<div class="refcard"><div class="th">' + cover(l.hue) + '</div><div style="flex:1"><div style="font-weight:600">' + c.name + ' · ' + l.title + '</div><div class="muted">' + l.price + '万 · 房源负责中介：' + ownerName(l) + '</div></div></div>';
  ch.msgs.forEach(function (m) { h += msgHtml(m, l); });
  h += '<div class="chips">';
  if (ch.waiting) h += '<button class="chip hot" data-act="peer" data-id="' + l.id + '">演示：对方中介回复了</button>';
  else CHIPS.forEach(function (x) { h += '<button class="chip" data-act="say" data-id="' + l.id + '" data-v="' + x + '">' + x + '</button>'; });
  h += '<button class="chip warn" data-act="leak" data-id="' + l.id + '">演示：发送联系方式</button></div>';
  h += '</div><div class="inputbar"><button class="mic" data-act="voice">🎤</button><input id="inp" placeholder="问问这套房" maxlength="60"><button class="send" data-act="send" data-id="' + l.id + '">发送</button></div></div>';
  pg.innerHTML = h;
  var box = $('chatbox'); box.scrollTop = box.scrollHeight;
  $('inp').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); doSend(l.id); } });
};
function msgHtml(m, l) {
  if (m.k === 'me') return '<div class="msg me"><div class="ava">我</div><div><div class="bub">' + esc(m.t) + '</div></div></div>';
  if (m.k === 'bot') return '<div class="msg"><div class="ava">Bot</div><div><div class="bub">' + (m.html ? m.t : esc(m.t)) + '</div>' + (m.basis ? '<div class="basis">' + m.basis + '</div>' : '') + '</div></div>';
  if (m.k === 'peer') return '<div class="msg"><div class="ava peer">' + esc(m.who.charAt(0)) + '</div><div><div class="bub">' + esc(m.t) + '</div><div class="basis">' + esc(m.who) + ' · 已经 Bot 检查' + (m.promise ? '<br>中介个人表述，非平台承诺' : '') + '</div></div></div>';
  if (m.k === 'relay') return '<div class="relay"><div class="t">传声筒 · 已脱敏转给房源负责中介</div><div class="q">「' + m.q + '」</div>' + (m.note ? '<div class="muted">' + m.note + '</div>' : '') + '<div class="muted">已去掉：你的姓名、你客户的任何信息、联系方式。等待对方回复。</div></div>';
  if (m.k === 'check') return '<div class="relay chk"><div class="t">传声筒 · 对方回复经 Bot 检查</div><div class="found">为保护双方合作和分佣，联系方式已隐藏。含' + m.found + '的部分已打码，消息仍递送给你，并已提醒发送方。</div></div>';
  if (m.k === 'block') return '<div class="blockcard"><b>联系方式已隐藏</b><div>' + esc(m.t) + (m.h || '') + '</div></div>';
  if (m.k === 'book') return bookCardHtml(l.id);
  return '';
}
function bookCardHtml(lid) {
  var l = getL(lid), c = D.communities[l.c], bk = S.bk[lid] || (S.bk[lid] = { slot: null, done: false });
  var h = '<div class="dcard" style="margin:8px 0">';
  if (bk.done) {
    h += '<div class="t">已预约</div><div class="muted">' + esc(bk.slot) + ' · ' + c.name + '<br>到场后记得签到。沟通方式：双方经 Bot 传话，也可使用虚拟号通话（合作结束自动解绑）' + EXO('N97') + '。Bot 会在带看前提醒双方。</div>';
    h += '<div class="sp"></div><button class="btn" data-go="#/share/' + lid + '">生成客户版页面发给客户</button>';
    return h + '</div>';
  }
  h += '<div class="t">预约带看</div><div class="muted">可约时段由房源负责中介维护，Bot 直接给出并帮你协调。双方经 Bot 传话，也可使用虚拟号通话（合作结束自动解绑）' + EXO('N97') + '。</div>';
  if (!bk.confirming) {
    D.slots.forEach(function (d) {
      h += '<div class="slotday">' + d.day + '</div>';
      d.times.forEach(function (t) {
        var k = d.day + ' ' + t.t;
        h += '<button class="slot' + (t.full ? ' full' : '') + (bk.slot === k ? ' on' : '') + '" ' + (t.full ? '' : 'data-act="slot" data-id="' + lid + '" data-v="' + k + '"') + '>' + t.t + '</button>';
      });
    });
    h += '<div class="muted" style="margin-top:6px">灰色为已约满。</div>';
    if (bk.slot) h += '<div class="sp"></div><button class="btn" data-act="bkNext" data-id="' + lid + '">确认这个时段</button>';
  } else {
    h += '<div class="drow"><span>时间</span><b>' + bk.slot + '</b></div><div class="drow"><span>地点</span><b>' + c.name + '</b></div><div class="drow"><span>对接中介</span><b>' + ownerName(l) + '</b></div><div class="drow"><span>沟通方式</span><b>双方经 Bot 传话</b></div>';
    h += '<div class="sp"></div><button class="btn" data-act="bkOk" data-id="' + lid + '">确认预约</button><div class="sp"></div><button class="btn gray" data-act="bkBack" data-id="' + lid + '">改时间</button>';
  }
  return h + '</div>';
}
function doSend(lid) {
  var i = $('inp'); var v = i.value.trim(); if (!v) return;
  if (lid === '__demand') sayD(v, false); else ask(lid, v);
  render();
}

/* ---------- 需求翻译官（乙用大白话描述客户需求） ---------- */
var Q = [
  { key: 'budget', q: '客户的预算大概在哪个范围？', chips: ['80–100万', '110–130万', '130–160万', '150–180万'] },
  { key: 'area', q: '客户更想住哪个片区？', chips: ['东城区', '西城区', '老城区', '滨河新区'] },
  { key: 'type', q: '想要几居室？', chips: ['两居', '三居', '四居'] },
  { key: 'flex', q: '其他片区有合适的，客户愿意看看吗？', chips: ['可以看看其他片区', '只看这个片区'] },
  { key: 'time', q: '客户大概多久想定下来？', chips: ['一个月内', '三个月内', '不着急'] }
];
function dch() {
  if (!S.dchat) S.dchat = { msgs: [{ k: 'bot', t: '把你客户的想法说给我听就行，文字或语音都可以，我来整理成需求，不用填表。客户的姓名和联系方式不用告诉我。' }], d: {}, cf: {}, done: false, ok: false };
  return S.dchat;
}
function budgetTag(b) { if (!b) return '预算未填'; var s = String(b).replace(/\s/g, ''); return /档$/.test(s) ? s : s + '档'; }
function inBudget(p, b) {
  var s = String(b), x;
  if ((x = s.match(/(\d+)万以上/))) return p >= +x[1];
  if ((x = s.match(/(\d+)万以内/))) return p <= +x[1];
  if ((x = s.match(/(\d+)\s*[–-]\s*(\d+)/))) return p >= +x[1] && p <= +x[2];
  if ((x = s.match(/(\d+)万/))) return Math.abs(p - +x[1]) <= 15;
  return true;
}
function parseText(t) {
  var o = {}, m = t.match(/(\d+)\s*[-–~到]?\s*(\d+)?\s*万/);
  if (m) o.budget = m[2] ? m[1] + '–' + m[2] + '万' : m[1] + '万左右';
  var a = t.match(/东城|西城|老城|滨河/); if (a) o.area = a[0] + (a[0] === '滨河' ? '新区' : '区');
  var ty = t.match(/([两二三四])居|([2-4])室/); if (ty) o.type = ({ 两: '两居', 二: '两居', 三: '三居', 四: '四居' })[ty[1]] || ({ 2: '两居', 3: '三居', 4: '四居' })[ty[2]];
  if (/其他片区|别的片区|都可以|都行/.test(t)) o.flex = '可以看看其他片区';
  if (/只看|不看别的|不考虑其他/.test(t)) o.flex = '只看这个片区';
  if (/一个月|尽快|马上/.test(t)) o.time = '一个月内'; else if (/三个月|季度/.test(t)) o.time = '三个月内'; else if (/不急|不着急/.test(t)) o.time = '不着急';
  return o;
}
function sayD(text, chip) {
  var c = dch();
  if (hasContact(text)) {
    c.msgs.push({ k: 'me', t: maskContact(text) });
    c.msgs.push({ k: 'bot', t: '客户身份不会保存。请只说需求本身，比如预算、片区和户型，不用告诉我客户的姓名或电话。' });
    save(); return;
  }
  c.msgs.push({ k: 'me', t: text });
  var upd = parseText(text), got = 0, i;
  if (chip && !c.done) { var qk = Q[c.step || 0].key; upd = {}; upd[qk] = text; }
  Object.keys(upd).forEach(function (k) { c.d[k] = upd[k]; c.cf[k] = chip ? 'h' : 'm'; got++; });
  var next = null;
  for (i = 0; i < Q.length; i++) if (!c.d[Q[i].key]) { next = Q[i]; break; }
  if (c.done) c.msgs.push({ k: 'bot', t: got ? '好的，已按你说的更新了需求卡。' : '想改哪一项，直接说一句就行，例如「预算改成110–130万」。' });
  else if (next) {
    c.msgs.push({ k: 'bot', t: (got ? (chip ? '好的。' : '明白了。') : '没太听明白，点下面的选项，或者换个说法。') + next.q });
    c.step = Q.indexOf(next);
  } else { c.done = true; c.msgs.push({ k: 'bot', t: '整理好了，请看下面的需求卡。客户的身份只有你和平台能看到，对方中介永远看不到。没问题就点确认。' }); }
  save();
}
function demandCardHtml(c) {
  var rows = [['budget', '预算', '仅同行'], ['area', '区域', '公开'], ['type', '户型', '公开'], ['flex', '区域弹性', '仅同行'], ['time', '时限', '仅本店']];
  var h = '<div class="dcard"><div class="t"><span>需求确认卡</span><span class="muted">由你确认</span></div>';
  rows.forEach(function (r) {
    var v = r[0] === 'budget' ? budgetTag(c.d.budget) : (c.d[r[0]] || '—');
    h += '<div class="drow"><span style="color:var(--tx2)">' + r[1] + ' <span class="tag">' + r[2] + '</span></span><span><b>' + v + '</b> ' + (c.cf[r[0]] === 'm' ? '<span class="cf m">请确认</span>' : '<span class="cf h">✓</span>') + '</span></div>';
  });
  h += '<div class="blindrow" style="margin:8px 0">' + blind(30) + '<div class="muted">这张需求卡归你本人。平台不存客户姓名和电话，也不用于营销。匹配只用上面的匿名标签，对方中介看不到你的客户。</div></div>';
  h += '<div class="muted" style="margin-bottom:8px">字段按「公开 / 仅同行 / 仅本店」三级可见，清单 ' + EXO('N96') + '；演示划分仅供理解。AI 拿不准的项会标「请确认」' + EX('N16') + '。</div><div class="muted" style="margin-bottom:8px">若同一客户被几乎同时录入，按服务器收到的时间先到先得；时间完全相同或有争议时，按公开规则处理，平台不凭主观裁决。' + TAG('N99') + '</div>';
  h += c.ok ? '<button class="btn" disabled>已进入需求池</button><div class="sp"></div><button class="btn line" data-go="#/bench">去工作台看匹配</button><div class="sp"></div><button class="btn gray" data-act="delDemand">一键删除这张卡</button>' : '<button class="btn" data-act="okDemand">确认，进入需求池</button><div class="sp"></div><button class="btn gray" data-act="delDemand">一键删除这张卡</button>';
  return h + '</div>';
}
V.demand = function (r, pg) {
  var c = dch();
  setNav({ title: 'Bot · 需求翻译官' }); setTabs('me', true);
  pg.style.overflow = 'hidden';
  var h = '<div class="chatwrap"><div class="chat" id="chatbox">';
  c.msgs.forEach(function (m) { h += msgHtml(m); });
  if (!c.done) {
    var first = !c.step && !c.msgs.some(function (m) { return m.k === 'me'; });
    h += '<div class="chips">' + (first ? ['客户想买三居，预算110–130万', '刚需两居，预算别太高', '想在东城区买大点的'].map(function (x) { return '<button class="chip" data-act="dsay" data-v="' + x + '" data-free="1">' + x + '</button>'; }).join('') : Q[Math.min(c.step || 0, 4)].chips.map(function (x) { return '<button class="chip" data-act="dsay" data-v="' + x + '">' + x + '</button>'; }).join('')) + '<button class="chip warn" data-act="dleak">演示：发送联系方式</button></div>';
  } else h += demandCardHtml(c);
  h += '</div><div class="inputbar"><button class="mic" data-act="voice">🎤</button><input id="inp" placeholder="用大白话说说客户想要什么" maxlength="80"><button class="send" data-act="send" data-id="__demand">发送</button></div></div>';
  pg.innerHTML = h;
  var box = $('chatbox'); box.scrollTop = box.scrollHeight;
  $('inp').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); doSend('__demand'); } });
};
// 需求池与匹配：只匹配别人的房源，总价必须落在预算内
function allDemands() { return D.seedDemands.concat(S.demands); }
function matchOf(dm) {
  var list = listingsAll().filter(function (l) { return !mine(l) && inBudget(l.price, dm.budget); });
  var best = null; list.forEach(function (l) { if (!best || (D.communities[l.c].area === dm.area && D.communities[best.c].area !== dm.area)) best = l; });
  return best;
}
function openLeads() {
  var out = []; allDemands().forEach(function (dm) { var l = matchOf(dm); if (l) out.push({ id: 'g-' + dm.id, dm: dm, l: l }); });
  return out;
}

/* ---------- 工作台 ---------- */
function pendingDemand() {
  var c = S.dchat;
  return !!(c && !c.ok && c.msgs && c.msgs.some(function (m) { return m.k === 'me'; }));
}
V.bench = function (r, pg) {
  setNav({ title: '中介工作台' }); setTabs('me');
  if (S.batchLeft == null) S.batchLeft = D.batchSecs;
  var h = '<div class="demo-bar">抢到后才开始计算独占窗口（示例 2 小时，' + EX('T04') + ' 未定）。没有录入需求的中介没有抢单资格。工作台只放待抢单、素材包和消息。</div>';
  h += valueBlock();
  var mineL = listingsAll().filter(mine);
  if (mineL.length) {
    h += '<div class="h2" style="margin:14px 14px 0">我的房源 · 同行关注</div>';
    mineL.forEach(function (l) {
      h += '<div class="card pad"><div class="row"><b>' + D.communities[l.c].name + ' · ' + l.title + '</b></div><div class="drow"><span>同行带看次数</span><b>5 次 ' + EX('') + '</b></div><div class="drow"><span>意向数</span><b>2 条 ' + EX('') + '</b></div></div>';
    });
  }
  if (pendingDemand()) {
    h += '<div class="card pad row" data-go="#/demand" style="border-color:#f0c36d;background:#fff8e8"><div><div class="h2" style="margin:0">待确认需求（1）</div><div class="muted">确认之后才会进入需求池，并出现可抢的匹配。</div></div><span class="muted">去确认 ›</span></div>';
  }
  var leads = openLeads();
  if (leads.length && !S.notifOff) h += '<div class="card pad" style="background:#f3fcf7"><div class="row"><b>Bot · 匹配通知</b><button class="btn sm line" data-act="notifOff">关闭通知</button></div><div style="margin:6px 0">新上架的 ' + D.communities[leads[0].l.c].name + ' ' + leads[0].l.price + '万，命中你记录的一条需求档位。想了解抢单规则，可以直接问我。</div><div class="muted">通知里不带任何客户身份。打扰边界 ' + TAG('N82') + '</div><div class="sp"></div><button class="btn sm" data-act="grabQ">问问抢单规则</button></div>';
  h += '<div class="h2" style="margin:14px 14px 0">今日待抢单</div>';
  if (!leads.length) h += '<div class="card pad muted">还没有可抢的匹配。用「我的」里的需求翻译官记录并确认客户需求后，匹配会出现在这里。</div>';
  leads.forEach(function (g) {
    var got = S.grabbed[g.id], l = g.l, c = D.communities[l.c];
    var time = got ? '<div class="muted">独占窗口 ' + EX('T04') + '</div><div class="cd" data-cd="7200">' + fmt(7200) + '</div>' : '<div class="muted">本批剩余抢单时间 ' + EX('N34') + '</div><div class="cd" data-cd="' + S.batchLeft + '">' + fmt(S.batchLeft) + '</div>';
    h += '<div class="card lead"><div class="row"><div style="flex:1;padding-right:10px"><div style="font-weight:700" data-go="#/detail/' + l.id + '">' + c.name + ' ' + l.title.replace(/室.*/, '室') + ' ' + l.price + '万</div>' +
      '<div style="margin:2px 0 6px;color:var(--tx2)">匹配你名下 1 条需求</div><div class="tags"><span class="tag g">' + budgetTag(g.dm.budget) + '</span><span class="tag">' + g.dm.area + '</span><span class="tag">' + g.dm.type + '</span></div><div style="margin-top:6px;font-weight:600">成交你能拿你这一方的份额 ' + EX('T01') + ' · 平台抽成 0</div>' + time + '</div>' +
      '<div style="text-align:center">' + (got ? '<button class="grabbtn" disabled>已抢到</button>' : (isUnaffil() ? '<button class="grabbtn" disabled>抢</button><div class="muted" style="margin-top:4px;max-width:96px">挂靠机构后即可合作 ' + TAG('N100') + '</div>' : '<button class="grabbtn" data-act="grab" data-id="' + g.id + '">抢</button>')) + '</div></div>' +
      '<div class="blindrow" style="margin-top:8px">' + blind(30) + '<div class="muted">房东身份已隐藏，对方客户看不到你的客户。</div></div></div>';
    if (got) h += '<div class="nextrow"><button class="btn sm line" data-go="#/bot/' + l.id + '">咨询（经 Bot 传话）</button><button class="btn sm" data-go="#/share/' + l.id + '">客户版页面</button></div>';
  });
  h += '<div class="h2" style="margin:14px 14px 0">今日素材包</div>' + matCard();
  h += '<div class="h2" style="margin:14px 14px 0">消息</div>';
  D.msgs.slice(0, 3).forEach(function (m) {
    h += '<div class="ml" data-go="' + m.to + '"><div class="ava">' + (m.name.indexOf('Bot') === 0 ? 'Bot' : m.name.charAt(0)) + '</div><div style="flex:1"><div class="t">' + m.name + '</div><div class="s">' + m.last + '</div></div></div>';
  });
  h += '<div class="muted" style="padding:8px 16px 16px"><a style="color:var(--g)" data-go="#/msg">打开全部消息 ›</a></div>';
  pg.innerHTML = h; tick();
};

/* ---------- 预约带看：不再进入独立页，改到传声筒对话内 ---------- */
/* ---------- 预约带看（中介带客户看房，选房源负责中介开放的时段） ---------- */
V.book = function (r, pg) { go('#/bot/' + (r.arg || 'l1')); };
V.share = function (r, pg) {
  if (needOnboard()) { setNav({ title: '客户版预览' }); setTabs('home', true); pg.innerHTML = '<div class="card pad muted">生成客户版前请先入驻。</div>'; return; }
  var l = getL(r.arg), c = D.communities[l.c], t = tierOf(l), me = D.me;
  setNav({ title: '客户版预览' }); setTabs('home', true);
  var expired = !!S.revoked[l.id];
  var h = '<div class="previewbar">预览：客户打开时只看到下面这块。有效期 ' + EXO('N95') + '。缓存失效时限同见该编号。你只能看到浏览次数，看不到是谁看的。浏览 6 次 ' + EX('') + '。本页不收集资料、不要求登录，也没有获取手机号的入口。</div>';
  if (expired) {
    h += '<div class="sharepage"><div class="sp-body" style="padding:48px 24px;text-align:center"><div class="sp-title">链接已失效，请联系你的经纪人</div></div></div>';
    h += '<div class="card pad"><div class="muted">链接已撤销。客户再打开只能看到上面这句话，不会出现平台品牌。</div></div>';
    h += '<div class="bottombar"><button class="btn line" data-act="back">返回</button></div>';
  } else {
    h += '<div class="sharepage"><div class="sp-head"><div class="sp-ava">' + me.mono + '</div><div><div class="sp-name">' + me.name + '</div><div class="sp-shop">' + me.shop + '</div></div><button class="sp-btn" data-act="contactMe">微信联系我</button></div>' +
      '<div class="sp-cover">' + cover(l.hue) + '<span class="sp-price">' + l.price + '万</span></div>' +
      '<div class="sp-body"><div class="sp-title">' + c.name + ' · ' + l.title + '</div><div class="sp-hook">' + esc(l.hook) + '</div><div class="kv">' + l.tags.map(function (x) { return '<span class="sp-tag">' + x + '</span>'; }).join('') + '</div>' +
      '<div class="sp-media"><div class="m">' + (t === 'pro' || t === 'pano' || t === 'full' ? '全景看房' : '照片') + '</div><div class="m">' + (t === 'pro' || t === 'video' || t === 'full' ? '实拍视频' : t === 'ai' ? '口播短视频' : '更多照片') + '</div></div>' +
      '<div class="sp-note">想看这套房，随时联系我，我来安排。</div><div class="muted" style="padding:8px 16px 0">本页不收集你的资料，不要求登录，也没有获取手机号的入口。</div><div class="sp-foot">' + me.name + ' · ' + me.shop + '</div></div></div>';
    h += '<div class="bottombar"><button class="btn gray" data-act="revokeShare" data-id="' + l.id + '">撤销链接</button><button class="btn" data-act="fwdShare">转发给客户</button></div>';
  }
  pg.innerHTML = h;
};
V.brand = function (r, pg) {
  var me = D.me;
  setNav({ title: '个人品牌' }); setTabs('me', true);
  var h = '<div class="card pad"><div class="h2">客户版页面只带这一套品牌</div><div class="row" style="justify-content:flex-start;gap:12px"><div class="sp-ava" style="background:#c9a15b">' + me.mono + '</div><div><b>' + me.name + '</b><div class="muted">' + me.shop + '</div></div></div><div class="muted" style="margin-top:8px">姓名、头像、个人小店名由你自己维护；客户版页面不出现平台品牌、房源方中介和平台内部信息。可维护字段与自愿公开的联系方式形态 ' + TAG('N81') + '，演示只用「微信联系我」按钮，不展示号码。</div></div>';
  h += '<div class="h2" style="margin:14px 14px 0">选一套房源，预览客户版</div>';
  listingsAll().forEach(function (l) { h += '<div class="card pad row" data-go="#/share/' + l.id + '"><div><b>' + D.communities[l.c].name + '</b> · ' + l.title + '<div class="muted">' + l.price + '万</div></div><span class="muted">预览 ›</span></div>'; });
  pg.innerHTML = h;
};

/* ---------- 丙方拍摄下单（中介端） ---------- */
function myShoots() { return S.shoots.filter(function (s) { return s.by === 'me'; }); }
var SHN = ['待接单', '已接单', '已约定上门', '素材已上传', '质检通过，待你确认', '已确认，内容已挂载'];
function pk(id) { return D.packs.filter(function (p) { return p.id === id; })[0] || D.packs[0]; }
V.shoot = function (r, pg) {
  if (needOnboard()) { setNav({ title: '下拍摄单' }); setTabs('me', true); pg.innerHTML = '<div class="card pad muted">下拍摄单前请先入驻。</div>'; return; }
  var l = getL(r.arg || S.sh.lid), c = D.communities[l.c], sh = S.sh;
  if (sh.lid !== l.id) { sh.lid = l.id; sh.pack = 'full'; sh.slot = null; sh.step = 1; }
  if (!sh.pack) sh.pack = 'full';
  setNav({ title: '下拍摄单' }); setTabs('me', true);
  var h = steps(['选套餐', '选时段', '确认'], sh.step) + '<div class="card pad"><b>' + c.name + '</b> · ' + l.title + '<div class="muted">当前内容：' + TIERN[tierOf(l)] + '</div></div>';
  if (sh.step === 1) {
    h += '<div class="card pad"><div class="h2">付费档套餐 ' + EX('T30') + '</div>';
    D.packs.forEach(function (p) { h += '<button class="opt ' + (sh.pack === p.id ? 'on' : '') + '" data-act="spack" data-v="' + p.id + '"><span class="rd"></span><span style="flex:1"><b>' + p.name + '</b><br><span class="muted">' + p.desc + '</span></span><span><b>¥' + p.price + '</b>' + EX('T30') + '</span></button>'; });
    h += '<div class="muted" style="margin-top:8px">AI 口播短视频由系统自动生成，无需下单。拍摄费全额归拍摄服务者，平台不加价、不抽成。费用由房源负责中介经持牌分账直付，不经过平台。工具费另计、单独开票，不能从拍摄费或佣金里代扣。' + TAG('N101') + ' 需律师核实。价格数字仅为演示 ' + EX('T30') + '。</div></div><div style="padding:0 12px"><button class="btn" data-act="snext">下一步</button></div>';
  } else if (sh.step === 2) {
    h += '<div class="card pad"><div class="h2">选上门时段</div>';
    D.shootSlots.forEach(function (s) { h += '<button class="slot' + (sh.slot === s ? ' on' : '') + '" style="min-width:104px" data-act="sslot" data-v="' + s + '">' + s + '</button>'; });
    h += '<div class="muted">上门时间由平台居中协调，拍摄者拿不到房东的联系方式。</div></div><div style="padding:0 12px"><button class="btn" ' + (sh.slot ? 'data-act="snext"' : 'disabled') + '>下一步</button></div>';
  } else {
    var p = pk(sh.pack);
    h += '<div class="card pad"><div class="h2">确认订单</div><div class="drow"><span>套餐</span><b>' + p.name + '</b></div><div class="drow"><span>上门时段</span><b>' + sh.slot + '</b></div><div class="drow"><span>拍摄费</span><b>¥' + p.price + EX('T30') + '</b></div>' +
      '<div class="pref" style="margin-top:8px">拍摄费全额归拍摄服务者，平台不加价、不抽成，由你经持牌分账直付。全景和视频存放在第三方云服务，平台只保存引用，不自建拍摄和渲染能力。拍好后由 AI 质检，合格再请你确认并挂到房源上。</div></div><div style="padding:0 12px"><button class="btn" data-act="sgo">确认下单</button></div>';
  }
  pg.innerHTML = h;
};
V.orders = function (r, pg) {
  setNav({ title: S.role === 'shooter' ? '我的拍摄订单' : '拍摄订单' }); setTabs(S.role === 'shooter' ? 'shooter' : 'me', S.role !== 'shooter');
  var list = myShoots(), h = '<div class="demo-bar">演示：切换到「我的」里的拍摄服务者身份，可以接单并推进进度。</div>';
  if (!list.length) h += '<div class="card pad muted">还没有拍摄订单。在房源页点「下拍摄单」。</div>';
  list.forEach(function (s) {
    var l = getL(s.lid), p = pk(s.pack);
    h += '<div class="card pad"><div class="row"><b>' + D.communities[l.c].name + ' · ' + p.name + '</b><span class="tag g" style="margin:0">' + SHN[s.st] + '</span></div><div class="muted">' + s.slot + ' · ¥' + p.price + EX('T30') + '</div><div class="timeline">';
    SHN.forEach(function (n, i) { h += '<div class="tl ' + (i <= s.st ? 'on' : '') + '"><i></i><span>' + n + '</span></div>'; });
    h += '</div>' + (s.st === 4 ? '<button class="btn" data-act="sconfirm" data-id="' + s.id + '">确认并挂到房源</button>' : '') +
      '<div class="muted" style="margin-top:6px">素材存放在第三方云服务，平台只保存引用。</div></div>';
  });
  pg.innerHTML = h;
};

/* ---------- 拍摄服务者端：接单页 ---------- */
V.shooter = function (r, pg) {
  setNav({ title: '拍摄接单', noBack: 1 }); setTabs('shooter');
  var h = '<div class="demo-bar">你是拍摄服务者。你可以看到房源负责中介，看不到任何客户信息；上门时间经平台中转协调。</div><div class="h2" style="margin:14px 14px 0">附近待接单</div>';
  var pend = S.shoots.filter(function (s) { return s.st === 0; });
  if (!pend.length) h += '<div class="card pad muted">暂时没有待接单的拍摄单。</div>';
  pend.forEach(function (s) {
    var l = getL(s.lid), p = pk(s.pack);
    h += '<div class="card lead"><div class="row"><div><div style="font-weight:700">' + D.communities[l.c].name + ' · ' + l.title + '</div><div class="muted">房源负责中介：' + ownerName(l) + '</div><div class="muted">' + p.name + ' · ' + s.slot + '</div><div style="margin-top:4px">拍摄费全额归你 <b>¥' + p.price + '</b>' + EX('T30') + '，平台不抽成</div><div class="muted">独占接单窗口 ' + EX('T36') + ' 未定。你看不到任何客户信息。</div></div><button class="grabbtn" style="width:68px;height:68px;font-size:17px" data-act="sgrab" data-id="' + s.id + '">接单</button></div></div>';
  });
  var mineS = S.shoots.filter(function (s) { return s.st > 0 && s.st < 5; });
  h += '<div class="h2" style="margin:14px 14px 0">我接的单</div>';
  if (!mineS.length) h += '<div class="card pad muted">接单后在这里推进：约定上门 → 上传素材 → AI 质检。</div>';
  mineS.forEach(function (s) {
    var l = getL(s.lid), p = pk(s.pack), nx = [null, '约定上门时间', '拍摄并上传素材', '提交 AI 质检', null][s.st];
    h += '<div class="card pad"><div class="row"><b>' + D.communities[l.c].name + ' · ' + p.name + '</b><span class="tag g" style="margin:0">' + SHN[s.st] + '</span></div>' +
      (nx ? '<div style="margin-top:8px"><button class="btn" data-act="sstep" data-id="' + s.id + '">' + nx + '</button></div>' : '<div class="muted" style="margin-top:6px">质检通过，等待房源负责中介确认后结算。</div>') + '<div class="muted" style="margin-top:6px">素材上传到第三方云服务，平台只保存引用。</div></div>';
  });
  pg.innerHTML = h;
};

/* ---------- 成交价锚：两个出口 ---------- */
V.anchor = function (r, pg) {
  var cid = r.arg || 'c1', c = D.communities[cid], a = D.anchors[cid], mode = r.arg2 === 'in' ? 'in' : 'pub';
  setNav({ title: '小区成交价锚' }); setTabs('home', true);
  var h = '<div class="card pad"><div class="h2">选择小区</div>' + Object.keys(D.communities).map(function (k) { return '<button class="chip" style="margin:0 8px 8px 0;' + (k === cid ? 'background:var(--g);color:#fff' : '') + '" data-go="#/anchor/' + k + '/' + mode + '">' + D.communities[k].name + '</button>'; }).join('') + '</div>';
  h += '<div class="seg"><button class="' + (mode === 'pub' ? 'on' : '') + '" data-go="#/anchor/' + cid + '/pub">对外公开版（可转发）</button><button class="' + (mode === 'in' ? 'on' : '') + '" data-go="#/anchor/' + cid + '/in">中介内部版</button></div>';
  h += '<div class="card pad"><div class="h2" style="margin:0">' + c.name + ' · ' + c.area + '</div><div class="pref" style="margin-top:10px">📌 <b>只用平台内真实成交样本</b><br>不含挂牌价、评估价、中介口头报价。</div></div>';
  if (mode === 'pub') {
    h += '<div class="exitbar pubx">出口一 · 对外公开版 · 只给聚合数据，可以转发给客户</div>';
    [['w3', '近 3 个月'], ['w6', '近 6 个月']].forEach(function (w) {
      var d = a[w[0]];
      h += '<div class="card pad"><div class="row"><b>' + w[1] + '</b>' + EXO('T10') + '</div>';
      if (!d) h += '<div style="padding:12px 0"><div style="font-size:20px;font-weight:700;color:var(--tx3)">样本不足</div><div class="muted">成交样本未达最小样本量 ' + EXO('T11') + '，不展示。</div></div>';
      else h += '<div class="row" style="margin-top:8px"><div><div class="muted">成交套数 ' + EX('T11') + '</div><div class="big">' + d.n + ' 套</div></div><div style="text-align:right"><div class="muted">成交价区间 ' + EX('') + '</div><div class="big g">' + d.lo + '–' + d.hi + '万</div></div></div>';
      h += '</div>';
    });
    h += '<div class="card pad muted">公开版只到小区聚合层：不含单笔成交、具体房号、个人信息和成交周期等细节；对外发布有延迟，延迟时长 ' + EXO('T18') + ' 未定。对外公开在阶段 3 才开放，这里仅演示口径。</div>';
  } else {
    h += '<div class="exitbar inx">出口二 · 中介内部版 · 细颗粒，仅限中介作为工作工具，不可转发</div>';
    var d = a.w3 || a.w6, n = d ? Math.min(d.n, 6) : (a.nSeen || 0), lo = d ? d.lo : a.lo, hi = d ? d.hi : a.hi;
    h += '<div class="card pad"><div class="row"><b>小区成交明细</b><span class="muted">内部可见范围 ' + EXO('T44') + ' 未定</span></div>';
    if (!n) h += '<div class="muted" style="padding:10px 0">暂无成交明细。</div>';
    else {
      h += '<table class="tbl"><tr><th>成交时间</th><th>面积</th><th>成交价</th><th>单价</th><th>价差</th><th>周期</th></tr>';
      var when = ['上月上旬', '上月中旬', '上月下旬', '本月上旬', '近两周', '近一周'];
      for (var i = 0; i < n; i++) {
        var pr = Math.round(lo + (hi - lo) * (n === 1 ? 0.5 : i / (n - 1))), ar = 76 + i * 6, gap = (-1.2 - i * 0.9).toFixed(1);
        h += '<tr><td>' + when[i] + '</td><td>' + ar + '㎡</td><td>' + pr + '万</td><td>' + (pr * 10000 / ar / 10000).toFixed(2) + '万</td><td>' + gap + '%</td><td>' + (28 + i * 7) + '天</td></tr>';
      }
      h += '</table><div class="muted" style="margin-top:6px">以上数字均为示例 ' + EX('') + '。价差 = 成交价相对挂牌价；周期 = 挂牌到成交。</div>';
    }
    h += '</div>';
    if (d) h += '<div class="card pad"><div class="row"><div><div class="muted">平均成交周期</div><div class="big">' + (28 + Math.round(n * 3.5)) + ' 天' + EX('') + '</div></div><div style="text-align:right"><div class="muted">价差区间</div><div class="big g">-1.2% ~ -' + (1.2 + (n - 1) * 0.9).toFixed(1) + '%' + EX('') + '</div></div></div></div>';
    else h += '<div class="card pad muted">样本不足：已入库 ' + n + ' 套成交，未达最小样本量 ' + EXO('T11') + '，不生成价格锚（对外不展示，内部只看明细）。</div>';
  }
  h += '<div class="card pad muted">异常成交的剔除规则 ' + EXO('T12') + ' 未定；本页数值均为演示示例。锚的可信逻辑：来自真实成交，可与网签校验。</div>';
  pg.innerHTML = h;
};

/* ---------- 发布房源 ---------- */
V.publish = function (r, pg) {
  if (needOnboard()) { setNav({ title: '发布房源' }); setTabs('publish'); pg.innerHTML = '<div class="card pad muted">未入驻可以先刷脱敏内容，发房前请先入驻。</div>'; return; }
  var p = S.pub;
  setNav({ title: '发布房源' }); setTabs('publish');
  var h = steps(['传照片', '确认识别', '确认价格'], p.step);
  if (p.step === 1) {
    h += '<div class="card pad"><div class="h2">① 拍几张照片或一小段视频</div><div class="thumbs">';
    for (var i = 0; i < p.media; i++) h += '<div class="thumb">' + cover(p.sample === 'A' ? 120 + i * 30 : 20 + i * 30) + '</div>';
    if (p.media < 3) h += '<button class="add" data-act="pmedia"><b>＋</b>添加（模拟）</button>';
    h += '</div><div class="muted" style="margin-top:8px">不需要手填，传完 AI 自动识别小区、户型、面积。不会拍也没关系，发布后可以到「我的」里下拍摄单。</div><div class="muted">同一套房只能挂一个房源号，鼓励提供真实在售房源。</div></div>' +
      '<div class="card pad"><div class="h2">演示用：选择一套示例房源</div>' +
      '<button class="opt ' + (p.sample === 'A' ? 'on' : '') + '" data-act="psample" data-v="A"><span class="rd"></span><span><b>示例房源 A：新房源</b><br><span class="muted">提交后直接上架，进入内容流</span></span></button>' +
      '<button class="opt ' + (p.sample === 'B' ? 'on' : '') + '" data-act="psample" data-v="B"><span class="rd"></span><span><b>示例房源 B：疑似重复</b><br><span class="muted">提交后进入核验，暂不进入内容流</span></span></button></div>' +
      '<div style="padding:0 12px"><button class="btn" ' + (p.media ? 'data-act="pnext"' : 'disabled') + '>' + (p.media ? '下一步' : '请先添加至少 1 张') + '</button></div>';
  } else if (p.step === 2) {
    var c = pubInfo();
    h += '<div class="card pad"><div class="h2">② 确认 AI 识别结果</div>';
    [['小区', c.cm, '公开'], ['户型', c.type, '公开'], ['面积', c.area, '公开'], ['楼层/朝向', c.fl, '仅同行']].forEach(function (x) { h += '<div class="drow"><span style="color:var(--tx2)">' + x[0] + ' <span class="tag">' + x[2] + '</span></span><b>' + x[1] + '</b></div>'; });
    h += '<div class="muted" style="margin-top:8px">字段按「公开 / 仅同行 / 仅本店」三级可见，演示划分仅供理解，具体字段清单 ' + EXO('N96') + '。仅本店信息（如内部备注）不出现在同行和客户版。</div><div class="muted">业主电话、客户电话和锁具密码不进平台，本页不设这些输入框。</div><div class="muted" style="margin-top:6px">识别有误？点「不对」后用一句话告诉 AI，不用填表（演示中仅提示）。</div></div><div style="padding:0 12px;display:flex;gap:10px"><button class="btn gray" data-act="pwrong" style="flex:1">不对</button><button class="btn" data-act="pnext" style="flex:2">识别正确</button></div>';
  } else {
    var c2 = pubInfo();
    h += '<div class="card pad"><div class="h2">③ 确认挂牌价 <span class="tag">公开</span></div><div class="stepper"><button data-act="pprice" data-v="-1">−</button><b>' + p.price + '<small style="font-size:16px">万</small></b><button data-act="pprice" data-v="1">＋</button></div><div class="pref">' + priceRef({ c: c2.c }) + '<br><span class="muted">仅供参考，来自平台内真实成交，不含挂牌价、评估价。</span></div><div class="muted" style="margin-top:8px">同一套房只能挂一个房源号，鼓励发布真实在售房源。不会向先录入的人发放房源费，也不会因此扣减信用分。</div></div><div style="padding:0 12px"><button class="btn" data-act="psubmit">确认并提交发布</button></div><div class="muted" style="padding:10px 16px">提交后由系统规则自动判断是否上架，无需人工审核排队。</div>';
  }
  pg.innerHTML = h;
};
function pubInfo() {
  return S.pub.sample === 'A' ? { c: 'c2', cm: '锦绣花园', type: '3室2厅', area: '89㎡', fl: '8/11层 · 朝南', tag: ['3室2厅', '89㎡', '8/11层', '朝南'], hook: '新上三居，采光超好', hue: 120 } : { c: 'c1', cm: '悦澜湾', type: '3室2厅', area: '98㎡', fl: '12/18层 · 朝南', tag: ['3室2厅', '98㎡', '12/18层', '朝南'], hook: '南向三居', hue: 150 };
}
V.result = function (r, pg) {
  setNav({ title: '发布结果' }); setTabs('publish', true);
  if (r.arg !== 'review') pg.innerHTML = steps(['传照片', '确认识别', '确认价格'], 4) + '<div class="result"><div class="ic">✓</div><h2>已上架</h2><p>已发布，即将出现在内容流，同城中介刷房时能看到。</p></div><div style="padding:14px 12px"><button class="btn" data-go="#/home">去看看</button><div class="sp"></div><button class="btn line" data-go="#/shoot/' + (S.published[0] ? S.published[0].id : 'l2') + '">下拍摄单补齐内容</button></div>';
  else pg.innerHTML = '<div class="demo-bar">演示说明：这一分支比标准 3 步多一步补证，已记入风险清单。</div>' + steps(['传照片', '确认识别', '确认价格'], 4) + '<div class="result"><div class="ic w">!</div><h2>已提交核验</h2><p>这套房与平台已有房源信息高度相近，暂不对其他中介可见，也不会出现在内容流。<br>补充实勘水印照片或委托证明，由系统自动复核，通过后才会上架。</p></div><div style="padding:14px 12px"><button class="btn" data-go="#/evidence">去补证</button><div class="sp"></div><button class="btn line" data-go="#/home">先回首页</button></div>';
};
V.evidence = function (r, pg) {
  setNav({ title: '补充证明' }); setTabs('publish', true);
  pg.innerHTML = S.evDone ? '<div class="result"><div class="ic">✓</div><h2>补证已提交</h2><p>系统正在自动复核。通过后才会成为有效房源并进入内容流；在此之前其他中介看不到。</p></div><div style="padding:14px 12px"><button class="btn" data-go="#/home">回首页</button></div>'
    : '<div class="card pad"><div class="h2">拍一张证明材料</div><div class="muted" style="margin-bottom:10px">例如实勘水印照片或委托证明。只用于核验，不对其他中介展示。</div><div class="thumbs"><button class="add" data-act="evadd"><b>＋</b>拍照（模拟）</button></div></div><div style="padding:0 12px"><button class="btn" data-act="evsub">提交补证</button></div>';
};

/* ---------- 消息 / 我的 / 入驻 ---------- */
V.msg = function (r, pg) {
  setNav({ title: '消息', noBack: 1 }); setTabs('msg');
  pg.innerHTML = '<div style="margin-top:10px">' + D.msgs.map(function (m) { return '<div class="ml" data-go="' + m.to + '"><div class="ava">' + (m.name.indexOf('Bot') === 0 ? 'Bot' : m.name.charAt(0)) + '</div><div style="flex:1"><div class="t">' + m.name + '</div><div class="s">' + m.last + '</div></div></div>'; }).join('') + '</div><div class="muted" style="padding:12px 16px">中介之间不直接聊天：问题先由 Bot 答，答不了的脱敏后转给对方。沟通一律经 Bot 传话。</div>';
};
V.me = function (r, pg) {
  setNav({ title: '我的', noBack: 1 }); setTabs('me');
  var me = D.me, sh = S.role === 'shooter';
  var ident = S.guest ? '演示身份：未入驻，可刷脱敏内容' : (isUnaffil() ? '演示身份：已注册、未挂靠机构，不能抢单和锁定分佣 ' + TAG('N100') : '演示身份：已入驻并挂靠');
  var h = '<div class="mehead"><div class="ava">' + (sh ? '拍' : me.mono) + '</div><div><div style="font-size:17px;font-weight:700">' + (sh ? '拍摄服务者（示例）' : me.name + ' · ' + me.shop) + '</div><div class="muted">' + (sh ? '接单服务者 · 同一个人可同时是中介' : me.level + ' · 身份：中介') + '</div><div class="muted">' + ident + '</div></div></div>';
  h += '<div class="seg"><button class="' + (!sh ? 'on' : '') + '" data-act="role" data-v="agent">中介</button><button class="' + (sh ? 'on' : '') + '" data-act="role" data-v="shooter">拍摄服务者</button></div>';
  if (sh) h += '<div class="card menu"><div class="it" data-go="#/shooter">⚡ 去接单<span class="r">›</span></div><div class="it" data-go="#/onboard">🛡 入驻核验<span class="r">›</span></div>';
  else {
    var nc = Object.keys(S.cands).filter(function (k) { return S.cands[k]; }).length;
    h += valueBlock();
    h += '<div class="card menu" style="margin-top:10px">';
    h += '<div class="it" data-go="#/bench">⚡ 中介工作台<span class="r">待抢单 ›</span></div>' +
      '<div class="it" data-go="#/demand">✎ 记录客户需求<span class="r">需求翻译官 ›</span></div>' +
      '<div class="it" data-go="#/pool">📋 我的需求池<span class="r">' + allDemands().length + ' 条</span></div>' +
      '<div class="it" data-go="#/cands">⚑ 给客户的候选<span class="r">' + nc + ' 套 ' + TAG('N80') + '</span></div>' +
      '<div class="it" data-go="#/interest">🏠 我的房源与对方兴趣<span class="r">›</span></div>' +
      '<div class="it" data-go="#/mydata">📦 我的数据<span class="r">导出 / 删除 ›</span></div>' +
      '<div class="it" data-go="#/rules">📜 规则与变更记录<span class="r">›</span></div>' +
      '<div class="it" data-go="#/brand">🪪 个人品牌与客户版页面<span class="r">预览 ›</span></div>' +
      '<div class="it" data-go="#/orders">📷 拍摄订单<span class="r">' + myShoots().length + ' 单</span></div>' +
      '<div class="it" data-go="#/shoot/l2">📷 去下拍摄单<span class="r">二级入口 ›</span></div>' +
      '<div class="it" data-go="#/anchor/c1/pub">📊 小区成交价锚<span class="r">两个出口 ›</span></div>' +
      '<div class="it" data-act="mybk">📅 我的预约<span class="r">' + S.bookings.length + ' 条</span></div>' +
      '<div class="it" data-go="#/onboard">🛡 入驻核验<span class="r">›</span></div>' +
      '<div class="it" data-act="guestDemo">👁 演示：未入驻浏览<span class="r">›</span></div>' +
      '<div class="it" data-act="unaffilDemo">🏷 演示：未挂靠机构<span class="r">›</span></div>' +
      '<div class="it" data-act="affilDemo">✅ 演示：已挂靠入驻<span class="r">›</span></div>';
  }
  h += '</div><div class="card pad muted"><b>关于示例值</b><br>带橙色「示例」标签的数值只是帮助理解的演示值，规则参数尚未作为已定规则。所有数据均为模拟，界面不显示任何真实电话号码。</div>';
  pg.innerHTML = h;
};
function candList() { return listingsAll().filter(function (l) { return S.cands[l.id]; }); }
V.cands = function (r, pg) {
  setNav({ title: '给客户的候选' }); setTabs('me', true);
  var list = candList(), h = '<div class="demo-bar">加入候选与已确认需求如何绑定 ' + TAG('N80') + '，演示里不当作已定规则。</div>';
  if (!list.length) h += '<div class="card pad muted">还没有候选。在内容流卡片右侧点「候选」即可加入。</div>';
  list.forEach(function (l) {
    var c = D.communities[l.c];
    h += '<div class="card pad row"><div data-go="#/detail/' + l.id + '"><b>' + c.name + '</b> · ' + l.title + '<div class="muted">' + l.price + '万</div></div><div><button class="btn sm line" data-go="#/share/' + l.id + '">客户版</button></div></div>';
  });
  pg.innerHTML = h;
};
V.pool = function (r, pg) {
  setNav({ title: '我的需求池' }); setTabs('me', true);
  var h = '<div class="muted" style="padding:12px 14px 0">只有匿名标签进入匹配，客户身份仅你和平台可见。</div>';
  if (!allDemands().length) h += '<div class="card pad muted">还没有已确认的需求。<a style="color:var(--g)" data-go="#/demand">去记录客户需求</a></div>';
  allDemands().forEach(function (dm) { h += '<div class="card pad"><div class="tags" style="margin:0"><span class="tag g">' + budgetTag(dm.budget) + '</span><span class="tag">' + dm.area + '</span><span class="tag">' + dm.type + '</span><span class="tag">' + (dm.time || '时限未填') + '</span></div><div class="muted">对方中介只能看到这些档位，看不到客户本人。</div></div>'; });
  h += '<div style="padding:12px"><button class="btn line" data-go="#/demand">再记一条需求</button></div>';
  pg.innerHTML = h;
};
V.interest = function (r, pg) {
  setNav({ title: '我的房源与对方兴趣' }); setTabs('me', true);
  var h = '<div class="card pad"><div style="font-weight:700;margin-bottom:6px">锦绣花园 2室 89万 · 2 位中介想对接</div>' +
    '<div class="blindrow">' + blind(34) + '<div><b>对方客户 · 身份已隐藏</b><div class="tags" style="margin:4px 0 0"><span class="tag g">80–100万档</span><span class="tag">西城区</span><span class="tag">两居</span></div></div></div>' +
    '<div class="blindrow">' + blind(34) + '<div><b>对方客户 · 身份已隐藏</b><div class="tags" style="margin:4px 0 0"><span class="tag g">80–100万档</span><span class="tag">西城区</span><span class="tag">两居</span></div></div></div>' +
    '<div class="muted" style="margin-top:6px">对方客户身份已隐藏，双方客户互不可见，你只能看到需求档位。Bot 值班员已替你答复 3 次，转给你的 1 条已脱敏。</div></div>';
  pg.innerHTML = h;
};
V.onboard = function (r, pg) {
  setNav({ title: '入驻核验' }); setTabs('me', true);
  pg.innerHTML = '<div class="card pad"><div class="h2">中介与拍摄服务者入驻核验</div><div class="drow"><span>实名 / 人脸 / 从业信息</span><b>自动核验</b></div><div class="drow"><span>所属机构备案核验</span><b>挂靠后才可合作</b></div><div class="muted" style="margin:6px 0 10px">一期可以先注册，也能刷脱敏内容。挂靠到已备案机构之前，不能抢单，也不能锁定分佣。页面提示「挂靠机构后即可合作」。' + TAG('N100') + '</div><div class="drow"><span>信用分</span><b>' + EX('N91') + '</b></div><div class="muted" style="margin-top:8px">一期改用信用分和公开规则，入驻不另收预付费用。入驻时签署委托处理协议：你是处理者，平台只是受托处理方。</div><div class="sp"></div><button class="btn" data-act="doOnboard">完成入驻（已挂靠）</button><div class="sp"></div><button class="btn line" data-act="doOnboardUnaffil">完成入驻（暂未挂靠）</button></div>';
};
V.mydata = function (r, pg) {
  setNav({ title: '我的数据' }); setTabs('me', true);
  pg.innerHTML = '<div class="card pad"><div class="h2">数据归你本人</div><p class="muted">平台只是受托处理方。客户姓名和电话不进平台。需求只保存用于匹配的标签。会话原文与 BotGuardRecord 留痕到期删除，保留期 ' + EX('N90') + '（会话原文与 BotGuardRecord 留痕保留期）。</p><div class="drow"><span>参与公共成交价锚</span><b>' + (S.anchorOptIn ? '已勾选' : '已撤回') + '</b></div><div class="muted" style="margin:6px 0 10px">入驻时默认勾选，可随时撤回。明细只给本人和合作方。</div><button class="btn line" data-act="toggleAnchor">' + (S.anchorOptIn ? '撤回公共价锚授权' : '重新勾选参与公共价锚') + '</button><div class="sp"></div><button class="btn" data-act="exportData">一键导出</button><div class="sp"></div><button class="btn gray" data-act="wipeData">退出时删除我的数据</button>' + hintProtect() + '</div>';
};
V.rules = function (r, pg) {
  setNav({ title: '规则与变更记录' }); setTabs('me', true);
  pg.innerHTML = '<div class="card pad"><div class="h2">规则全文公开</div><p>改规则会先公示，公示期 ' + EX('N94') + '，不追溯已经发生的单子。</p><div class="h2">变更记录（演示）</div><div class="drow"><span>分佣在抢单前锁定，平台抽成 0</span><b>现行</b></div><div class="drow"><span>一期改用信用分，不再另收预付费用</span><b>现行</b></div><div class="drow"><span>拍摄费全额归拍摄服务者</span><b>现行</b></div><div class="drow"><span>客源按服务器时间先到先得，争议按公开规则处理 ' + TAG('N99') + '</span><b>现行</b></div><div class="drow"><span>未挂靠不能抢单和锁定分佣 ' + TAG('N100') + '</span><b>现行</b></div><div class="muted" style="margin-top:8px">工具费是平台卖软件的收入，经持牌通道进平台公司账户、单独开票；佣金、定金、房款、拍摄费不经过平台，不能与工具费抵扣或从佣金代扣。' + TAG('N101') + ' 需律师核实。</div><div class="muted" style="margin-top:8px">以上为演示条目，方便查看形态。</div></div>';
};
V.search = function (r, pg) { go('#/home'); };

/* ---------- 事件 ---------- */
$('phone').addEventListener('click', function (e) {
  var el = e.target.closest('[data-act],[data-go]');
  if (!el) { if (e.target.id === 'sheet') closeSheet(); return; }
  var a = el.getAttribute('data-act'), id = el.getAttribute('data-id'), v = el.getAttribute('data-v');
  if (!a) { go(el.getAttribute('data-go')); return; }
  e.stopPropagation();
  var LEAK = '我的电话 138****，加微信 wx**** 细聊';
  switch (a) {
    case 'back': history.length > 1 ? history.back() : go('#/home'); break;
    case 'home': go(S.role === 'shooter' ? '#/shooter' : '#/home'); break;
    case 'more': toast('更多功能（演示）'); break;
    case 'hint': S.hintClosed = true; render(); break;
    case 'search': toast('已按你说的重排内容流（演示）'); break;
    case 'like': S.likes[id] = !S.likes[id]; save(); render(); break;
    case 'fav': S.favs[id] = !S.favs[id]; toast(S.favs[id] ? '已收藏' : '已取消收藏'); save(); render(); break;
    case 'cand': S.cands[id] = !S.cands[id]; toast(S.cands[id] ? '已加入给客户的候选。和已确认需求如何绑定见 N80，演示不当作已定规则' : '已移出候选'); save(); render(); break;
    case 'chat': if (needOnboard()) break; go('#/bot/' + id); break;
    case 'say': ask(id, v); render(); break;
    case 'leak': ask(id, LEAK); render(); break;
    case 'peer': demoReply(id); render(); break;
    case 'send': doSend(id); break;
    case 'voice': toast('语音输入（演示）'); break;
    case 'dsay': sayD(v, !el.getAttribute('data-free')); render(); break;
    case 'dleak': sayD(LEAK, false); render(); break;
    case 'okDemand': (function () { var c = dch(); c.ok = true; S.demands.push({ id: 'dn' + S.demands.length, budget: budgetTag(c.d.budget), area: c.d.area || '片区未填', type: c.d.type || '户型未填', flex: c.d.flex, time: c.d.time }); toast('需求已进入需求池，已匹配房源'); save(); render(); })(); break;
    case 'fwd': toast('素材包已转发（演示）'); break;
    case 'fwdShare': toast('已转发到微信（演示）'); break;
    case 'contactMe': toast('将打开你的名片或企业微信。本页不收集资料，没有获取手机号的入口，也不要求登录'); break;
    case 'revokeShare': S.revoked[id] = 1; save(); toast('链接已撤销'); render(); break;
    case 'slot': S.bk[id].slot = v; render(); break;
    case 'bkNext': S.bk[id].confirming = true; render(); break;
    case 'bkBack': S.bk[id].confirming = false; render(); break;
    case 'bkOk': S.bk[id].done = true; S.bk[id].confirming = false; S.bookings.push({ id: id, slot: S.bk[id].slot }); save(); render(); break;
    case 'call': if (needOnboard()) break; sheet('<div style="line-height:1.7;text-align:center"><div class="h2">虚拟号通话</div><p>正在为双方接通。虚拟号，合作结束自动解绑。' + EXO('N97') + ' 通话将留痕。</p><p class="muted">平台只做业务使用方，接入已经拿到试点资质的服务商，自己不建中间号。需律师核实。</p><div class="sp"></div><button class="btn line" data-act="closeSheet">结束</button></div>'); break;
    case 'mybk': toast(S.bookings.length ? S.bookings.map(function (b) { return getL(b.id).title + ' ' + b.slot; }).join('<br>') : '还没有预约'); break;
    case 'role': S.role = v; save(); toast('已切换为' + (v === 'shooter' ? '拍摄服务者' : '中介') + '身份'); go(v === 'shooter' ? '#/shooter' : '#/me'); render(); break;
    case 'grab': if (needOnboard()) break; if (isUnaffil()) { sheet('<div style="line-height:1.7"><b>挂靠机构后即可合作</b><p>你已注册，但尚未挂靠已备案机构，不能抢单，也不能锁定分佣。</p><p class="muted">' + TAG('N100') + '</p><button class="btn line" data-act="closeSheet">知道了</button></div>'); break; } sheet('<div style="line-height:1.7"><div class="h2">分佣锁定卡</div><p>房源负责中介已公示本单分佣。你点确认即接受，锁定后不能单方修改。</p><div class="drow"><span>双方分佣比例</span><b>' + EX('T01') + '</b></div><div class="drow"><span>平台抽成</span><b>0</b></div><div class="muted">成交你能拿你这一方的份额 ' + EX('T01') + '。数值未定，仅作示例。</div><div class="pref" style="margin:10px 0"><b>什么算有效带看</b> ' + EX('T27') + '<br>示例：经平台预约并完成签到</div><div class="muted">成交以网签或真实成交事实为准，按锁定比例由持牌机构直接分给双方，平台不是收款方，平台抽成 0。工具费是平台卖软件的收入，经持牌通道进平台公司账户、单独开票；佣金、定金、房款、拍摄费不经过平台，不能抵扣或从佣金代扣。' + TAG('N101') + ' 需律师核实。</div><div class="sp"></div><button class="btn" data-act="grabLock" data-id="' + id + '">确认锁定并抢单</button><div class="sp"></div><button class="btn line" data-act="closeSheet">取消</button></div>'); break;
    case 'grabLock': if (needOnboard() || isUnaffil()) break; S.grabbed[id] = 1; S.locks[id] = 1; save(); render(); (function () { var g = openLeads().filter(function (x) { return x.id === id; })[0]; sheet('<div style="text-align:center"><div class="result" style="padding:6px"><div class="ic">✓</div><h2>抢单成功</h2></div></div><p style="line-height:1.7">已抢到，分佣已锁定，不能单方修改。平台抽成 0。独占窗口 ' + EX('T04') + ' 示例 2 小时。房东身份保持隐藏，你和对方只能经 Bot 中转沟通。</p><button class="btn" data-go="#/bot/' + (g ? g.l.id : 'l1') + '">咨询（Bot 代答）</button><div class="sp"></div><button class="btn line" data-act="closeSheet">知道了</button>'); })(); break;
    case 'closeSheet': closeSheet(); break;
    case 'protectOk': S.protectSeen = true; save(); render(); break;
    case 'guestDemo': S.guest = true; S.onboarded = false; save(); toast('已切换为未入驻浏览'); go('#/home'); break;
    case 'unaffilDemo': S.guest = false; S.onboarded = true; S.affiliated = false; save(); toast('已切换为未挂靠机构'); go('#/me'); break;
    case 'affilDemo': S.guest = false; S.onboarded = true; S.affiliated = true; save(); toast('已切换为已挂靠入驻'); go('#/me'); break;
    case 'doOnboard': S.onboarded = true; S.guest = false; S.affiliated = true; save(); toast('入驻核验已完成（已挂靠）'); go('#/me'); break;
    case 'doOnboardUnaffil': S.onboarded = true; S.guest = false; S.affiliated = false; save(); toast('入驻完成，尚未挂靠机构'); go('#/me'); break;
    case 'exportData': toast('已生成导出包（演示，不含客户姓名和电话）'); break;
    case 'wipeData': S.demands = []; S.dchat = null; S.cands = {}; S.chats = {}; save(); toast('已按退出删除处理（演示）'); render(); break;
    case 'toggleAnchor': S.anchorOptIn = !S.anchorOptIn; save(); render(); break;
    case 'delDemand': S.dchat = null; S.demands = []; save(); toast('已删除这张需求卡'); go('#/demand'); break;
    case 'notifOff': S.notifOff = true; save(); toast('已关闭对话式匹配通知，待抢单仍可看到匹配'); render(); break;
    case 'grabQ': sheet('<div style="line-height:1.7"><b>Bot · 抢单规则答疑</b><p>先抢先得，抢到后才开始计算独占窗口 ' + EX('T04') + '。抢到后你和房源负责中介只经 Bot 传话，对方客户身份保持隐藏。</p><p class="muted">议价和承诺类问题我不谈判，会转给房源负责中介本人。</p><button class="btn line" data-act="closeSheet">知道了</button></div>'); break;
    case 'spack': S.sh.pack = v; render(); break;
    case 'sslot': S.sh.slot = v; render(); break;
    case 'snext': S.sh.step++; render(); break;
    case 'sgo': S.shoots.push({ id: 's' + (S.shoots.length + 1), lid: S.sh.lid, pack: S.sh.pack || 'full', slot: S.sh.slot, st: 0, by: 'me' }); S.sh = { pack: 'full', slot: null, step: 1, lid: S.sh.lid }; save(); toast('已下单，等待拍摄服务者接单'); go('#/orders'); break;
    case 'sgrab': S.shoots.forEach(function (s) { if (s.id === id) s.st = 1; }); toast('接单成功，独占接单窗口时长未定'); save(); render(); break;
    case 'sstep': S.shoots.forEach(function (s) { if (s.id === id) s.st = s.st === 3 ? 4 : s.st + 1; }); toast('已更新进度'); save(); render(); break;
    case 'sconfirm': S.shoots.forEach(function (s) { if (s.id === id) { s.st = 5; S.upgraded[s.lid] = 'pro'; } }); toast('已确认，内容已挂到房源'); save(); render(); break;
    case 'pmedia': S.pub.media++; render(); break;
    case 'psample': S.pub.sample = v; S.pub.price = v === 'A' ? 89 : 128; render(); break;
    case 'pnext': S.pub.step++; render(); break;
    case 'pwrong': toast('说一句话改一下就行（演示）'); break;
    case 'pprice': S.pub.price += parseInt(v, 10); render(); break;
    case 'psubmit': (function () {
      var i = pubInfo(), p = S.pub;
      if (p.sample === 'A') { S.published.unshift({ id: 'p' + (S.published.length + 1), c: i.c, title: i.type + ' · ' + i.area, price: p.price, hook: i.hook, tags: i.tag, hue: i.hue, likes: 0, fresh: 1, owner: 'me', tier: 'photo', faq: { five: '资料登记为「满五唯一」', tax: '具体金额以办理时税务部门核定为准。' } }); S.pub = { media: 0, sample: 'A', price: 89, step: 1 }; go('#/result/live'); }
      else { S.pub = { media: 0, sample: 'A', price: 89, step: 1 }; go('#/result/review'); }
      save();
    })(); break;
    case 'evadd': toast('已添加 1 张（模拟）'); break;
    case 'evsub': S.evDone = true; render(); break;
  }
});
if (!location.hash) location.hash = '#/home';
render();
})();

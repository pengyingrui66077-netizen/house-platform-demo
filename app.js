(function () {
'use strict';
var D = window.DATA;
var $ = function (id) { return document.getElementById(id); };
var KEY = 'hp-demo-v1';
var S;
try { S = JSON.parse(sessionStorage.getItem(KEY)); } catch (e) { S = null; }
if (!S) S = { role: 'buyer', likes: {}, favs: {}, wants: {}, published: [], bookings: [], grabbed: {}, extraLeads: [], pendings: [], demandOk: {}, chat: {}, pub: { media: 0, sample: 'A', price: 89, step: 1 }, bk: {}, hintClosed: false };
function save() { try { sessionStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
// 号码过滤器（D5）：任何 7 位以上连续数字一律替换
function noNum(s) { return String(s).replace(/\d[\d\s-]{6,}\d/g, '[已隐藏]'); }
function EX(code, label) { return '<span class="ex" title="' + code + ' 未定/示例值，仅供理解，不代表规则">' + (label || '示例') + '</span>'; }
function EXO(code) { return '<span class="ex o" title="' + code + '：未定，演示用示例">示例 ' + code + '</span>'; }
function timeouts() { return window.__timers || (window.__timers = []); }
function clearTimers() { timeouts().forEach(clearInterval); window.__timers = []; }

function listingsAll() { return S.published.concat(D.listings); }
function getL(id) { var a = listingsAll(); for (var i = 0; i < a.length; i++) if (a[i].id === id) return a[i]; return D.listings[0]; }

/* ---------- 占位图（内联 SVG） ---------- */
var gid = 0;
function cover(hue, cls) {
  var g = 'g' + (++gid);
  return '<svg class="' + (cls || 'bg') + '" viewBox="0 0 390 300" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">' +
    '<defs><linearGradient id="' + g + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(' + hue + ',55%,72%)"/><stop offset="1" stop-color="hsl(' + ((hue + 40) % 360) + ',50%,38%)"/></linearGradient></defs>' +
    '<rect width="390" height="300" fill="url(#' + g + ')"/>' +
    '<circle cx="320" cy="60" r="28" fill="rgba(255,255,255,.35)"/>' +
    '<g fill="rgba(255,255,255,.28)"><rect x="40" y="110" width="70" height="140"/><rect x="120" y="80" width="90" height="170"/><rect x="220" y="125" width="60" height="125"/></g>' +
    '<g fill="rgba(255,255,255,.55)"><rect x="52" y="125" width="14" height="14"/><rect x="82" y="125" width="14" height="14"/><rect x="52" y="155" width="14" height="14"/><rect x="82" y="155" width="14" height="14"/><rect x="134" y="98" width="16" height="16"/><rect x="170" y="98" width="16" height="16"/><rect x="134" y="132" width="16" height="16"/><rect x="170" y="132" width="16" height="16"/><rect x="232" y="140" width="12" height="12"/><rect x="256" y="140" width="12" height="12"/></g>' +
    '<rect x="0" y="250" width="390" height="50" fill="rgba(0,0,0,.15)"/></svg>';
}

/* ---------- 价格参考 ---------- */
function priceRef(l) {
  var a = D.anchors[l.c];
  var w = a.w3 || a.w6;
  if (!w) return '近期同小区真实成交参考：<b>样本不足</b>';
  return '近期同小区真实成交参考：' + EX('T10/T11') + '<b>' + w.lo + '–' + w.hi + '万</b><span class="nowrap">（' + (a.w3 ? '近3个月' : '近6个月') + ' ' + w.n + ' 套）</span>';
}

/* ---------- 路由/外壳 ---------- */
var TABS = { home: 1, msg: 1, me: 1, bench: 1 };
function route() {
  var h = location.hash.replace(/^#\/?/, '') || 'home';
  var p = h.split('/');
  return { name: p[0], arg: p[1], arg2: p[2] };
}
function go(h) { location.hash = h; }
window.addEventListener('hashchange', render);

function statusBar() { return '<div class="status"><span>9:41</span><span>5G ▮▮▮ 100%</span></div>'; }
function capsule() { return '<div class="cap"><button data-act="more">···</button><i></i><button data-act="home" title="回首页">◎</button></div>'; }
function setNav(opts) {
  var n = $('nav');
  if (opts.search) {
    n.innerHTML = statusBar() + '<div class="srch" data-go="#/search">🔍 说说你想要的房子 🎤</div>' + capsule();
  } else {
    n.innerHTML = statusBar() + (opts.noBack ? '<span class="back"></span>' : '<button class="back" data-act="back">‹</button>') + '<div class="ttl">' + opts.title + '</div>' + capsule();
  }
}
function setTabs(cur, hide) {
  var t = $('tabbar');
  t.className = 'tabbar' + (hide ? ' hide' : '');
  var items = [['home', '▦', '刷房']];
  if (S.role === 'agent') items.push(['bench', '⚡', '工作台']);
  if (S.role !== 'buyer') items.push(['publish', '＋', '发布', 1]);
  items.push(['msg', '✉', '消息'], ['me', '☺', '我的']);
  t.innerHTML = items.map(function (i) {
    return '<button class="' + (i[3] ? 'plus ' : '') + (cur === i[0] ? 'on' : '') + '" data-go="#/' + i[0] + '"><b>' + i[1] + '</b>' + i[2] + '</button>';
  }).join('');
}
var toastT, lastHash = '';
function toast(s) { var t = $('toast'); t.innerHTML = s; t.className = 'toast on'; clearTimeout(toastT); toastT = setTimeout(function () { t.className = 'toast'; }, 1900); }
function sheet(html) { var s = $('sheet'); s.innerHTML = '<div class="sheet">' + html + '</div>'; s.className = 'sheet-wrap on'; }
function closeSheet() { $('sheet').className = 'sheet-wrap'; }

function render() {
  clearTimers(); closeSheet();
  if (lastHash !== location.hash) { $('toast').className = 'toast'; lastHash = location.hash; }
  var r = route();
  var fn = V[r.name] || V.home;
  var pg = $('page');
  pg.style.overflow = ''; pg.style.padding = '';
  fn(r, pg);
  if (!r.keepScroll) pg.scrollTop = 0;
  save();
}

/* ---------- 视图 ---------- */
var V = {};

V.home = function (r, pg) {
  setNav({ search: 1 }); setTabs('home');
  var h = '';
  if (!S.hintClosed) h += '<div class="demo-bar">演示原型 · 数据均为模拟 · 带「' + EX('', '示例') + '」的数字还没定。<a data-act="hint" style="color:#a15c00;text-decoration:underline">知道了</a></div>';
  var L = listingsAll();
  L.forEach(function (l, i) {
    h += listingCard(l);
    if (i === 1) h += dealCard(D.deals[0]);
    if (i === 2) h += matCard();
    if (i === 3) h += dealCard(D.deals[1]);
  });
  h += '<div class="endtip">这一区暂时看完了，下拉回流相似房源</div>';
  pg.innerHTML = h;
};
function listingCard(l) {
  var c = D.communities[l.c];
  var on = function (m, id) { return m[id] ? 'on' : ''; };
  return '<div class="card" data-l="' + l.id + '"><div class="cover" data-go="#/detail/' + l.id + '">' + cover(l.hue) +
    (l.fresh ? '<span class="new">刚发布</span>' : '') +
    '<div class="side">' +
    '<button class="' + on(S.likes, l.id) + '" data-act="like" data-id="' + l.id + '"><b>♡</b>' + (l.likes + (S.likes[l.id] ? 1 : 0)) + '</button>' +
    '<button class="' + on(S.favs, l.id) + '" data-act="fav" data-id="' + l.id + '"><b>☆</b>收藏</button>' +
    '<button data-act="chat" data-id="' + l.id + '"><b>💬</b>私信</button></div>' +
    '<div class="ov"><div class="pr">' + l.price + '万<small>总价</small></div><div class="cm">' + c.name + ' · ' + c.area + '</div><div class="hk">' + esc(l.hook) + '</div></div></div>' +
    '<div class="refrow"><span>' + priceRef(l) + '</span><a class="lk" data-go="#/anchor/' + l.c + '">成交价锚 ›</a></div></div>';
}
function dealCard(d) {
  var c = D.communities[d.c];
  return '<div class="card dealc" data-go="#/anchor/' + d.c + '"><div class="ic">✔</div><div style="flex:1"><div class="muted">成交动态 · ' + d.when + '</div><div style="font-weight:600;margin:2px 0">' + c.name + ' ' + d.text.replace(/成交 (\d+万)/, '成交 $1') + EX('', '示例') + '</div><div class="muted">来自平台内真实成交 · 查看小区成交价锚 ›</div></div></div>';
}
function matCard() {
  return '<div class="card matc"><div class="muted">资料卡 · 买房小知识</div><div style="font-weight:700;font-size:16px;margin:4px 0">首付怎么准备、贷款怎么选？</div><div class="muted" style="margin-bottom:8px">问一句，让 AI 助理用大白话给你讲。</div><button class="btn sm" data-act="chat" data-id="l1">问问 AI 助理</button></div>';
}

V.detail = function (r, pg) {
  var l = getL(r.arg), c = D.communities[l.c];
  setNav({ title: '房源详情' }); setTabs('home', true);
  pg.innerHTML = '<div class="detail"><div class="cover">' + cover(l.hue) +
    '<div class="ov"><div class="pr">' + l.price + '万<small>总价</small></div><div class="cm">' + c.name + ' · ' + c.area + '</div></div></div>' +
    '<div class="card pad" style="margin-top:0;border-radius:0;margin:0"><div style="font-weight:700;font-size:16px;margin-bottom:6px">💡 ' + esc(l.hook) + '</div><div class="muted" style="margin-bottom:8px">一句话亮点由 AI 生成、经纪人确认</div><div class="kv">' + l.tags.map(function (t) { return '<span class="tag">' + t + '</span>'; }).join('') + '</div>' +
    '<div class="acts"><button class="' + (S.likes[l.id] ? 'on' : '') + '" data-act="like" data-id="' + l.id + '">♡ 点赞</button><button class="' + (S.favs[l.id] ? 'on' : '') + '" data-act="fav" data-id="' + l.id + '">☆ 收藏</button><button class="' + (S.wants[l.id] ? 'on' : '') + '" data-act="want" data-id="' + l.id + '">👀 想看</button></div></div>' +
    '<div class="card pad"><div class="h2">价格参考</div><div class="pref">' + priceRef(l) + '<br><span class="muted">只用平台内真实成交，不含挂牌价、评估价</span></div><div class="sp"></div><a style="color:var(--g)" data-go="#/anchor/' + l.c + '">查看 ' + c.name + ' 成交价锚 ›</a></div>' +
    '<div class="card pad row"><div class="row" style="gap:10px"><div class="ava">李</div><div><b>' + D.agent.name + '</b> <span class="tag g" style="margin:0 0 0 4px">' + D.agent.level + '</span><div class="muted">房源负责经纪人 · 联系方式：平台虚拟号转接</div></div></div></div>' +
    '</div>' +
    '<div class="bottombar"><button class="btn line" data-act="chat" data-id="' + l.id + '">💬 私信咨询</button><button class="btn" data-act="book" data-id="' + l.id + '">📅 预约带看</button></div>';
};

/* ---------- Bot 对话 ---------- */
var Q = [
  { key: 'budget', q: '想先了解下，你的购房预算大概在哪个范围？', chips: ['80–100万', '110–130万', '130–160万', '160万以上'] },
  { key: 'area', q: '更想住在哪个片区呢？', chips: ['东城区', '西城区', '老城区', '滨河新区'] },
  { key: 'type', q: '户型上有偏好吗？', chips: ['两居', '三居', '四居及以上'] },
  { key: 'flex', q: '如果别的片区有合适的，也愿意看看吗？', chips: ['可以看看其他片区', '只看这个片区'] }
];
function chatOf(id) {
  if (!S.chat[id]) S.chat[id] = { msgs: [{ b: 1, t: '你好，我是 AI 助理，不用填表，聊几句我就能帮你把需求理清楚。' }, { b: 1, t: Q[0].q }], step: 0, d: {}, cf: {}, done: false };
  return S.chat[id];
}
function parseText(t) {
  var o = {};
  var m = t.match(/(\d+)\s*[-–~到]?\s*(\d+)?\s*万/);
  if (m) o.budget = (m[2] ? m[1] + '–' + m[2] : m[1]) + '万' + (m[2] ? '' : '左右');
  var a = t.match(/东城|西城|老城|滨河/); if (a) o.area = a[0] + (a[0] === '滨河' ? '新区' : '区');
  var ty = t.match(/([两二三四一])居|([2-5])室/); if (ty) o.type = ({ 两: '两居', 二: '两居', 三: '三居', 四: '四居及以上', 一: '一居' })[ty[1]] || ({ 2: '两居', 3: '三居', 4: '四居及以上', 5: '四居及以上' })[ty[2]];
  if (/其他片区|别的片区|都可以|都行/.test(t)) o.flex = '可以看看其他片区';
  if (/只看|不看别的|不考虑其他/.test(t)) o.flex = '只看这个片区';
  return o;
}
function say(id, text, chip) {
  var c = chatOf(id);
  text = noNum(text);
  c.msgs.push({ b: 0, t: text });
  var upd = parseText(text), got = 0;
  if (chip && !c.done) { var qk = Q[Math.min(c.step, 3)].key; upd = {}; upd[qk] = text; }
  Object.keys(upd).forEach(function (k) { c.d[k] = upd[k]; c.cf[k] = chip ? 'h' : 'm'; got++; });
  var next = null;
  for (var i = 0; i < Q.length; i++) if (!c.d[Q[i].key]) { next = Q[i]; break; }
  if (c.done) {
    c.msgs.push({ b: 1, t: got ? '好的，已按你说的记下了。想改就再跟我说一句。' : '收到。想改哪一项，直接说一句就行，例如「预算改成 110–130万」。' }); if (got) noteDemand(id, c);
  } else if (next) {
    c.msgs.push({ b: 1, t: got ? (chip ? '好的。' : '明白了。') + next.q : '没太听明白，点下面的选项，或者换个说法告诉我～' });
    if (!got) c.msgs.push({ b: 1, t: next.q });
    c.step = Q.indexOf(next);
  } else {
    c.step = 4; c.done = true;
    c.msgs.push({ b: 1, t: '好的，你也可以继续预约带看。' }); noteDemand(id, c);
  }
  save();
}
V.bot = function (r, pg) {
  var l = getL(r.arg), c = D.communities[l.c], ch = chatOf(l.id);
  setNav({ title: 'AI 助理' }); setTabs('msg', true);
  pg.style.overflow = 'hidden';
  var h = '<div class="chatwrap"><div class="chat" id="chatbox">' +
    '<div class="refcard"><div class="th">' + cover(l.hue) + '</div><div style="flex:1"><div style="font-weight:600">' + c.name + ' · ' + l.title + '</div><div class="muted">' + l.price + '万 · 来自「' + esc(l.hook) + '」</div></div></div>';
  ch.msgs.forEach(function (m) {
    h += '<div class="msg ' + (m.b ? '' : 'me') + '"><div class="ava">' + (m.b ? 'AI' : '我') + '</div><div class="bub">' + esc(m.t) + '</div></div>';
  });
  if (!ch.done) {
    h += '<div class="chips">' + Q[Math.min(ch.step, 3)].chips.map(function (x) { return '<button class="chip" data-act="say" data-id="' + l.id + '" data-v="' + x + '">' + x + '</button>'; }).join('') + '<button class="chip" data-act="human">转真人</button></div>';
  } else {
    h += '<div class="tipcard">已帮你记下需求，房东看不到你的身份</div>';
    h += '<div class="chips"><button class="chip" data-act="book" data-id="' + l.id + '">📅 预约带看</button><button class="chip" data-act="human">转真人</button></div>';
    h += '<div class="handoff">会把聊天记录一起转给经纪人，不用重复说。联系方式走平台虚拟号转接。</div>';
  }
  h += '</div>' +
    '<div class="inputbar"><button class="mic" data-act="voice">🎤</button><input id="inp" placeholder="说说你的想法" maxlength="60"><button class="send" data-act="send" data-id="' + l.id + '">发送</button></div></div>';
  pg.innerHTML = h;
  var box = $('chatbox'); box.scrollTop = box.scrollHeight;
  $('inp').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); doSend(l.id); } });
};
function cfTag(k, ch) {
  var v = ch.cf[k];
  if (!ch.d[k]) return '<span class="cf l">Bot 追问中</span>';
  if (v === 'm') return '<span class="cf m">请确认</span>';
  return '<span class="cf h">✓</span>';
}
function budgetTag(b) {
  if (!b) return '预算待定';
  var s = String(b).replace(/\s/g, '');
  if (/档$/.test(s)) return s;
  return s + '档';
}
function inBudget(price, budgetStr) {
  var s = String(budgetStr);
  var plus = s.match(/(\d+)\s*万以上/); if (plus) return price >= +plus[1];
  var under = s.match(/(\d+)\s*万以内/); if (under) return price <= +under[1];
  var m = s.match(/(\d+)\s*[–\-]\s*(\d+)/); if (m) return price >= +m[1] && price <= +m[2];
  return true;
}
function demandCard(id, ch) {
  var rows = [['budget', '预算'], ['area', '区域'], ['type', '户型'], ['flex', '区域弹性']];
  var h = '<div class="dcard"><div class="t"><span>需求确认卡</span><span class="muted">由经纪人确认</span></div>';
  rows.forEach(function (r) {
    var val = r[0] === 'budget' ? budgetTag(ch.d[r[0]]) : (ch.d[r[0]] || '—');
    h += '<div class="drow"><span style="color:var(--tx2)">' + r[1] + '</span><span><b>' + val + '</b> ' + cfTag(r[0], ch) + '</span></div>';
  });
  h += '<div class="muted" style="margin:6px 0 8px">AI 拿不准的项会标「请确认」' + EX('N16') + '。有疑问可在消息里跟进，不用填表。</div>';
  if (S.demandOk && S.demandOk[id]) {
    h += '<button class="btn" disabled>已确认，已进入需求池</button><div class="sp"></div><button class="btn line" data-go="#/bench">查看匹配结果</button>';
  } else {
    h += '<button class="btn" data-act="confirmDemand" data-id="' + id + '">确认需求</button>';
  }
  return h + '</div>';
}
function pickListing(lid, budget) {
  var cur = getL(lid);
  if (cur && inBudget(cur.price, budget)) return cur.id;
  var all = listingsAll(), i;
  for (i = 0; i < all.length; i++) if (inBudget(all[i].price, budget)) return all[i].id;
  return lid;
}
function noteDemand(lid, ch) {
  var budget = budgetTag(ch.d.budget || '预算待定');
  var rec = { id: 'g-' + lid, lid: pickListing(lid, budget), demands: 1, budget: budget, area: ch.d.area || '片区待定', type: ch.d.type || '户型待定', line: '来自刚刚的咨询对话', demand: { d: Object.assign({}, ch.d, { budget: budget }), cf: ch.cf } };
  S.pendings = S.pendings || [];
  var hit = null;
  S.pendings.forEach(function (x) { if (x.id === rec.id) hit = x; });
  if (hit) { hit.lid = rec.lid; hit.budget = rec.budget; hit.area = rec.area; hit.type = rec.type; hit.line = rec.line; hit.demand = rec.demand; }
  else S.pendings.unshift(rec);
}
function pendingList() {
  return (S.pendings || []).filter(function (g) { return !(S.demandOk && S.demandOk[g.id]); });
}
function openLeads() {
  var ready = (D.leads || []).slice();
  var confirmed = (S.pendings || []).filter(function (g) { return S.demandOk && S.demandOk[g.id]; });
  return confirmed.concat(S.extraLeads || [], ready);
}
function leadOf(id) {
  var a = pendingList().concat(openLeads());
  for (var i = 0; i < a.length; i++) if (a[i].id === id) return a[i];
  return a[0];
}
function leadHeadline(g) {
  var l = getL(g.lid), c = D.communities[l.c];
  var room = l.title.replace(/室.*/, '室');
  return c.name + ' ' + room + ' ' + l.price + '万';
}
function leadMatch(g) { return '匹配你名下 ' + (g.demands || 1) + ' 条需求'; }
function leadDemand(g) {
  if (g.demand) return g.demand;
  var ch = S.chat[g.lid];
  if (ch && (ch.done || ch.d.budget)) return { d: ch.d, cf: ch.cf };
  return { d: { budget: g.budget, area: g.area, type: g.type, flex: '可以看看其他片区' }, cf: { budget: 'h', area: 'h', type: 'h', flex: 'm' } };
}
function doSend(id) {
  var i = $('inp'); var v = i.value.trim(); if (!v) return;
  say(id, v, false); render();
}

/* ---------- 预约带看 ---------- */
V.book = function (r, pg) {
  var l = getL(r.arg), c = D.communities[l.c];
  var bk = S.bk[l.id] || (S.bk[l.id] = { slot: null, done: false });
  setNav({ title: '预约带看' }); setTabs('home', true);
  var step = bk.done ? 3 : (bk.confirming ? 2 : 1);
  var h = steps(['选时段', '确认', '已预约'], step);
  h += '<div class="card pad"><div class="row"><div><b>' + c.name + '</b> · ' + l.title + '<div class="muted">' + l.price + '万 · 带看：' + D.agent.name + ' ' + D.agent.level + '</div></div></div></div>';
  if (step === 1) {
    h += '<div class="card pad"><div class="h2">选一个经纪人已开放的时段</div>';
    D.slots.forEach(function (d) {
      h += '<div class="slotday">' + d.day + '</div>';
      d.times.forEach(function (t) {
        var k = d.day + ' ' + t.t;
        h += '<button class="slot' + (t.full ? ' full' : '') + (bk.slot === k ? ' on' : '') + '" ' + (t.full ? '' : 'data-act="slot" data-id="' + l.id + '" data-v="' + k + '"') + '>' + t.t + (t.full ? '<br>' : '') + '</button>';
      });
    });
    h += '<div class="muted">灰色为已约满。选好后点下一步。</div></div><div style="padding:0 12px"><button class="btn" ' + (bk.slot ? 'data-act="bkNext" data-id="' + l.id + '"' : 'disabled') + '>下一步</button></div>';
  } else if (step === 2) {
    h += '<div class="card pad"><div class="h2">预约确认</div><div class="drow"><span>时间</span><b>' + bk.slot + '</b></div><div class="drow"><span>地点</span><b>' + c.name + '</b></div><div class="drow"><span>经纪人</span><b>' + D.agent.name + '</b></div><div class="drow"><span>联系方式</span><b>平台虚拟号转接</b></div><div class="muted" style="margin-top:8px">到时在平台内定位签到；双方都不会看到真实号码。</div></div>' +
      '<div style="padding:0 12px"><button class="btn" data-act="bkOk" data-id="' + l.id + '">确认预约</button><div class="sp"></div><button class="btn gray" data-act="bkBack" data-id="' + l.id + '">改时间</button></div>';
  } else {
    h += '<div class="result"><div class="ic">✓</div><h2>已预约</h2><p>' + bk.slot + ' · ' + c.name + '<br>' + D.agent.name + '会在约定时间带你看房，记得到场签到。</p></div><div style="padding:14px 12px"><button class="btn" data-go="#/home">回首页继续刷</button><div class="sp"></div><button class="btn line" data-go="#/me">在「我的」查看</button></div>';
  }
  pg.innerHTML = h;
};
function steps(names, cur) {
  var h = '<div class="steps">';
  names.forEach(function (n, i) { h += (i ? '<div class="ln ' + (cur > i ? 'on' : '') + '"></div>' : '') + '<div class="s ' + (cur >= i + 1 ? 'on' : '') + '">' + (cur > i + 1 ? '✓' : i + 1) + '</div>'; });
  h += '</div><div class="steplbl">' + names.map(function (n) { return '<span>' + n + '</span>'; }).join('') + '</div>';
  return h;
}

/* ---------- 发布房源 ---------- */
V.publish = function (r, pg) {
  var p = S.pub;
  setNav({ title: '发布房源' }); setTabs('publish', p.step !== 4 && false);
  if (S.role === 'buyer') {
    pg.innerHTML = '<div class="result"><div class="ic w">!</div><h2>发布仅对经纪人/业主开放</h2><p>请在「我的」里切换到「卖家」或「经纪人」视角。<br>业主入口 V1 是否开放见 ' + EXO('N12') + '</p></div><div style="padding:14px 12px"><button class="btn" data-act="role" data-v="seller">切换到卖家视角</button></div>';
    return;
  }
  var h = steps(['传照片', '确认识别', '确认价格'], p.step);
  if (p.step === 1) {
    h += '<div class="card pad"><div class="h2">① 拍几张照片或一小段视频</div><div class="thumbs">';
    for (var i = 0; i < p.media; i++) h += '<div class="thumb">' + cover(p.sample === 'A' ? 120 + i * 30 : 20 + i * 30) + '</div>';
    if (p.media < 3) h += '<button class="add" data-act="pmedia"><b>＋</b>添加（模拟）</button>';
    h += '</div><div class="muted" style="margin-top:8px">不需要手填，传完 AI 自动识别小区、户型、面积。</div></div>';
    h += '<div class="card pad"><div class="h2">演示用：选择一套示例房源</div>' +
      '<button class="opt ' + (p.sample === 'A' ? 'on' : '') + '" data-act="psample" data-v="A"><span class="rd"></span><span><b>示例房源 A：新房源</b><br><span class="muted">提交后直接上架，进入内容流</span></span></button>' +
      '<button class="opt ' + (p.sample === 'B' ? 'on' : '') + '" data-act="psample" data-v="B"><span class="rd"></span><span><b>示例房源 B：疑似重复</b><br><span class="muted">提交后进入核验，暂不进入内容流</span></span></button></div>' +
      '<div style="padding:0 12px"><button class="btn" ' + (p.media ? 'data-act="pnext"' : 'disabled') + '>' + (p.media ? '下一步' : '请先添加至少 1 张') + '</button></div>';
  } else if (p.step === 2) {
    var c = pubInfo();
    h += '<div class="card pad"><div class="h2">② 确认 AI 识别结果</div>';
    [['小区', c.cm], ['户型', c.type], ['面积', c.area], ['楼层/朝向', c.fl]].forEach(function (x) { h += '<div class="drow"><span style="color:var(--tx2)">' + x[0] + '</span><b>' + x[1] + '</b></div>'; });
    h += '<div class="muted" style="margin-top:8px">识别有误？点「不对」后用一句话告诉 AI，不用填表（演示中仅提示）。</div></div>' +
      '<div style="padding:0 12px;display:flex;gap:10px"><button class="btn gray" data-act="pwrong" style="flex:1">不对</button><button class="btn" data-act="pnext" style="flex:2">识别正确</button></div>';
  } else {
    var c2 = pubInfo();
    h += '<div class="card pad"><div class="h2">③ 确认挂牌价</div><div class="stepper"><button data-act="pprice" data-v="-1">−</button><b>' + p.price + '<small style="font-size:16px">万</small></b><button data-act="pprice" data-v="1">＋</button></div>' +
      '<div class="pref">' + priceRef({ c: c2.c }) + '<br><span class="muted">仅供参考，来自平台内真实成交，不含挂牌价、评估价。</span></div></div>' +
      '<div style="padding:0 12px"><button class="btn" data-act="psubmit">确认并提交发布</button></div><div class="muted" style="padding:10px 16px">提交后由系统规则自动判断是否上架，无需人工审核排队。</div>';
  }
  pg.innerHTML = h;
};
function pubInfo() {
  return S.pub.sample === 'A' ? { c: 'c2', cm: '锦绣花园', type: '3室2厅', area: '89㎡', fl: '8/11层 · 朝南', tag: ['3室2厅', '89㎡', '8/11层', '朝南'], hook: '新上三居，采光超好', hue: 120 }
    : { c: 'c1', cm: '悦澜湾', type: '3室2厅', area: '98㎡', fl: '12/18层 · 朝南', tag: ['3室2厅', '98㎡', '12/18层', '朝南'], hook: '南向三居', hue: 150 };
}
V.result = function (r, pg) {
  setNav({ title: '发布结果' }); setTabs('publish', true);
  var ok = r.arg !== 'review';
  if (ok) pg.innerHTML = steps(['传照片', '确认识别', '确认价格'], 4) + '<div class="result"><div class="ic">✓</div><h2>已上架</h2><p>已发布，即将出现在内容流，买家刷房时能看到。</p></div><div style="padding:14px 12px"><button class="btn" data-go="#/home">去看看</button><div class="sp"></div><button class="btn line" data-act="share">分享给微信好友</button></div>';
  else pg.innerHTML = '<div class="demo-bar">演示说明：这一分支比标准 3 步多一步补证，已记入风险清单。</div>' + steps(['传照片', '确认识别', '确认价格'], 4) + '<div class="result"><div class="ic w">!</div><h2>已提交核验</h2><p>这套房与平台已有房源信息高度相近，暂不对买家可见，也不会出现在内容流。<br>补充实勘水印照片或委托证明，由系统自动复核，通过后才会上架。</p></div><div style="padding:14px 12px"><button class="btn" data-go="#/evidence">去补证</button><div class="sp"></div><button class="btn line" data-go="#/home">先回首页</button></div>';
};
V.evidence = function (r, pg) {
  setNav({ title: '补充证明' }); setTabs('publish', true);
  var d = S.evDone;
  pg.innerHTML = d ? '<div class="result"><div class="ic">✓</div><h2>补证已提交</h2><p>系统正在自动复核。通过后才会成为有效房源并进入内容流；在此之前买家看不到。</p></div><div style="padding:14px 12px"><button class="btn" data-go="#/home">回首页</button></div>'
    : '<div class="card pad"><div class="h2">拍一张证明材料</div><div class="muted" style="margin-bottom:10px">例如实勘水印照片或委托证明。只用于核验，不对买家展示。</div><div class="thumbs"><button class="add" data-act="evadd"><b>＋</b>拍照（模拟）</button></div></div><div style="padding:0 12px"><button class="btn" data-act="evsub">提交补证</button></div>';
};

/* ---------- 工作台 / 抢单 ---------- */
function leadsAll() { return S.extraLeads.concat(D.leads); }
V.bench = function (r, pg) {
  setNav({ title: '工作台' }); setTabs('bench');
  if (S.role !== 'agent') { pg.innerHTML = '<div class="result"><div class="ic w">!</div><h2>请切换到经纪人视角</h2><p>抢单只对已核验经纪人开放。</p></div><div style="padding:14px 12px"><button class="btn" data-act="role" data-v="agent">切换为经纪人</button></div>'; return; }
  if (S.batchLeft == null) S.batchLeft = D.batchSecs;
  var h = '<div class="demo-bar">抢到后才开始计算独占窗口（示例 2 小时，' + EX('T04') + ' 未定）。本批剩余抢单时间规则未定。</div>';
  var pend = pendingList();
  h += '<div class="h2" style="margin:14px 14px 0">待确认需求（' + pend.length + '）</div>';
  if (!pend.length) h += '<div class="card pad muted">暂无待确认需求</div>';
  pend.forEach(function (g) {
    h += '<div class="card lead" data-go="#/lead/' + g.id + '"><div class="muted" style="margin-bottom:4px">来自买家对话 · 尚未进入需求池</div>' +
      '<div class="tags"><span class="tag g">' + budgetTag(g.budget) + '</span><span class="tag">' + g.area + '</span><span class="tag">' + g.type + '</span></div>' +
      '<div style="margin:2px 0 8px">' + g.line + '</div><button class="btn sm" data-go="#/lead/' + g.id + '">去确认</button></div>';
  });
  h += '<div class="h2" style="margin:14px 14px 0">今日待抢单</div>';
  var grabs = openLeads();
  if (!grabs.length) h += '<div class="card pad muted">确认需求并进入需求池后，匹配到的房源会出现在这里。</div>';
  grabs.forEach(function (g) {
    var got = S.grabbed[g.id];
    var time = got
      ? ('<div class="muted">独占窗口 ' + EX('T04') + '</div><div class="cd" data-cd="' + (got.secs || 7200) + '">' + fmt(got.secs || 7200) + '</div>')
      : ('<div class="muted">本批剩余抢单时间 ' + EX('N34') + '</div><div class="cd" data-cd="' + S.batchLeft + '">' + fmt(S.batchLeft) + '</div>');
    h += '<div class="card lead" data-go="#/lead/' + g.id + '"><div class="row"><div style="flex:1;padding-right:10px"><div style="font-weight:700">' + leadHeadline(g) + '</div><div style="margin:2px 0 6px;color:var(--tx2)">' + leadMatch(g) + '</div><div class="tags"><span class="tag g">' + budgetTag(g.budget) + '</span><span class="tag">' + g.area + '</span><span class="tag">' + g.type + '</span></div><div style="margin:2px 0 8px">' + g.line + '</div>' + time + '</div>' +
      '<button class="grabbtn" ' + (got ? 'disabled>已抢到' : 'data-act="grab" data-id="' + g.id + '">抢') + '</button></div><div class="muted" style="margin-top:6px">客户信息已隐藏，只显示预算、区域、户型。</div></div>';
  });
  h += '<div class="card pad row"><div><div class="h2" style="margin:0">今日素材包</div><div class="muted">3 条图文，已按你的房源生成</div></div><button class="btn sm" data-act="fwd">一键转发</button></div>';
  h += '<div class="card pad row" data-go="#/msg"><div><div class="h2" style="margin:0">消息（3）</div><div class="muted">AI 助理、李经理等</div></div><span class="muted">›</span></div>';
  pg.innerHTML = h;
  var tick = function () { document.querySelectorAll('[data-cd]').forEach(function (e) { var s = parseInt(e.getAttribute('data-cd'), 10) - 1; if (s < 0) s = 0; e.setAttribute('data-cd', s); e.textContent = fmt(s); }); };
  timeouts().push(setInterval(tick, 1000));
};
V.lead = function (r, pg) {
  var g = leadOf(r.arg), l = getL(g.lid), ch = leadDemand(g);
  if (S.role !== 'agent') { go('#/bench'); return; }
  setNav({ title: '线索详情' }); setTabs('bench', true);
  var ok = S.demandOk && S.demandOk[g.id];
  var got = S.grabbed[g.id];
  var h = '';
  if (ok) {
    h += '<div class="card pad"><div class="h2">' + leadHeadline(g) + '</div><div style="margin-bottom:4px">' + leadMatch(g) + '</div><div class="muted">' + g.line + ' · 已进入需求池并完成匹配</div></div>';
    if (got) h += '<div class="card pad"><div class="muted">独占窗口 ' + EX('T04') + '</div><div class="cd" data-cd="' + (got.secs || 7200) + '">' + fmt(got.secs || 7200) + '</div></div>';
    else h += '<div style="padding:0 12px 12px"><button class="btn" data-act="grab" data-id="' + g.id + '">一键抢单</button></div>';
  } else {
    setNav({ title: '待确认需求' });
    h += '<div class="card pad"><div class="h2">待确认需求</div><div class="muted">' + (g.line || '来自买家对话') + ' · 确认后才会进入需求池并匹配房源</div><div class="tags" style="margin-top:8px"><span class="tag g">' + budgetTag(g.budget) + '</span><span class="tag">' + g.area + '</span><span class="tag">' + g.type + '</span></div></div>';
  }
  h += demandCard(g.id, ch);
  pg.innerHTML = h;
  timeouts().push(setInterval(function () { document.querySelectorAll('[data-cd]').forEach(function (e) { var s = parseInt(e.getAttribute('data-cd'), 10) - 1; if (s < 0) s = 0; e.setAttribute('data-cd', s); e.textContent = fmt(s); }); }, 1000));
};
function fmt(s) { var a = Math.floor(s / 3600), b = Math.floor(s % 3600 / 60), c = s % 60; var z = function (n) { return (n < 10 ? '0' : '') + n; }; return z(a) + ':' + z(b) + ':' + z(c); }

/* ---------- 成交价锚 ---------- */
V.anchor = function (r, pg) {
  var cid = r.arg || 'c1', c = D.communities[cid], a = D.anchors[cid];
  setNav({ title: '小区成交价锚' }); setTabs('home', true);
  var h = '<div class="card pad"><div class="h2">选择小区</div>' + Object.keys(D.communities).map(function (k) { return '<button class="chip" style="margin:0 8px 8px 0;' + (k === cid ? 'background:var(--g);color:#fff' : '') + '" data-go="#/anchor/' + k + '">' + D.communities[k].name + '</button>'; }).join('') + '</div>';
  h += '<div class="card pad"><div class="row"><div class="h2" style="margin:0">' + c.name + ' · ' + c.area + '</div></div><div class="pref" style="margin-top:10px">📌 <b>只用平台内真实成交样本</b><br>不含挂牌价、评估价、经纪人口头报价。</div></div>';
  [['w3', '近 3 个月'], ['w6', '近 6 个月']].forEach(function (w) {
    var d = a[w[0]];
    h += '<div class="card pad"><div class="row"><b>' + w[1] + '</b>' + EXO('T10') + '</div>';
    if (!d) h += '<div style="padding:14px 0"><div style="font-size:20px;font-weight:700;color:var(--tx3)">样本不足</div><div class="muted">成交样本未达最小样本量 ' + EXO('T11') + '，不展示锚价区间，以免误导。' + (a.nSeen ? '（示例样本数 ' + a.nSeen + '）' : '') + '</div></div>';
    else {
      h += '<div class="row" style="margin-top:8px"><div><div class="muted">成交样本数 ' + EX('T11') + '</div><div style="font-size:24px;font-weight:700">' + d.n + ' 套</div></div><div style="text-align:right"><div class="muted">成交价区间 ' + EX('') + '</div><div style="font-size:24px;font-weight:700;color:var(--gd)">' + d.lo + '–' + d.hi + '万</div></div></div>';
      var l = D.listings.filter(function (x) { return x.c === cid; })[0];
      if (l) {
        var min = d.lo - 10, max = d.hi + 10, pos = function (v) { return Math.max(0, Math.min(100, (v - min) / (max - min) * 100)); };
        h += '<div class="bar"><div class="rg" style="left:' + pos(d.lo) + '%;width:' + (pos(d.hi) - pos(d.lo)) + '%"></div><div class="mk" style="left:' + pos(l.price) + '%"><em>当前挂牌 ' + l.price + '万</em></div></div><div class="muted">绿色为真实成交区间，橙色为该小区在售房源挂牌价位置（仅作展示，不参与计算）。</div>';
      }
    }
    h += '</div>';
  });
  h += '<div class="card pad muted">异常成交的剔除规则 ' + EXO('T12') + ' 未定；本页数值均为演示示例，不代表规则。锚的可信逻辑：来自真实成交，可与网签校验。</div>';
  pg.innerHTML = h;
};

/* ---------- 搜索 / 消息 / 我的 ---------- */
V.search = function (r, pg) {
  setNav({ title: '搜索' }); setTabs('home', true);
  pg.innerHTML = '<div class="card pad"><div class="row" style="gap:8px"><input id="sq" style="flex:1;height:40px;background:var(--bg);border-radius:8px;padding:0 12px" placeholder="例如：两居、预算别太高"><button class="btn sm" style="height:40px" data-act="search">搜索</button></div><div class="muted" style="margin-top:8px">没有筛选面板：说句人话，结果会直接重排内容流。</div></div><div style="padding:0 12px"><button class="btn line" data-act="chat" data-id="l1">让 Bot 帮你找</button></div>';
};
V.msg = function (r, pg) {
  setNav({ title: '消息', noBack: 1 }); setTabs('msg');
  pg.innerHTML = '<div style="margin-top:10px">' + D.msgs.map(function (m) {
    return '<div class="ml" ' + (m.to ? 'data-go="' + m.to + '"' : 'data-act="' + (m.who === 'human' ? 'human' : 'sys') + '"') + '><div class="ava">' + m.name.charAt(0) + '</div><div style="flex:1"><div class="t">' + m.name + '</div><div class="s">' + m.last + '</div></div></div>';
  }).join('') + '</div><div class="muted" style="padding:12px 16px">与真人聊天时，联系方式一律走「平台虚拟号转接」。</div>';
};
V.me = function (r, pg) {
  setNav({ title: '我的', noBack: 1 }); setTabs('me');
  var rl = { buyer: '买家', seller: '卖家', agent: '经纪人' };
  var h = '<div class="mehead"><div class="ava">我</div><div><div style="font-size:17px;font-weight:700">微信用户（游客）</div><div class="muted">当前视角：' + rl[S.role] + ' · 未获取手机号</div></div></div>';
  h += '<div class="seg">' + ['buyer', 'seller', 'agent'].map(function (k) { return '<button class="' + (S.role === k ? 'on' : '') + '" data-act="role" data-v="' + k + '">' + rl[k] + '</button>'; }).join('') + '</div>';
  var nb = S.bookings.length, nf = Object.keys(S.favs).filter(function (k) { return S.favs[k]; }).length, nw = Object.keys(S.wants).filter(function (k) { return S.wants[k]; }).length;
  h += '<div class="card menu"><div class="it" data-go="#/home">▦ 回首页刷房<span class="r">›</span></div><div class="it" data-act="sys">☆ 收藏 / 想看<span class="r">' + nf + ' 收藏 · ' + nw + ' 想看</span></div><div class="it" data-act="mybk">📅 我的预约<span class="r">' + nb + ' 条</span></div><div class="it" data-go="#/anchor/c1">📊 小区成交价锚<span class="r">›</span></div>';
  if (S.role === 'agent') h += '<div class="it" data-go="#/bench">⚡ 经纪人工作台<span class="r">抢单 ›</span></div><div class="it" data-go="#/publish">＋ 发布房源<span class="r">›</span></div><div class="it" data-go="#/onboard">🛡 入驻与保证金<span class="r">›</span></div>';
  if (S.role === 'seller') h += '<div class="it" data-go="#/publish">＋ 发布房源<span class="r">业主入口 ' + EXO('N12') + '</span></div>';
  h += '</div><div class="card pad muted"><b>关于示例值</b><br>本原型所有带橙色「示例」标签的数值只是帮助理解的演示值，规则参数仍待定（见 00-TBD编号表）。所有数据均为模拟，界面不显示任何真实电话号码。</div>';
  pg.innerHTML = h;
};
V.onboard = function (r, pg) {
  setNav({ title: '入驻与保证金' }); setTabs('me', true);
  pg.innerHTML = '<div class="card pad"><div class="h2">经纪人入驻核验</div><div class="drow"><span>实名 / 人脸 / 从业信息</span><b>自动核验</b></div><div class="drow"><span>保证金金额与扣罚表 ' + EXO('T14') + '</span><b>未定</b></div><div class="drow"><span>缴纳渠道 ' + EXO('N10') + '</span><b>第三方托管</b></div><div class="muted" style="margin-top:8px">保证金只走持牌机构的托管/存管，不进入平台自建资金池；失败只显示原因与重试。仅在核验时按需获取手机号，不展示。</div></div>';
};

/* ---------- 事件 ---------- */
$('phone').addEventListener('click', function (e) {
  var el = e.target.closest('[data-act],[data-go]'); if (!el) { if (e.target.id === 'sheet') closeSheet(); return; }
  var a = el.getAttribute('data-act'), id = el.getAttribute('data-id'), v = el.getAttribute('data-v');
  if (!a) { go(el.getAttribute('data-go')); return; }
  e.stopPropagation();
  var tg = function (m, msg) { m[id] = !m[id]; save(); render(); };
  switch (a) {
    case 'back': history.length > 1 ? history.back() : go('#/home'); break;
    case 'home': go('#/home'); break;
    case 'more': toast('更多功能（演示）'); break;
    case 'hint': S.hintClosed = true; render(); break;
    case 'like': tg(S.likes); break;
    case 'fav': S.favs[id] = !S.favs[id]; toast(S.favs[id] ? '已收藏' : '已取消收藏'); save(); render(); break;
    case 'want': S.wants[id] = !S.wants[id]; toast(S.wants[id] ? '已标记想看' : '已取消'); save(); render(); break;
    case 'chat': go('#/bot/' + id); break;
    case 'book': go('#/book/' + id); break;
    case 'say': say(id, v, true); render(); break;
    case 'send': doSend(id); break;
    case 'voice': toast('语音输入（演示）'); break;
    case 'human': toast('已转给经纪人，聊天记录会一起带上<br>联系方式：平台虚拟号转接'); break;
    case 'sys': toast('演示原型，暂未开放'); break;
    case 'confirmDemand': S.demandOk = S.demandOk || {}; S.demandOk[id] = true; toast('需求已确认，已进入需求池并完成匹配'); save(); render(); break;
    case 'slot': S.bk[id].slot = v; render(); break;
    case 'bkNext': S.bk[id].confirming = true; render(); break;
    case 'bkBack': S.bk[id].confirming = false; render(); break;
    case 'bkOk': S.bk[id].done = true; S.bk[id].confirming = false; S.bookings.push({ id: id, slot: S.bk[id].slot }); save(); render(); break;
    case 'mybk': toast(S.bookings.length ? S.bookings.map(function (b) { return getL(b.id).title + ' ' + b.slot; }).join('<br>') : '还没有预约'); break;
    case 'role': S.role = v; save(); toast('已切换为' + ({ buyer: '买家', seller: '卖家', agent: '经纪人' })[v] + '视角'); render(); break;
    case 'pmedia': S.pub.media++; render(); break;
    case 'psample': S.pub.sample = v; S.pub.price = v === 'A' ? 89 : 128; render(); break;
    case 'pnext': S.pub.step++; render(); break;
    case 'pwrong': toast('说一句话改一下就行（演示）'); break;
    case 'pprice': S.pub.price += parseInt(v, 10); render(); break;
    case 'psubmit': (function () {
      var i = pubInfo(), p = S.pub;
      if (p.sample === 'A') {
        S.published.unshift({ id: 'p' + (S.published.length + 1), c: i.c, title: i.type + ' · ' + i.area, price: p.price, hook: i.hook, tags: i.tag, hue: i.hue, likes: 0, fresh: 1 });
        S.pub = { media: 0, sample: 'A', price: 89, step: 1 }; go('#/result/live');
      } else { S.pub = { media: 0, sample: 'A', price: 89, step: 1 }; go('#/result/review'); }
      save();
    })(); break;
    case 'share': toast('已生成分享卡片（演示）'); break;
    case 'evadd': toast('已添加 1 张（模拟）'); break;
    case 'evsub': S.evDone = true; render(); break;
    case 'fwd': toast('素材包已转发（演示）'); break;
    case 'search': toast('已按「' + esc(noNum($('sq').value || '两居')) + '」重排内容流（演示）'); setTimeout(function () { go('#/home'); }, 700); break;
    case 'grab': e.stopPropagation(); S.grabbed[id] = { secs: 7200 }; save(); render(); sheet(
      '<div style="text-align:center"><div class="result" style="padding:6px"><div class="ic">✓</div><h2>抢单成功</h2></div></div>' +
      '<p style="line-height:1.7">已抢到这条线索，独占窗口 ' + EX('T04') + ' 示例 2 小时。客户信息已隐藏，只显示预算、区域、户型。</p>' +
      '<div class="pref" style="margin:10px 0"><b>窗口内需完成「有效动作」</b>（以下为示例，T27 未定）' + EX('T27') + '<br>· 回复客户<br>· 提交预约带看<br>· 发送房源推荐</div>' +
      '<div class="muted" style="margin-bottom:12px">分佣比例 ' + EX('T01') + ' 未定，成交后按规则走持牌支付分账。</div>' +
      '<button class="btn" data-act="closeSheet">知道了，继续抢</button>'); break;
    case 'closeSheet': closeSheet(); break;
  }
});

if (!location.hash) location.hash = '#/home';
render();
})();

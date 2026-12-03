// 全部为模拟数据。带「示例」标签的数值不是规则，仅供理解。
window.DATA = {
  brand: { name: '小城房联', mark: '联' },
  me: { name: '陈经理', shop: '陈经理的小店', mono: '陈', level: '信用等级 A' },
  communities: {
    c1: { name: '悦澜湾', area: '东城区' },
    c2: { name: '锦绣花园', area: '西城区' },
    c3: { name: '老街壹号', area: '老城区' },
    c4: { name: '滨河御府', area: '滨河新区' }
  },
  anchors: {
    c1: { w3: { n: 5, lo: 118, hi: 126 }, w6: { n: 9, lo: 112, hi: 127 } },
    c2: { w3: { n: 4, lo: 80, hi: 88 }, w6: { n: 8, lo: 78, hi: 90 } },
    c3: { w3: null, w6: null, nSeen: 2, lo: 160, hi: 166 },
    c4: { w3: null, w6: { n: 6, lo: 105, hi: 118 } }
  },
  // owner: me = 我（作为房源负责中介）；其余为同城其他中介
  listings: [
    { id: 'l1', c: 'c1', title: '3室2厅 · 98㎡', price: 128, hook: '南向三居，采光通透', tags: ['3室2厅', '98㎡', '12/18层', '朝南'], hue: 150, likes: 326, owner: '李经理', tier: 'pro', faq: { five: '资料登记为「满五唯一」', tax: '资料登记为满五唯一，税费负担相对较轻，具体金额以办理时税务部门核定为准，我这里不报具体数字。' } },
    { id: 'l2', c: 'c2', title: '2室1厅 · 76㎡', price: 89, hook: '电梯两居，首付压力小', tags: ['2室1厅', '76㎡', '6/11层', '南北通透'], hue: 205, likes: 188, owner: 'me', tier: 'photo', faq: { five: '资料登记为「满五不唯一」', tax: '资料登记为满五不唯一，税费口径与满五唯一不同，具体金额以办理时税务部门核定为准。' } },
    { id: 'l3', c: 'c3', title: '4室2厅 · 142㎡', price: 168, hook: '低楼层大四居，随时可看', tags: ['4室2厅', '142㎡', '3/6层', '朝南'], hue: 28, likes: 97, owner: '周经理', tier: 'photo', faq: { five: '资料登记为「满二不满五」', tax: '资料登记为满二不满五，税费口径以办理时税务部门核定为准，我这里不报具体数字。' } },
    { id: 'l4', c: 'c4', title: '3室2厅 · 105㎡', price: 116, hook: '江景阳台，傍晚特别美', tags: ['3室2厅', '105㎡', '20/26层', '东南'], hue: 262, likes: 241, owner: 'me', tier: 'ai', faq: { five: '资料登记为「满五唯一」', tax: '资料登记为满五唯一，税费负担相对较轻，具体金额以办理时税务部门核定为准。' } }
  ],
  deals: [
    { id: 'd1', c: 'c1', text: '3室2厅 · 成交 121万', when: '昨天' },
    { id: 'd2', c: 'c2', text: '2室1厅 · 成交 84万', when: '3 天前' }
  ],
  slots: [
    { day: '今天', times: [{ t: '19:00' }, { t: '20:00', full: true }] },
    { day: '明天', times: [{ t: '10:00' }, { t: '15:30' }, { t: '17:00' }] },
    { day: '周六', times: [{ t: '09:30' }, { t: '14:00', full: true }, { t: '16:00' }] }
  ],
  shootSlots: ['明天 上午', '明天 下午', '周六 上午', '周六 下午'],
  packs: [
    { id: 'pano', name: '全景', desc: '房间全景，可在客户版页面里转着看', price: 280 },
    { id: 'video', name: '实拍视频', desc: '实拍短视频，适合朋友圈转发', price: 220 },
    { id: 'full', name: '全景 + 实拍视频', desc: '付费档完整套餐，内容更专业', price: 450 }
  ],
  // 已入池的需求（我作为客户方中介），仅匿名标签
  seedDemands: [
    { id: 'dm0', budget: '150–180万档', area: '老城区', type: '四居', flex: '只看这个片区', time: '三个月内' }
  ],
  seedShoot: { id: 's0', lid: 'l3', pack: 'full', slot: '周六 上午', st: 0, by: '周经理' },
  batchSecs: 2400,
  msgs: [
    { id: 'm1', name: 'Bot · 房源值班员', last: '悦澜湾的咨询，我已代李经理答复', to: '#/bot/l1' },
    { id: 'm2', name: 'Bot · 需求翻译官', last: '说说你客户的需求，我来整理', to: '#/demand' },
    { id: 'm3', name: '拍摄订单通知', last: '你的拍摄单有新进展', to: '#/orders' },
    { id: 'm4', name: '服务通知', last: '锦绣花园有 2 位中介想对接', to: '#/bench' }
  ]
};

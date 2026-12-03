// 全部为模拟数据。带「示例」标签的数值不是规则，仅供理解（参数编号见 model/00-TBD编号表.md）。
window.DATA = {
  communities: {
    c1: { name: '悦澜湾', area: '东城区' },
    c2: { name: '锦绣花园', area: '西城区' },
    c3: { name: '老街壹号', area: '老城区' },
    c4: { name: '滨河御府', area: '滨河新区' }
  },
  // 价格锚：只来自平台内真实成交；null 表示样本不足
  anchors: {
    c1: { w3: { n: 5, lo: 118, hi: 126 }, w6: { n: 9, lo: 112, hi: 127 } },
    c2: { w3: { n: 4, lo: 80, hi: 88 }, w6: { n: 8, lo: 78, hi: 90 } },
    c3: { w3: null, w6: null, nSeen: 2 },
    c4: { w3: null, w6: { n: 6, lo: 105, hi: 118 } }
  },
  listings: [
    { id: 'l1', c: 'c1', title: '3室2厅 · 98㎡', price: 128, hook: '南向三居，采光通透', tags: ['3室2厅', '98㎡', '12/18层', '朝南'], hue: 150, likes: 326 },
    { id: 'l2', c: 'c2', title: '2室1厅 · 76㎡', price: 89, hook: '电梯两居，首付压力小', tags: ['2室1厅', '76㎡', '6/11层', '南北通透'], hue: 205, likes: 188 },
    { id: 'l3', c: 'c3', title: '4室2厅 · 142㎡', price: 168, hook: '低楼层大四居，随时可看', tags: ['4室2厅', '142㎡', '3/6层', '朝南'], hue: 28, likes: 97 },
    { id: 'l4', c: 'c4', title: '3室2厅 · 105㎡', price: 116, hook: '江景阳台，傍晚特别美', tags: ['3室2厅', '105㎡', '20/26层', '东南'], hue: 262, likes: 241 }
  ],
  deals: [
    { id: 'd1', c: 'c1', text: '3室2厅 · 成交 121万', when: '昨天', sample: true },
    { id: 'd2', c: 'c2', text: '2室1厅 · 成交 84万', when: '3 天前', sample: true }
  ],
  agent: { name: '李经理', level: '信用等级 A', shop: '悦居门店（示例）' },
  slots: [
    { day: '今天', times: [{ t: '19:00' }, { t: '20:00', full: true }] },
    { day: '明天', times: [{ t: '10:00' }, { t: '15:30' }, { t: '17:00' }] },
    { day: '周六', times: [{ t: '09:30' }, { t: '14:00', full: true }, { t: '16:00' }] }
  ],
  batchSecs: 2400,
  leads: [
    { id: 'g1', lid: 'l1', demands: 1, budget: '110–130万档', area: '东城区', type: '三居', line: '刚上架且贴合你的客户' },
    { id: 'g2', lid: 'l2', demands: 1, budget: '80–100万档', area: '西城区', type: '两居', line: '近期活跃，已看过 2 套同类房源' },
    { id: 'g3', lid: 'l3', demands: 1, budget: '150万以上档', area: '老城区', type: '四居', line: '四居需求明确' }
  ],
  msgs: [
    { id: 'm1', name: 'AI 助理', last: '想先了解下你的预算？', who: 'bot', to: '#/bot/l1' },
    { id: 'm2', name: '李经理（经纪人）', last: '周六下午有空，可以带您看房', who: 'human' },
    { id: 'm3', name: '服务通知', last: '你想看的「锦绣花园」有新动态', who: 'sys' }
  ]
};

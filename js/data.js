/* ===== 海克斯点名 - 卡牌与事件数据库 ===== */

const HEXTECH = {

  // ===== 卡牌类型 =====
  TIERS: {
    silver: { label: '银色', emoji: '🥈', color: '#a8b8c8' },
    gold: { label: '金色', emoji: '🥇', color: '#f0c040' },
    legendary: { label: '彩色', emoji: '💎', color: '#e060e0' }
  },

  // ===== 卡牌库 =====
  cards: {
    silver: [
      { id: 's1',  name: '场外求助', icon: '📖', desc: '可以向同桌求助一次' },
      { id: 's2',  name: '半页书', icon: '📄', desc: '可以看半页书回答' },
      { id: 's3',  name: '慢动作', icon: '🐢', desc: '老师会慢速重复问题' },
      { id: 's4',  name: '提示卡', icon: '💡', desc: '老师给你一个小提示' },
      { id: 's5',  name: '方言回答', icon: '🗣️', desc: '用方言回答问题' },
      { id: 's6',  name: '声控答题', icon: '🔊', desc: '必须大声喊出答案' },
      { id: 's7',  name: '选择题', icon: '🔘', desc: '老师给你三个选项选' },
      { id: 's8',  name: '倒数计时', icon: '⏱️', desc: '10秒内回答即可' },
      { id: 's9',  name: '附加分', icon: '➕', desc: '答对额外+1分' },
      { id: 's10', name: '保险', icon: '🛡️', desc: '答错不扣分（若开启扣分）' },
      { id: 's11', name: '换一题', icon: '🔄', desc: '可以换一道题回答' },
      { id: 's12', name: '点赞', icon: '👍', desc: '答对全班鼓掌三秒' },
    ],
    gold: [
      { id: 'g1',  name: '双倍奖励', icon: '2️⃣', desc: '答对积分×2' },
      { id: 'g2',  name: '全班加分', icon: '👥', desc: '答对全班+1分' },
      { id: 'g3',  name: '指定他人', icon: '👉', desc: '答对可指定一人也加分' },
      { id: 'g4',  name: '模仿秀', icon: '🎭', desc: '模仿一个名人/角色回答' },
      { id: 'g5',  name: '说唱答题', icon: '🎤', desc: '用说唱方式回答' },
      { id: 'g6',  name: '反向点名', icon: '↩️', desc: '答对后由你点下一个' },
      { id: 'g7',  name: '幸运骰子', icon: '🎲', desc: '答对后掷骰子，点数=额外加分' },
      { id: 'g8',  name: '老师模仿', icon: '👨‍🏫', desc: '模仿老师的语气回答' },
      { id: 'g9',  name: '英语时间', icon: '🇬🇧', desc: '必须用英语回答' },
      { id: 'g10', name: '灵魂画手', icon: '🎨', desc: '用画画表达答案' },
      { id: 'g11', name: '知识转移', icon: '🧠', desc: '答对可以将1分转给其他同学' },
      { id: 'g12', name: '时间暂停', icon: '⏸️', desc: '有30秒思考时间，无人打扰' },
    ],
    legendary: [
      { id: 'l1',  name: '三倍传奇', icon: '3️⃣', desc: '答对积分×3' },
      { id: 'l2',  name: '全班风暴', icon: '🌪️', desc: '答对全班+2分，答错全班-1分' },
      { id: 'l3',  name: '免答金牌', icon: '🏅', desc: '可以不回答仍然拿基础分' },
      { id: 'l4',  name: '角色扮演', icon: '🎪', desc: '全班投票决定你用哪种方式回答' },
      { id: 'l5',  name: '反转乾坤', icon: '🔀', desc: '答对/答错效果互换' },
      { id: 'l6',  name: '全班陪葬', icon: '💀', desc: '答错全班和你一起扣1分' },
      { id: 'l7',  name: '老师挑战', icon: '⚡', desc: '答对老师表演一个才艺' },
      { id: 'l8',  name: '积分翻倍', icon: '💫', desc: '本次点名所有积分变动翻倍' },
      { id: 'l9',  name: '连坐', icon: '🔗', desc: '答错连累前后桌各扣1分' },
      { id: 'l10', name: '天选之人', icon: '🌟', desc: '直接+3分，不用回答问题' },
      { id: 'l11', name: '群体免疫', icon: '🛡️', desc: '本次点名无人扣分' },
      { id: 'l12', name: '最终答案', icon: '🏆', desc: '答对额外+5分，答错额外-2分' },
    ]
  },

  // ===== 随机机遇库 =====
  events: [
    { id: 'e1',  text: '🌈 全场好运！全班每人 +1 分', type: 'positive', effect: 'all_add_1' },
    { id: 'e2',  text: '🌧️ 阴云密布… 全班每人 -1 分', type: 'negative', effect: 'all_sub_1' },
    { id: 'e3',  text: '🎯 双倍时刻！本轮积分 ×2', type: 'positive', effect: 'double_points' },
    { id: 'e4',  text: '🔇 沉默诅咒！卡牌效果失效', type: 'negative', effect: 'silence_cards' },
    { id: 'e5',  text: '🤝 互帮互助！被点名者可指定一人共同答题', type: 'neutral', effect: 'buddy_system' },
    { id: 'e6',  text: '🔄 风水轮流转！答对答错效果互换', type: 'neutral', effect: 'swap_result' },
    { id: 'e7',  text: '🎉 幸运之星！被点名者直接 +2 分', type: 'positive', effect: 'target_add_2' },
    { id: 'e8',  text: '💥 雷击！被点名者答错扣双倍', type: 'negative', effect: 'double_penalty' },
    { id: 'e9',  text: '👑 国王的恩赐！积分最高的同学给最低的同学 +1 分', type: 'positive', effect: 'king_gift' },
    { id: 'e10', text: '🌀 混沌风暴！随机交换两名同学的积分', type: 'neutral', effect: 'swap_points' },
  ],

  // ===== 默认设置 =====
  defaultSettings: {
    correctPoints: 1,
    wrongPoints: 0,
    enableDeduction: false,
    eventChance: 0.1
  },

  // ===== 卡牌默认启用状态 =====
  getDefaultCardEnabled(cardId) {
    // 默认全部启用
    return true;
  },

  getDefaultEventEnabled(eventId) {
    // 默认全部启用
    return true;
  },

  // ===== 图标映射（卡牌图标用 emoji） =====
  // 直接使用 emoji 作为图标，不依赖外部图片
  // icon 字段存储 emoji 字符
};

// ===== 工具：从数组中随机取一项 =====
function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

// ===== 工具：随机取 N 项（不重复） =====
function pickRandomN(arr, n) {
  const shuffled = [...arr].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, n);
}

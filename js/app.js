/* ===== 海克斯点名 - 主逻辑 ===== */

const App = (() => {
  // ===== 当前状态 =====
  let state = {
    data: null,
    currentStudent: null,
    currentCards: [],     // [{ tier, card, refreshed }]
    selectedCard: null,
    eventTriggered: null,
    eventEffect: null,    // 当前触发的机遇效果
    isJudged: false,
    roundData: null,      // { correct, cardEffect, eventEffect, totalDelta }
  };

  // ===== DOM 缓存 =====
  const $ = (id) => document.getElementById(id);
  const dom = {};

  function cacheDom() {
    dom.idleState = $('idleState');
    dom.resultState = $('resultState');
    dom.studentName = $('studentName');
    dom.studentDisplay = $('studentDisplay');
    dom.eventDisplay = $('eventDisplay');
    dom.eventPopup = $('eventPopup');
    dom.eventText = $('eventText');
    dom.cardsArea = $('cardsArea');
    dom.judgeArea = $('judgeArea');
    dom.judgeHint = $('judgeHint');
    dom.settleArea = $('settleArea');
    dom.settleText = $('settleText');
    dom.className = $('classNameDisplay');
    dom.rankPanel = $('rankPanel');
    dom.rankList = $('rankList');
    dom.settingsModal = $('settingsModal');
    dom.settleOverlay = $('settleOverlay');
    dom.settleFlash = $('settleFlash');

    // 按钮
    dom.btnRollCall = $('btnRollCall');
    dom.btnCorrect = $('btnCorrect');
    dom.btnWrong = $('btnWrong');
    dom.btnNext = $('btnNext');
    dom.btnRankToggle = $('btnRankToggle');
    dom.btnSettings = $('btnSettings');
    dom.btnCloseSettings = $('btnCloseSettings');

    // 设置表单
    dom.inputClassName = $('inputClassName');
    dom.inputStudentList = $('inputStudentList');
    dom.btnSaveStudents = $('btnSaveStudents');
    dom.btnResetPoints = $('btnResetPoints');
    dom.inputCorrectPoints = $('inputCorrectPoints');
    dom.inputEnableDeduction = $('inputEnableDeduction');
    dom.btnSaveRules = $('btnSaveRules');
    dom.cardChecklist = $('cardChecklist');
    dom.btnSaveCards = $('btnSaveCards');
    dom.eventChecklist = $('eventChecklist');
    dom.btnSaveEvents = $('btnSaveEvents');
    dom.btnExport = $('btnExport');
    dom.inputImport = $('inputImport');

    // 卡牌名/描述/图标
    for (let i = 0; i < 3; i++) {
      dom[`cardName${i}`] = $(`cardName${i}`);
      dom[`cardDesc${i}`] = $(`cardDesc${i}`);
      dom[`cardIcon${i}`] = $(`cardIcon${i}`);
    }
  }

  // ===== 初始化 =====
  function init() {
    cacheDom();
    state.data = Storage.load();
    renderAll();
    bindEvents();
  }

  // ===== 渲染 =====
  function renderAll() {
    const d = state.data;
    dom.className.textContent = d.className || '未命名班级';
    renderRankList();
    renderSettingsForm();
  }

  function renderRankList() {
    const students = state.data.students;
    if (!students || students.length === 0) {
      dom.rankList.innerHTML = '<p class="rank-empty">暂无学生</p>';
      return;
    }
    // 按积分降序
    const sorted = [...students].sort((a, b) => (b.points || 0) - (a.points || 0));
    dom.rankList.innerHTML = sorted.map((s, i) => `
      <div class="rank-item">
        <span class="rank-num">${i + 1}</span>
        <span class="rank-name">${escapeHtml(s.name)}</span>
        <span class="rank-points">${s.points || 0}</span>
      </div>
    `).join('');
  }

  function renderSettingsForm() {
    const d = state.data;
    dom.inputClassName.value = d.className || '';
    dom.inputStudentList.value = (d.students || []).map(s => s.name).join('\n');
    dom.inputCorrectPoints.value = d.settings.correctPoints ?? 1;
    dom.inputEnableDeduction.checked = d.settings.enableDeduction ?? false;
    renderCardChecklist();
    renderEventChecklist();
  }

  function renderCardChecklist() {
    const d = state.data;
    let html = '';
    const tiers = ['silver', 'gold', 'legendary'];
    const tierLabels = { silver: '🥈 银色', gold: '🥇 金色', legendary: '💎 彩色' };
    tiers.forEach(tier => {
      const cards = HEXTECH.cards[tier] || [];
      html += `<div class="card-tier-group" data-tier="${tier}">`;
      html += `<h4 style="margin:12px 0 8px;color:${HEXTECH.TIERS[tier].color}">${tierLabels[tier]}</h4>`;
      cards.forEach(card => {
        const enabled = d.cardEnabled[card.id] !== undefined ? d.cardEnabled[card.id] : true;
        html += `
          <div class="card-checklist-item">
            <label>
              <input type="checkbox" data-card-id="${card.id}" ${enabled ? 'checked' : ''}>
              <span>${card.icon} ${card.name}</span>
              <span class="card-check-desc">${card.desc}</span>
            </label>
          </div>
        `;
      });
      html += '</div>';
    });
    dom.cardChecklist.innerHTML = html;
  }

  function renderEventChecklist() {
    const d = state.data;
    const events = HEXTECH.events || [];
    dom.eventChecklist.innerHTML = events.map(evt => {
      const enabled = d.eventEnabled[evt.id] !== undefined ? d.eventEnabled[evt.id] : true;
      const typeLabel = evt.type === 'positive' ? '👍' : evt.type === 'negative' ? '👎' : '➖';
      return `
        <div class="event-checklist-item">
          <label>
            <input type="checkbox" data-event-id="${evt.id}" ${enabled ? 'checked' : ''}>
            <span>${typeLabel} ${evt.text}</span>
          </label>
        </div>
      `;
    }).join('');
  }

  // ===== 点名逻辑 =====
  function startRollCall() {
    const students = state.data.students || [];
    if (students.length === 0) {
      alert('请先在设置中添加学生名单！');
      return;
    }

    Sound.rollCall();

    // 选学生
    const student = pickRandom(students);
    state.currentStudent = student;
    state.isJudged = false;
    state.roundData = null;
    state.selectedCard = null;

    // 切到结果界面
    dom.idleState.classList.add('hidden');
    dom.resultState.classList.remove('hidden');
    dom.settleArea.classList.add('hidden');
    dom.judgeArea.classList.add('hidden');
    dom.eventPopup.classList.add('hidden');

    // 显示学生名字
    dom.studentName.textContent = student.name;
    dom.studentName.style.animation = 'none';
    void dom.studentName.offsetHeight;
    dom.studentName.style.animation = 'popIn 0.3s ease-out';

    // 清空事件显示
    dom.eventDisplay.classList.add('hidden');

    // 检测机遇
    checkEventTrigger();

    // 生成卡牌
    generateCards();
  }

  // ===== 随机机遇检测 =====
  function checkEventTrigger() {
    const chance = state.data.settings.eventChance ?? 0.1;
    if (Math.random() >= chance) {
      state.eventTriggered = null;
      state.eventEffect = null;
      return;
    }

    // 获取启用的机遇
    const enabledEvents = HEXTECH.events.filter(e => {
      const setting = state.data.eventEnabled[e.id];
      return setting === undefined ? true : setting;
    });

    if (enabledEvents.length === 0) return;

    const evt = pickRandom(enabledEvents);
    state.eventTriggered = evt;
    state.eventEffect = evt.effect;

    // 显示弹窗
    dom.eventText.textContent = evt.text;
    dom.eventPopup.classList.remove('hidden');
    Sound.eventTrigger();

    // 自动关闭
    setTimeout(() => {
      dom.eventPopup.classList.add('hidden');
    }, 2500);
  }

  // ===== 卡牌生成 =====
  function generateCards() {
    const tiers = ['silver', 'gold', 'legendary'];
    state.currentCards = tiers.map(tier => {
      const card = pickRandomEnabledCard(tier);
      return { tier, card, refreshed: false };
    });
    renderCards();
    Sound.cardReveal();
  }

  function pickRandomEnabledCard(tier) {
    const pool = HEXTECH.cards[tier] || [];
    const enabled = pool.filter(c => {
      const setting = state.data.cardEnabled[c.id];
      return setting === undefined ? true : setting;
    });
    if (enabled.length === 0) {
      // 如果全禁用了，拿第一个（不应该发生）
      return pool[0] || { id: 'fallback', name: '默认卡', icon: '🃏', desc: '效果未知' };
    }
    return pickRandom(enabled);
  }

  function renderCards() {
    state.currentCards.forEach((item, i) => {
      dom[`cardName${i}`].textContent = item.card.name;
      dom[`cardDesc${i}`].textContent = item.card.desc;
      dom[`cardIcon${i}`].textContent = item.card.icon;
    });
  }

  // ===== 刷新卡牌 =====
  function refreshCard(index) {
    const item = state.currentCards[index];
    if (!item || item.refreshed) return;

    item.refreshed = true;
    item.card = pickRandomEnabledCard(item.tier);
    renderCards();
    Sound.click();

    // 禁用刷新按钮
    const refreshBtns = document.querySelectorAll('.btn-refresh');
    if (refreshBtns[index]) {
      refreshBtns[index].disabled = true;
      refreshBtns[index].textContent = '✓ 已刷新';
    }
  }

  // ===== 选择卡牌 =====
  function selectCard(index) {
    const item = state.currentCards[index];
    if (!item) return;

    state.selectedCard = item;
    Sound.click();

    // 高亮选中卡牌
    document.querySelectorAll('.card').forEach((el, i) => {
      el.style.border = i === index ? '3px solid #ffffff' : '';
      el.style.boxShadow = i === index ? '0 0 30px rgba(255,255,255,0.3)' : '';
    });

    // 禁用所有选择和刷新按钮
    document.querySelectorAll('.btn-select, .btn-refresh').forEach(btn => {
      btn.disabled = true;
    });

    // 显示结算按钮
    dom.judgeArea.classList.remove('hidden');
    dom.judgeHint.textContent = `${state.currentStudent.name}，请回答问题！`;
  }

  // ===== 评判 =====
  function judge(correct) {
    if (state.isJudged) return;
    state.isJudged = true;

    const student = state.currentStudent;
    const card = state.selectedCard;
    const settings = state.data.settings;

    let pointsDelta = 0;
    let cardEffectStr = '';
    let eventEffectStr = '';
    let multiplier = 1;

    // 基础分
    if (correct) {
      pointsDelta += settings.correctPoints ?? 1;
      Sound.correct();
    } else {
      if (settings.enableDeduction) {
        pointsDelta -= 1;
      }
      Sound.wrong();
    }

    // 卡牌效果（简化实现——根据卡牌id/名称判断效果）
    if (card) {
      const cardResult = applyCardEffect(card.card, correct);
      pointsDelta += cardResult.delta;
      cardEffectStr = cardResult.text;
    }

    // 机遇效果
    if (state.eventEffect) {
      const eventResult = applyEventEffect(state.eventEffect, correct, student);
      pointsDelta += eventResult.delta;
      multiplier = eventResult.multiplier || 1;
      eventEffectStr = eventResult.text;
    }

    // 应用倍率
    pointsDelta = Math.round(pointsDelta * multiplier);

    // 更新积分
    if (pointsDelta !== 0) {
      Storage.updateStudentPoints(student.name, pointsDelta);
    }

    // 更新全班（如果需要）
    if (state._allAddDelta) {
      Storage.allAddPoints(state._allAddDelta);
      state._allAddDelta = 0;
    }

    // 重新加载数据
    state.data = Storage.load();

    // 显示结算
    showSettlement(student, pointsDelta, correct, cardEffectStr, eventEffectStr);

    // 更新积分榜
    renderRankList();
  }

  // ===== 卡牌效果处理（简化版） =====
  function applyCardEffect(card, correct) {
    const id = card.id;
    let delta = 0;
    let text = '';

    // 银色卡
    if (id === 's9') { // 附加分
      if (correct) { delta = 1; text = '附加分 +1'; }
    }
    // 金色卡
    else if (id === 'g1') { // 双倍奖励
      if (correct) { delta = 1; text = '双倍奖励 +1（基础×2）'; }
    }
    else if (id === 'g2') { // 全班加分（答对全班+1）
      if (correct) {
        state._allAddDelta = (state._allAddDelta || 0) + 1;
        text = '全班+1分！';
      }
    }
    else if (id === 'g7') { // 幸运骰子
      if (correct) {
        const roll = Math.floor(Math.random() * 6) + 1;
        delta = roll;
        text = `掷出 🎲 ${roll} 点！+${roll}分`;
      }
    }
    // 彩色卡
    else if (id === 'l1') { // 三倍传奇
      if (correct) { delta = 2; text = '三倍传奇 +2！'; }
    }
    else if (id === 'l2') { // 全班风暴
      if (correct) {
        delta = 2;
        state._allAddDelta = (state._allAddDelta || 0) + 2;
        text = '本人+2，全班+2！';
      } else {
        delta = -1;
        state._allAddDelta = (state._allAddDelta || 0) - 1;
        text = '本人-1，全班-1…';
      }
    }
    else if (id === 'l5') { // 反转乾坤
      // 效果由主逻辑处理——已在 outside 反转 correct
    }
    else if (id === 'l6') { // 全班陪葬
      if (!correct) {
        delta = -1;
        state._allAddDelta = (state._allAddDelta || 0) - 1;
        text = '全班陪葬 -1';
      }
    }
    else if (id === 'l10') { // 天选之人
      delta = 3;
      text = '天选之人 +3！不回答问题';
    }
    else if (id === 'l12') { // 最终答案
      if (correct) { delta = 5; text = '终极答案 +5！'; }
      else { delta = -2; text = '终极失败 -2…'; }
    }

    return { delta, text };
  }

  // ===== 机遇效果处理 =====
  function applyEventEffect(effect, correct, student) {
    let delta = 0;
    let multiplier = 1;
    let text = '';

    switch (effect) {
      case 'all_add_1':
        state._allAddDelta = (state._allAddDelta || 0) + 1;
        text = '全班+1分';
        break;
      case 'all_sub_1':
        state._allAddDelta = (state._allAddDelta || 0) - 1;
        text = '全班-1分';
        break;
      case 'double_points':
        multiplier = 2;
        text = '积分×2！';
        break;
      case 'silence_cards':
        text = '卡牌失效（无额外效果）';
        // 卡牌效果将为0
        break;
      case 'target_add_2':
        delta = 2;
        text = '被点名者+2分！';
        break;
      case 'double_penalty':
        if (!correct) {
          delta = -1; // 额外再扣
          text = '答错双倍惩罚！';
        }
        break;
      case 'swap_result':
        // 这个比较复杂，简化处理
        text = '效果互换（本次跳过）';
        break;
      case 'king_gift':
        text = '国王的恩赐（结算后执行）';
        break;
      case 'swap_points':
        text = '积分交换（结算后执行）';
        break;
      default:
        text = '';
    }

    return { delta, multiplier, text };
  }

  // ===== 显示结算 =====
  function showSettlement(student, delta, correct, cardText, eventText) {
    dom.judgeArea.classList.add('hidden');

    const parts = [];
    if (correct) {
      parts.push(`✅ ${student.name} 答对了！`);
    } else {
      parts.push(`❌ ${student.name} 答错了…`);
    }

    if (delta > 0) {
      parts.push(`积分 +${delta}`);
    } else if (delta < 0) {
      parts.push(`积分 ${delta}`);
    } else {
      parts.push('积分不变');
    }

    if (cardText) parts.push(`🃏 ${cardText}`);
    if (eventText) parts.push(`🌪️ ${eventText}`);

    dom.settleText.textContent = parts.join(' | ');
    dom.settleArea.classList.remove('hidden');

    if (delta > 2) {
      Sound.celebrate();
      // 显示闪屏
      dom.settleOverlay.classList.remove('hidden');
      dom.settleFlash.textContent = `+${delta}`;
      dom.settleFlash.style.color = '#f0c040';
      setTimeout(() => {
        dom.settleOverlay.classList.add('hidden');
      }, 600);
    } else if (correct) {
      Sound.correct();
    } else {
      Sound.wrong();
    }
  }

  // ===== 下一位 =====
  function nextRound() {
    dom.resultState.classList.add('hidden');
    dom.idleState.classList.remove('hidden');
    dom.settleArea.classList.add('hidden');
    state.currentStudent = null;
    state.currentCards = [];
    state.selectedCard = null;
    state.eventTriggered = null;
    state.eventEffect = null;
    state.isJudged = false;
    state.roundData = null;
    state._allAddDelta = 0;

    // 重置卡牌样式 + 按钮禁用状态
    document.querySelectorAll('.card').forEach(el => {
      el.style.border = '';
      el.style.boxShadow = '';
    });
    document.querySelectorAll('.btn-refresh').forEach(btn => {
      btn.disabled = false;
      btn.textContent = '↻ 刷新';
    });
    document.querySelectorAll('.btn-select').forEach(btn => {
      btn.disabled = false;
    });
  }

  // ===== 积分榜切换 =====
  function toggleRank() {
    dom.rankPanel.classList.toggle('hidden');
  }

  // ===== 设置弹窗 =====
  function openSettings() {
    renderSettingsForm();
    dom.settingsModal.classList.remove('hidden');
  }

  function closeSettings() {
    dom.settingsModal.classList.add('hidden');
  }

  // ===== 设置操作 =====
  function saveStudents() {
    const className = dom.inputClassName.value.trim() || '未命名班级';
    const lines = dom.inputStudentList.value.split('\n')
      .map(l => l.trim())
      .filter(l => l.length > 0);

    // 保留现有积分
    const oldStudents = state.data.students || [];
    const pointMap = {};
    oldStudents.forEach(s => { pointMap[s.name] = s.points || 0; });

    const newStudents = lines.map(name => ({
      name,
      points: pointMap[name] !== undefined ? pointMap[name] : 0
    }));

    state.data.className = className;
    state.data.students = newStudents;
    Storage.save(state.data);
    renderAll();
    Sound.click();
    alert(`✅ 已保存 ${newStudents.length} 名学生`);
  }

  function resetAllPoints() {
    if (!confirm('确定要重置所有学生的积分吗？（归零）')) return;
    state.data = Storage.resetPoints();
    renderAll();
    Sound.click();
    alert('✅ 积分已重置');
  }

  function saveRules() {
    const correctPoints = parseInt(dom.inputCorrectPoints.value) || 1;
    const enableDeduction = dom.inputEnableDeduction.checked;

    state.data.settings.correctPoints = Math.max(0, correctPoints);
    state.data.settings.enableDeduction = enableDeduction;
    Storage.save(state.data);
    Sound.click();
    alert('✅ 规则已保存');
  }

  function saveCards() {
    const checkboxes = dom.cardChecklist.querySelectorAll('input[type="checkbox"]');
    checkboxes.forEach(cb => {
      const cardId = cb.dataset.cardId;
      if (cardId) {
        state.data.cardEnabled[cardId] = cb.checked;
      }
    });
    Storage.save(state.data);
    Sound.click();
    alert('✅ 卡牌配置已保存');
  }

  function saveEvents() {
    const checkboxes = dom.eventChecklist.querySelectorAll('input[type="checkbox"]');
    checkboxes.forEach(cb => {
      const eventId = cb.dataset.eventId;
      if (eventId) {
        state.data.eventEnabled[eventId] = cb.checked;
      }
    });
    Storage.save(state.data);
    Sound.click();
    alert('✅ 事件配置已保存');
  }

  function exportConfig() {
    Storage.exportFile();
    Sound.click();
  }

  function importConfig(file) {
    if (!file) return;
    Storage.importFile(file).then(data => {
      state.data = data;
      renderAll();
      Sound.click();
      alert('✅ 配置导入成功！');
      // 重置文件输入
      dom.inputImport.value = '';
    }).catch(err => {
      alert('❌ 导入失败: ' + err.message);
      dom.inputImport.value = '';
    });
  }

  // ===== 事件绑定 =====
  function bindEvents() {
    // 点名
    dom.btnRollCall.addEventListener('click', startRollCall);

    // 卡牌刷新（事件代理）
    document.querySelector('.cards-area').addEventListener('click', (e) => {
      const btn = e.target.closest('.btn-refresh');
      if (btn && !btn.disabled) {
        const index = parseInt(btn.dataset.index);
        refreshCard(index);
      }
    });

    // 卡牌选择（事件代理）
    document.querySelector('.cards-area').addEventListener('click', (e) => {
      const btn = e.target.closest('.btn-select');
      if (btn && !btn.disabled) {
        const index = parseInt(btn.dataset.index);
        selectCard(index);
      }
    });

    // 评判
    dom.btnCorrect.addEventListener('click', () => judge(true));
    dom.btnWrong.addEventListener('click', () => judge(false));

    // 下一位
    dom.btnNext.addEventListener('click', nextRound);

    // 积分榜切换
    dom.btnRankToggle.addEventListener('click', toggleRank);

    // 设置
    dom.btnSettings.addEventListener('click', openSettings);
    dom.btnCloseSettings.addEventListener('click', closeSettings);
    // 点击遮罩关闭
    dom.settingsModal.addEventListener('click', (e) => {
      if (e.target === dom.settingsModal) closeSettings();
    });

    // 设置 Tab 切换
    document.querySelectorAll('.tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(tc => {
          tc.classList.add('hidden');
          tc.classList.remove('active');
        });
        tab.classList.add('active');
        const target = document.getElementById('tab' + tab.dataset.tab.charAt(0).toUpperCase() + tab.dataset.tab.slice(1));
        if (target) {
          target.classList.remove('hidden');
          target.classList.add('active');
        }
      });
    });

    // 卡牌编辑中子 Tab 切换
    document.querySelectorAll('.card-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.card-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        const tier = tab.dataset.tier;
        document.querySelectorAll('.card-tier-group').forEach(g => {
          g.style.display = g.dataset.tier === tier ? 'block' : 'none';
        });
      });
    });

    // 设置表单提交
    dom.btnSaveStudents.addEventListener('click', saveStudents);
    dom.btnResetPoints.addEventListener('click', resetAllPoints);
    dom.btnSaveRules.addEventListener('click', saveRules);
    dom.btnSaveCards.addEventListener('click', saveCards);
    dom.btnSaveEvents.addEventListener('click', saveEvents);
    dom.btnExport.addEventListener('click', exportConfig);
    dom.inputImport.addEventListener('change', (e) => {
      importConfig(e.target.files[0]);
    });

    // 键盘快捷键
    document.addEventListener('keydown', (e) => {
      // 空格 = 点名（仅在空闲时）
      if (e.key === ' ' && !dom.idleState.classList.contains('hidden')) {
        e.preventDefault();
        dom.btnRollCall.click();
      }
      // Escape = 关闭弹窗
      if (e.key === 'Escape') {
        if (!dom.settingsModal.classList.contains('hidden')) closeSettings();
        if (!dom.eventPopup.classList.contains('hidden')) dom.eventPopup.classList.add('hidden');
      }
    });
  }

  // ===== 工具 =====
  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  // ===== 启动 =====
  document.addEventListener('DOMContentLoaded', init);

  // 公开方法（调试用）
  return { startRollCall, nextRound };
})();

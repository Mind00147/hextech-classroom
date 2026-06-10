/* ===== 海克斯点名 - Web Audio 合成音效 ===== */
/* 不依赖任何外部音频文件 */

const Sound = (() => {
  let ctx = null;

  function getCtx() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    return ctx;
  }

  /** 恢复 AudioContext（用户交互后调用） */
  function resume() {
    const c = getCtx();
    if (c.state === 'suspended') c.resume();
  }

  // ===== 音效合成工具 =====

  /** 播放一个简单的音调 */
  function playTone(freq, duration, type = 'sine', volume = 0.3) {
    const c = getCtx();
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(volume, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(c.currentTime);
    osc.stop(c.currentTime + duration);
  }

  /** 播放一组音调（旋律） */
  function playMelody(notes, baseTime = 0.12) {
    const c = getCtx();
    notes.forEach((note, i) => {
      const [freq, dur, type, vol] = note;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = type || 'sine';
      osc.frequency.value = freq;
      const start = c.currentTime + i * baseTime;
      gain.gain.setValueAtTime(vol || 0.25, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(start);
      osc.stop(start + dur);
    });
  }

  /** 噪声爆发 */
  function playNoise(duration, volume = 0.15) {
    const c = getCtx();
    const bufferSize = c.sampleRate * duration;
    const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const source = c.createBufferSource();
    source.buffer = buffer;
    const gain = c.createGain();
    gain.gain.setValueAtTime(volume, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + duration);
    source.connect(gain);
    gain.connect(c.destination);
    source.start();
  }

  // ===== 公开音效接口 =====

  /** 点名抽人 - 上升音效 + 鼓点 */
  function rollCall() {
    resume();
    playMelody([
      [400, 0.1, 'square', 0.2],
      [500, 0.1, 'square', 0.2],
      [600, 0.1, 'square', 0.2],
      [800, 0.3, 'sine', 0.3],
    ], 0.08);
    // 鼓点噪声
    setTimeout(() => playNoise(0.1, 0.2), 240);
  }

  /** 翻开卡牌 - 短促闪烁音 */
  function cardReveal() {
    resume();
    playMelody([
      [1200, 0.08, 'sine', 0.15],
      [1500, 0.1, 'sine', 0.2],
    ], 0.06);
  }

  /** 答对 - 上升琶音 */
  function correct() {
    resume();
    playMelody([
      [523, 0.15, 'sine', 0.3],
      [659, 0.15, 'sine', 0.3],
      [784, 0.25, 'sine', 0.35],
    ], 0.1);
  }

  /** 答错 - 下降音 */
  function wrong() {
    resume();
    playMelody([
      [400, 0.2, 'sawtooth', 0.2],
      [300, 0.2, 'sawtooth', 0.2],
      [200, 0.3, 'sawtooth', 0.15],
    ], 0.15);
  }

  /** 随机机遇触发 */
  function eventTrigger() {
    resume();
    playMelody([
      [600, 0.1, 'triangle', 0.25],
      [900, 0.1, 'triangle', 0.25],
      [1200, 0.2, 'triangle', 0.3],
    ], 0.08);
    setTimeout(() => playNoise(0.05, 0.1), 200);
  }

  /** 热度/狂欢 - 庆祝音 */
  function celebrate() {
    resume();
    playMelody([
      [523, 0.12, 'sine', 0.3],
      [659, 0.12, 'sine', 0.3],
      [784, 0.12, 'sine', 0.3],
      [1047, 0.4, 'sine', 0.4],
    ], 0.1);
    setTimeout(() => playNoise(0.3, 0.12), 360);
  }

  /** 按钮点击反馈 */
  function click() {
    resume();
    playTone(1000, 0.05, 'sine', 0.1);
  }

  return {
    resume,
    rollCall,
    cardReveal,
    correct,
    wrong,
    eventTrigger,
    celebrate,
    click
  };
})();

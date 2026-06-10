/* ===== 海克斯点名 - 存储模块 ===== */
/* localStorage 运行时存储 + .classroom 文件导入导出 */

const Storage = (() => {
  const STORAGE_KEY = 'hextech_classroom';
  const FILE_EXT = '.classroom';
  const CURRENT_VERSION = '1.0';

  // ===== 数据模型 =====
  function createDefaultData() {
    return {
      version: CURRENT_VERSION,
      className: '未命名班级',
      students: [],
      settings: { ...HEXTECH.defaultSettings },
      // 卡牌启用状态：{ 's1': true, 'g1': false, ... }
      cardEnabled: {},
      // 事件启用状态
      eventEnabled: {},
    };
  }

  // ===== 读取 =====
  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultData();
      const data = JSON.parse(raw);
      // 合并默认值（防止新增字段缺失）
      const def = createDefaultData();
      return {
        ...def,
        ...data,
        settings: { ...def.settings, ...(data.settings || {}) },
        students: data.students || [],
        cardEnabled: data.cardEnabled || {},
        eventEnabled: data.eventEnabled || {},
      };
    } catch (e) {
      console.warn('存储读取失败，使用默认值:', e);
      return createDefaultData();
    }
  }

  // ===== 保存 =====
  function save(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      return true;
    } catch (e) {
      console.error('存储写入失败:', e);
      return false;
    }
  }

  // ===== 快速更新部分字段 =====
  function update(partial) {
    const data = load();
    Object.assign(data, partial);
    return save(data);
  }

  // ===== 重置 =====
  function reset() {
    const def = createDefaultData();
    save(def);
    return def;
  }

  // ===== 重置积分 =====
  function resetPoints() {
    const data = load();
    data.students.forEach(s => s.points = 0);
    save(data);
    return data;
  }

  // ===== 导出 .classroom =====
  function exportFile() {
    const data = load();
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const safeName = data.className.replace(/[\\/:*?"<>|]/g, '_') || '未命名班级';
    const filename = `${safeName}${FILE_EXT}`;

    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    return true;
  }

  // ===== 导入 .classroom =====
  function importFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = JSON.parse(e.target.result);
          // 基本校验
          if (!data.version || !data.students) {
            reject(new Error('文件格式不正确，缺少必要字段'));
            return;
          }
          // 合并默认值
          const def = createDefaultData();
          const merged = {
            ...def,
            ...data,
            settings: { ...def.settings, ...(data.settings || {}) },
            students: data.students || [],
            cardEnabled: data.cardEnabled || {},
            eventEnabled: data.eventEnabled || {},
          };
          save(merged);
          resolve(merged);
        } catch (err) {
          reject(new Error('文件解析失败: ' + err.message));
        }
      };
      reader.onerror = () => reject(new Error('文件读取失败'));
      reader.readAsText(file);
    });
  }

  // ===== 获取学生列表（方便其他模块调用） =====
  function getStudents() {
    return load().students;
  }

  // ===== 更新学生积分 =====
  function updateStudentPoints(name, delta) {
    const data = load();
    const student = data.students.find(s => s.name === name);
    if (!student) return false;
    student.points = Math.max(0, (student.points || 0) + delta);
    save(data);
    return true;
  }

  // ===== 批量更新积分 =====
  function batchUpdatePoints(updates) {
    // updates: [{ name: '张三', delta: 2 }, ...]
    const data = load();
    updates.forEach(({ name, delta }) => {
      const student = data.students.find(s => s.name === name);
      if (student) {
        student.points = Math.max(0, (student.points || 0) + delta);
      }
    });
    save(data);
    return data;
  }

  // ===== 全部学生加分/扣分 =====
  function allAddPoints(delta) {
    const data = load();
    data.students.forEach(s => {
      s.points = Math.max(0, (s.points || 0) + delta);
    });
    save(data);
    return data;
  }

  return {
    load,
    save,
    update,
    reset,
    resetPoints,
    exportFile,
    importFile,
    getStudents,
    updateStudentPoints,
    batchUpdatePoints,
    allAddPoints
  };
})();

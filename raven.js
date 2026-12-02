/**
 * 瑞文标准推理测验（SPM）· 数据集
 * ============================================================
 * 结构：60 题，A–E 五组，每组 12 题，难度递增
 *   A 组 知觉辨别（6 选项）
 *   B 组 类同比较（6 选项）
 *   C 组 比较推理（8 选项）
 *   D 组 系列关系（8 选项）
 *   E 组 抽象推理（8 选项）
 *
 * 数据来源：
 *   计分键 / 常模表 ← 张厚粲、王晓平主修
 *     《瑞文标准推理测验中国城市修订版》手册
 *     表2「标准答案表」、表3「平滑百分等级换算表」、表4「智力水平分级」
 *   题图 ← 经典流传版 60 张（assets/A1.svg … E12.svg）
 *
 * ⚠️ 版权说明
 *   瑞文测验版权归 Pearson（原 Harcourt Assessment）所有，
 *   中国版由北京师范大学张厚粲教授修订。本实现基于公开流传资料，
 *   仅供学习研究，商用需自行取得授权。
 * ============================================================
 */

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.RAVEN = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* ---------- 计分键（标准答案，值为选项序号，1 起） ---------- */
  var ANSWERS = {
    A: [4, 5, 1, 2, 6, 3, 6, 2, 1, 3, 4, 5],
    B: [2, 6, 1, 2, 1, 3, 5, 6, 4, 3, 4, 5],
    C: [8, 2, 3, 8, 7, 4, 5, 1, 7, 6, 1, 2],
    D: [3, 4, 3, 7, 8, 6, 5, 4, 1, 2, 5, 6],
    E: [7, 6, 8, 2, 1, 5, 1, 6, 3, 2, 4, 5]
  };

  /* ---------- 每组选项数量 ---------- */
  var OPTION_COUNTS = { A: 6, B: 6, C: 8, D: 8, E: 8 };

  var SET_ORDER = ['A', 'B', 'C', 'D', 'E'];

  /* ---------- 分测验说明 ---------- */
  var SET_INFO = {
    A: { name: '知觉辨别', desc: '图形比较与想象' },
    B: { name: '类同比较', desc: '类同比较、图形组合' },
    C: { name: '比较推理', desc: '比较推理与图形组合' },
    D: { name: '系列关系', desc: '系列关系、图形套合' },
    E: { name: '抽象推理', desc: '套合、互换等抽象推理' }
  };

  /* ---------- 常模表 ----------
   * 行 = 年龄组；列 = 百分等级 95/90/75/50/25/10/5
   * 值为该百分等级对应的原始分下限
   */
  var NORM_ROWS = {
    '5.5': [34, 29, 25, 16, 13, 12, 9],
    '6':   [36, 31, 25, 17, 13, 12, 9],
    '6.5': [37, 31, 25, 18, 13, 12, 10],
    '7':   [43, 36, 25, 19, 13, 12, 10],
    '7.5': [44, 38, 31, 21, 13, 12, 10],
    '8':   [44, 39, 31, 23, 15, 13, 10],
    '8.5': [45, 40, 33, 29, 20, 14, 12],
    '9':   [47, 43, 37, 33, 25, 14, 12],
    '9.5': [50, 47, 39, 35, 27, 17, 13],
    '10':  [50, 48, 42, 35, 27, 17, 13],
    '10.5':[50, 49, 42, 39, 32, 25, 18],
    '11':  [52, 50, 43, 39, 33, 25, 19],
    '11.5':[53, 50, 45, 42, 35, 25, 19],
    '12':  [53, 50, 46, 42, 37, 27, 21],
    '12.5':[53, 52, 50, 45, 40, 33, 28],
    '13':  [53, 52, 50, 45, 40, 35, 30],
    '13.5':[54, 52, 50, 46, 42, 35, 32],
    '14':  [55, 52, 50, 48, 43, 36, 34],
    '14.5':[56, 53, 51, 48, 43, 36, 34],
    '15':  [57, 54, 51, 48, 43, 36, 34],
    '15.5':[57, 55, 52, 49, 43, 41, 34],
    '16':  [57, 56, 53, 49, 44, 41, 36],
    '16.5':[57, 56, 53, 49, 45, 41, 37],
    '17':  [58, 57, 55, 52, 47, 40, 37],
    '20':  [57, 56, 54, 50, 44, 38, 33],
    '30':  [57, 55, 52, 48, 43, 37, 28],
    '40':  [57, 54, 50, 47, 41, 31, 28],
    '50':  [54, 52, 48, 42, 34, 24, 21],
    '60':  [54, 52, 46, 37, 30, 22, 19],
    '70':  [52, 49, 44, 33, 26, 18, 17]
  };

  var PR_STEPS = [95, 90, 75, 50, 25, 10, 5];

  /* ---------- 年龄组选项 ---------- */
  var AGE_OPTIONS = [
    ['5.5', '5岁半'], ['6', '6岁'], ['6.5', '6岁半'], ['7', '7岁'],
    ['7.5', '7岁半'], ['8', '8岁'], ['8.5', '8岁半'], ['9', '9岁'],
    ['9.5', '9岁半'], ['10', '10岁'], ['10.5', '10岁半'], ['11', '11岁'],
    ['11.5', '11岁半'], ['12', '12岁'], ['12.5', '12岁半'], ['13', '13岁'],
    ['13.5', '13岁半'], ['14', '14岁'], ['14.5', '14岁半'], ['15', '15岁'],
    ['15.5', '15岁半'], ['16', '16岁'], ['16.5', '16岁半'], ['17', '17—19岁'],
    ['20', '20—29岁'], ['30', '30—39岁'], ['40', '40—49岁'],
    ['50', '50—59岁'], ['60', '60—69岁'], ['70', '70岁以上']
  ];

  /* ---------- 智力水平五级（手册表4） ---------- */
  var GRADES = [
    { min: 95, level: '一级', label: '优秀', text: '高水平智力', color: '#0aa77d' },
    { min: 75, level: '二级', label: '良好', text: '智力水平良好', color: '#2f9e6f' },
    { min: 25, level: '三级', label: '中等', text: '中等水平智力', color: '#2f7cff' },
    { min: 5,  level: '四级', label: '中下', text: '智力水平中下', color: '#f59e0b' },
    { min: -1, level: '五级', label: '偏低', text: '智力水平偏低', color: '#ef6a5b' }
  ];

  /* ============================================================
   * 构建 60 题列表
   * ============================================================ */
  function buildQuestions() {
    var list = [];
    SET_ORDER.forEach(function (g) {
      for (var i = 1; i <= 12; i++) {
        list.push({
          id: g + i,                       // A1 … E12
          group: g,
          index: i,                        // 组内序号 1-12
          answer: ANSWERS[g][i - 1],       // 正确答案（1 起）
          optionCount: OPTION_COUNTS[g],
          img: 'assets/' + g + i + '.svg'
        });
      }
    });
    return list;
  }

  var QUESTIONS = buildQuestions();

  /* ============================================================
   * 计分
   * ============================================================ */

  /**
   * @param {object} answers - { 'A1': 3, 'A2': 5, ... } 值为选项序号（1 起）
   * @param {string} ageKey  - 年龄组键，如 '20'
   */
  function calculate(answers, ageKey) {
    var byGroup = {};
    var total = 0;

    SET_ORDER.forEach(function (g) {
      byGroup[g] = { correct: 0, total: 12, items: [] };
    });

    QUESTIONS.forEach(function (q) {
      var picked = answers[q.id];
      var isCorrect = (picked === q.answer);
      if (isCorrect) {
        total++;
        byGroup[q.group].correct++;
      }
      byGroup[q.group].items.push({
        id: q.id,
        picked: picked,
        answer: q.answer,
        correct: isCorrect
      });
    });

    var pr = percentile(total, ageKey);
    var grade = gradeOf(pr.band);

    return {
      total: total,
      maxTotal: 60,
      byGroup: byGroup,
      percentile: pr,
      grade: grade,
      ageKey: ageKey,
      // 正确率
      accuracy: Math.round(total / 60 * 100)
    };
  }

  /**
   * 原始分 → 百分等级（手册阶梯查表，不插值）
   * @returns {{band:number, display:string}} band ∈ {95,90,75,50,25,10,5,0}
   */
  function percentile(raw, ageKey) {
    var row = NORM_ROWS[ageKey] || NORM_ROWS['20'];
    raw = Math.max(0, Math.min(60, raw));
    for (var i = 0; i < PR_STEPS.length; i++) {
      if (raw >= row[i]) {
        var b = PR_STEPS[i];
        return { band: b, display: (b === 95 ? '≥95' : String(b)) };
      }
    }
    return { band: 0, display: '<5' };
  }

  /** 百分等级 → 智力水平五级 */
  function gradeOf(band) {
    for (var i = 0; i < GRADES.length; i++) {
      if (band >= GRADES[i].min) return GRADES[i];
    }
    return GRADES[GRADES.length - 1];
  }

  /* ============================================================
   * 自检
   * ============================================================ */
  function selfTest() {
    var errors = [];

    if (QUESTIONS.length !== 60) errors.push('题目数不是 60：' + QUESTIONS.length);

    // 每组 12 题
    SET_ORDER.forEach(function (g) {
      var n = QUESTIONS.filter(function (q) { return q.group === g; }).length;
      if (n !== 12) errors.push(g + ' 组题数不是 12：' + n);
    });

    // 答案在选项范围内
    QUESTIONS.forEach(function (q) {
      if (q.answer < 1 || q.answer > q.optionCount) {
        errors.push(q.id + ' 答案 ' + q.answer + ' 超出选项数 ' + q.optionCount);
      }
    });

    // 常模表每行 7 列且递减
    Object.keys(NORM_ROWS).forEach(function (k) {
      var row = NORM_ROWS[k];
      if (row.length !== 7) errors.push('常模行 ' + k + ' 不是 7 列');
      for (var i = 1; i < row.length; i++) {
        if (row[i] > row[i - 1]) errors.push('常模行 ' + k + ' 未递减');
      }
    });

    // 全对 = 60 分，全错 = 0 分
    var allRight = {};
    var allWrong = {};
    QUESTIONS.forEach(function (q) {
      allRight[q.id] = q.answer;
      allWrong[q.id] = q.answer === 1 ? 2 : 1;
    });
    if (calculate(allRight, '20').total !== 60) errors.push('全对总分应为 60');
    if (calculate(allWrong, '20').total !== 0) errors.push('全错总分应为 0');

    return { ok: errors.length === 0, errors: errors };
  }

  return {
    ANSWERS: ANSWERS,
    OPTION_COUNTS: OPTION_COUNTS,
    SET_ORDER: SET_ORDER,
    SET_INFO: SET_INFO,
    NORM_ROWS: NORM_ROWS,
    AGE_OPTIONS: AGE_OPTIONS,
    GRADES: GRADES,
    QUESTIONS: QUESTIONS,
    calculate: calculate,
    percentile: percentile,
    gradeOf: gradeOf,
    selfTest: selfTest,
    meta: {
      title: '瑞文标准推理测验',
      fullName: "Raven's Standard Progressive Matrices (SPM)",
      itemCount: 60,
      groupCount: 5,
      timeRange: '约 40 分钟',
      instruction: '每题的大图中都缺少一部分，请从下方小图中选出最合适的一张填入，使整个图案合理且完整。',
      disclaimer: '本测验结果仅供自我了解参考，不构成智力评定或临床诊断。智力是多维的，单一测验无法完整反映一个人的能力。'
    }
  };
});

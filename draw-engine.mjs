import { createHash, randomBytes } from 'node:crypto';

/**
 * 问签 · 签理 2.0
 * 不是「越求越灵」的玄学，而是一套可解释、可复现的温和加权抽签：
 * 等级保持平衡，不让上签独占；近期重复、上一签都会降权；
 * 用户选择的心念与长期偏问的心念，会影响四个运势维度的权重。
 * 随机数由服务端生成的 128-bit 种子经 SHA-256 派生，抽签结果与种子可复现。
 */
export const ENGINE_VERSION = 'qianwen-weighted-2.0';

export const FOCUS_KEYS = Object.freeze(['general', 'career', 'wealth', 'love', 'health']);
export const FOCUS_LABELS = Object.freeze({
  general: '随缘',
  career: '事业',
  wealth: '财运',
  love: '姻缘',
  health: '健康'
});
export const FOCUS_AXES = Object.freeze(['career', 'wealth', 'love', 'health']);

const LEVEL_BASE = Object.freeze({
  '上上签': 1.06,
  '上吉签': 1.04,
  '中吉签': 1.04,
  '中平签': 0.98,
  '下下签': 0.90
});

const RECENT_LIMIT = 12;
const REPEAT_LIMIT = 10;
const LEVEL_WINDOW = 6;

export function normalizeFocus(focus) {
  return FOCUS_KEYS.includes(focus) ? focus : 'general';
}

function entryId(entry) {
  if (!entry) return null;
  const raw = entry.fortuneId ?? entry.fortune_id ?? entry.id;
  const id = Number(raw);
  return Number.isFinite(id) ? id : null;
}

/**
 * 由近期「心念」选择推断行为习惯：最近 12 次非随缘求签，按 0.86 的位置衰减加权。
 * 最近常关注什么，就把它当作一项轻微的偏好，而不是命令。
 */
export function inferHabitFocus(history = []) {
  const scores = Object.fromEntries(FOCUS_AXES.map((key) => [key, 0]));
  history.slice(0, RECENT_LIMIT).forEach((entry, index) => {
    const key = normalizeFocus(entry && entry.focus);
    if (key !== 'general') scores[key] += Math.pow(0.86, index);
  });
  let best = 'general';
  let bestScore = 0;
  for (const key of FOCUS_AXES) {
    if (scores[key] > bestScore) {
      best = key;
      bestScore = scores[key];
    }
  }
  return best;
}

/**
 * 计算全部 20 支签的权重与概率。
 * history 按时间从新到旧排列，元素至少包含 { fortuneId, focus }。
 */
export function computeWeights(fortunes, history = [], focus = 'general') {
  const chosenFocus = normalizeFocus(focus);
  const recent = history.slice(0, RECENT_LIMIT);
  const lastId = recent.length ? entryId(recent[0]) : null;
  const habitFocus = inferHabitFocus(recent);
  const chosenUsed = chosenFocus === 'general' ? null : chosenFocus;
  const habitUsed = habitFocus !== 'general' && habitFocus !== chosenUsed ? habitFocus : null;

  const seen = new Set();
  const recentDecay = new Map();
  const levelCounts = new Map();
  recent.forEach((entry, index) => {
    const id = entryId(entry);
    if (id === null) return;
    seen.add(id);
    if (index < REPEAT_LIMIT) {
      recentDecay.set(id, (recentDecay.get(id) || 0) + Math.pow(0.6, index));
    }
  });
  recent.slice(0, LEVEL_WINDOW).forEach((entry) => {
    const fortune = fortunes.find((item) => item.id === entryId(entry));
    if (fortune) levelCounts.set(fortune.level, (levelCounts.get(fortune.level) || 0) + 1);
  });

  const starFor = (fortune, axis) => {
    const value = Number(fortune && fortune.fortunes && fortune.fortunes[axis] && fortune.fortunes[axis].stars);
    return Number.isFinite(value) ? value : 3;
  };

  const rows = fortunes.map((fortune) => {
    const base = LEVEL_BASE[fortune.level] ?? 1;
    const factors = { base };
    let weight = base;

    if (chosenUsed) {
      factors.focus = 1 + 0.12 * (starFor(fortune, chosenUsed) - 3);
      weight *= factors.focus;
    }
    if (habitUsed) {
      factors.habit = 1 + 0.05 * (starFor(fortune, habitUsed) - 3);
      weight *= factors.habit;
    }
    const decay = recentDecay.get(fortune.id) || 0;
    if (decay > 0) {
      factors.recentRepeat = 1 / (1 + 0.55 * decay);
      weight *= factors.recentRepeat;
    }
    const levelCount = levelCounts.get(fortune.level) || 0;
    if (levelCount > 0) {
      factors.levelBalance = 1 / (1 + 0.22 * levelCount);
      weight *= factors.levelBalance;
    }
    if (!seen.has(fortune.id)) {
      factors.unseen = 1.07;
      weight *= factors.unseen;
    }
    if (lastId !== null && fortune.id === lastId) {
      factors.previousDraw = 0;
      weight = 0;
    } else {
      factors.previousDraw = 1;
    }
    return { id: fortune.id, weight, factors };
  });

  const totalWeight = rows.reduce((sum, row) => sum + row.weight, 0);
  const probabilistic = rows.map((row) => ({
    ...row,
    probability: totalWeight > 0 ? row.weight / totalWeight : 0
  }));

  const summary = [];
  if (chosenUsed) summary.push(`以心念「${FOCUS_LABELS[chosenUsed]}」为你添缘`);
  else if (habitUsed) summary.push(`依你近来常问的「${FOCUS_LABELS[habitUsed]}」随缘微调`);
  if (chosenUsed && habitUsed) summary.push(`也顾念你近来常问的「${FOCUS_LABELS[habitUsed]}」`);
  if (lastId !== null) summary.push('避开上一签，让签意流转');
  if (recent.some((entry, index) => index < REPEAT_LIMIT && recentDecay.get(entryId(entry)) > 0.09)) {
    summary.push('近期出现过的签，缘分略减');
  }
  if (levelCounts.size > 0) summary.push('签级在近几签之间微微均衡');
  if (fortunes.some((fortune) => !seen.has(fortune.id))) summary.push('签簿里尚未遇见的签，缘分略添');
  if (summary.length === 0) summary.push('心念随缘，二十签等缘而落');

  return {
    chosenFocus,
    chosenUsed,
    habitFocus,
    habitUsed,
    biasFocus: chosenUsed || habitUsed || chosenFocus,
    lastId,
    rows: probabilistic,
    totalWeight,
    summary,
    unseenCount: fortunes.filter((fortune) => !seen.has(fortune.id)).length
  };
}

/**
 * 用 128-bit 种子计算累计权重落点；同一份历史、心念、种子 → 同一支签。
 */
export function drawWithStrategy(fortunes, history = [], focus = 'general', options = {}) {
  const seed = typeof options.seed === 'string' && /^[0-9a-f]{32}$/i.test(options.seed)
    ? options.seed.toLowerCase()
    : randomBytes(16).toString('hex');
  const computed = computeWeights(fortunes, history, focus);
  if (!(computed.totalWeight > 0)) throw new Error('No drawable fortunes remain');

  const digest = createHash('sha256').update(`${ENGINE_VERSION}|${seed}`).digest();
  const unit = digest.readUInt32BE(0) / 4294967296;
  const target = unit * computed.totalWeight;
  let cursor = 0;
  let chosen = computed.rows[computed.rows.length - 1];
  for (const row of computed.rows) {
    cursor += row.weight;
    if (target < cursor) {
      chosen = row;
      break;
    }
  }

  return {
    engine: ENGINE_VERSION,
    seed,
    fortuneId: chosen.id,
    focus: computed.chosenFocus,
    focusLabel: FOCUS_LABELS[computed.chosenFocus],
    habitFocus: computed.habitFocus,
    habitLabel: FOCUS_LABELS[computed.habitFocus],
    biasFocus: computed.biasFocus,
    biasLabel: FOCUS_LABELS[computed.biasFocus],
    chosenProbability: Number(((chosen.weight / computed.totalWeight) * 100).toFixed(2)),
    chosenWeight: chosen.weight,
    summary: computed.summary,
    historyConsidered: history.length
  };
}

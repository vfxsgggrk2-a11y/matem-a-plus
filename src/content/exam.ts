import { Rng, hashString } from '../lib/rng';
import { TOPICS } from './index';

export interface ExamItem { label: string; topicId: string; seed: number; mode: 'choice' | 'input'; points: number }

function weightedTopics(r: Rng, n: number, minWeight = 1, prefer?: string[]): string[] {
  const pool: string[] = [];
  for (const t of TOPICS) if (t.weight >= minWeight) for (let k = 0; k < t.weight; k++) pool.push(t.id);
  if (prefer) for (const id of prefer) pool.push(id, id, id);
  const out: string[] = [];
  let bag = r.shuffle(pool);
  while (out.length < n) {
    if (!bag.length) bag = r.shuffle(pool);
    const id = bag.pop()!;
    // avoid the same topic twice in a row and more than 2 times in total
    if (out[out.length - 1] === id || out.filter((x) => x === id).length >= 2) {
      if (bag.length) continue;
    }
    out.push(id);
  }
  return out;
}

/**
 * Milliy sertifikat formatiga yaqin sinov: 45 topshiriq, 150 daqiqa.
 * 1–35: bitta to‘g‘ri javobli test (1 ball); 36–45: yozma javobli a) va b) qismlar (har biri 2 ball).
 * Jami 75 ball (taxminiy hisob).
 */
export function buildFullExam(seed: number): ExamItem[] {
  const r = new Rng(seed);
  const closed = weightedTopics(r, 35);
  const open = weightedTopics(r, 10, 2);
  const items: ExamItem[] = closed.map((topicId, i) => ({ label: `${i + 1}`, topicId, seed: r.int(1, 2 ** 30), mode: 'choice', points: 1 }));
  open.forEach((topicId, i) => {
    for (const part of ['a', 'b']) items.push({ label: `${36 + i}-${part})`, topicId, seed: r.int(1, 2 ** 30), mode: 'input', points: 2 });
  });
  return items;
}

export function buildQuickTest(seed: number, n = 10): ExamItem[] {
  const r = new Rng(seed);
  return weightedTopics(r, n).map((topicId, i) => ({ label: `${i + 1}`, topicId, seed: r.int(1, 2 ** 30), mode: 'choice', points: 1 }));
}

export function dailySeed(day: string) {
  return hashString('daily-' + day);
}
export function buildDaily(day: string, weak: string[]): ExamItem[] {
  const r = new Rng(dailySeed(day));
  return weightedTopics(r, 5, 1, weak).map((topicId, i) => ({ label: `${i + 1}`, topicId, seed: r.int(1, 2 ** 30), mode: i % 2 ? 'input' : 'choice', points: 1 }));
}

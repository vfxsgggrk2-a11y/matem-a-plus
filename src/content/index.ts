import type { Question, Section, Topic } from './types';
import { Rng } from '../lib/rng';
import { sameNumber } from '../lib/math';
import { arifmetika } from './arifmetika';
import { algebra } from './algebra';
import { funksiya } from './funksiya';
import { trig } from './trig';
import { geometriya } from './geometriya';
import { stereo } from './stereo';
import { ehtimollik, matnli } from './amaliy';

export const SECTIONS: Section[] = [arifmetika, algebra, matnli, geometriya, funksiya, trig, ehtimollik, stereo];

export const TOPICS: Topic[] = SECTIONS.flatMap((s) => s.topics);
const byId = new Map(TOPICS.map((t) => [t.id, t]));
const sectionOf = new Map(SECTIONS.flatMap((s) => s.topics.map((t) => [t.id, s] as const)));

export const getTopic = (id: string) => byId.get(id);
export const getSectionOf = (topicId: string) => sectionOf.get(topicId);

const clean = (x: number) => Math.round(x * 1e9) / 1e9;

/** Build a question (deterministic for the same topic + seed). */
export function makeQuestion(topicId: string, seed: number): Question {
  const topic = byId.get(topicId);
  if (!topic) throw new Error('Unknown topic ' + topicId);
  const r = new Rng(seed);
  const g = topic.gen(r);
  const answer = clean(g.answer);
  // multiple-choice options: answer + 3 plausible distinct wrong answers
  const wrong: number[] = [];
  for (const w of g.wrong ?? []) {
    const v = clean(w);
    if (!isFinite(v) || sameNumber(v, answer) || wrong.some((x) => sameNumber(x, v))) continue;
    wrong.push(v);
    if (wrong.length === 3) break;
  }
  const step = Number.isInteger(answer) ? Math.max(1, Math.round(Math.abs(answer) / 10)) : Math.abs(answer) / 2 || 1;
  for (let k = 1; wrong.length < 3; k++) {
    const v = clean(answer + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * step);
    if (!sameNumber(v, answer) && !wrong.some((x) => sameNumber(x, v))) wrong.push(v);
  }
  const choices = r.shuffle([answer, ...wrong]);
  return { ...g, answer, topicId, seed, choices };
}

export function isCorrect(q: Question, value: number | null): boolean {
  return value !== null && sameNumber(value, q.answer);
}

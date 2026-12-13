import type { Rng } from '../lib/rng';

/** What a generator returns. Text may contain $...$ (inline TeX). */
export interface Gen {
  text: string;
  answer: number;
  /** TeX appended to the answer when shown, e.g. "\\pi" or "^\\circ" */
  unit?: string;
  /** instruction for typing the answer (e.g. "π ni yozmang") */
  inputHint?: string;
  /** typical wrong answers (common mistakes) for multiple choice */
  wrong?: number[];
  /** step-by-step solution, each line may contain $...$ */
  steps: string[];
}

export type Generator = (r: Rng) => Gen;

export interface Topic {
  id: string;
  title: string;
  /** school grade where the topic is studied */
  grade: number;
  /** importance in the certificate exam, 1..3 */
  weight: 1 | 2 | 3;
  /** short theory: "Yodda saqlang" (lines may contain $...$) */
  theory: string[];
  gen: Generator;
}

export interface Section {
  id: string;
  title: string;
  icon: string;
  color: string;
  topics: Topic[];
}

export interface Question extends Gen {
  topicId: string;
  seed: number;
  /** multiple-choice options as numbers (answer is one of them) */
  choices: number[];
}

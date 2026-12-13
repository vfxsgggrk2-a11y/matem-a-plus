import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { TOPICS, SECTIONS } from './content';
import { pushSummary, syncEnabled } from './sync';

export interface DayStat { n: number; ok: number; sec: number }
export interface TopicStat { n: number; ok: number; last: number[]; at: number }
export type ExamKind = 'full' | 'quick' | 'daily';
export interface ExamRec {
  at: number;
  kind: ExamKind;
  score: number;
  max: number;
  ok: number;
  total: number;
  min: number;
}
export interface Mistake { topicId: string; seed: number; at: number; given?: string }
export interface Profile { name: string; grade: number; examDate: string; dailyGoal: number; avatar: string }

export interface State {
  v: 1;
  role: 'student' | 'parent' | null;
  profile: Profile | null;
  code: string;
  xp: number;
  coins: number;
  streak: { count: number; last: string };
  days: Record<string, DayStat>;
  topics: Record<string, TopicStat>;
  exams: ExamRec[];
  mistakes: Mistake[];
  weekly: { week: string; claimed: string[]; fixed: number };
  dailyDone: string;
  parentCodes: string[];
}

const KEY = 'matem-a-plus-v1';

export function dayKey(d = new Date()): string {
  const z = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
}
/** Monday of the current week */
export function weekKey(d = new Date()): string {
  const m = new Date(d);
  m.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return dayKey(m);
}
function makeCode(): string {
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const buf = new Uint32Array(8);
  crypto.getRandomValues(buf);
  return Array.from(buf, (x) => A[x % A.length]).join('');
}

const fresh = (): State => ({
  v: 1,
  role: null,
  profile: null,
  code: makeCode(),
  xp: 0,
  coins: 0,
  streak: { count: 0, last: '' },
  days: {},
  topics: {},
  exams: [],
  mistakes: [],
  weekly: { week: weekKey(), claimed: [], fixed: 0 },
  dailyDone: '',
  parentCodes: [],
});

function load(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...fresh(), ...JSON.parse(raw) };
  } catch {
    /* ignore */
  }
  return fresh();
}

// ---------- derived values ----------
export const mastery = (t?: TopicStat) => (t ? Math.round((t.last.reduce((s, x) => s + x, 0) / 10) * 100) : 0);

export function predictedScore(s: State): number {
  let w = 0, acc = 0;
  for (const t of TOPICS) {
    w += t.weight;
    acc += t.weight * mastery(s.topics[t.id]);
  }
  return Math.round(((acc / w) * 75) / 100);
}
export function gradeOf(score: number): string {
  if (score >= 70) return 'A+';
  if (score >= 65) return 'A';
  if (score >= 60) return 'B+';
  if (score >= 55) return 'B';
  if (score >= 50) return 'C+';
  if (score >= 46) return 'C';
  return '—';
}
export const levelOf = (xp: number) => Math.floor(Math.sqrt(xp / 40)) + 1;
export const levelXp = (lvl: number) => (lvl - 1) ** 2 * 40;

export function currentStreak(s: State): number {
  const today = dayKey();
  const y = new Date();
  y.setDate(y.getDate() - 1);
  return s.streak.last === today || s.streak.last === dayKey(y) ? s.streak.count : 0;
}

export function weekDays(s: State) {
  const start = new Date(weekKey() + 'T00:00:00');
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    const k = dayKey(d);
    return { key: k, ...(s.days[k] ?? { n: 0, ok: 0, sec: 0 }) };
  });
}

export interface WeeklyTask { id: string; title: string; icon: string; goal: number; value: number; reward: number }
export function weeklyTasks(s: State): WeeklyTask[] {
  const wk = weekDays(s);
  const weekStart = new Date(weekKey() + 'T00:00:00').getTime();
  const solved = wk.reduce((a, d) => a + d.n, 0);
  const correct = wk.reduce((a, d) => a + d.ok, 0);
  const active = wk.filter((d) => d.n > 0).length;
  const examsW = s.exams.filter((e) => e.at >= weekStart);
  const fixed = s.weekly.week === weekKey() ? s.weekly.fixed : 0;
  return [
    { id: 'days', title: 'Haftada 5 kun mashq qiling', icon: '🔥', goal: 5, value: active, reward: 50 },
    { id: 'solve', title: '100 ta savol yeching', icon: '✏️', goal: 100, value: solved, reward: 60 },
    { id: 'correct', title: '70 ta to‘g‘ri javob bering', icon: '🎯', goal: 70, value: correct, reward: 60 },
    { id: 'quick', title: '2 ta tezkor test topshiring', icon: '⚡', goal: 2, value: examsW.filter((e) => e.kind === 'quick').length, reward: 40 },
    { id: 'full', title: '1 ta to‘liq sertifikat sinovini yeching', icon: '🏆', goal: 1, value: examsW.filter((e) => e.kind === 'full').length, reward: 100 },
    { id: 'fix', title: 'Xatolardan 10 tasini tuzating', icon: '🩹', goal: 10, value: fixed, reward: 50 },
  ];
}

export function recommendTopics(s: State, count = 3): string[] {
  const scored = TOPICS.map((t, i) => {
    const st = s.topics[t.id];
    const m = mastery(st);
    // weak started topics first, then new topics in curriculum order (favor current grade)
    const started = st && st.n > 0;
    const gradeGap = Math.max(0, t.grade - (s.profile?.grade ?? 8));
    const score = started ? m - t.weight * 8 : 60 + gradeGap * 12 + i * 0.3;
    return { id: t.id, score, m };
  }).filter((x) => x.m < 90);
  scored.sort((a, b) => a.score - b.score);
  return scored.slice(0, count).map((x) => x.id);
}

export function sectionProgress(s: State) {
  return SECTIONS.map((sec) => {
    const ms = sec.topics.map((t) => mastery(s.topics[t.id]));
    return { id: sec.id, title: sec.title, icon: sec.icon, color: sec.color, value: Math.round(ms.reduce((a, b) => a + b, 0) / ms.length) };
  });
}

// ---------- summary for parents ----------
export interface Summary {
  name: string;
  grade: number;
  avatar: string;
  examDate: string;
  dailyGoal: number;
  updatedAt: number;
  xp: number;
  coins: number;
  streak: number;
  predicted: number;
  totals: { n: number; ok: number; sec: number };
  days: Record<string, DayStat>;
  topics: Record<string, { n: number; ok: number; m: number }>;
  exams: ExamRec[];
  mistakes: Mistake[];
}
export function buildSummary(s: State): Summary {
  const since = new Date();
  since.setDate(since.getDate() - 30);
  const sinceKey = dayKey(since);
  const days: Record<string, DayStat> = {};
  for (const [k, v] of Object.entries(s.days)) if (k >= sinceKey) days[k] = v;
  const topics: Summary['topics'] = {};
  for (const [k, v] of Object.entries(s.topics)) topics[k] = { n: v.n, ok: v.ok, m: mastery(v) };
  const totals = Object.values(s.days).reduce((a, d) => ({ n: a.n + d.n, ok: a.ok + d.ok, sec: a.sec + d.sec }), { n: 0, ok: 0, sec: 0 });
  const p = s.profile!;
  return {
    name: p.name,
    grade: p.grade,
    avatar: p.avatar,
    examDate: p.examDate,
    dailyGoal: p.dailyGoal,
    updatedAt: Date.now(),
    xp: s.xp,
    coins: s.coins,
    streak: currentStreak(s),
    predicted: predictedScore(s),
    totals,
    days,
    topics,
    exams: s.exams.slice(-15),
    mistakes: s.mistakes.slice(-20),
  };
}

// ---------- context ----------
interface Ctx {
  s: State;
  set: (f: (s: State) => State) => void;
  answer: (topicId: string, seed: number, ok: boolean, sec: number, given?: string, opts?: { fixing?: boolean }) => number;
  addExam: (e: ExamRec) => void;
  claim: (id: string, reward: number) => void;
  syncState: 'off' | 'idle' | 'saving' | 'ok' | 'error';
}
const C = createContext<Ctx>(null as unknown as Ctx);
export const useStore = () => useContext(C);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<State>(load);
  const [syncState, setSyncState] = useState<Ctx['syncState']>(syncEnabled ? 'idle' : 'off');
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(s));
    if (!syncEnabled || s.role !== 'student' || !s.profile) return;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setSyncState('saving');
      pushSummary(s.code, buildSummary(s))
        .then(() => setSyncState('ok'))
        .catch((e) => {
          console.warn('sync failed', e);
          setSyncState('error');
        });
    }, 1500);
  }, [s]);

  const api = useMemo<Ctx>(() => {
    const set = (f: (s: State) => State) => setS((prev) => f(prev));
    return {
      s,
      set,
      syncState,
      answer: (topicId, seed, ok, sec, given, opts) => {
        const gain = ok ? 10 : 2;
        set((st) => {
          const today = dayKey();
          const d = st.days[today] ?? { n: 0, ok: 0, sec: 0 };
          const t = st.topics[topicId] ?? { n: 0, ok: 0, last: [], at: 0 };
          const y = new Date();
          y.setDate(y.getDate() - 1);
          const streak =
            st.streak.last === today ? st.streak : { count: st.streak.last === dayKey(y) ? st.streak.count + 1 : 1, last: today };
          let mistakes = st.mistakes;
          let weekly = st.weekly.week === weekKey() ? st.weekly : { week: weekKey(), claimed: [], fixed: 0 };
          if (!ok && !opts?.fixing) {
            mistakes = [...mistakes.filter((m) => !(m.topicId === topicId && m.seed === seed)), { topicId, seed, at: Date.now(), given }].slice(-150);
          }
          if (ok && opts?.fixing) {
            mistakes = mistakes.filter((m) => !(m.topicId === topicId && m.seed === seed));
            weekly = { ...weekly, fixed: weekly.fixed + 1 };
          }
          return {
            ...st,
            xp: st.xp + gain,
            coins: st.coins + (ok ? 5 : 0),
            streak,
            weekly,
            mistakes,
            days: { ...st.days, [today]: { n: d.n + 1, ok: d.ok + (ok ? 1 : 0), sec: d.sec + Math.min(sec, 600) } },
            topics: { ...st.topics, [topicId]: { n: t.n + 1, ok: t.ok + (ok ? 1 : 0), last: [...t.last, ok ? 1 : 0].slice(-10), at: Date.now() } },
          };
        });
        return gain;
      },
      addExam: (e) => set((st) => ({ ...st, exams: [...st.exams, e].slice(-60), xp: st.xp + Math.round(e.score * 2), coins: st.coins + (e.kind === 'full' ? 50 : 15) })),
      claim: (id, reward) =>
        set((st) => {
          const weekly = st.weekly.week === weekKey() ? st.weekly : { week: weekKey(), claimed: [], fixed: 0 };
          if (weekly.claimed.includes(id)) return st;
          return { ...st, coins: st.coins + reward, weekly: { ...weekly, claimed: [...weekly.claimed, id] } };
        }),
    };
  }, [s, syncState]);

  return <C.Provider value={api}>{children}</C.Provider>;
}

export function resetAll() {
  localStorage.removeItem(KEY);
  location.hash = '#/';
  location.reload();
}

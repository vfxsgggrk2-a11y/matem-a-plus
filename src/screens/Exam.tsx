import { useEffect, useMemo, useState } from 'react';
import { buildFullExam, buildQuickTest, type ExamItem } from '../content/exam';
import { makeQuestion, isCorrect, getSectionOf, SECTIONS } from '../content';
import { parseAnswer, fmtPlain } from '../lib/math';
import { newSeed } from '../lib/rng';
import { gradeOf, useStore, type ExamKind } from '../store';
import { AnswerTex, Bar, Keypad, Ring, Tex, go } from '../components/ui';
import { ReviewRow } from './Session';

const SAVE = 'matem-a-plus-exam';
interface Saved { kind: ExamKind; seed: number; startedAt: number; answers: Record<number, string> }

const CONF = {
  full: { title: 'Sertifikat sinovi', minutes: 150, build: (s: number) => buildFullExam(s) },
  quick: { title: 'Tezkor test', minutes: 15, build: (s: number) => buildQuickTest(s) },
} as const;

export function ExamScreen({ kind }: { kind: 'full' | 'quick' }) {
  const conf = CONF[kind];
  const [saved, setSaved] = useState<Saved>(() => {
    try {
      const x = JSON.parse(localStorage.getItem(SAVE) || 'null') as Saved | null;
      if (x && x.kind === kind && Date.now() - x.startedAt < conf.minutes * 60000 + 3600000) return x;
    } catch {
      /* ignore */
    }
    return { kind, seed: newSeed(), startedAt: Date.now(), answers: {} };
  });
  const items = useMemo(() => conf.build(saved.seed), [conf, saved.seed]);
  const [i, setI] = useState(0);
  const [grid, setGrid] = useState(false);
  const [now, setNow] = useState(Date.now());
  const [finished, setFinished] = useState<null | { at: number }>(null);
  const { answer, addExam } = useStore();

  useEffect(() => {
    if (!finished) localStorage.setItem(SAVE, JSON.stringify(saved));
  }, [saved, finished]);
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const left = Math.max(0, conf.minutes * 60 - Math.floor((now - saved.startedAt) / 1000));
  const setAns = (k: number, v: string) => setSaved((s) => ({ ...s, answers: { ...s.answers, [k]: v } }));
  const answered = Object.values(saved.answers).filter((v) => v !== '' && v !== undefined).length;

  const finish = () => {
    if (finished) return;
    const at = Date.now();
    const per = (at - saved.startedAt) / 1000 / items.length;
    let score = 0, ok = 0;
    items.forEach((it, k) => {
      const q = makeQuestion(it.topicId, it.seed);
      const v = saved.answers[k];
      const good = v !== undefined && v !== '' && isCorrect(q, parseAnswer(v));
      if (good) {
        score += it.points;
        ok++;
      }
      if (v !== undefined && v !== '') answer(it.topicId, it.seed, good, per, v);
    });
    const max = items.reduce((a, b) => a + b.points, 0);
    addExam({ at, kind, score, max, ok, total: items.length, min: Math.round((at - saved.startedAt) / 60000) });
    localStorage.removeItem(SAVE);
    setFinished({ at });
    window.scrollTo(0, 0);
  };

  useEffect(() => {
    if (left === 0 && !finished) finish();
  });

  if (finished) return <ExamResult kind={kind} items={items} answers={saved.answers} minutes={Math.round((finished.at - saved.startedAt) / 60000)} />;

  const it = items[i];
  const mm = Math.floor(left / 60), ss = left % 60;
  return (
    <div className="page session exam">
      <div className="exam-top">
        <button
          className="icon-btn"
          onClick={() => {
            if (confirm('Sinovdan chiqasizmi? Javoblaringiz saqlanadi va keyin davom ettirishingiz mumkin.')) go('imtihon');
          }}
        >
          ✕
        </button>
        <div className={`timer ${left < 300 ? 'low' : ''}`}>
          ⏱ {String(mm).padStart(2, '0')}:{String(ss).padStart(2, '0')}
        </div>
        <button className="chip chip-btn" onClick={() => setGrid((g) => !g)}>
          {answered}/{items.length} ▦
        </button>
      </div>
      <Bar value={(answered / items.length) * 100} color="var(--violet)" height={8} />
      {grid && (
        <div className="qgrid">
          {items.map((x, k) => (
            <button
              key={k}
              className={`qgrid-cell ${saved.answers[k] ? 'done' : ''} ${k === i ? 'cur' : ''}`}
              onClick={() => {
                setI(k);
                setGrid(false);
              }}
            >
              {x.label}
            </button>
          ))}
        </div>
      )}
      <ExamQuestion key={i} item={it} value={saved.answers[i] ?? ''} onChange={(v) => setAns(i, v)} />
      <div className="sticky-cta row gap">
        <button className="btn btn-outline" disabled={i === 0} onClick={() => setI(i - 1)}>
          ← Oldingi
        </button>
        {i < items.length - 1 ? (
          <button className="btn btn-violet" onClick={() => setI(i + 1)}>
            Keyingi →
          </button>
        ) : (
          <button
            className="btn btn-green"
            onClick={() => {
              const miss = items.length - answered;
              if (!miss || confirm(`${miss} ta savolga javob berilmagan. Yakunlaysizmi?`)) finish();
            }}
          >
            Yakunlash
          </button>
        )}
      </div>
    </div>
  );
}

function ExamQuestion({ item, value, onChange }: { item: ExamItem; value: string; onChange: (v: string) => void }) {
  const q = useMemo(() => makeQuestion(item.topicId, item.seed), [item]);
  const sec = getSectionOf(item.topicId)!;
  return (
    <div className="qwrap">
      <div className="qmeta">
        <span className="chip" style={{ background: sec.color + '22', color: sec.color }}>
          {sec.icon} {sec.title}
        </span>
        <span className="chip">{item.points} ball</span>
      </div>
      <div className="card qcard">
        <div className="qnum">{item.mode === 'input' ? `${item.label} (yozma javob)` : `${item.label}-savol`}</div>
        <Tex className="qtext">{q.text}</Tex>
      </div>
      {item.mode === 'choice' ? (
        <div className="choices">
          {q.choices.map((c, k) => (
            <button key={k} className={`choice ${value === fmtPlain(c) ? 'picked' : ''}`} onClick={() => onChange(value === fmtPlain(c) ? '' : fmtPlain(c))}>
              <span className="choice-letter">{'ABCD'[k]}</span>
              <AnswerTex value={c} unit={q.unit} />
            </button>
          ))}
        </div>
      ) : (
        <>
          <div className="answer-box">
            {value ? <span className="answer-val">{value}</span> : <span className="placeholder">Javobni kiriting</span>}
            {q.unit && <Tex className="answer-unit">{`$${q.unit}$`}</Tex>}
          </div>
          <div className="hint">{q.inputHint ?? 'Kasr: 3/4, o‘nli kasr: 2,5'}</div>
          <Keypad value={value} onChange={onChange} onSubmit={() => {}} />
        </>
      )}
    </div>
  );
}

function ExamResult({ kind, items, answers, minutes }: { kind: 'full' | 'quick'; items: ExamItem[]; answers: Record<number, string>; minutes: number }) {
  const rows = items.map((it, k) => {
    const q = makeQuestion(it.topicId, it.seed);
    const v = answers[k];
    const ok = v === undefined || v === '' ? null : isCorrect(q, parseAnswer(v));
    return { it, v, ok };
  });
  const max = items.reduce((a, b) => a + b.points, 0);
  const score = rows.reduce((a, r) => a + (r.ok ? r.it.points : 0), 0);
  const okN = rows.filter((r) => r.ok).length;
  const bySec = SECTIONS.map((s) => {
    const rs = rows.filter((r) => getSectionOf(r.it.topicId)?.id === s.id);
    return { s, n: rs.length, ok: rs.filter((r) => r.ok).length };
  }).filter((x) => x.n);
  const pct = Math.round((score / max) * 100);
  const grade = kind === 'full' ? gradeOf(score) : null;
  return (
    <div className="page">
      <div className="result-hero center">
        <Ring value={pct} size={150} stroke={12} color={pct >= 85 ? 'var(--green)' : pct >= 60 ? 'var(--orange)' : 'var(--red)'} label={<b>{score}<small>/{max}</small></b>} />
        {grade && <div className={`grade-badge g-${grade.replace('+', 'p')}`}>{grade === '—' ? 'Sertifikat yo‘q' : `${grade} daraja`}</div>}
        <p>
          {items.length} tadan <b>{okN}</b> ta to‘g‘ri · {minutes} daqiqa
        </p>
        {kind === 'full' && (
          <p className="muted small">Ball taxminiy: haqiqiy imtihonda Rasch modeli qo‘llanadi. A daraja uchun ~65+, A+ uchun ~70+ ball maqsad qiling.</p>
        )}
      </div>
      <h3>Bo‘limlar bo‘yicha</h3>
      <div className="card">
        {bySec.map(({ s, n, ok }) => (
          <div key={s.id} className="sec-row">
            <span>
              {s.icon} {s.title}
            </span>
            <span className="muted">
              {ok}/{n}
            </span>
            <Bar value={(ok / n) * 100} color={s.color} />
          </div>
        ))}
      </div>
      <h3>Savollar tahlili</h3>
      <div className="list">
        {rows.map((r, k) => (
          <ReviewRow key={k} item={r.it} ok={r.ok} given={r.v ?? ''} n={k + 1} label={r.it.mode === 'input' ? r.it.label : `${r.it.label}-savol`} />
        ))}
      </div>
      <div className="row gap">
        <button className="btn btn-outline" onClick={() => go('imtihon')}>
          Imtihonlar
        </button>
        <button className="btn btn-violet" onClick={() => go('')}>
          Bosh sahifa
        </button>
      </div>
    </div>
  );
}

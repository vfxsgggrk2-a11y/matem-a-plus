import { useMemo, useRef, useState } from 'react';
import { makeQuestion, isCorrect, getTopic, getSectionOf } from '../content';
import { parseAnswer, fmtPlain } from '../lib/math';
import { useStore } from '../store';
import { AnswerTex, Bar, Keypad, Ring, Tex, go, back } from '../components/ui';

export interface Item { topicId: string; seed: number; mode: 'choice' | 'input' }
interface Result { item: Item; ok: boolean; given: string }

export function QuestionView({ item, index, onDone, fixing }: { item: Item; index: number; onDone: (ok: boolean, given: string) => void; fixing?: boolean }) {
  const q = useMemo(() => makeQuestion(item.topicId, item.seed), [item]);
  const { answer } = useStore();
  const [val, setVal] = useState('');
  const [picked, setPicked] = useState<number | null>(null);
  const [checked, setChecked] = useState<null | boolean>(null);
  const [showSol, setShowSol] = useState(false);
  const [showTheory, setShowTheory] = useState(false);
  const t0 = useRef(Date.now());
  const topic = getTopic(item.topicId)!;
  const sec = getSectionOf(item.topicId)!;

  const check = () => {
    if (checked !== null) return;
    const given = item.mode === 'choice' ? (picked === null ? null : q.choices[picked]) : parseAnswer(val);
    if (given === null) return;
    const ok = isCorrect(q, given);
    setChecked(ok);
    setShowSol(!ok);
    answer(item.topicId, item.seed, ok, (Date.now() - t0.current) / 1000, item.mode === 'choice' ? fmtPlain(given) : val, { fixing });
    if (navigator.vibrate) navigator.vibrate(ok ? 30 : [60, 40, 60]);
  };

  return (
    <div className="qwrap">
      <div className="qmeta">
        <span className="chip" style={{ background: sec.color + '22', color: sec.color }}>
          {sec.icon} {topic.title}
        </span>
        <button className="chip chip-btn" onClick={() => setShowTheory((v) => !v)}>
          💡 Formulalar
        </button>
      </div>
      {showTheory && (
        <div className="card remember">
          <b>Yodda saqlang</b>
          <ul>
            {topic.theory.map((t, i) => (
              <li key={i}>
                <Tex>{t}</Tex>
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="card qcard">
        <div className="qnum">Savol {index + 1}</div>
        <Tex className="qtext">{q.text}</Tex>
      </div>

      {item.mode === 'choice' ? (
        <div className="choices">
          {q.choices.map((c, i) => {
            const state = checked === null ? (picked === i ? 'picked' : '') : c === q.answer ? 'right' : picked === i ? 'wrong' : 'dim';
            return (
              <button key={i} className={`choice ${state}`} onClick={() => checked === null && setPicked(i)}>
                <span className="choice-letter">{'ABCD'[i]}</span>
                <AnswerTex value={c} unit={q.unit} />
              </button>
            );
          })}
        </div>
      ) : (
        <>
          <div className={`answer-box ${checked === null ? '' : checked ? 'right' : 'wrong'}`}>
            {val ? <span className="answer-val">{val}</span> : <span className="placeholder">Javobni kiriting</span>}
            {q.unit && <Tex className="answer-unit">{`$${q.unit}$`}</Tex>}
          </div>
          <div className="hint">{q.inputHint ?? 'Kasr javobni 3/4 ko‘rinishida, o‘nli kasrni 2,5 ko‘rinishida yozing'}</div>
          {checked === null && <Keypad value={val} onChange={setVal} onSubmit={check} />}
        </>
      )}

      {checked !== null && (
        <div className={`feedback ${checked ? 'ok' : 'bad'}`}>
          <div className="feedback-title">{checked ? '🎉 To‘g‘ri! +10 XP' : '😕 Noto‘g‘ri'}</div>
          {!checked && (
            <div>
              To‘g‘ri javob: <AnswerTex value={q.answer} unit={q.unit} />
            </div>
          )}
          <button className="link" onClick={() => setShowSol((v) => !v)}>
            {showSol ? 'Yechimni yashirish' : 'Yechimni ko‘rish'}
          </button>
          {showSol && (
            <ol className="solution">
              {q.steps.map((s, i) => (
                <li key={i}>
                  <Tex>{s}</Tex>
                </li>
              ))}
            </ol>
          )}
        </div>
      )}

      <div className="sticky-cta">
        {checked === null ? (
          <button className="btn btn-green" disabled={item.mode === 'choice' ? picked === null : parseAnswer(val) === null} onClick={check}>
            Tekshirish
          </button>
        ) : (
          <button className="btn btn-violet" onClick={() => onDone(checked, item.mode === 'choice' ? fmtPlain(q.choices[picked!]) : val)}>
            Keyingi savol
          </button>
        )}
      </div>
    </div>
  );
}

export function Session({ title, items, onFinish, fixing, againPath }: { title: string; items: Item[]; onFinish?: (res: Result[]) => void; fixing?: boolean; againPath?: string }) {
  const [i, setI] = useState(0);
  const [results, setResults] = useState<Result[]>([]);
  const done = i >= items.length;

  if (!items.length)
    return (
      <div className="page">
        <div className="empty">Hozircha savollar yo‘q 🎉</div>
        <button className="btn btn-violet" onClick={() => go('')}>
          Bosh sahifa
        </button>
      </div>
    );

  if (done) {
    const ok = results.filter((r) => r.ok).length;
    const pct = Math.round((ok / results.length) * 100);
    return (
      <div className="page center">
        <div className="result-hero">
          <Ring value={pct} size={140} stroke={12} color={pct >= 80 ? 'var(--green)' : pct >= 50 ? 'var(--orange)' : 'var(--red)'} />
          <h2>{pct >= 90 ? 'Ajoyib! 🌟' : pct >= 70 ? 'Zo‘r natija! 💪' : pct >= 50 ? 'Yaxshi, davom eting! 👍' : 'Mashq qilishda davom eting! 📚'}</h2>
          <p>
            {results.length} tadan <b>{ok}</b> ta to‘g‘ri · +{ok * 10 + (results.length - ok) * 2} XP · +{ok * 5} 🪙
          </p>
        </div>
        <div className="list">
          {results.map((r, k) => (
            <ReviewRow key={k} item={r.item} ok={r.ok} given={r.given} n={k + 1} />
          ))}
        </div>
        <div className="row gap">
          {againPath && (
            <button className="btn btn-outline" onClick={() => (location.hash === '#/' + againPath ? location.reload() : go(againPath))}>
              Yana mashq
            </button>
          )}
          <button className="btn btn-violet" onClick={() => go('')}>
            Bosh sahifa
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page session">
      <div className="session-top">
        <button className="icon-btn" onClick={back} aria-label="Yopish">
          ✕
        </button>
        <Bar value={(i / items.length) * 100} color="var(--green)" height={12} />
        <span className="muted">
          {i + 1}/{items.length}
        </span>
      </div>
      <div className="session-title">{title}</div>
      <QuestionView
        key={i}
        item={items[i]}
        index={i}
        fixing={fixing}
        onDone={(ok, given) => {
          const next = [...results, { item: items[i], ok, given }];
          setResults(next);
          if (i + 1 >= items.length) onFinish?.(next);
          setI(i + 1);
        }}
      />
    </div>
  );
}

export function ReviewRow({ item, ok, given, n, label }: { item: { topicId: string; seed: number }; ok: boolean | null; given?: string; n: number; label?: string }) {
  const [open, setOpen] = useState(false);
  const q = useMemo(() => makeQuestion(item.topicId, item.seed), [item]);
  return (
    <div className={`card review ${ok ? 'ok' : ok === null ? 'skip' : 'bad'}`}>
      <button className="review-head" onClick={() => setOpen((v) => !v)}>
        <span className="review-icon">{ok ? '✓' : ok === null ? '–' : '✗'}</span>
        <span className="review-text">
          <small>{label ?? `${n}-savol`} · {getTopic(item.topicId)?.title}</small>
          <Tex>{q.text}</Tex>
        </span>
      </button>
      {open && (
        <div className="review-body">
          {given !== undefined && (
            <div>
              Berilgan javob: <b>{given || '—'}</b>
            </div>
          )}
          <div>
            To‘g‘ri javob: <AnswerTex value={q.answer} unit={q.unit} />
          </div>
          <ol className="solution">
            {q.steps.map((s, i) => (
              <li key={i}>
                <Tex>{s}</Tex>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}

import { useMemo, useState } from 'react';
import { SECTIONS, TOPICS, getTopic, getSectionOf } from '../content';
import { buildDaily } from '../content/exam';
import { newSeed } from '../lib/rng';
import {
  useStore, mastery, predictedScore, gradeOf, currentStreak, dayKey, weekDays, weeklyTasks, recommendTopics, levelOf, levelXp, weekKey,
} from '../store';
import { Bar, DayBars, Header, Ring, Tex, go, back, daysUntil } from '../components/ui';
import { Session, type Item } from './Session';

export function TopStats() {
  const { s } = useStore();
  return (
    <div className="topstats">
      <button className="avatar-sm" onClick={() => go('profil')}>{s.profile?.avatar}</button>
      <span className="stat" title="Ketma-ket kunlar">🔥 {currentStreak(s)}</span>
      <span className="stat" title="Tangalar">🪙 {s.coins}</span>
      <span className="stat" title="Daraja">⭐ {levelOf(s.xp)}</span>
    </div>
  );
}

export function Home() {
  const { s } = useStore();
  const p = s.profile!;
  const today = s.days[dayKey()] ?? { n: 0, ok: 0, sec: 0 };
  const pred = predictedScore(s);
  const left = daysUntil(p.examDate);
  const rec = recommendTopics(s, 3);
  const tasks = weeklyTasks(s);
  const doneTasks = tasks.filter((t) => t.value >= t.goal).length;
  const lvl = levelOf(s.xp);
  const lastFull = [...s.exams].reverse().find((e) => e.kind === 'full');
  return (
    <div className="page">
      <TopStats />
      <div className="hero hero-violet">
        <div>
          <div className="hero-hi">Salom, {p.name}! 👋</div>
          <div className="hero-sub">{left !== null && left >= 0 ? `Imtihongacha ${left} kun qoldi` : 'Maqsad: Milliy sertifikat — A daraja'}</div>
          <div className="goal">
            <div className="goal-row">
              <span>Bugungi maqsad</span>
              <b>
                {today.n}/{p.dailyGoal}
              </b>
            </div>
            <Bar value={(today.n / p.dailyGoal) * 100} color="#FFD43B" height={10} />
          </div>
        </div>
        <div className="hero-art">{today.n >= p.dailyGoal ? '🏅' : '🚀'}</div>
      </div>

      <button className="btn btn-green big" onClick={() => go('mashq/aqlli')}>
        ▶ Bugungi mashqni boshlash
      </button>

      <div className="quick-grid">
        <button className="quick q-orange" onClick={() => go('kunlik')}>
          <span>📅</span>Kunlik chellenj{s.dailyDone === dayKey() && <i>✓</i>}
        </button>
        <button className="quick q-blue" onClick={() => go('imtihon/quick')}>
          <span>⚡</span>Tezkor test
        </button>
        <button className="quick q-pink" onClick={() => go('xatolar')}>
          <span>🩹</span>Xatolar ({s.mistakes.length})
        </button>
        <button className="quick q-violet" onClick={() => go('imtihon')}>
          <span>🏆</span>Sinov imtihoni
        </button>
      </div>

      <div className="card predict">
        <div>
          <div className="muted small">Taxminiy natija</div>
          <div className="predict-score">
            {lastFull ? lastFull.score : pred}
            <small>/75</small> <span className="grade-pill">{gradeOf(lastFull ? lastFull.score : pred)}</span>
          </div>
          <div className="muted small">{lastFull ? 'oxirgi sinov imtihoni bo‘yicha' : 'mavzularni o‘zlashtirish bo‘yicha'}</div>
        </div>
        <Ring value={((lastFull ? lastFull.score : pred) / 75) * 100} size={64} stroke={7} color="var(--green)" />
      </div>

      <div className="section-head">
        <h3>Tavsiya etilgan mavzular</h3>
        <button className="link" onClick={() => go('organish')}>Barchasi</button>
      </div>
      <div className="list">
        {rec.map((id) => (
          <TopicRow key={id} id={id} />
        ))}
      </div>

      <div className="section-head">
        <h3>Haftalik topshiriqlar</h3>
        <button className="link" onClick={() => go('vazifalar')}>{doneTasks}/{tasks.length}</button>
      </div>
      <div className="card">
        <DayBars days={weekDays(s)} goal={p.dailyGoal} />
      </div>

      <div className="card level">
        <span>⭐ {lvl}-daraja</span>
        <Bar value={((s.xp - levelXp(lvl)) / (levelXp(lvl + 1) - levelXp(lvl))) * 100} color="var(--yellow)" />
        <span className="muted small">{s.xp} XP</span>
      </div>
    </div>
  );
}

export function TopicRow({ id }: { id: string }) {
  const { s } = useStore();
  const t = getTopic(id)!;
  const sec = getSectionOf(id)!;
  const m = mastery(s.topics[id]);
  const st = s.topics[id];
  return (
    <button className="topic-row" onClick={() => go('mavzu/' + id)}>
      <span className="topic-icon" style={{ background: sec.color + '22', color: sec.color }}>
        {sec.icon}
      </span>
      <span className="topic-main">
        <b>{t.title}</b>
        <small className="muted">
          {t.grade}-sinf {st ? `· ${st.n} ta yechilgan` : '· boshlanmagan'}
          {t.weight === 3 && <em className="tag-hot">Muhim</em>}
        </small>
      </span>
      <Ring value={m} size={42} stroke={5} color={m >= 80 ? 'var(--green)' : m >= 50 ? 'var(--orange)' : sec.color} />
    </button>
  );
}

export function Learn() {
  const { s } = useStore();
  const [open, setOpen] = useState<string | null>(SECTIONS[0].id);
  return (
    <div className="page">
      <Header title="O‘rganish" />
      <p className="muted center small">{TOPICS.length} ta mavzu · har bir mashqda yangi misollar · batafsil yechimlar</p>
      {SECTIONS.map((sec) => {
        const ms = sec.topics.map((t) => mastery(s.topics[t.id]));
        const avg = Math.round(ms.reduce((a, b) => a + b, 0) / ms.length);
        const isOpen = open === sec.id;
        return (
          <div key={sec.id} className="sec">
            <button className="sec-head" style={{ background: sec.color }} onClick={() => setOpen(isOpen ? null : sec.id)}>
              <span className="sec-icon">{sec.icon}</span>
              <span className="sec-title">
                <b>{sec.title}</b>
                <small>{sec.topics.length} ta mavzu · {avg}% o‘zlashtirildi</small>
              </span>
              <span className="chev">{isOpen ? '▲' : '▼'}</span>
            </button>
            {isOpen && (
              <div className="list">
                {sec.topics.map((t) => (
                  <TopicRow key={t.id} id={t.id} />
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function TopicPage({ id }: { id: string }) {
  const { s } = useStore();
  const t = getTopic(id);
  if (!t) return <div className="page">Mavzu topilmadi</div>;
  const sec = getSectionOf(id)!;
  const st = s.topics[id];
  const m = mastery(st);
  const mist = s.mistakes.filter((x) => x.topicId === id).length;
  return (
    <div className="page">
      <Header title={sec.title} onBack={back} />
      <div className="hero" style={{ background: sec.color }}>
        <div>
          <div className="hero-hi">{t.title}</div>
          <div className="hero-sub">
            {t.grade}-sinf mavzusi · imtihondagi ahamiyati: {'★'.repeat(t.weight)}
            {'☆'.repeat(3 - t.weight)}
          </div>
        </div>
        <Ring value={m} size={70} stroke={8} color="#fff" />
      </div>
      <div className="stats3">
        <div><b>{st?.n ?? 0}</b><small>yechilgan</small></div>
        <div><b>{st ? Math.round((st.ok / st.n) * 100) : 0}%</b><small>aniqlik</small></div>
        <div><b>{mist}</b><small>xatolar</small></div>
      </div>
      <div className="card remember">
        <b>💡 Yodda saqlang</b>
        <ul>
          {t.theory.map((x, i) => (
            <li key={i}><Tex>{x}</Tex></li>
          ))}
        </ul>
      </div>
      <p className="muted small center">O‘zlashtirish — oxirgi 10 ta urinishdagi to‘g‘ri javoblar ulushi.</p>
      <div className="sticky-cta">
        <button className="btn btn-green" onClick={() => go('mashq/' + id)}>
          Mashqni boshlash (10 savol)
        </button>
      </div>
    </div>
  );
}

export function Practice({ id }: { id: string }) {
  const { s } = useStore();
  const items = useMemo<Item[]>(() => {
    if (id === 'aqlli') {
      const rec = recommendTopics(s, 4);
      return Array.from({ length: 10 }, (_, i) => ({ topicId: rec[i % rec.length] ?? TOPICS[0].id, seed: newSeed(), mode: i % 2 ? 'input' : 'choice' }));
    }
    return Array.from({ length: 10 }, (_, i) => ({ topicId: id, seed: newSeed(), mode: i % 2 ? 'input' : 'choice' }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);
  return <Session title={id === 'aqlli' ? 'Bugungi mashq' : getTopic(id)?.title ?? ''} items={items} againPath={'mashq/' + id} />;
}

export function Daily() {
  const { s, set } = useStore();
  const today = dayKey();
  const items = useMemo<Item[]>(() => buildDaily(today, recommendTopics(s, 3)), [today]); // eslint-disable-line
  return (
    <Session
      title="📅 Kunlik chellenj"
      items={items}
      onFinish={(res) => {
        const ok = res.filter((r) => r.ok).length;
        set((st) =>
          st.dailyDone === today
            ? st
            : { ...st, dailyDone: today, coins: st.coins + 20 + ok * 4, exams: [...st.exams, { at: Date.now(), kind: 'daily', score: ok, max: res.length, ok, total: res.length, min: 0 }] },
        );
      }}
    />
  );
}

export function Mistakes() {
  const { s } = useStore();
  const items = useMemo<Item[]>(() => s.mistakes.slice(-10).reverse().map((m, i) => ({ topicId: m.topicId, seed: m.seed, mode: i % 2 ? 'choice' : 'input' })), []); // eslint-disable-line
  return <Session title="🩹 Xatolar ustida ishlash" items={items} fixing againPath="xatolar" />;
}

export function ExamHub() {
  const { s } = useStore();
  const fulls = s.exams.filter((e) => e.kind === 'full');
  const best = fulls.reduce((a, e) => Math.max(a, e.score), 0);
  const inProgress = (() => {
    try {
      return JSON.parse(localStorage.getItem('matem-a-plus-exam') || 'null')?.kind as string | undefined;
    } catch {
      return undefined;
    }
  })();
  return (
    <div className="page">
      <TopStats />
      <Header title="Imtihon" />
      <div className="hero hero-yellow">
        <div>
          <div className="hero-hi">🏆 Sertifikat sinovi</div>
          <div className="hero-sub">45 ta topshiriq · 150 daqiqa · 75 ball</div>
          <div className="hero-sub small">1–35: test (4 variant), 36–45: yozma javob (a, b)</div>
          <button className="btn btn-dark" onClick={() => go('imtihon/full')}>
            {inProgress === 'full' ? 'Davom ettirish' : 'Boshlash'}
          </button>
        </div>
        <div className="hero-art">🎓</div>
      </div>
      <div className="card-row">
        <div className="card stat-card">
          <b>{fulls.length}</b>
          <small>sinov topshirildi</small>
        </div>
        <div className="card stat-card">
          <b>
            {best}
            <small>/75</small>
          </b>
          <small>eng yaxshi natija</small>
        </div>
      </div>
      <button className="card mode-card" onClick={() => go('imtihon/quick')}>
        <span className="mode-icon q-blue">⚡</span>
        <span>
          <b>Tezkor test</b>
          <small className="muted">10 ta savol · 15 daqiqa · aralash mavzular</small>
        </span>
      </button>
      <button className="card mode-card" onClick={() => go('kunlik')}>
        <span className="mode-icon q-orange">📅</span>
        <span>
          <b>Kunlik chellenj {s.dailyDone === dayKey() && '✓'}</b>
          <small className="muted">5 ta savol · har kuni yangi · +20 🪙 bonus</small>
        </span>
      </button>
      <button className="card mode-card" onClick={() => go('xatolar')}>
        <span className="mode-icon q-pink">🩹</span>
        <span>
          <b>Xatolar ustida ishlash</b>
          <small className="muted">{s.mistakes.length} ta xato · qayta yechib tuzating</small>
        </span>
      </button>
      {s.exams.length > 0 && (
        <>
          <h3>Natijalar tarixi</h3>
          <div className="card">
            {[...s.exams].reverse().slice(0, 12).map((e, k) => (
              <div key={k} className="hist-row">
                <span>{e.kind === 'full' ? '🏆 Sertifikat sinovi' : e.kind === 'quick' ? '⚡ Tezkor test' : '📅 Kunlik'}</span>
                <span className="muted small">{new Date(e.at).toLocaleDateString('uz-UZ')}</span>
                <b>
                  {e.score}/{e.max}
                  {e.kind === 'full' && <span className="grade-pill">{gradeOf(e.score)}</span>}
                </b>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export function Tasks() {
  const { s, claim } = useStore();
  const tasks = weeklyTasks(s);
  const claimed = s.weekly.week === weekKey() ? s.weekly.claimed : [];
  const p = s.profile!;
  const today = s.days[dayKey()] ?? { n: 0, ok: 0, sec: 0 };
  return (
    <div className="page">
      <TopStats />
      <Header title="Vazifalar" />
      <div className="hero hero-green">
        <div>
          <div className="hero-hi">Kunlik maqsad</div>
          <div className="hero-sub">Har kuni {p.dailyGoal} ta savol yeching</div>
          <Bar value={(today.n / p.dailyGoal) * 100} color="#fff" height={12} />
          <div className="hero-sub">
            {today.n}/{p.dailyGoal} {today.n >= p.dailyGoal ? '— bajarildi! 🎉' : ''}
          </div>
        </div>
        <div className="hero-art">🎯</div>
      </div>
      <h3>Haftalik topshiriqlar</h3>
      <div className="list">
        {tasks.map((t) => {
          const done = t.value >= t.goal;
          const got = claimed.includes(t.id);
          return (
            <div key={t.id} className={`card task ${done ? 'done' : ''}`}>
              <span className="task-icon">{t.icon}</span>
              <div className="task-main">
                <b>{t.title}</b>
                <Bar value={(t.value / t.goal) * 100} color={done ? 'var(--green)' : 'var(--violet)'} />
                <small className="muted">
                  {Math.min(t.value, t.goal)}/{t.goal}
                </small>
              </div>
              {got ? (
                <span className="task-claimed">✓</span>
              ) : (
                <button className="btn btn-small btn-yellow" disabled={!done} onClick={() => claim(t.id, t.reward)}>
                  +{t.reward} 🪙
                </button>
              )}
            </div>
          );
        })}
      </div>
      <h3>Xatolar daftari</h3>
      {s.mistakes.length ? (
        <>
          <div className="card">
            {Object.entries(
              s.mistakes.reduce<Record<string, number>>((a, m) => ((a[m.topicId] = (a[m.topicId] ?? 0) + 1), a), {}),
            )
              .sort((a, b) => b[1] - a[1])
              .slice(0, 6)
              .map(([tid, n]) => (
                <div key={tid} className="hist-row">
                  <span>{getTopic(tid)?.title}</span>
                  <b>{n} ta</b>
                </div>
              ))}
          </div>
          <button className="btn btn-violet" onClick={() => go('xatolar')}>
            Xatolarni tuzatish
          </button>
        </>
      ) : (
        <div className="empty">Hozircha xatolar yo‘q 👌</div>
      )}
    </div>
  );
}

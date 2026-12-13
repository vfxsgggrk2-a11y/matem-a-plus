import { useEffect, useState } from 'react';
import { useStore, gradeOf, dayKey, type Summary } from '../store';
import { SECTIONS } from '../content';
import { decodeReport, syncEnabled, watchSummary } from '../sync';
import { Bar, DayBars, Header, Ring, go, timeAgo, daysUntil, fmtMin } from '../components/ui';
import { ReviewRow } from './Session';

export function ParentHome() {
  const { s, set } = useStore();
  const [code, setCode] = useState('');
  const clean = code.toUpperCase().replace(/[^A-Z0-9]/g, '');
  const add = () => {
    if (clean.length !== 8) return;
    set((st) => ({ ...st, role: st.role ?? 'parent', parentCodes: [...new Set([...st.parentCodes, clean])] }));
    go('ota-ona/' + clean);
  };
  return (
    <div className="page">
      <Header title="Ota-ona paneli" onBack={s.role === 'student' ? () => go('profil') : undefined} />
      <div className="hero hero-violet">
        <div>
          <div className="hero-hi">👨‍👩‍👧 Farzandingiz natijalari</div>
          <div className="hero-sub">Kunlik faollik, mavzular, sinov imtihonlari va xatolar — barchasi bir joyda.</div>
        </div>
      </div>
      {!syncEnabled && (
        <div className="card warn small">
          Jonli kuzatish hali yoqilmagan. Farzandingiz ilovadagi <b>Profil → “Hisobot havolasini yuborish”</b> tugmasi orqali sizga havola yuborishi mumkin.
        </div>
      )}
      {s.parentCodes.length > 0 && (
        <div className="list">
          {s.parentCodes.map((c) => (
            <button key={c} className="card mode-card" onClick={() => go('ota-ona/' + c)}>
              <span className="mode-icon q-violet">👧</span>
              <span>
                <b>Kod: {c.slice(0, 4)}-{c.slice(4)}</b>
                <small className="muted">Natijalarni ko‘rish</small>
              </span>
            </button>
          ))}
        </div>
      )}
      {syncEnabled && (
        <div className="card form">
          <label>
            Farzandingiz kodi (Profil bo‘limida ko‘rsatilgan)
            <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="ABCD-EFGH" maxLength={9} />
          </label>
          <button className="btn btn-green" disabled={clean.length !== 8} onClick={add}>
            Qo‘shish
          </button>
        </div>
      )}
      {s.role === 'parent' && !s.profile && (
        <button className="btn btn-outline" onClick={() => set((st) => ({ ...st, role: null }))}>
          Men o‘quvchiman (o‘quvchi rejimi)
        </button>
      )}
    </div>
  );
}

export function LiveChild({ code }: { code: string }) {
  const { s, set } = useStore();
  const [data, setData] = useState<Summary | null>(null);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!s.parentCodes.includes(code)) set((st) => ({ ...st, role: st.role ?? 'parent', parentCodes: [...st.parentCodes, code] }));
    if (!syncEnabled) {
      setErr('Jonli kuzatish sozlanmagan');
      setLoading(false);
      return;
    }
    return watchSummary(code, (d, e) => {
      setLoading(false);
      setData(d);
      setErr(e ?? (d ? '' : 'Bu kod bo‘yicha ma’lumot topilmadi. Farzandingiz ilovada kamida bitta savol yechgan bo‘lishi kerak.'));
    });
  }, [code]); // eslint-disable-line
  return (
    <div className="page">
      <Header title="Natijalar" onBack={() => go('ota-ona')} right={<span className="live-dot" title="Jonli">● LIVE</span>} />
      {loading && <div className="empty">Yuklanmoqda…</div>}
      {err && <div className="card warn">{err}</div>}
      {data && <ChildDashboard d={data} />}
    </div>
  );
}

export function ReportView({ data }: { data: string }) {
  const [d, setD] = useState<Summary | null>(null);
  const [err, setErr] = useState('');
  useEffect(() => {
    decodeReport(data).then(setD, () => setErr('Havola buzilgan yoki eskirgan'));
  }, [data]);
  return (
    <div className="page">
      <Header title="Hisobot" onBack={() => go('')} />
      {err && <div className="card warn">{err}</div>}
      {d && (
        <>
          <div className="muted small center">Hisobot yuborilgan vaqt: {new Date(d.updatedAt).toLocaleString('uz-UZ')}</div>
          <ChildDashboard d={d} />
        </>
      )}
    </div>
  );
}

export function ChildDashboard({ d }: { d: Summary }) {
  const today = d.days[dayKey()] ?? { n: 0, ok: 0, sec: 0 };
  const last14 = Array.from({ length: 14 }, (_, i) => {
    const x = new Date();
    x.setDate(x.getDate() - 13 + i);
    const k = dayKey(x);
    return { key: k, ...(d.days[k] ?? { n: 0, ok: 0, sec: 0 }) };
  });
  const week = last14.slice(7);
  const weekN = week.reduce((a, x) => a + x.n, 0), weekOk = week.reduce((a, x) => a + x.ok, 0), weekSec = week.reduce((a, x) => a + x.sec, 0);
  const activeDays = week.filter((x) => x.n > 0).length;
  const fulls = d.exams.filter((e) => e.kind === 'full');
  const lastFull = fulls[fulls.length - 1];
  const score = lastFull ? lastFull.score : d.predicted;
  const left = daysUntil(d.examDate);
  const topicList = SECTIONS.flatMap((s) => s.topics.map((t) => ({ t, s, st: d.topics[t.id] })));
  const weak = topicList.filter((x) => x.st && x.st.n >= 3).sort((a, b) => a.st!.m - b.st!.m).slice(0, 5);
  const strong = topicList.filter((x) => x.st && x.st.m >= 80);
  const notStarted = topicList.filter((x) => !x.st).length;

  const advice: string[] = [];
  if (activeDays < 4) advice.push(`Bu hafta faqat ${activeDays} kun mashq qilgan. Har kuni 20–30 daqiqa shug‘ullanish tavsiya etiladi.`);
  if (weekN && weekOk / weekN < 0.6) advice.push('Aniqlik 60% dan past — tezlikdan ko‘ra yechimlarni diqqat bilan o‘qishga e’tibor berishi kerak.');
  if (!fulls.length) advice.push('Hali to‘liq sertifikat sinovi topshirmagan. Haftada kamida 1 marta sinov yechish foydali.');
  if (weak.length) advice.push(`Eng ko‘p qiynalayotgan mavzu: “${weak[0].t.title}”. Shu mavzuni birga takrorlashingiz mumkin.`);
  if (score >= 65) advice.push('Natijalar A daraja darajasida — ajoyib! Muntazamlikni saqlash muhim.');

  return (
    <div className="dash">
      <div className="hero hero-violet">
        <div>
          <div className="hero-hi">
            {d.avatar} {d.name}
          </div>
          <div className="hero-sub">
            {d.grade}-sinf · oxirgi faollik: {timeAgo(d.updatedAt)}
          </div>
          {left !== null && left >= 0 && <div className="hero-sub">Imtihongacha {left} kun</div>}
        </div>
        <Ring value={(score / 75) * 100} size={78} stroke={8} color="#FFD43B" label={<b style={{ color: '#fff' }}>{gradeOf(score)}</b>} />
      </div>

      <div className="grid2">
        <div className="card stat-card">
          <b>
            {today.n}/{d.dailyGoal}
          </b>
          <small>📝 bugun yechildi</small>
        </div>
        <div className="card stat-card">
          <b>{d.totals.n ? Math.round((d.totals.ok / d.totals.n) * 100) : 0}%</b>
          <small>🎯 umumiy aniqlik</small>
        </div>
        <div className="card stat-card">
          <b>{d.streak} kun</b>
          <small>🔥 ketma-ket faollik</small>
        </div>
        <div className="card stat-card">
          <b>
            {score}
            <small>/75</small>
          </b>
          <small>📊 {lastFull ? 'oxirgi sinov bali' : 'taxminiy ball'}</small>
        </div>
      </div>

      <h3>Oxirgi 14 kun</h3>
      <div className="card">
        <DayBars days={last14} goal={d.dailyGoal} />
        <div className="legend">
          <i className="lg-ok" /> to‘g‘ri <i className="lg-n" /> jami
        </div>
        <div className="muted small">
          Shu hafta: {weekN} ta savol, {weekN ? Math.round((weekOk / weekN) * 100) : 0}% to‘g‘ri, {fmtMin(weekSec)}, {activeDays}/7 kun faol
        </div>
      </div>

      {advice.length > 0 && (
        <>
          <h3>Tavsiyalar</h3>
          <div className="card advice">
            {advice.map((a, i) => (
              <p key={i}>💬 {a}</p>
            ))}
          </div>
        </>
      )}

      <h3>Sinov imtihonlari</h3>
      <div className="card">
        {d.exams.length ? (
          [...d.exams].reverse().map((e, k) => (
            <div key={k} className="hist-row">
              <span>{e.kind === 'full' ? '🏆 Sertifikat sinovi' : e.kind === 'quick' ? '⚡ Tezkor test' : '📅 Kunlik'}</span>
              <span className="muted small">{new Date(e.at).toLocaleDateString('uz-UZ')}</span>
              <b>
                {e.score}/{e.max}
                {e.kind === 'full' && <span className="grade-pill">{gradeOf(e.score)}</span>}
              </b>
            </div>
          ))
        ) : (
          <div className="muted small">Hali sinov topshirilmagan</div>
        )}
      </div>

      <h3>Bo‘limlar bo‘yicha o‘zlashtirish</h3>
      <div className="card">
        {SECTIONS.map((s) => {
          const v = Math.round(s.topics.reduce((a, t) => a + (d.topics[t.id]?.m ?? 0), 0) / s.topics.length);
          return (
            <div key={s.id} className="sec-row">
              <span>
                {s.icon} {s.title}
              </span>
              <span className="muted">{v}%</span>
              <Bar value={v} color={s.color} />
            </div>
          );
        })}
        <div className="muted small">
          ✅ O‘zlashtirilgan: {strong.length} ta mavzu · ⏳ boshlanmagan: {notStarted} ta
        </div>
      </div>

      {weak.length > 0 && (
        <>
          <h3>Qiyinchilik tug‘dirayotgan mavzular</h3>
          <div className="card">
            {weak.map(({ t, s, st }) => (
              <div key={t.id} className="sec-row">
                <span>
                  {s.icon} {t.title}
                </span>
                <span className="muted">{st!.m}%</span>
                <Bar value={st!.m} color="var(--red)" />
              </div>
            ))}
          </div>
        </>
      )}

      {d.mistakes.length > 0 && (
        <>
          <h3>So‘nggi xatolar</h3>
          <p className="muted small">Savolni bosing — to‘g‘ri javob va yechim ko‘rinadi.</p>
          <div className="list">
            {[...d.mistakes].reverse().slice(0, 10).map((m, k) => (
              <ReviewRow key={k} item={m} ok={false} given={m.given} n={k + 1} label={new Date(m.at).toLocaleDateString('uz-UZ')} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

import { useState } from 'react';
import { useStore, buildSummary, mastery, resetAll, sectionProgress, weekDays, currentStreak, levelOf, predictedScore, gradeOf, type Profile as P } from '../store';
import { TOPICS } from '../content';
import { encodeReport, syncEnabled } from '../sync';
import { Bar, DayBars, Header, go, fmtMin } from '../components/ui';
import { TopStats } from './Main';

export const AVATARS = ['🦊', '🐼', '🦄', '🐱', '🐰', '🦋', '🌸', '⭐', '🐯', '🐧', '🦉', '🐬'];

export function Profile() {
  const { s } = useStore();
  const p = s.profile!;
  const totals = Object.values(s.days).reduce((a, d) => ({ n: a.n + d.n, ok: a.ok + d.ok, sec: a.sec + d.sec }), { n: 0, ok: 0, sec: 0 });
  const mastered = TOPICS.filter((t) => mastery(s.topics[t.id]) >= 80).length;
  const pred = predictedScore(s);
  return (
    <div className="page">
      <TopStats />
      <Header title="Profil" right={<button className="icon-btn" onClick={() => go('sozlamalar')}>⚙️</button>} />
      <div className="profile-head">
        <div className="avatar-lg">{p.avatar}</div>
        <h2>{p.name}</h2>
        <div className="muted">{p.grade}-sinf · ⭐ {levelOf(s.xp)}-daraja · {s.xp} XP</div>
      </div>
      <div className="grid2">
        <div className="card stat-card"><b>{totals.n}</b><small>✏️ yechilgan savollar</small></div>
        <div className="card stat-card"><b>{totals.n ? Math.round((totals.ok / totals.n) * 100) : 0}%</b><small>🎯 aniqlik</small></div>
        <div className="card stat-card"><b>{fmtMin(totals.sec)}</b><small>⏱ jami vaqt</small></div>
        <div className="card stat-card"><b>{currentStreak(s)} kun</b><small>🔥 ketma-ketlik</small></div>
        <div className="card stat-card"><b>{mastered}/{TOPICS.length}</b><small>✅ o‘zlashtirilgan mavzu</small></div>
        <div className="card stat-card"><b>{pred} <span className="grade-pill">{gradeOf(pred)}</span></b><small>📊 taxminiy ball</small></div>
      </div>
      <h3>Haftalik faollik</h3>
      <div className="card">
        <DayBars days={weekDays(s)} goal={p.dailyGoal} />
        <div className="legend"><i className="lg-ok" /> to‘g‘ri <i className="lg-n" /> jami</div>
      </div>
      <h3>Bo‘limlar bo‘yicha o‘zlashtirish</h3>
      <div className="card">
        {sectionProgress(s).map((x) => (
          <div key={x.id} className="sec-row">
            <span>{x.icon} {x.title}</span>
            <span className="muted">{x.value}%</span>
            <Bar value={x.value} color={x.color} />
          </div>
        ))}
      </div>
      <ParentShare />
    </div>
  );
}

export function ParentShare() {
  const { s, syncState } = useStore();
  const [msg, setMsg] = useState('');
  const base = location.href.split('#')[0];
  const shareReport = async () => {
    const data = await encodeReport(buildSummary(s));
    const url = `${base}#/hisobot/${data}`;
    const text = `${s.profile!.name}ning matematika bo‘yicha natijalari (Matem A+)`;
    try {
      if (navigator.share) await navigator.share({ title: 'Matem A+ hisobot', text, url });
      else {
        await navigator.clipboard.writeText(url);
        setMsg('Havola nusxalandi — Telegram orqali ota-onangizga yuboring.');
      }
    } catch {
      /* cancelled */
    }
  };
  const copyCode = async () => {
    const link = `${base}#/ota-ona/${s.code}`;
    try {
      if (navigator.share) await navigator.share({ title: 'Matem A+', text: `Natijalarimni kuzatish uchun havola (kod: ${s.code})`, url: link });
      else {
        await navigator.clipboard.writeText(link);
        setMsg('Havola nusxalandi!');
      }
    } catch {
      /* cancelled */
    }
  };
  return (
    <div className="card parent-card">
      <b>👨‍👩‍👧 Ota-ona nazorati</b>
      {syncEnabled ? (
        <>
          <p className="small">Ota-onangiz bu kod orqali natijalaringizni o‘z telefonidan jonli kuzatadi:</p>
          <div className="code-box">{s.code.slice(0, 4)}-{s.code.slice(4)}</div>
          <div className="muted small">Sinxronlash: {syncState === 'ok' ? '✅ yangilandi' : syncState === 'saving' ? '⏳ saqlanmoqda…' : syncState === 'error' ? '⚠️ internet yo‘q, keyin qayta urinadi' : '—'}</div>
          <button className="btn btn-violet" onClick={copyCode}>Ota-onaga havola yuborish</button>
        </>
      ) : (
        <p className="small">Natijalaringiz haqida hisobot havolasini yuboring — ota-onangiz uni ochib, barcha ko‘rsatkichlarni ko‘radi.</p>
      )}
      <button className="btn btn-outline" onClick={shareReport}>📤 Hisobot havolasini yuborish</button>
      {msg && <div className="toast-inline">{msg}</div>}
    </div>
  );
}

export function Settings() {
  const { s, set } = useStore();
  const [p, setP] = useState<P>(s.profile!);
  const save = () => {
    set((st) => ({ ...st, profile: { ...p, name: p.name.trim() || st.profile!.name } }));
    go('profil');
  };
  const exportData = () => {
    const blob = new Blob([JSON.stringify(s)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `matem-a-plus-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
  };
  const importData = (f: File) => {
    f.text().then((t) => {
      try {
        const data = JSON.parse(t);
        if (data.v !== 1) throw new Error();
        localStorage.setItem('matem-a-plus-v1', JSON.stringify(data));
        location.reload();
      } catch {
        alert('Fayl noto‘g‘ri');
      }
    });
  };
  return (
    <div className="page">
      <Header title="Sozlamalar" onBack={() => go('profil')} />
      <div className="card form">
        <label>Ism<input value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} maxLength={30} /></label>
        <label>Sinf
          <select value={p.grade} onChange={(e) => setP({ ...p, grade: Number(e.target.value) })}>
            {[5, 6, 7, 8, 9, 10, 11].map((g) => <option key={g} value={g}>{g}-sinf</option>)}
          </select>
        </label>
        <label>Imtihon sanasi<input type="date" value={p.examDate} onChange={(e) => setP({ ...p, examDate: e.target.value })} /></label>
        <label>Kunlik maqsad (savollar)
          <select value={p.dailyGoal} onChange={(e) => setP({ ...p, dailyGoal: Number(e.target.value) })}>
            {[10, 15, 20, 30, 40, 50].map((g) => <option key={g} value={g}>{g} ta</option>)}
          </select>
        </label>
        <div className="label">Avatar</div>
        <div className="avatars">
          {AVATARS.map((a) => (
            <button key={a} className={`avatar-opt ${p.avatar === a ? 'on' : ''}`} onClick={() => setP({ ...p, avatar: a })}>{a}</button>
          ))}
        </div>
        <button className="btn btn-green" onClick={save}>Saqlash</button>
      </div>
      <div className="card form">
        <b>Ma’lumotlar</b>
        <p className="small muted">Natijalar shu qurilmada saqlanadi. Telefon almashtirsangiz, zaxira faylni yuklab oling va yangi telefonda tiklang.</p>
        <button className="btn btn-outline" onClick={exportData}>⬇️ Zaxira nusxa olish</button>
        <label className="btn btn-outline file-btn">⬆️ Zaxiradan tiklash
          <input type="file" accept="application/json" onChange={(e) => e.target.files?.[0] && importData(e.target.files[0])} />
        </label>
        <button className="btn btn-outline" onClick={() => go('ota-ona')}>👨‍👩‍👧 Ota-ona rejimini ochish</button>
        <button className="btn btn-danger" onClick={() => confirm('Barcha natijalar o‘chib ketadi. Rozimisiz?') && resetAll()}>Hammasini o‘chirish</button>
      </div>
      <p className="muted small center">Matem A+ · Milliy sertifikat (matematika) tayyorgarligi</p>
    </div>
  );
}

export function Onboarding() {
  const { set } = useStore();
  const [step, setStep] = useState<'role' | 'student'>('role');
  const [p, setP] = useState<P>({ name: '', grade: 8, examDate: '', dailyGoal: 20, avatar: '🦊' });
  if (step === 'role')
    return (
      <div className="page onboarding">
        <div className="logo">A<sup>+</sup></div>
        <h1>Matem A+</h1>
        <p className="center">Milliy sertifikat imtihoniga matematikadan tayyorlaning va <b>A daraja</b> oling!</p>
        <ul className="features">
          <li>📚 Barcha {TOPICS.length} ta mavzu · cheksiz yangi misollar</li>
          <li>🧠 Har bir savolning batafsil yechimi</li>
          <li>🏆 45 savollik sertifikat sinovlari va taxminiy ball</li>
          <li>👨‍👩‍👧 Ota-onalar natijalarni kuzatib boradi</li>
        </ul>
        <button className="btn btn-green big" onClick={() => setStep('student')}>Men o‘quvchiman</button>
        <button className="btn btn-outline" onClick={() => { set((s) => ({ ...s, role: 'parent' })); go('ota-ona'); }}>Men ota-onaman</button>
      </div>
    );
  return (
    <div className="page onboarding">
      <h2>Tanishib olaylik 👋</h2>
      <div className="card form">
        <label>Ismingiz<input autoFocus value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} maxLength={30} placeholder="Masalan: Madina" /></label>
        <label>Sinfingiz
          <select value={p.grade} onChange={(e) => setP({ ...p, grade: Number(e.target.value) })}>
            {[5, 6, 7, 8, 9, 10, 11].map((g) => <option key={g} value={g}>{g}-sinf</option>)}
          </select>
        </label>
        <label>Imtihon sanasi (ixtiyoriy)<input type="date" value={p.examDate} onChange={(e) => setP({ ...p, examDate: e.target.value })} /></label>
        <label>Kunlik maqsad
          <select value={p.dailyGoal} onChange={(e) => setP({ ...p, dailyGoal: Number(e.target.value) })}>
            {[10, 15, 20, 30, 40].map((g) => <option key={g} value={g}>{g} ta savol</option>)}
          </select>
        </label>
        <div className="label">Avatar tanlang</div>
        <div className="avatars">
          {AVATARS.map((a) => (
            <button key={a} className={`avatar-opt ${p.avatar === a ? 'on' : ''}`} onClick={() => setP({ ...p, avatar: a })}>{a}</button>
          ))}
        </div>
        <button className="btn btn-green" disabled={!p.name.trim()} onClick={() => { set((s) => ({ ...s, role: 'student', profile: { ...p, name: p.name.trim() } })); go(''); }}>
          Boshlash 🚀
        </button>
      </div>
    </div>
  );
}

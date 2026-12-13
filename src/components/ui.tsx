import { memo, useEffect, useState, type ReactNode } from 'react';
import katex from 'katex';
import { fmt } from '../lib/math';

// ---------- router ----------
export function useRoute(): string[] {
  const get = () => (location.hash.replace(/^#\/?/, '') || '').split('/').filter(Boolean).map(decodeURIComponent);
  const [r, setR] = useState(get);
  useEffect(() => {
    const on = () => {
      setR(get());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return r;
}
export const go = (path: string) => {
  location.hash = '#/' + path.replace(/^\//, '');
};
export const back = () => (history.length > 1 ? history.back() : go(''));

// ---------- math text ----------
const cache = new Map<string, string>();
function renderTex(src: string, display = false): string {
  const key = (display ? 'D' : 'I') + src;
  let html = cache.get(key);
  if (!html) {
    html = katex.renderToString(src, { throwOnError: false, displayMode: display, strict: 'ignore' });
    if (cache.size > 3000) cache.clear();
    cache.set(key, html);
  }
  return html;
}
/** Text with $...$ inline TeX */
export const Tex = memo(function Tex({ children, className }: { children: string; className?: string }) {
  const parts = children.split('$');
  const html = parts.map((p, i) => (i % 2 ? renderTex(p) : escapeHtml(p))).join('');
  return <span className={className} dangerouslySetInnerHTML={{ __html: html }} />;
});
const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export const AnswerTex = ({ value, unit }: { value: number; unit?: string }) => <Tex>{`$${fmt(value)}${unit ?? ''}$`}</Tex>;

// ---------- progress ring ----------
export function Ring({ value, size = 44, stroke = 5, color = 'var(--violet)', label }: { value: number; size?: number; stroke?: number; color?: string; label?: ReactNode }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(100, value));
  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        <circle cx={size / 2} cy={size / 2} r={r} stroke="var(--track)" strokeWidth={stroke} fill="none" />
        <circle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={stroke} fill="none" strokeDasharray={c} strokeDashoffset={c * (1 - v / 100)} strokeLinecap="round" transform={`rotate(-90 ${size / 2} ${size / 2})`} />
      </svg>
      <span style={{ fontSize: size * 0.26 }}>{label ?? `${Math.round(v)}%`}</span>
    </div>
  );
}

export function Bar({ value, color = 'var(--violet)', height = 10 }: { value: number; color?: string; height?: number }) {
  return (
    <div className="bar" style={{ height }}>
      <div style={{ width: `${Math.max(0, Math.min(100, value))}%`, background: color }} />
    </div>
  );
}

const WD = ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'];
/** Daily solved / correct columns */
export function DayBars({ days, goal }: { days: { key: string; n: number; ok: number }[]; goal?: number }) {
  const max = Math.max(goal ?? 0, ...days.map((d) => d.n), 5);
  const short = days.length > 7;
  return (
    <div className="daybars">
      {days.map((d) => {
        const wd = WD[(new Date(d.key + 'T00:00:00').getDay() + 6) % 7];
        return (
          <div key={d.key} className="daybar" title={`${d.key}: ${d.n} ta, ${d.ok} to‘g‘ri`}>
            <div className="daybar-col">
              {d.n > 0 && <small>{d.n}</small>}
              <div className="daybar-n" style={{ height: `${(d.n / max) * 100}%` }}>
                <div className="daybar-ok" style={{ height: d.n ? `${(d.ok / d.n) * 100}%` : 0 }} />
              </div>
            </div>
            <span>{short ? d.key.slice(8) : wd}</span>
          </div>
        );
      })}
    </div>
  );
}

export function Header({ title, onBack, right }: { title: ReactNode; onBack?: () => void; right?: ReactNode }) {
  return (
    <div className="topbar">
      {onBack ? (
        <button className="icon-btn" onClick={onBack} aria-label="Orqaga">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>
      ) : (
        <span style={{ width: 40 }} />
      )}
      <h1>{title}</h1>
      <span className="topbar-right">{right ?? <span style={{ width: 40 }} />}</span>
    </div>
  );
}

// ---------- keypad ----------
export function Keypad({ value, onChange, onSubmit, disabled }: { value: string; onChange: (v: string) => void; onSubmit: () => void; disabled?: boolean }) {
  useEffect(() => {
    if (disabled) return;
    const on = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (/^[0-9]$/.test(e.key)) onChange(value + e.key);
      else if (e.key === '-' || e.key === '−') onChange(value.startsWith('-') ? value.slice(1) : '-' + value);
      else if (e.key === ',' || e.key === '.') onChange(value + ',');
      else if (e.key === '/') onChange(value + '/');
      else if (e.key === 'Backspace') onChange(value.slice(0, -1));
      else if (e.key === 'Enter') onSubmit();
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, [value, onChange, onSubmit, disabled]);
  const press = (k: string) => {
    if (disabled) return;
    if (k === '⌫') onChange(value.slice(0, -1));
    else if (k === '±') onChange(value.startsWith('-') ? value.slice(1) : '-' + value);
    else if (value.length < 12) onChange(value + k);
  };
  return (
    <div className="keypad">
      {['1', '2', '3', '4', '5', '6', '7', '8', '9', '±', '0', ',', '/', '⌫'].map((k) => (
        <button key={k} className={`key ${k === '⌫' ? 'key-del' : ''} ${k === '/' ? 'key-wide' : ''}`} onClick={() => press(k)} disabled={disabled}>
          {k === '/' ? 'kasr  a/b' : k}
        </button>
      ))}
    </div>
  );
}

export function timeAgo(ts: number): string {
  const s = Math.round((Date.now() - ts) / 1000);
  if (s < 60) return 'hozirgina';
  if (s < 3600) return `${Math.floor(s / 60)} daqiqa oldin`;
  if (s < 86400) return `${Math.floor(s / 3600)} soat oldin`;
  return `${Math.floor(s / 86400)} kun oldin`;
}
export function daysUntil(date: string): number | null {
  if (!date) return null;
  const d = new Date(date + 'T00:00:00').getTime();
  if (isNaN(d)) return null;
  return Math.ceil((d - Date.now()) / 86400000);
}
export const fmtMin = (sec: number) => (sec < 3600 ? `${Math.round(sec / 60)} daq` : `${Math.floor(sec / 3600)} s ${Math.round((sec % 3600) / 60)} daq`);

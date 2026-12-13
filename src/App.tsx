import type { ReactElement } from 'react';
import { useStore } from './store';
import { useRoute, go } from './components/ui';
import { Home, Learn, TopicPage, Practice, Daily, Mistakes, ExamHub, Tasks } from './screens/Main';
import { ExamScreen } from './screens/Exam';
import { Profile, Settings, Onboarding } from './screens/Profile';
import { ParentHome, LiveChild, ReportView } from './screens/Parent';

const TABS = [
  { path: '', label: 'Asosiy', icon: <path d="M3 11l9-8 9 8v9a1 1 0 01-1 1h-5v-6h-6v6H4a1 1 0 01-1-1z" /> },
  { path: 'organish', label: 'O‘rganish', icon: <path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2zM4 21V5M8 7h7M8 11h5" /> },
  { path: 'imtihon', label: 'Imtihon', icon: <path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 01-10 0zM17 5h3v2a3 3 0 01-3 3M7 5H4v2a3 3 0 003 3" /> },
  { path: 'vazifalar', label: 'Vazifalar', icon: <path d="M9 11l3 3 8-8M20 12v7a2 2 0 01-2 2H6a2 2 0 01-2-2V5a2 2 0 012-2h9" /> },
  { path: 'profil', label: 'Profil', icon: <path d="M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0" /> },
];

function TabBar({ active }: { active: string }) {
  return (
    <nav className="tabbar">
      {TABS.map((t) => (
        <button key={t.path} className={active === t.path ? 'on' : ''} onClick={() => go(t.path)}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            {t.icon}
          </svg>
          <span>{t.label}</span>
        </button>
      ))}
    </nav>
  );
}

export default function App() {
  const { s } = useStore();
  const [a, b] = useRoute();

  // Pages that anyone can open (parents from a shared link)
  if (a === 'hisobot' && b) return <ReportView data={b} />;
  if (a === 'ota-ona') return b ? <LiveChild code={b.toUpperCase()} /> : <ParentHome />;
  if (s.role === 'parent' && !s.profile) return <ParentHome />;
  if (!s.profile) return <Onboarding />;

  let page: ReactElement;
  let tab: string | null = null;
  switch (a ?? '') {
    case '':
      page = <Home />;
      tab = '';
      break;
    case 'organish':
      page = <Learn />;
      tab = 'organish';
      break;
    case 'mavzu':
      page = <TopicPage id={b} />;
      break;
    case 'mashq':
      page = <Practice key={b} id={b} />;
      break;
    case 'kunlik':
      page = <Daily />;
      break;
    case 'xatolar':
      page = <Mistakes />;
      break;
    case 'imtihon':
      if (b === 'full' || b === 'quick') page = <ExamScreen kind={b} />;
      else {
        page = <ExamHub />;
        tab = 'imtihon';
      }
      break;
    case 'vazifalar':
      page = <Tasks />;
      tab = 'vazifalar';
      break;
    case 'profil':
      page = <Profile />;
      tab = 'profil';
      break;
    case 'sozlamalar':
      page = <Settings />;
      break;
    default:
      page = <Home />;
      tab = '';
  }
  return (
    <div className={tab !== null ? 'with-tabs' : ''}>
      {page}
      {tab !== null && <TabBar active={tab} />}
    </div>
  );
}

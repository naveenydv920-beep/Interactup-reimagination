import { useCallback, useEffect, useState } from 'react';
import { Navbar, Footer, PAGES } from './components/NavbarAndFooter';
import HeroAndArena from './components/HeroAndArena';
import ImmersionPortal from './components/ImmersionPortal';
import InteractiveTools from './components/InteractiveTools';
import CommunityAndCore from './components/CommunityAndCore';

const PAGE_IDS = PAGES.map((p) => p.id);
const DEFAULT_PAGE = 'home';

const readHash = () => {
  const id = window.location.hash.replace(/^#\/?/, '');
  return PAGE_IDS.includes(id) ? id : DEFAULT_PAGE;
};

/* ------------------------------------------------------------------ */
/* Sequential Page Stepper                                             */
/* ------------------------------------------------------------------ */
function PageStepper({ activePage, onNavigatePage }) {
  const index = PAGE_IDS.indexOf(activePage);
  const prev = index > 0 ? PAGES[index - 1] : null;
  const next = index < PAGES.length - 1 ? PAGES[index + 1] : null;

  const base =
    'group flex min-w-0 flex-1 flex-col rounded-2xl border px-4 py-3 text-left transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500';
  const enabled =
    'border-slate-200 bg-white hover:border-indigo-400 hover:shadow-lg hover:shadow-indigo-500/10 active:scale-[0.99] dark:border-white/10 dark:bg-white/5 dark:hover:border-indigo-400/60';
  const disabled = 'cursor-not-allowed border-transparent opacity-0';

  return (
    <nav aria-label="Page stepper" className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
      <div className="flex items-stretch gap-3">
        <button
          type="button"
          disabled={!prev}
          onClick={() => prev && onNavigatePage(prev.id)}
          className={`${base} ${prev ? enabled : disabled}`}
        >
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            ← Previous
          </span>
          <span className="truncate text-sm font-bold text-slate-900 dark:text-white">
            {prev?.label}
          </span>
        </button>

        <div className="hidden items-center px-2 text-xs font-semibold tabular-nums text-slate-500 dark:text-slate-400 sm:flex">
          {index + 1} / {PAGES.length}
        </div>

        <button
          type="button"
          disabled={!next}
          onClick={() => next && onNavigatePage(next.id)}
          className={`${base} items-end text-right ${next ? enabled : disabled}`}
        >
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Next: {next?.label} →
          </span>
          <span className="truncate text-sm font-bold text-indigo-600 dark:text-indigo-300">
            {next?.label}
          </span>
        </button>
      </div>
    </nav>
  );
}

/* ------------------------------------------------------------------ */
/* App                                                                 */
/* ------------------------------------------------------------------ */
export default function App() {
  const [activePage, setActivePage] = useState(readHash);
  const [darkMode, setDarkMode] = useState(true);
  const [activePersona, setActivePersona] = useState('all');

  // Hash <-> state sync (Back / Forward support)
  useEffect(() => {
    const onHashChange = () => setActivePage(readHash());
    window.addEventListener('hashchange', onHashChange);
    if (!window.location.hash) {
      window.history.replaceState(null, '', `#${DEFAULT_PAGE}`);
    }
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Dark mode class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  // Always land at top of the new page
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [activePage]);

  const navigatePage = useCallback((pageId) => {
    if (!PAGE_IDS.includes(pageId)) return;
    if (window.location.hash === `#${pageId}`) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    window.location.hash = pageId; // triggers hashchange -> setActivePage
  }, []);

  const toggleDarkMode = useCallback(() => setDarkMode((d) => !d), []);

  const sharedProps = { activePersona, onNavigatePage: navigatePage };

  let page;
  switch (activePage) {
    case 'immersion':
      page = <ImmersionPortal {...sharedProps} />;
      break;
    case 'speak-booth':
      page = <InteractiveTools section="speak-booth" {...sharedProps} />;
      break;
    case 'gallery':
      page = <CommunityAndCore section="gallery" {...sharedProps} />;
      break;
    case 'streak-arena':
      page = <InteractiveTools section="streak-arena" {...sharedProps} />;
      break;
    case 'circle-matches':
      page = <CommunityAndCore section="circle-matches" {...sharedProps} />;
      break;
    case 'launchpad':
      page = <CommunityAndCore section="launchpad" {...sharedProps} />;
      break;
    case 'committee':
      page = <CommunityAndCore section="committee" {...sharedProps} />;
      break;
    case 'home':
    default:
      page = <HeroAndArena {...sharedProps} />;
  }

  return (
    <div className="min-h-screen bg-white font-sans text-slate-900 antialiased transition-colors duration-300 dark:bg-slate-950 dark:text-slate-100">
      <style>{`
        @keyframes iu-page-in {
          from { opacity: 0; transform: translateY(8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .iu-page-enter { animation: iu-page-in 360ms cubic-bezier(0.22, 1, 0.36, 1) both; }
        @media (prefers-reduced-motion: reduce) {
          .iu-page-enter { animation: none; }
        }
      `}</style>

      <Navbar
        activePage={activePage}
        onNavigatePage={navigatePage}
        darkMode={darkMode}
        onToggleDarkMode={toggleDarkMode}
        activePersona={activePersona}
        onPersonaChange={setActivePersona}
      />

      {/* Only the active page is mounted; key forces a fresh fade-in per page */}
      <main key={activePage} className="iu-page-enter min-h-[70vh]">
        {page}
      </main>

      <PageStepper activePage={activePage} onNavigatePage={navigatePage} />

      {/* Bottom padding keeps footer clear of the mobile tab bar */}
      <div className="pb-[72px] md:pb-0">
        <Footer onNavigatePage={navigatePage} />
      </div>
    </div>
  );
}
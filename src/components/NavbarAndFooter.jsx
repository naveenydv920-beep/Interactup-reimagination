import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

/* ------------------------------------------------------------------ */
/* Shared config (single source of truth for the 8-page sequence)      */
/* ------------------------------------------------------------------ */
export const PAGES = [
  { id: 'home', label: 'Home' },
  { id: 'immersion', label: 'Immersion' },
  { id: 'speak-booth', label: 'Speak 30s' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'streak-arena', label: 'Streak Arena' },
  { id: 'circle-matches', label: 'Circle Matches' },
  { id: 'launchpad', label: 'Launchpad' },
  { id: 'committee', label: 'Committee' },
];

export const PERSONAS = [
  { id: 'all', label: 'All' },
  { id: 'students', label: 'Students' },
  { id: 'colleges', label: 'Colleges' },
  { id: 'startups', label: 'Startups' },
];

/* ------------------------------------------------------------------ */
/* Icons                                                               */
/* ------------------------------------------------------------------ */
const iconProps = {
  width: 22,
  height: 22,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
};

const HomeIcon = () => (
  <svg {...iconProps}>
    <path d="M3 11.5 12 4l9 7.5" />
    <path d="M5.5 10v9.5h13V10" />
    <path d="M10 19.5v-5h4v5" />
  </svg>
);
const MicIcon = () => (
  <svg {...iconProps}>
    <rect x="9" y="3" width="6" height="11" rx="3" />
    <path d="M5.5 11a6.5 6.5 0 0 0 13 0" />
    <path d="M12 17.5V21" />
  </svg>
);
const GalleryIcon = () => (
  <svg {...iconProps}>
    <rect x="3.5" y="3.5" width="17" height="17" rx="4" />
    <circle cx="9" cy="9" r="1.6" />
    <path d="m4 17 5-4.5 4 3.5 3-2.5 4 3.5" />
  </svg>
);
const ImmersionIcon = () => (
  <svg {...iconProps}>
    <path d="M12 3 4 7.5v9L12 21l8-4.5v-9L12 3Z" />
    <path d="M4 7.5 12 12l8-4.5" />
    <path d="M12 12v9" />
  </svg>
);
const CirclesIcon = () => (
  <svg {...iconProps}>
    <circle cx="9" cy="12" r="5.5" />
    <circle cx="15.5" cy="12" r="5.5" />
  </svg>
);
const SunIcon = () => (
  <svg {...iconProps} width={18} height={18}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2.5v2M12 19.5v2M4.6 4.6 6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4" />
  </svg>
);
const MoonIcon = () => (
  <svg {...iconProps} width={18} height={18}>
    <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
  </svg>
);
const LockIcon = () => (
  <svg {...iconProps} width={16} height={16}>
    <rect x="5" y="11" width="14" height="9" rx="2.5" />
    <path d="M8 11V8a4 4 0 0 1 8 0v3" />
  </svg>
);

/* ------------------------------------------------------------------ */
/* Logo                                                                */
/* ------------------------------------------------------------------ */
function Logo({ onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="InteractUp — go to home"
      className="group flex items-center gap-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-lg"
    >
      <span className="relative grid h-9 w-9 shrink-0 place-items-center rounded-[10px] bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500 shadow-lg shadow-indigo-500/30 transition-transform duration-200 group-hover:scale-105 group-active:scale-95">
        <span className="absolute inset-[3px] rounded-[7px] border border-white/25" />
        <span className="relative text-[13px] font-black tracking-tight text-white">IU</span>
      </span>
      <span className="flex flex-col leading-none">
        <span className="text-[17px] font-black tracking-tight text-slate-900 dark:text-white">
          INTERACTUP
        </span>
        <span className="mt-1 text-[8.5px] font-semibold tracking-[0.22em] text-slate-500 dark:text-slate-400">
          ACCELERATING POTENTIAL
        </span>
      </span>
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Small controls                                                      */
/* ------------------------------------------------------------------ */
function ThemeToggle({ darkMode, onToggleDarkMode, className = '' }) {
  return (
    <button
      type="button"
      onClick={onToggleDarkMode}
      aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
      className={`grid h-9 w-9 place-items-center rounded-full border border-slate-200 bg-white/70 text-slate-700 transition hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10 ${className}`}
    >
      {darkMode ? <SunIcon /> : <MoonIcon />}
    </button>
  );
}

function PersonaPills({ activePersona, onPersonaChange, className = '' }) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">View as</span>
      <div
        role="group"
        aria-label="View as persona"
        className="flex flex-wrap gap-1 rounded-full border border-slate-200 bg-slate-100/80 p-1 dark:border-white/10 dark:bg-white/5"
      >
        {PERSONAS.map((p) => {
          const active = activePersona === p.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => onPersonaChange(p.id)}
              aria-pressed={active}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                active
                  ? 'bg-gradient-to-r from-indigo-500 to-violet-500 text-white shadow'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              {p.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function TeamLoginButton({ session, onClick, className = '' }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center justify-center gap-2 rounded-full border border-indigo-500/40 bg-gradient-to-r from-indigo-500/10 to-fuchsia-500/10 px-4 py-2 text-[13px] font-semibold text-indigo-700 transition hover:border-indigo-500 hover:from-indigo-500/20 hover:to-fuchsia-500/20 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-indigo-200 ${className}`}
    >
      {session ? (
        <span className="grid h-5 w-5 place-items-center rounded-full bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-[10px] font-black text-white">
          {session.name[0]}
        </span>
      ) : (
        <LockIcon />
      )}
      {session ? 'Team Dashboard' : 'Team Login'}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Team & Lead Login Modal (front-end preview — no real authentication) */
/* ------------------------------------------------------------------ */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const nameFromEmail = (email) =>
  email
    .split('@')[0]
    .split(/[._-]+/)
    .filter(Boolean)
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(' ') || 'Team Member';

function TeamLoginModal({ session, onLogin, onLogout, onClose, onNavigatePage }) {
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [role, setRole] = useState('member');
  const [showPass, setShowPass] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const emailRef = useRef(null);
  const timerRef = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && closeRef.current();
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    emailRef.current?.focus();
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
      clearTimeout(timerRef.current);
    };
  }, []);

  const submit = (e) => {
    e.preventDefault();
    const next = {};
    const em = email.trim();
    if (!em) next.email = 'Enter your team email.';
    else if (!EMAIL_RE.test(em)) next.email = 'Enter a valid email address.';
    if (!pass) next.pass = 'Enter your passcode.';
    else if (pass.length < 6) next.pass = 'Passcode must be at least 6 characters.';
    setErrors(next);
    if (Object.keys(next).length) return;
    setLoading(true);
    timerRef.current = setTimeout(() => {
      setLoading(false);
      onLogin({ email: em, name: nameFromEmail(em), role });
    }, 700);
  };

  const field =
    'w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 dark:border-white/15 dark:bg-white/5 dark:text-white dark:placeholder:text-slate-500';

  const quick = [
    { id: 'circle-matches', label: 'Circle Matches' },
    { id: 'launchpad', label: 'Launchpad' },
    { id: 'committee', label: 'Committee' },
    { id: 'gallery', label: 'Gallery' },
  ];

  return createPortal(
    <div className="fixed inset-0 z-[70] flex items-end justify-center p-3 sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label="InteractUp Team and Lead Login">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative max-h-[92vh] w-full max-w-md overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 text-slate-900 shadow-2xl dark:border-white/10 dark:bg-slate-900 dark:text-white sm:p-8">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full text-slate-500 transition hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-slate-300 dark:hover:bg-white/10"
        >
          <svg {...iconProps} width={18} height={18}>
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>

        {session ? (
          <div>
            <div className="flex items-center gap-3 pr-8">
              <span className="grid h-12 w-12 place-items-center rounded-full bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-lg font-black text-white">
                {session.name[0]}
              </span>
              <div className="min-w-0">
                <h2 className="truncate text-xl font-bold">Welcome, {session.name}</h2>
                <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                  {session.role === 'lead' ? 'Team Lead' : 'Team Member'} · {session.email}
                </p>
              </div>
            </div>

            <p className="mt-5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Dashboard preview · sample data
            </p>
            <div className="mt-2 grid grid-cols-3 gap-2 text-center">
              {[
                { v: session.role === 'lead' ? '6' : '3', l: 'Circles' },
                { v: session.role === 'lead' ? '42' : '18', l: 'Members' },
                { v: session.role === 'lead' ? '5' : '2', l: 'Pending' },
              ].map((s) => (
                <div key={s.l} className="rounded-2xl border border-slate-200 bg-slate-50 py-3 dark:border-white/10 dark:bg-white/5">
                  <p className="text-xl font-extrabold">{s.v}</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">{s.l}</p>
                </div>
              ))}
            </div>

            <p className="mt-5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Quick links</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {quick.map((q) => (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => {
                    onClose();
                    onNavigatePage(q.id);
                  }}
                  className="rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold transition hover:border-indigo-500 hover:text-indigo-600 dark:border-white/10 dark:hover:text-white"
                >
                  {q.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onLogout}
              className="mt-6 w-full rounded-full border border-slate-300 py-2.5 text-sm font-semibold transition hover:bg-slate-100 dark:border-white/15 dark:hover:bg-white/10"
            >
              Sign out
            </button>
          </div>
        ) : (
          <form onSubmit={submit} noValidate>
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500 text-white shadow-lg shadow-indigo-500/30">
              <LockIcon />
            </span>
            <h2 className="mt-4 text-2xl font-bold">InteractUp Team Login</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Sign in as a team member or circle lead.</p>

            <div role="radiogroup" aria-label="Login role" className="mt-5 grid grid-cols-2 gap-1 rounded-full border border-slate-200 bg-slate-100/80 p-1 dark:border-white/10 dark:bg-white/5">
              {[
                { id: 'member', label: 'Team Member' },
                { id: 'lead', label: 'Lead' },
              ].map((r) => (
                <button
                  key={r.id}
                  type="button"
                  role="radio"
                  aria-checked={role === r.id}
                  onClick={() => setRole(r.id)}
                  className={`rounded-full py-1.5 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                    role === r.id
                      ? 'bg-gradient-to-r from-indigo-500 to-violet-500 text-white shadow'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <label htmlFor="tl-email" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  Email
                </label>
                <input
                  id="tl-email"
                  ref={emailRef}
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setErrors((s) => ({ ...s, email: undefined }));
                  }}
                  placeholder="name@interactup.com"
                  aria-invalid={!!errors.email}
                  className={field}
                />
                {errors.email && (
                  <p role="alert" className="mt-1 text-xs text-rose-500">
                    {errors.email}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="tl-pass" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  Passcode
                </label>
                <div className="relative">
                  <input
                    id="tl-pass"
                    type={showPass ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={pass}
                    onChange={(e) => {
                      setPass(e.target.value);
                      setErrors((s) => ({ ...s, pass: undefined }));
                    }}
                    placeholder="At least 6 characters"
                    aria-invalid={!!errors.pass}
                    className={`${field} pr-16`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((s) => !s)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full px-2.5 py-1 text-xs font-semibold text-indigo-600 hover:bg-indigo-500/10 dark:text-indigo-300"
                  >
                    {showPass ? 'Hide' : 'Show'}
                  </button>
                </div>
                {errors.pass && (
                  <p role="alert" className="mt-1 text-xs text-rose-500">
                    {errors.pass}
                  </p>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-6 w-full rounded-full bg-gradient-to-r from-indigo-500 to-fuchsia-500 py-2.5 text-sm font-bold text-white shadow-lg shadow-indigo-500/30 transition hover:brightness-110 active:scale-[0.99] disabled:opacity-70"
            >
              {loading ? 'Signing in…' : `Sign in as ${role === 'lead' ? 'Lead' : 'Team Member'}`}
            </button>
            <p className="mt-3 text-center text-[11px] text-slate-500 dark:text-slate-400">
              Preview mode: any valid email and a 6+ character passcode opens the dashboard preview.
            </p>
          </form>
        )}
      </div>
    </div>,
    document.body
  );
}

/* ------------------------------------------------------------------ */
/* Navbar                                                              */
/* ------------------------------------------------------------------ */
export function Navbar({
  activePage,
  onNavigatePage,
  darkMode,
  onToggleDarkMode,
  activePersona,
  onPersonaChange,
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [session, setSession] = useState(null);

  const go = (id) => {
    setDrawerOpen(false);
    onNavigatePage(id);
  };

  const openLogin = () => {
    setDrawerOpen(false);
    setLoginOpen(true);
  };

  // Close drawer on Escape + lock body scroll while open
  useEffect(() => {
    if (!drawerOpen) return undefined;
    const onKey = (e) => e.key === 'Escape' && setDrawerOpen(false);
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [drawerOpen]);

  const tabs = [
    { id: 'home', label: 'Home', Icon: HomeIcon },
    { id: 'speak-booth', label: 'Speak 30s', Icon: MicIcon },
    { id: 'gallery', label: 'Gallery', Icon: GalleryIcon },
    { id: 'immersion', label: 'Immersion', Icon: ImmersionIcon },
    { id: 'circle-matches', label: 'Circles', Icon: CirclesIcon },
  ];

  return (
    <>
      {/* ---------------- Desktop / MacBook ---------------- */}
      <header className="sticky top-0 z-40 hidden border-b border-slate-200/80 bg-white/80 backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/80 md:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-3">
          <Logo onClick={() => go('home')} />
          <div className="flex items-center gap-4">
            <PersonaPills activePersona={activePersona} onPersonaChange={onPersonaChange} />
            <TeamLoginButton session={session} onClick={openLogin} />
            <ThemeToggle darkMode={darkMode} onToggleDarkMode={onToggleDarkMode} />
          </div>
        </div>
        <nav aria-label="Primary" className="mx-auto max-w-7xl px-4 pb-2">
          <ul className="flex flex-wrap items-center gap-0.5">
            {PAGES.map((p) => {
              const active = activePage === p.id;
              return (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => go(p.id)}
                    aria-current={active ? 'page' : undefined}
                    className={`relative rounded-md px-3 py-1.5 text-[13px] font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                      active
                        ? 'text-indigo-600 dark:text-white'
                        : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                    }`}
                  >
                    {p.label}
                    {active && (
                      <span className="absolute inset-x-3 -bottom-2 h-0.5 rounded-full bg-gradient-to-r from-indigo-500 to-fuchsia-500" />
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      </header>

      {/* ---------------- Mobile top bar ---------------- */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/85 md:hidden">
        <div className="flex items-center justify-between gap-2 px-3 py-2.5">
          <div className="flex min-w-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
              aria-expanded={drawerOpen}
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-slate-800 transition hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-slate-100 dark:hover:bg-white/10"
            >
              {/* Gemini-style 2-line minimal menu */}
              <span className="flex flex-col items-start gap-[6px]">
                <span className="h-0.5 w-6 rounded-full bg-current" />
                <span className="h-0.5 w-4 rounded-full bg-current" />
              </span>
            </button>
            <Logo onClick={() => go('home')} />
          </div>
          <ThemeToggle darkMode={darkMode} onToggleDarkMode={onToggleDarkMode} />
        </div>
      </header>

      {/* ---------------- Mobile left slide-over drawer ---------------- */}
      <div
        className={`fixed inset-0 z-50 md:hidden ${drawerOpen ? '' : 'pointer-events-none'}`}
        aria-hidden={!drawerOpen}
      >
        <div
          onClick={() => setDrawerOpen(false)}
          className={`absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity duration-300 ${
            drawerOpen ? 'opacity-100' : 'opacity-0'
          }`}
        />
        <aside
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className={`absolute inset-y-0 left-0 flex w-[82%] max-w-xs flex-col bg-white shadow-2xl transition-transform duration-300 ease-out dark:bg-slate-950 ${
            drawerOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-white/10">
            <Logo onClick={() => go('home')} />
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="Close menu"
              className="grid h-9 w-9 place-items-center rounded-full text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10"
            >
              <svg {...iconProps} width={18} height={18}>
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>

          <nav aria-label="Mobile" className="flex-1 overflow-y-auto px-3 py-3">
            <ul className="space-y-1">
              {PAGES.map((p) => {
                const active = activePage === p.id;
                return (
                  <li key={p.id}>
                    <button
                      type="button"
                      onClick={() => go(p.id)}
                      aria-current={active ? 'page' : undefined}
                      className={`flex w-full items-center rounded-xl px-3 py-2.5 text-left text-[15px] font-semibold transition ${
                        active
                          ? 'bg-gradient-to-r from-indigo-500/15 to-fuchsia-500/10 text-indigo-600 dark:text-white'
                          : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/5'
                      }`}
                    >
                      {p.label}
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="space-y-4 border-t border-slate-200 p-4 dark:border-white/10">
            <PersonaPills
              activePersona={activePersona}
              onPersonaChange={onPersonaChange}
              className="flex-col !items-start"
            />
            <TeamLoginButton session={session} onClick={openLogin} className="w-full" />
          </div>
        </aside>
      </div>

      {/* ---------------- Mobile Instagram-style bottom tab bar ---------------- */}
      <nav
        aria-label="Quick tabs"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/90 md:hidden"
      >
        <ul className="grid grid-cols-5">
          {tabs.map(({ id, label, Icon }) => {
            const active = activePage === id;
            return (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => go(id)}
                  aria-current={active ? 'page' : undefined}
                  className={`relative flex w-full flex-col items-center gap-0.5 py-2 text-[10px] font-semibold transition active:scale-95 ${
                    active
                      ? 'text-indigo-600 dark:text-white'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {active && (
                    <span className="absolute inset-x-4 top-0 h-0.5 rounded-full bg-gradient-to-r from-indigo-500 to-fuchsia-500 shadow-[0_0_12px_2px_rgba(99,102,241,0.65)]" />
                  )}
                  <span className={active ? 'drop-shadow-[0_0_8px_rgba(99,102,241,0.7)]' : ''}>
                    <Icon />
                  </span>
                  {label}
                  <span
                    className={`h-1 w-1 rounded-full transition ${
                      active ? 'bg-indigo-500 shadow-[0_0_6px_2px_rgba(99,102,241,0.7)]' : 'bg-transparent'
                    }`}
                  />
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* ---------------- Team Login modal (outside blurred headers) ---------------- */}
      {loginOpen && (
        <TeamLoginModal
          session={session}
          onLogin={(s) => setSession(s)}
          onLogout={() => {
            setSession(null);
            setLoginOpen(false);
          }}
          onClose={() => setLoginOpen(false)}
          onNavigatePage={onNavigatePage}
        />
      )}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Footer                                                              */
/* ------------------------------------------------------------------ */
export function Footer({ onNavigatePage }) {
  return (
    <footer className="border-t border-slate-200 bg-slate-50 dark:border-white/10 dark:bg-slate-950">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-12 md:grid-cols-[1.2fr_2fr]">
        <div>
          <Logo onClick={() => onNavigatePage('home')} />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Practice real conversations, build streaks, and meet people who push you forward.
          </p>
        </div>

        <div>
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">Quick Links</h2>
          <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2.5 sm:grid-cols-4">
            {PAGES.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  onClick={() => onNavigatePage(p.id)}
                  className="text-left text-sm text-slate-600 transition hover:text-indigo-600 focus:outline-none focus-visible:underline dark:text-slate-400 dark:hover:text-white"
                >
                  {p.label}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-200 px-6 py-5 text-center text-xs text-slate-500 dark:border-white/10 dark:text-slate-500">
        © {new Date().getFullYear()} InteractUp. All rights reserved.
      </div>
    </footer>
  );
}

export default Navbar;
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ACTIVE_COMPETITIONS,
  CLUBS_LIST,
  COMMITTEE,
  GALLERY_ITEMS,
} from '../data/interactupData';

/* ========================================================================== */
/* Theme helpers (Light & Dark via CSS variables)                              */
/* ========================================================================== */
const BORDER = 'border border-[color-mix(in_srgb,var(--text-primary)_15%,transparent)]';
const SURFACE = 'bg-[color-mix(in_srgb,var(--text-primary)_6%,transparent)]';
const SURFACE_HOVER = 'hover:bg-[color-mix(in_srgb,var(--text-primary)_10%,transparent)]';
const INPUT = `w-full rounded-xl px-4 py-2.5 text-sm ${SURFACE} ${BORDER} text-[var(--text-primary)] placeholder:opacity-50 focus:outline-none focus:border-orange-500`;
const BTN_PRIMARY =
  'inline-flex items-center justify-center rounded-full bg-orange-500 px-6 py-2.5 text-sm font-semibold text-white transition hover:brightness-110 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-400';
const BTN_GHOST = `inline-flex items-center justify-center rounded-full px-5 py-2.5 text-sm font-semibold ${BORDER} transition hover:border-orange-500 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-400`;

// Zero-specificity fallbacks: your own --bg-primary / --text-primary always win.
const THEME_CSS = `
:where(:root){--bg-primary:#ffffff;--text-primary:#0f172a}
:where(.dark){--bg-primary:#020617;--text-primary:#f1f5f9}
@keyframes cc-ping{0%{transform:scale(1);opacity:.7}100%{transform:scale(2.4);opacity:0}}
.cc-ping{animation:cc-ping 1.6s ease-out infinite}
@media (prefers-reduced-motion: reduce){.cc-ping{animation:none}}
`;

const WA = '919999999999';
const waLink = (text) => `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;

const VALID_SECTIONS = ['gallery', 'circle-matches', 'launchpad', 'committee'];

/* ========================================================================== */
/* Supplemental data (items not present in interactupData.js)                  */
/* Everything exported from interactupData.js is rendered untouched below.     */
/* ========================================================================== */
const GR = {
  red: 'linear-gradient(135deg, #be123c 0%, #f97316 100%)',
  green: 'linear-gradient(135deg, #059669 0%, #84cc16 100%)',
  blue: 'linear-gradient(135deg, #1e3a8a 0%, #06b6d4 100%)',
  indigo: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
  magenta: 'linear-gradient(135deg, #a21caf 0%, #f43f5e 100%)',
  night: 'linear-gradient(135deg, #0f172a 0%, #6366f1 100%)',
  teal: 'linear-gradient(135deg, #0f766e 0%, #0ea5e9 100%)',
  amber: 'linear-gradient(135deg, #9a3412 0%, #fbbf24 100%)',
};

const ux = (id, w = 900) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

// Filter + speaker + media-type metadata for the items that live in GALLERY_ITEMS
const GALLERY_META = {
  'gal-1': { filter: 'Debates & Battles', speaker: 'Aarav Mehta', kind: 'photo' },
  'gal-2': { filter: 'Workshops & Meetups', speaker: 'Simran Kaur', kind: 'photo' },
  'gal-3': { filter: 'Workshops & Meetups', speaker: 'Kabir Malhotra', kind: 'photo' },
  'gal-4': { filter: 'Workshops & Meetups', speaker: 'Pooja Nair', kind: 'photo' },
  'gal-5': { filter: 'Reels & Clips', speaker: 'Dr. Neha Sethi', kind: 'video', duration: '0:58' },
  'gal-6': { filter: 'Leader Talks', speaker: 'Ananya Rao', kind: 'photo' },
};

const gx = (n, title, filter, speaker, photo, gradient, imageCaption, kind = 'photo', duration) => ({
  id: `gal-${n}`,
  title,
  category: filter,
  filter,
  speaker,
  kind,
  duration,
  imageUrl: ux(photo),
  fallbackGradient: gradient,
  imageCaption,
});

const EXTRA_GALLERY = [
  gx(7, '30-Second Speak Booth Highlights', 'Reels & Clips', 'Riya Kapoor', 'photo-1475721027785-f74eccf877e2', GR.red, 'Quick-fire speeches from the Speak Booth', 'video', '0:30'),
  gx(8, 'Open Mic Night Recap', 'Reels & Clips', 'Open Mic & Music Club', 'photo-1511671782779-c97d3d27a1d4', GR.magenta, 'Performers on the open mic stage', 'video', '1:12'),
  gx(9, 'Impromptu Round: Best Moments', 'Reels & Clips', 'Dev Khanna', 'photo-1485827404703-89b55fcc595e', GR.indigo, 'Impromptu round with live audience reactions', 'video', '0:45'),
  gx(10, 'Fearless Stage: First-Time Speakers', 'Reels & Clips', 'Dr. Neha Sethi', 'photo-1488190211105-8b0e65b80b4e', GR.amber, 'First-time speakers finding their voice', 'video', '1:05'),
  gx(11, 'Founder Fireside Chat', 'Leader Talks', 'Ananya Rao', 'photo-1504384308090-c894fdcc538d', GR.green, 'Founders sharing building-in-public stories', 'video', '14:20'),
  gx(12, 'Leading Without a Title', 'Leader Talks', 'Arjun Singhania', 'photo-1519389950473-47ba0277781c', GR.indigo, 'Leadership talk to a student audience'),
  gx(13, 'Storytelling for Leaders', 'Leader Talks', 'Meera Iyer', 'photo-1456513080510-7bf3a84b82f8', GR.amber, 'Speaker using narrative to hold a room', 'video', '9:48'),
  gx(14, 'From Campus to Career', 'Leader Talks', 'Rohan Bhatia', 'photo-1551288049-bebda4e38f71', GR.blue, 'Mentor talk on first-job readiness'),
  gx(15, 'Oxford-Style Showdown', 'Debates & Battles', 'Vikram Joshi', 'photo-1542744173-8e7e53415bb0', GR.blue, 'Two teams face off in an Oxford-style debate'),
  gx(16, 'Parliamentary Semi-Finals', 'Debates & Battles', 'Aarav Mehta', 'photo-1505373877841-8d25f7d46678', GR.red, 'Parliamentary debate semi-final round', 'video', '2:10'),
  gx(17, 'Model UN Committee Clash', 'Debates & Battles', 'Vikram Joshi', 'photo-1524178232363-1fb2b075b655', GR.teal, 'Delegates negotiating in committee'),
  gx(18, 'Resume & LinkedIn Clinic', 'Workshops & Meetups', 'Rohan Bhatia', 'photo-1517048676732-d65bc937f952', GR.night, 'Participants reviewing resumes with mentors'),
  gx(19, 'Code & Create Hack Day', 'Workshops & Meetups', 'Ishaan Verma', 'photo-1517694712202-14dd9538aa97', GR.indigo, 'Builders pair-programming at a hack day'),
];

const GALLERY = (() => {
  const base = GALLERY_ITEMS.map((item) => ({
    kind: 'photo',
    speaker: 'InteractUp Team',
    filter: 'Workshops & Meetups',
    ...(GALLERY_META[item.id] || {}),
    ...item,
  }));
  const ids = new Set(base.map((b) => b.id));
  return [...base, ...EXTRA_GALLERY.filter((g) => !ids.has(g.id))];
})();

const GALLERY_FILTERS = ['All', 'Reels & Clips', 'Leader Talks', 'Debates & Battles', 'Workshops & Meetups'];

// Sample "online now" peers for the matcher UI
const PEERS = [
  { id: 'p1', name: 'Ishita S.', college: 'Delhi University', goal: 'Looking for a debate partner', club: 'Debate Society' },
  { id: 'p2', name: 'Rahul M.', college: 'IIT Delhi', goal: 'Wants to practise pitch decks', club: 'Pitch Perfect Lab' },
  { id: 'p3', name: 'Aisha K.', college: 'Amity Noida', goal: 'Working on stage anxiety', club: 'Fearless Stage Program' },
  { id: 'p4', name: 'Karan V.', college: 'Christ University', goal: 'Prepping for GD & interviews', club: 'Group Discussion Arena' },
];

const QUIZ = [
  {
    id: 'goal',
    q: 'What do you want to get better at?',
    options: [
      { id: 'speak', label: 'Speak with confidence', icon: '🎤' },
      { id: 'career', label: 'Crack interviews & GDs', icon: '💼' },
      { id: 'build', label: 'Pitch & build a startup', icon: '🚀' },
      { id: 'lead', label: 'Lead & influence people', icon: '🧭' },
    ],
  },
  {
    id: 'style',
    q: 'Which setting fits you best?',
    options: [
      { id: 'safe', label: 'Small, supportive circles', icon: '🌱' },
      { id: 'compete', label: 'Competitive stages', icon: '🏆' },
      { id: 'create', label: 'Stories & creativity', icon: '✍️' },
      { id: 'tech', label: 'Tech & analytical topics', icon: '💡' },
    ],
  },
  {
    id: 'time',
    q: 'When are you usually free?',
    options: [
      { id: 'weekday', label: 'Weekday evenings', icon: '🌆' },
      { id: 'weekend', label: 'Weekends', icon: '☀️' },
      { id: 'any', label: 'Anytime works', icon: '🕒' },
    ],
  },
];

const GOAL_MAP = {
  speak: ['club-public-speaking', 'club-stage-anxiety', 'club-peer-circles', 'club-debate', 'club-storytelling'],
  career: ['club-interview-prep', 'club-gd', 'club-case-solvers', 'club-campus-ambassadors'],
  build: ['club-startup-pitch', 'club-case-solvers', 'club-tech-talks', 'club-leadership'],
  lead: ['club-leadership', 'club-campus-ambassadors', 'club-mun', 'club-inclusion', 'club-debate'],
};
const STYLE_MAP = {
  safe: ['club-peer-circles', 'club-stage-anxiety', 'club-inclusion', 'club-gd'],
  compete: ['club-debate', 'club-mun', 'club-case-solvers', 'club-mind-games', 'club-startup-pitch'],
  create: ['club-storytelling', 'club-public-speaking', 'club-mind-games'],
  tech: ['club-tech-talks', 'club-case-solvers', 'club-startup-pitch'],
};
const isWeekend = (s = '') => /Sat|Sun/.test(s);
const isWeekday = (s = '') => /Mon|Tue|Wed|Thu|Fri/.test(s);

const PODS = [
  {
    id: 'pod-ca',
    name: 'CA Pod',
    subtitle: 'Chartered Accountants & Finance',
    brings: ['Financial modelling', 'Compliance & GST', 'Fundraising readiness'],
    seeks: 'Tech & product co-founders',
    seats: 3,
    gradient: GR.amber,
    icon: '📊',
  },
  {
    id: 'pod-mba',
    name: 'MBA Pod',
    subtitle: 'Business Strategy & Operations',
    brings: ['Go-to-market', 'Brand & growth', 'Operations design'],
    seeks: 'Engineers & finance partners',
    seats: 4,
    gradient: GR.blue,
    icon: '📈',
  },
  {
    id: 'pod-tech',
    name: 'Tech Pod',
    subtitle: 'Engineers & Product Builders',
    brings: ['Full-stack builds', 'AI / ML prototypes', 'Product design'],
    seeks: 'Business & finance co-founders',
    seats: 5,
    gradient: GR.indigo,
    icon: '💻',
  },
];

const NUTRIENTS = [
  { id: 'mn-focus', name: 'Focus Reset', length: '21 days', starts: 'Mon, 7 Dec', seats: 12, desc: 'Deep-work routines and distraction control for exam and project seasons.', gradient: GR.indigo, icon: '🎯' },
  { id: 'mn-calm', name: 'Stage Calm', length: '14 days', starts: 'Thu, 10 Dec', seats: 10, desc: 'Breathing, grounding and pre-speech rituals to settle nerves before you go on.', gradient: GR.magenta, icon: '🫧' },
  { id: 'mn-rhythm', name: 'Sleep & Study Rhythm', length: '28 days', starts: 'Mon, 14 Dec', seats: 15, desc: 'Build a steady sleep, study and movement rhythm that sustains high performance.', gradient: GR.teal, icon: '🌙' },
  { id: 'mn-declutter', name: 'Digital Declutter', length: '10 days', starts: 'Mon, 4 Jan', seats: 20, desc: 'Reset screen habits and reclaim attention with a guided peer challenge.', gradient: GR.green, icon: '📵' },
];

const LOCAL_EVENTS = [
  { id: 'ev-arena', title: 'AdMack Pitch Arena — Live Round', category: 'Pitching', dateLabel: 'Sat, 19 Dec 2026 · 6:00 PM', note: 'Three-minute pitches, two-minute Q&A, founder judges.', gradient: GR.night, slots: ['Pitch slot — 6:00 PM', 'Pitch slot — 6:30 PM', 'Audience seat'] },
  { id: 'ev-openmic', title: 'Open Mic Night', category: 'Performing Arts', dateLabel: 'Fri, 11 Dec 2026 · 8:00 PM', note: 'Poetry, music and spoken word. Performers and audience welcome.', gradient: GR.magenta, slots: ['Performer slot — 8:00 PM', 'Performer slot — 8:30 PM', 'Audience seat'] },
  { id: 'ev-ambassador', title: 'Campus Ambassador Orientation', category: 'Community', dateLabel: 'Sun, 13 Dec 2026 · 4:00 PM', note: 'Learn how to host a chapter and run events at your college.', gradient: GR.teal, slots: ['Session — 4:00 PM', 'Session — 6:00 PM'] },
  { id: 'ev-clinic', title: 'Resume & LinkedIn Clinic', category: 'Careers', dateLabel: 'Thu, 17 Dec 2026 · 7:00 PM', note: 'One-to-one profile reviews with industry mentors.', gradient: GR.blue, slots: ['Review — 7:00 PM', 'Review — 7:30 PM', 'Review — 8:00 PM'] },
];

const fmtDate = (iso) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

const ANNOUNCEMENTS = [
  ...ACTIVE_COMPETITIONS.map((c) => ({
    id: c.id,
    title: c.title,
    category: c.category,
    dateLabel: `Registrations close ${fmtDate(c.deadline)}`,
    note: `Prize: ${c.prize} · ${c.participants}+ participants`,
    imageUrl: c.imageUrl,
    gradient: c.fallbackGradient,
    slots: ['Team slot A — Morning', 'Team slot B — Afternoon', 'Individual entry'],
  })),
  ...LOCAL_EVENTS,
];

const SHWETA = {
  id: 'com-shweta',
  name: 'Mrs. Shweta Shukla',
  role: 'Core Committee Lead & Mentor',
  bio: 'Guides InteractUp’s vision and mentors the core committee, shaping programs that help students communicate and lead with confidence.',
  fallbackGradient: 'linear-gradient(135deg, #ea580c 0%, #db2777 100%)',
};

const MEMBERS = [SHWETA, ...COMMITTEE.filter((m) => m.name !== SHWETA.name)];

/* ========================================================================== */
/* Small shared building blocks                                                */
/* ========================================================================== */
const initials = (name = '') =>
  name
    .split(/\s+/)
    .filter((w) => w && !w.endsWith('.'))
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');

const secs = (d = '0:00') => {
  const [m, s] = d.split(':').map(Number);
  return (m || 0) * 60 + (s || 0);
};
const mmss = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

function MediaImage({ src, gradient, alt, className = '', imgClassName = '', children }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  return (
    <div className={`overflow-hidden ${className}`} style={{ background: gradient }}>
      {src && !failed && (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          onError={() => setFailed(true)}
          className={`absolute inset-0 h-full w-full object-cover ${imgClassName}`}
        />
      )}
      {children}
    </div>
  );
}

function SectionHeader({ eyebrow, title, subtitle }) {
  return (
    <header className="mb-10 md:mb-12">
      <p className="text-sm font-semibold uppercase tracking-widest text-orange-500">{eyebrow}</p>
      <h2 className="mt-2 text-3xl font-extrabold md:text-5xl">{title}</h2>
      {subtitle && <p className="mt-3 max-w-2xl opacity-70">{subtitle}</p>}
    </header>
  );
}

function SubHeader({ eyebrow, title, subtitle }) {
  return (
    <div className="mb-6">
      <p className="text-xs font-semibold uppercase tracking-widest text-orange-500">{eyebrow}</p>
      <h3 className="mt-1 text-2xl font-bold md:text-3xl">{title}</h3>
      {subtitle && <p className="mt-2 max-w-2xl text-sm opacity-70">{subtitle}</p>}
    </div>
  );
}

function Pill({ children, className = '' }) {
  return <span className={`rounded-full px-3 py-1 text-xs md:text-sm ${SURFACE} ${BORDER} ${className}`}>{children}</span>;
}

/* Modal rendered in a portal so it always covers the viewport (page wrapper animates with transform) */
function Modal({ onClose, label, wide = false, children }) {
  const closeRef = React.useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && closeRef.current();
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, []);

  return createPortal(
    <div className="fixed inset-0 z-[70] flex items-end justify-center p-3 sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label={label}>
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div
        className={`relative max-h-[92vh] w-full overflow-y-auto rounded-3xl bg-[var(--bg-primary)] text-[var(--text-primary)] shadow-2xl ${BORDER} ${
          wide ? 'max-w-4xl' : 'max-w-lg'
        }`}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-full bg-black/50 text-lg text-white backdrop-blur transition hover:bg-black/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
        >
          ✕
        </button>
        {children}
      </div>
    </div>,
    document.body
  );
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const URL_RE = /^https?:\/\/\S+\.\S+/i;

/* Generic validated form modal (pitch deck / invite / slot booking) */
function FormModal({ title, subtitle, fields, initial = {}, submitLabel, successTitle, successBody, onClose }) {
  const [values, setValues] = useState(() => Object.fromEntries(fields.map((f) => [f.name, initial[f.name] ?? ''])));
  const [errors, setErrors] = useState({});
  const [done, setDone] = useState(false);

  const set = (name, v) => {
    setValues((s) => ({ ...s, [name]: v }));
    setErrors((e) => ({ ...e, [name]: undefined }));
  };

  const submit = (e) => {
    e.preventDefault();
    const next = {};
    fields.forEach((f) => {
      const v = String(values[f.name] ?? '').trim();
      if (f.required && !v) next[f.name] = `${f.label} is required.`;
      else if (v && f.type === 'email' && !EMAIL_RE.test(v)) next[f.name] = 'Enter a valid email address.';
      else if (v && f.type === 'url' && !URL_RE.test(v)) next[f.name] = 'Enter a full link starting with https://';
      else if (v && f.min && v.length < f.min) next[f.name] = `Please write at least ${f.min} characters.`;
    });
    setErrors(next);
    if (Object.keys(next).length === 0) setDone(true);
  };

  return (
    <Modal onClose={onClose} label={title}>
      <div className="p-6 sm:p-8">
        {done ? (
          <div className="py-6 text-center">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-500/15 text-3xl text-emerald-500">✓</div>
            <h3 className="mt-4 text-2xl font-bold">{successTitle}</h3>
            <p className="mx-auto mt-2 max-w-sm text-sm opacity-75">{successBody(values)}</p>
            <button type="button" onClick={onClose} className={`${BTN_PRIMARY} mt-6`}>
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={submit} noValidate>
            <h3 className="pr-10 text-2xl font-bold">{title}</h3>
            {subtitle && <p className="mt-1 text-sm opacity-70">{subtitle}</p>}
            <div className="mt-6 space-y-4">
              {fields.map((f) => {
                const id = `fm-${f.name}`;
                return (
                  <div key={f.name}>
                    <label htmlFor={id} className="mb-1.5 block text-xs font-semibold uppercase tracking-wider opacity-80">
                      {f.label}
                      {f.required && <span className="text-orange-500"> *</span>}
                    </label>
                    {f.type === 'select' ? (
                      <select id={id} value={values[f.name]} onChange={(e) => set(f.name, e.target.value)} className={INPUT}>
                        <option value="" className="bg-[var(--bg-primary)]">
                          Select…
                        </option>
                        {f.options.map((o) => (
                          <option key={o} value={o} className="bg-[var(--bg-primary)]">
                            {o}
                          </option>
                        ))}
                      </select>
                    ) : f.type === 'textarea' ? (
                      <textarea id={id} rows={3} value={values[f.name]} placeholder={f.placeholder} onChange={(e) => set(f.name, e.target.value)} className={INPUT} />
                    ) : (
                      <input id={id} type={f.type || 'text'} value={values[f.name]} placeholder={f.placeholder} onChange={(e) => set(f.name, e.target.value)} className={INPUT} />
                    )}
                    {errors[f.name] && (
                      <p role="alert" className="mt-1 text-xs text-rose-500">
                        {errors[f.name]}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
            <button type="submit" className={`${BTN_PRIMARY} mt-6 w-full`}>
              {submitLabel}
            </button>
          </form>
        )}
      </div>
    </Modal>
  );
}

/* ========================================================================== */
/* GALLERY                                                                     */
/* ========================================================================== */
const CARD_HEIGHTS = ['h-64', 'h-80', 'h-72', 'h-96', 'h-64', 'h-72'];

function Lightbox({ items, index, setIndex, onClose }) {
  const item = items[index];
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const isVideo = item.kind === 'video';
  const total = secs(item.duration);

  const step = useCallback((d) => setIndex((i) => (i + d + items.length) % items.length), [items.length, setIndex]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [step]);

  useEffect(() => {
    setPlaying(false);
    setProgress(0);
  }, [item.id]);

  useEffect(() => {
    if (!playing || !total) return undefined;
    const t = setInterval(() => setProgress((p) => Math.min(100, p + 100 / (total * 10))), 100);
    return () => clearInterval(t);
  }, [playing, total]);

  useEffect(() => {
    if (progress >= 100) {
      setPlaying(false);
      setProgress(0);
    }
  }, [progress]);

  return (
    <Modal onClose={onClose} label={`Media preview: ${item.title}`} wide>
      <MediaImage src={item.imageUrl} gradient={item.fallbackGradient} alt={item.imageCaption || item.title} className="relative aspect-video w-full">
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/10" />
        {isVideo && (
          <>
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? 'Pause preview' : 'Play preview'}
              className="absolute left-1/2 top-1/2 grid h-16 w-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-2xl text-slate-900 shadow-xl transition hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
            >
              {playing ? '❚❚' : '▶'}
            </button>
            <div className="absolute inset-x-4 bottom-4">
              <div className="h-1.5 overflow-hidden rounded-full bg-white/30">
                <div className="h-full rounded-full bg-orange-500 transition-[width] duration-100" style={{ width: `${progress}%` }} />
              </div>
              <div className="mt-1 flex justify-between text-[11px] font-semibold text-white">
                <span>{mmss((progress / 100) * total)}</span>
                <span>{item.duration}</span>
              </div>
            </div>
          </>
        )}
        <button type="button" onClick={() => step(-1)} aria-label="Previous item" className="absolute left-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-black/50 text-white backdrop-blur hover:bg-black/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-400">
          ‹
        </button>
        <button type="button" onClick={() => step(1)} aria-label="Next item" className="absolute right-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-black/50 text-white backdrop-blur hover:bg-black/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-400">
          ›
        </button>
      </MediaImage>
      <div className="p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <Pill>{item.filter}</Pill>
          {isVideo && <Pill>🎬 Reel · {item.duration}</Pill>}
          <Pill>
            {index + 1} / {items.length}
          </Pill>
        </div>
        <h3 className="mt-3 text-2xl font-bold">{item.title}</h3>
        <p className="mt-1 text-sm font-semibold text-orange-500">🎙 {item.speaker}</p>
        {item.imageCaption && <p className="mt-2 text-sm opacity-75">{item.imageCaption}</p>}
      </div>
    </Modal>
  );
}

function GalleryView({ onNavigatePage }) {
  const [filter, setFilter] = useState('All');
  const [openIndex, setOpenIndex] = useState(null);

  const items = useMemo(() => (filter === 'All' ? GALLERY : GALLERY.filter((g) => g.filter === filter)), [filter]);
  const countFor = (f) => (f === 'All' ? GALLERY.length : GALLERY.filter((g) => g.filter === f).length);

  return (
    <>
      <SectionHeader
        eyebrow="Live Gallery"
        title={`${GALLERY.length} moments from stages, circles & workshops`}
        subtitle="Filter by format, tap any card for a full media preview, and use ← → to browse."
      />

      <div role="group" aria-label="Gallery filters" className="mb-8 flex flex-wrap gap-2">
        {GALLERY_FILTERS.map((f) => {
          const active = filter === f;
          return (
            <button
              key={f}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(f)}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 ${
                active ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/30' : `${SURFACE} ${BORDER} ${SURFACE_HOVER}`
              }`}
            >
              {f} <span className="opacity-70">({countFor(f)})</span>
            </button>
          );
        })}
      </div>

      <div className="columns-1 gap-5 sm:columns-2 lg:columns-3">
        {items.map((item, i) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setOpenIndex(i)}
            aria-label={`Open ${item.title}`}
            className={`group relative mb-5 block w-full break-inside-avoid overflow-hidden rounded-3xl text-left shadow-lg transition hover:-translate-y-1 hover:shadow-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 ${CARD_HEIGHTS[i % CARD_HEIGHTS.length]}`}
          >
            <MediaImage
              src={item.imageUrl}
              gradient={item.fallbackGradient}
              alt={item.imageCaption || item.title}
              className="absolute inset-0"
              imgClassName="transition-transform duration-700 group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent transition group-hover:from-black/90" />
            <span className="absolute left-4 top-4 rounded-full bg-black/55 px-3 py-1 text-xs font-semibold text-white backdrop-blur">{item.filter}</span>
            {item.kind === 'video' && (
              <>
                <span className="absolute right-4 top-4 rounded-full bg-orange-500 px-3 py-1 text-xs font-bold text-white">▶ {item.duration}</span>
                <span className="absolute left-1/2 top-1/2 grid h-14 w-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-xl text-slate-900 opacity-80 shadow-xl transition group-hover:scale-110 group-hover:opacity-100">
                  ▶
                </span>
              </>
            )}
            <div className="absolute inset-x-0 bottom-0 p-5 text-white">
              <h3 className="text-lg font-bold leading-snug">{item.title}</h3>
              <p className="mt-1 text-sm text-white/80">🎙 {item.speaker}</p>
              <p className="mt-2 translate-y-2 text-xs text-white/70 opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">Tap to preview →</p>
            </div>
          </button>
        ))}
      </div>

      {items.length === 0 && <p className="py-16 text-center opacity-70">Nothing here yet — try another filter.</p>}

      {onNavigatePage && (
        <div className="mt-14 text-center">
          <button type="button" onClick={() => onNavigatePage('circle-matches')} className={BTN_GHOST}>
            Find your circle →
          </button>
        </div>
      )}

      {openIndex !== null && items[openIndex] && (
        <Lightbox items={items} index={openIndex} setIndex={setOpenIndex} onClose={() => setOpenIndex(null)} />
      )}
    </>
  );
}

/* ========================================================================== */
/* CIRCLE MATCHES                                                              */
/* ========================================================================== */
function FindYourCircleQuiz() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});

  const done = step >= QUIZ.length;

  const results = useMemo(() => {
    if (!done) return [];
    return CLUBS_LIST.map((club, idx) => {
      let score = 0;
      if (GOAL_MAP[answers.goal]?.includes(club.id)) score += 3;
      if (STYLE_MAP[answers.style]?.includes(club.id)) score += 2;
      if (answers.time === 'weekend' && isWeekend(club.schedule)) score += 1;
      if (answers.time === 'weekday' && isWeekday(club.schedule)) score += 1;
      if (answers.time === 'any') score += 1;
      return { club, score, idx };
    })
      .sort((a, b) => b.score - a.score || a.idx - b.idx)
      .slice(0, 3);
  }, [done, answers]);

  const pick = (qid, oid) => {
    setAnswers((a) => ({ ...a, [qid]: oid }));
    setStep((s) => s + 1);
  };
  const reset = () => {
    setAnswers({});
    setStep(0);
  };
  const jump = (id) => document.getElementById(`club-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <div className={`rounded-3xl p-6 md:p-8 ${SURFACE} ${BORDER}`}>
      <div className="flex items-center justify-between gap-4">
        <h3 className="text-xl font-bold md:text-2xl">Find Your Circle</h3>
        {!done && (
          <span className="text-xs font-semibold opacity-70">
            Step {step + 1} of {QUIZ.length}
          </span>
        )}
      </div>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--text-primary)_12%,transparent)]" aria-hidden="true">
        <div className="h-full rounded-full bg-orange-500 transition-all duration-500" style={{ width: `${(Math.min(step, QUIZ.length) / QUIZ.length) * 100}%` }} />
      </div>

      {!done ? (
        <div className="mt-6">
          <p className="text-lg font-semibold">{QUIZ[step].q}</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {QUIZ[step].options.map((o) => (
              <button
                key={o.id}
                type="button"
                onClick={() => pick(QUIZ[step].id, o.id)}
                className={`flex items-center gap-3 rounded-2xl px-4 py-3.5 text-left text-sm font-semibold transition hover:border-orange-500 active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 ${BORDER} ${SURFACE_HOVER}`}
              >
                <span className="text-2xl" aria-hidden="true">{o.icon}</span>
                {o.label}
              </button>
            ))}
          </div>
          {step > 0 && (
            <button type="button" onClick={() => setStep((s) => s - 1)} className="mt-4 text-sm font-semibold opacity-70 hover:opacity-100">
              ← Back
            </button>
          )}
        </div>
      ) : (
        <div className="mt-6">
          <p className="text-lg font-semibold">Your top circles</p>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {results.map(({ club, score }, i) => (
              <div key={club.id} className={`flex flex-col rounded-2xl p-4 ${BORDER} bg-[var(--bg-primary)]`}>
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-orange-500">#{i + 1} match</span>
                  <span className="opacity-70">{Math.min(99, Math.round((score / 6) * 100))}%</span>
                </div>
                <h4 className="mt-2 text-lg font-bold">{club.name}</h4>
                <p className="text-sm opacity-70">{club.tagline}</p>
                <p className="mt-2 text-xs opacity-70">🕒 {club.schedule}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <a href={waLink(`Hi! I'd like to join the ${club.name}.`)} target="_blank" rel="noopener noreferrer" className={`${BTN_PRIMARY} !px-4 !py-2 text-xs`}>
                    Join
                  </a>
                  <button type="button" onClick={() => jump(club.id)} className={`${BTN_GHOST} !px-4 !py-2 text-xs`}>
                    View details
                  </button>
                </div>
              </div>
            ))}
          </div>
          <button type="button" onClick={reset} className="mt-5 text-sm font-semibold text-orange-500 hover:underline">
            ↺ Retake quiz
          </button>
        </div>
      )}
    </div>
  );
}

function PeerCards() {
  const [waved, setWaved] = useState({});
  return (
    <div className="mt-10">
      <SubHeader eyebrow="Online now" title="Peers looking to connect" subtitle="Send a wave and start a conversation." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {PEERS.map((p) => {
          const sent = !!waved[p.id];
          return (
            <div key={p.id} className={`rounded-2xl p-5 ${SURFACE} ${BORDER}`}>
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="grid h-12 w-12 place-items-center rounded-full bg-gradient-to-br from-orange-500 to-rose-600 text-sm font-bold text-white">{initials(p.name)}</div>
                  <span className="absolute -bottom-0.5 -right-0.5 grid h-3.5 w-3.5 place-items-center">
                    <span className="cc-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400" />
                    <span className="relative inline-flex h-2.5 w-2.5 rounded-full border-2 border-[var(--bg-primary)] bg-emerald-500" />
                  </span>
                </div>
                <div className="min-w-0">
                  <p className="truncate font-bold">{p.name}</p>
                  <p className="truncate text-xs opacity-70">{p.college}</p>
                </div>
              </div>
              <p className="mt-3 text-sm opacity-80">{p.goal}</p>
              <p className="mt-1 text-xs font-semibold text-orange-500">{p.club}</p>
              <button
                type="button"
                onClick={() => setWaved((w) => ({ ...w, [p.id]: !w[p.id] }))}
                aria-pressed={sent}
                className={`mt-4 w-full rounded-full px-4 py-2 text-sm font-semibold transition active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 ${
                  sent ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' : 'bg-orange-500 text-white hover:brightness-110'
                }`}
              >
                {sent ? '✓ Wave sent' : '👋 Send Wave & Connect'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ClubRow({ club, index }) {
  const even = index % 2 === 0; // even rows: details left / image right; odd rows: image left / details right
  return (
    <article id={`club-${club.id}`} className="grid scroll-mt-28 items-center gap-8 md:grid-cols-2 md:gap-12">
      <div className={`order-1 ${even ? 'md:order-2' : 'md:order-1'}`}>
        <MediaImage
          src={club.imageUrl}
          gradient={club.fallbackGradient}
          alt={club.imageCaption || club.name}
          className="group relative h-64 w-full rounded-3xl shadow-xl md:h-80"
          imgClassName="transition-transform duration-700 hover:scale-110"
        >
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
          <span className="absolute left-4 top-4 rounded-full bg-black/55 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
            {String(index + 1).padStart(2, '0')} · {club.name}
          </span>
          {club.imageCaption && <p className="absolute bottom-4 left-4 right-4 text-sm font-medium text-white/90">{club.imageCaption}</p>}
        </MediaImage>
      </div>
      <div className={`order-2 ${even ? 'md:order-1' : 'md:order-2'}`}>
        <p className="text-sm font-semibold uppercase tracking-widest text-orange-500">{String(index + 1).padStart(2, '0')} · Club</p>
        <h3 className="mt-1 text-3xl font-bold">{club.name}</h3>
        <p className="mt-1 font-medium opacity-90">{club.tagline}</p>
        <p className="mt-3 opacity-75">{club.description}</p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Pill>🎓 Mentor: {club.mentor}</Pill>
          <Pill>🕒 {club.schedule}</Pill>
        </div>
        <a
          href={waLink(`Hi! I'd like to join the ${club.name}.`)}
          target="_blank"
          rel="noopener noreferrer"
          className={`${BTN_PRIMARY} mt-6`}
        >
          Join this circle
        </a>
      </div>
    </article>
  );
}

function CircleMatchesView({ onNavigatePage }) {
  return (
    <>
      <SectionHeader
        eyebrow="Circle Matches"
        title={`${CLUBS_LIST.length} clubs. One is yours.`}
        subtitle="Take the 3-step quiz, wave at peers who are online, then browse every circle and jump in on WhatsApp."
      />
      <FindYourCircleQuiz />
      <PeerCards />

      <div className="mt-20">
        <SubHeader eyebrow="All clubs & initiatives" title="Browse every circle" />
        <div className="mt-10 space-y-16 md:space-y-20">
          {CLUBS_LIST.map((club, i) => (
            <ClubRow key={club.id} club={club} index={i} />
          ))}
        </div>
      </div>

      {onNavigatePage && (
        <div className="mt-20 text-center">
          <button type="button" onClick={() => onNavigatePage('streak-arena')} className={`px-8 py-3 rounded-full font-bold ${BORDER} transition hover:border-orange-500`}>
            Build your speaking streak →
          </button>
        </div>
      )}
    </>
  );
}

/* ========================================================================== */
/* LAUNCHPAD                                                                   */
/* ========================================================================== */
function LaunchpadView() {
  const [joined, setJoined] = useState({});
  const [modal, setModal] = useState(null); // { type, payload }
  const close = () => setModal(null);

  const pitchFields = [
    { name: 'founder', label: 'Founder name', required: true, placeholder: 'Your full name' },
    { name: 'email', label: 'Email', type: 'email', required: true, placeholder: 'you@college.edu' },
    { name: 'startup', label: 'Startup name', required: true, placeholder: 'What are you building?' },
    { name: 'stage', label: 'Stage', type: 'select', required: true, options: ['Idea', 'Prototype', 'Early users', 'Early revenue', 'Scaling'] },
    { name: 'pod', label: 'Founder pod', type: 'select', required: true, options: ['CA Pod', 'MBA Pod', 'Tech Pod', 'Mixed team'] },
    { name: 'deck', label: 'Pitch deck link', type: 'url', required: true, placeholder: 'https://drive.google.com/…' },
    { name: 'oneLiner', label: 'One-line pitch', type: 'textarea', required: true, min: 10, placeholder: 'Describe the problem and your solution in a sentence.' },
  ];

  return (
    <>
      <SectionHeader
        eyebrow="Launchpad"
        title="Build with the right people"
        subtitle="Co-founder matchmaking, live pitch battles, mind-wellness cohorts and everything coming up next."
      />

      {/* 1. Builders Launchpad & Co-Founder Matchmaking */}
      <section aria-labelledby="lp-builders">
        <SubHeader
          eyebrow="1 · Builders Launchpad"
          title="Co-Founder Matchmaking"
          subtitle="Pair finance, strategy and engineering talent into complete founding teams."
        />
        <div className="mb-6 flex flex-wrap items-center justify-center gap-2 text-sm font-bold md:justify-start">
          <Pill>📊 CA</Pill>
          <span className="text-orange-500">+</span>
          <Pill>📈 MBA</Pill>
          <span className="text-orange-500">+</span>
          <Pill>💻 Tech</Pill>
          <span className="text-orange-500">=</span>
          <span className="rounded-full bg-orange-500 px-3 py-1 text-xs text-white md:text-sm">Full founding team</span>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {PODS.map((pod) => {
            const isIn = !!joined[pod.id];
            return (
              <div key={pod.id} className={`overflow-hidden rounded-3xl ${BORDER} ${SURFACE}`}>
                <div className="relative p-5 text-white" style={{ background: pod.gradient }}>
                  <span className="text-3xl" aria-hidden="true">{pod.icon}</span>
                  <h4 className="mt-2 text-xl font-bold">{pod.name}</h4>
                  <p className="text-sm text-white/85">{pod.subtitle}</p>
                  <span className="absolute right-4 top-4 rounded-full bg-black/40 px-3 py-1 text-xs font-semibold backdrop-blur">{pod.seats - (isIn ? 1 : 0)} seats open</span>
                </div>
                <div className="p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider opacity-60">Brings</p>
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {pod.brings.map((b) => (
                      <li key={b}><Pill>{b}</Pill></li>
                    ))}
                  </ul>
                  <p className="mt-4 text-xs font-semibold uppercase tracking-wider opacity-60">Looking for</p>
                  <p className="mt-1 text-sm font-medium">{pod.seeks}</p>
                  <button
                    type="button"
                    aria-pressed={isIn}
                    onClick={() => setJoined((j) => ({ ...j, [pod.id]: !j[pod.id] }))}
                    className={`mt-5 w-full rounded-full px-4 py-2.5 text-sm font-semibold transition active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 ${
                      isIn ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' : 'bg-orange-500 text-white hover:brightness-110'
                    }`}
                  >
                    {isIn ? '✓ Interest registered' : 'Join this pod'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* AdMack Pitch Arena */}
        <div className="relative mt-8 overflow-hidden rounded-3xl p-6 text-white md:p-10" style={{ background: GR.night }}>
          <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-fuchsia-500/30 blur-3xl" />
          <p className="relative text-xs font-bold uppercase tracking-widest text-orange-300">AdMack Pitch Arena</p>
          <h4 className="relative mt-2 text-2xl font-extrabold md:text-3xl">Three minutes. Real founders. Live verdict.</h4>
          <p className="relative mt-3 max-w-2xl text-white/80">
            Pitch to a panel of founders and operators, field two minutes of tough questions, and earn feedback you can act on.
          </p>
          <div className="relative mt-5 flex flex-wrap gap-2 text-xs md:text-sm">
            <span className="rounded-full bg-white/15 px-3 py-1">📅 Sat, 19 Dec 2026 · 6:00 PM</span>
            <span className="rounded-full bg-white/15 px-3 py-1">⏱ 3 min pitch + 2 min Q&A</span>
            <span className="rounded-full bg-white/15 px-3 py-1">🎁 Mentorship & investor intros</span>
          </div>
          <button type="button" onClick={() => setModal({ type: 'pitch' })} className="relative mt-6 rounded-full bg-orange-500 px-7 py-3 text-sm font-bold text-white transition hover:brightness-110 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-300">
            Submit Pitch Deck
          </button>
        </div>
      </section>

      {/* 2. Mind Nutrients */}
      <section className="mt-20" aria-labelledby="lp-mind">
        <SubHeader
          eyebrow="2 · Mind Nutrients"
          title="Wellness & mental clarity cohorts"
          subtitle="Small guided cohorts that build focus, calm and healthy routines. These are peer wellness programs, not medical care."
        />
        <div className="grid gap-5 sm:grid-cols-2">
          {NUTRIENTS.map((n) => (
            <div key={n.id} className={`flex flex-col overflow-hidden rounded-3xl ${BORDER} ${SURFACE}`}>
              <div className="flex items-center gap-4 p-5 text-white" style={{ background: n.gradient }}>
                <span className="text-3xl" aria-hidden="true">{n.icon}</span>
                <div>
                  <h4 className="text-lg font-bold">{n.name}</h4>
                  <p className="text-xs text-white/85">{n.length} · starts {n.starts}</p>
                </div>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <p className="text-sm opacity-80">{n.desc}</p>
                <div className="mt-4 flex items-center justify-between gap-3">
                  <Pill>🪑 {n.seats} seats</Pill>
                  <button type="button" onClick={() => setModal({ type: 'invite', payload: n })} className={`${BTN_PRIMARY} !py-2`}>
                    Apply for Invite
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Upcoming Announcements & Events */}
      <section className="mt-20" aria-labelledby="lp-events">
        <SubHeader eyebrow="3 · Upcoming" title="Announcements & Events" subtitle="Competitions, showcases and workshops you can book right now." />
        <ul className="space-y-4">
          {ANNOUNCEMENTS.map((a) => (
            <li key={a.id} className={`flex flex-col overflow-hidden rounded-3xl sm:flex-row ${BORDER} ${SURFACE}`}>
              <MediaImage src={a.imageUrl} gradient={a.gradient} alt={a.title} className="relative h-36 w-full shrink-0 sm:h-auto sm:w-48">
                <span className="absolute left-3 top-3 rounded-full bg-black/55 px-3 py-1 text-xs font-semibold text-white backdrop-blur">{a.category}</span>
              </MediaImage>
              <div className="flex flex-1 flex-col justify-between gap-4 p-5 md:flex-row md:items-center">
                <div>
                  <h4 className="text-lg font-bold">{a.title}</h4>
                  <p className="mt-1 text-sm font-semibold text-orange-500">📅 {a.dateLabel}</p>
                  <p className="mt-1 text-sm opacity-75">{a.note}</p>
                </div>
                <button type="button" onClick={() => setModal({ type: 'slot', payload: a })} className={`${BTN_PRIMARY} shrink-0`}>
                  Book Slot
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {modal?.type === 'pitch' && (
        <FormModal
          title="Submit your pitch deck"
          subtitle="Tell us about your startup for the AdMack Pitch Arena."
          fields={pitchFields}
          submitLabel="Submit Pitch Deck"
          successTitle="Pitch received!"
          successBody={(v) => `Thanks ${v.founder.trim()}. We’ll review “${v.startup.trim()}” and confirm your arena slot at ${v.email.trim()}.`}
          onClose={close}
        />
      )}
      {modal?.type === 'invite' && (
        <FormModal
          title="Apply for Invite"
          subtitle="Tell us a little about yourself and what you hope to get from the cohort."
          initial={{ cohort: modal.payload.name }}
          fields={[
            { name: 'name', label: 'Full name', required: true },
            { name: 'email', label: 'Email', type: 'email', required: true, placeholder: 'you@college.edu' },
            { name: 'cohort', label: 'Cohort', type: 'select', required: true, options: NUTRIENTS.map((n) => n.name) },
            { name: 'why', label: 'What would you like to improve?', type: 'textarea', required: true, min: 10 },
          ]}
          submitLabel="Apply for Invite"
          successTitle="Application sent"
          successBody={(v) => `Thanks ${v.name.trim()}. We’ll email your ${v.cohort} invite status to ${v.email.trim()}.`}
          onClose={close}
        />
      )}
      {modal?.type === 'slot' && (
        <FormModal
          title={`Book a slot`}
          subtitle={`${modal.payload.title} — ${modal.payload.dateLabel}`}
          fields={[
            { name: 'name', label: 'Full name', required: true },
            { name: 'email', label: 'Email', type: 'email', required: true, placeholder: 'you@college.edu' },
            { name: 'slot', label: 'Choose a slot', type: 'select', required: true, options: modal.payload.slots },
          ]}
          submitLabel="Confirm Booking"
          successTitle="Slot requested"
          successBody={(v) => `You’re down for “${v.slot}”. A confirmation will be sent to ${v.email.trim()}.`}
          onClose={close}
        />
      )}
    </>
  );
}

/* ========================================================================== */
/* COMMITTEE                                                                   */
/* ========================================================================== */
function ConnectBadges({ member }) {
  const q = encodeURIComponent(`${member.name} InteractUp`);
  const links = [
    { label: 'LinkedIn', href: `https://www.linkedin.com/search/results/people/?keywords=${q}` },
    { label: 'WhatsApp', href: waLink(`Hi ${member.name}, I'd like to connect via InteractUp.`) },
    { label: 'Email', href: `mailto:?subject=${encodeURIComponent(`Connecting via InteractUp — ${member.name}`)}` },
  ];
  return (
    <div className="flex flex-wrap gap-2">
      {links.map((l) => (
        <a
          key={l.label}
          href={l.href}
          target={l.href.startsWith('http') ? '_blank' : undefined}
          rel="noopener noreferrer"
          className={`rounded-full px-3 py-1 text-xs font-semibold transition hover:border-orange-500 hover:text-orange-500 ${SURFACE} ${BORDER}`}
        >
          {l.label}
        </a>
      ))}
    </div>
  );
}

function Avatar({ member, size = 'h-16 w-16 text-xl' }) {
  return (
    <div className={`grid shrink-0 place-items-center rounded-full border-2 border-white/40 font-extrabold text-white shadow-lg ${size}`} style={{ background: member.fallbackGradient }}>
      {initials(member.name)}
    </div>
  );
}

function OrbitalRing({ members }) {
  const n = members.length;
  const step = 360 / n;
  const [angle, setAngle] = useState(0);
  const [paused, setPaused] = useState(false);
  const [vw, setVw] = useState(typeof window !== 'undefined' ? window.innerWidth : 1024);

  useEffect(() => {
    const on = () => setVw(window.innerWidth);
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);

  const reduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => {
    if (paused || reduce) return undefined;
    const t = setInterval(() => setAngle((a) => a - step), 3800);
    return () => clearInterval(t);
  }, [paused, reduce, step]);

  const compact = vw < 640;
  const cardW = compact ? 150 : 210;
  const cardH = compact ? 210 : 270;
  const radius = Math.round(cardW / 2 / Math.tan(Math.PI / n)) + (compact ? 30 : 60);
  const front = (((Math.round(-angle / step) % n) + n) % n);
  const active = members[front];

  const bringToFront = (i) => {
    const target = -i * step;
    const diff = ((((target - angle) % 360) + 540) % 360) - 180;
    setAngle(angle + diff);
  };

  return (
    <div onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      <div className="relative mx-auto h-[330px] w-full overflow-hidden md:h-[400px]" style={{ perspective: '1200px' }} aria-roledescription="carousel" aria-label="Committee orbital view">
        <div
          className="absolute left-1/2 top-1/2"
          style={{
            width: cardW,
            height: cardH,
            marginLeft: -cardW / 2,
            marginTop: -cardH / 2,
            transformStyle: 'preserve-3d',
            transform: `translateZ(${-radius}px) rotateY(${angle}deg)`,
            transition: 'transform 900ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          {members.map((m, i) => {
            const delta = ((((i * step + angle) % 360) + 540) % 360) - 180;
            const opacity = 0.45 + 0.55 * Math.cos((delta * Math.PI) / 180);
            const isFront = i === front;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => bringToFront(i)}
                aria-label={`${m.name}, ${m.role}`}
                aria-current={isFront ? 'true' : undefined}
                className={`absolute inset-0 flex flex-col items-center justify-center rounded-3xl p-4 text-center text-white shadow-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 ${isFront ? 'ring-2 ring-white/70' : ''}`}
                style={{
                  background: m.fallbackGradient,
                  transform: `rotateY(${i * step}deg) translateZ(${radius}px)`,
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                  opacity,
                  transition: 'opacity 600ms ease',
                }}
              >
                <Avatar member={m} size={compact ? 'h-14 w-14 text-lg' : 'h-20 w-20 text-2xl'} />
                <p className={`mt-3 font-bold leading-tight ${compact ? 'text-sm' : 'text-lg'}`}>{m.name}</p>
                <p className={`mt-1 text-white/85 ${compact ? 'text-[11px]' : 'text-xs'}`}>{m.role}</p>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-2 flex items-center justify-center gap-3">
        <button type="button" onClick={() => setAngle((a) => a + step)} aria-label="Previous member" className={`grid h-10 w-10 place-items-center rounded-full ${BORDER} ${SURFACE_HOVER} focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-400`}>
          ‹
        </button>
        <span className="text-xs font-semibold tabular-nums opacity-70">
          {front + 1} / {n}
        </span>
        <button type="button" onClick={() => setAngle((a) => a - step)} aria-label="Next member" className={`grid h-10 w-10 place-items-center rounded-full ${BORDER} ${SURFACE_HOVER} focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-400`}>
          ›
        </button>
      </div>

      <div className={`mx-auto mt-6 max-w-2xl rounded-3xl p-6 ${SURFACE} ${BORDER}`} aria-live="polite">
        <div className="flex items-center gap-4">
          <Avatar member={active} />
          <div>
            <h4 className="text-xl font-bold">{active.name}</h4>
            <p className="text-sm font-semibold text-orange-500">{active.role}</p>
          </div>
        </div>
        <p className="mt-4 text-sm opacity-80">{active.bio}</p>
        <div className="mt-4">
          <ConnectBadges member={active} />
        </div>
      </div>
    </div>
  );
}

function DirectoryGrid({ members }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {members.map((m) => (
        <article key={m.id} className={`overflow-hidden rounded-3xl ${BORDER} ${SURFACE} transition hover:-translate-y-1 hover:shadow-xl`}>
          <div className="h-20" style={{ background: m.fallbackGradient }} />
          <div className="-mt-10 px-5 pb-5">
            <Avatar member={m} size="h-20 w-20 text-2xl" />
            <h3 className="mt-3 text-lg font-bold">{m.name}</h3>
            <p className="text-sm font-semibold text-orange-500">{m.role}</p>
            <p className="mt-3 text-sm opacity-80">{m.bio}</p>
            <div className="mt-4">
              <ConnectBadges member={m} />
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

function CommitteeView() {
  const [view, setView] = useState('orbit');
  const tabs = [
    { id: 'orbit', label: '3D Orbital Ring' },
    { id: 'grid', label: 'Directory Grid' },
  ];
  return (
    <>
      <SectionHeader
        eyebrow="Core Committee"
        title="The people behind InteractUp"
        subtitle={`Meet ${MEMBERS.length} leaders who design programs, mentor members and grow the community.`}
      />
      <div role="tablist" aria-label="Committee view" className={`mb-8 inline-flex rounded-full p-1 ${SURFACE} ${BORDER}`}>
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={view === t.id}
            onClick={() => setView(t.id)}
            className={`rounded-full px-5 py-2 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 ${
              view === t.id ? 'bg-orange-500 text-white shadow' : 'opacity-75 hover:opacity-100'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      {view === 'orbit' ? <OrbitalRing members={MEMBERS} /> : <DirectoryGrid members={MEMBERS} />}
    </>
  );
}

/* ========================================================================== */
/* Entry                                                                       */
/* ========================================================================== */
export default function CommunityAndCore({ section, activePage, onNavigatePage }) {
  const requested = section || activePage || 'circle-matches';
  const currentSection = VALID_SECTIONS.includes(requested) ? requested : 'circle-matches';

  return (
    <section className="min-h-screen bg-[var(--bg-primary)] px-5 py-12 text-[var(--text-primary)] md:px-10">
      <style>{THEME_CSS}</style>
      <div className="mx-auto max-w-6xl">
        {currentSection === 'gallery' && <GalleryView onNavigatePage={onNavigatePage} />}
        {currentSection === 'circle-matches' && <CircleMatchesView onNavigatePage={onNavigatePage} />}
        {currentSection === 'launchpad' && <LaunchpadView />}
        {currentSection === 'committee' && <CommitteeView />}
      </div>
    </section>
  );
}
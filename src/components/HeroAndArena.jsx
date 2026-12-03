// src/components/HeroAndArena.jsx
import React, { useEffect, useRef, useState } from 'react';
import { CITIES } from './ImmersionPortal';

const WHATSAPP_URL =
  'https://wa.me/919999999999?text=' + encodeURIComponent('Hi InteractUp! I want to join the community.');

const unsplash = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=70`;

export const IMPACT_STATS = [
  { value: '5,000+', label: 'Learners Empowered', bgImageUrl: unsplash('photo-1523240795612-9a054b0db644'), gradient: 'from-orange-600 to-rose-700' },
  { value: '45+', label: 'Workshops Hosted', bgImageUrl: unsplash('photo-1475721027785-f74eccf877e2'), gradient: 'from-sky-600 to-indigo-700' },
  { value: '120+', label: 'Sessions Delivered', bgImageUrl: unsplash('photo-1542744173-8e7e53415bb0'), gradient: 'from-emerald-600 to-teal-800' },
  { value: '14+', label: 'Active Clubs', bgImageUrl: unsplash('photo-1522202176988-66273c2fd55f'), gradient: 'from-violet-600 to-fuchsia-700' },
  { value: '400+', label: 'Speaking Streaks', bgImageUrl: unsplash('photo-1511671782779-c97d3d27a1d4'), gradient: 'from-amber-600 to-red-700' },
  { value: '300+', label: 'Peer Connections', bgImageUrl: unsplash('photo-1519389950473-47ba0277781c'), gradient: 'from-cyan-600 to-blue-800' },
];

export const GROWTH_PILLARS = [
  { title: 'Confidence', desc: 'Speak up daily with low-pressure practice.', bgImageUrl: unsplash('photo-1475721027785-f74eccf877e2'), gradient: 'from-orange-600 to-rose-700' },
  { title: 'Community', desc: 'Find your people in interest-based circles.', bgImageUrl: unsplash('photo-1522202176988-66273c2fd55f'), gradient: 'from-violet-600 to-fuchsia-700' },
  { title: 'Career', desc: 'Build a LinkedIn presence that gets noticed.', bgImageUrl: unsplash('photo-1551288049-bebda4e38f71'), gradient: 'from-sky-600 to-indigo-700' },
  { title: 'Startups', desc: 'Pitch, validate and launch with peers.', bgImageUrl: unsplash('photo-1504384308090-c894fdcc538d'), gradient: 'from-emerald-600 to-teal-800' },
];

const LAUNCHERS = [
  { id: 'immersion', title: 'University Immersion', desc: 'City-based campus experiences.', icon: '🎓' },
  { id: 'speak-booth', title: '30s Speak Booth', desc: 'Record a 30-second talk now.', icon: '🎙️' },
  { id: 'circle-matches', title: 'Circle Matches', desc: 'Find a club that fits you.', icon: '🤝' },
  { id: 'startup-launchpad', title: 'Startup Launchpad', desc: 'Turn an idea into a pitch.', icon: '🚀' },
];

const BORDER = 'border border-[color-mix(in_srgb,var(--text-primary)_15%,transparent)]';
const SURFACE = 'bg-[color-mix(in_srgb,var(--text-primary)_6%,transparent)]';

function ParticleSphere() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    const N = 900;
    const pts = [];
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const th = golden * i;
      pts.push({ x: Math.cos(th) * r, y, z: Math.sin(th) * r, accent: i % 5 === 0 });
    }

    let w = 0, h = 0, raf, ry = 0, rx = 0.3;
    let tx = 0, ty = 0, dragging = false, lx = 0, ly = 0, frame = 0, color = '#888';
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = rect.width; h = rect.height;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    const down = (e) => { dragging = true; lx = e.clientX; ly = e.clientY; canvas.setPointerCapture(e.pointerId); };
    const move = (e) => {
      if (dragging) {
        ry += (e.clientX - lx) * 0.008;
        rx += (e.clientY - ly) * 0.008;
        lx = e.clientX; ly = e.clientY;
      } else {
        const rect = canvas.getBoundingClientRect();
        tx = ((e.clientY - rect.top) / rect.height - 0.5) * 0.6;
        ty = ((e.clientX - rect.left) / rect.width - 0.5) * 0.6;
      }
    };
    const up = () => { dragging = false; };
    canvas.addEventListener('pointerdown', down);
    canvas.addEventListener('pointermove', move);
    canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointerleave', up);

    const draw = () => {
      if (frame++ % 30 === 0) {
        color = getComputedStyle(canvas).getPropertyValue('--text-primary').trim() || '#888';
      }
      if (!dragging) ry += 0.004;
      ctx.clearRect(0, 0, w, h);
      const R = Math.min(w, h) * 0.38;
      const cx = w / 2, cy = h / 2;
      const ax = rx + tx * 0.5, ay = ry + ty * 0.5;
      const cA = Math.cos(ay), sA = Math.sin(ay), cB = Math.cos(ax), sB = Math.sin(ax);

      for (const p of pts) {
        const x1 = p.x * cA + p.z * sA;
        const z1 = -p.x * sA + p.z * cA;
        const y2 = p.y * cB - z1 * sB;
        const z2 = p.y * sB + z1 * cB;
        const persp = 1 / (1.8 - z2 * 0.6);
        const sx = cx + x1 * R * persp * 1.8;
        const sy = cy + y2 * R * persp * 1.8;
        const depth = (z2 + 1) / 2;
        ctx.globalAlpha = 0.15 + depth * 0.85;
        ctx.fillStyle = p.accent ? '#f97316' : color;
        const s = 1 + depth * 2.2;
        ctx.fillRect(sx - s / 2, sy - s / 2, s, s);
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      canvas.removeEventListener('pointerdown', down);
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerup', up);
      canvas.removeEventListener('pointerleave', up);
    };
  }, []);

  return <canvas ref={ref} className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing touch-none" aria-hidden="true" />;
}

function PhotoCard({ url, gradient, className = '', children }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className={`group relative overflow-hidden rounded-3xl bg-gradient-to-br ${gradient} ${className}`}>
      {!failed && (
        <img
          src={url}
          alt=""
          loading="lazy"
          onError={() => setFailed(true)}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-black/10" />
      <div className="relative h-full p-5 flex flex-col justify-end text-white">{children}</div>
    </div>
  );
}

function CityThumb({ city }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className={`flex-none flex items-center gap-3 rounded-2xl pr-5 p-2 ${SURFACE} ${BORDER}`}>
      <div className={`relative w-14 h-14 rounded-xl overflow-hidden bg-gradient-to-br ${city.gradient}`}>
        {!failed && (
          <img
            src={city.imageUrl}
            alt={city.landmark}
            loading="lazy"
            crossOrigin="anonymous"
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className="absolute inset-0 w-full h-full object-cover"
          />
        )}
      </div>
      <div>
        <p className="font-semibold leading-tight">{city.name}</p>
        <p className="text-xs opacity-60">{city.landmark}</p>
      </div>
    </div>
  );
}

export default function HeroAndArena({ onNavigatePage }) {
  return (
    <div className="bg-[var(--bg-primary)] text-[var(--text-primary)]">
      {/* Section 1: Hero */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden px-6">
        <ParticleSphere />
        <div className="relative z-10 max-w-3xl text-center py-20">
          <p className="text-orange-500 font-semibold tracking-widest text-sm uppercase mb-4">InteractUp</p>
          <h1 className="text-3xl sm:text-5xl font-extrabold leading-tight">
            YOU DON'T HAVE TO BE GREAT TO START, BUT YOU HAVE TO START TO BE GREAT.
          </h1>
          <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="px-8 py-3 rounded-full bg-[#25D366] text-white font-bold shadow-lg hover:brightness-110 transition"
            >
              Join on WhatsApp
            </a>
            <button
              type="button"
              onClick={() => onNavigatePage('circle-matches')}
              className={`px-8 py-3 rounded-full font-bold ${BORDER} hover:bg-[color-mix(in_srgb,var(--text-primary)_10%,transparent)] transition`}
            >
              Explore Circles
            </button>
          </div>
        </div>
      </section>

      {/* Section 2: Bento Impact & Growth */}
      <section className="px-5 md:px-10 py-12 max-w-6xl mx-auto">
        <h2 className="text-2xl md:text-4xl font-extrabold mb-8">Impact &amp; Growth</h2>
        <div className="grid grid-cols-2 md:grid-cols-6 gap-4 auto-rows-[160px]">
          {IMPACT_STATS.map((s) => (
            <PhotoCard
              key={s.label}
              url={s.bgImageUrl}
              gradient={s.gradient}
              className="md:col-span-2"
            >
              <p className="text-4xl font-extrabold drop-shadow">{s.value}</p>
              <p className="text-sm text-white/90 drop-shadow">{s.label}</p>
            </PhotoCard>
          ))}
          {GROWTH_PILLARS.map((p) => (
            <PhotoCard key={p.title} url={p.bgImageUrl} gradient={p.gradient} className="col-span-2 md:col-span-3">
              <p className="text-xl font-bold drop-shadow">{p.title}</p>
              <p className="text-sm text-white/90 drop-shadow">{p.desc}</p>
            </PhotoCard>
          ))}
        </div>
      </section>

      {/* Section 3: About + Cities + Launchers */}
      <section className="px-5 md:px-10 pb-20 max-w-6xl mx-auto space-y-10">
        <div className={`rounded-3xl p-6 md:p-8 ${SURFACE} ${BORDER}`}>
          <p className="text-orange-500 font-semibold tracking-widest text-sm uppercase">About InteractUp</p>
          <h3 className="text-2xl font-bold mt-2">Mrs. Shweta Shukla’s Mission</h3>
          <p className="opacity-80 mt-3 max-w-3xl">
            InteractUp exists to help students and young professionals find their voice. Through clubs, daily speaking
            practice, immersive city experiences and startup mentorship, Mrs. Shweta Shukla is building a community
            where starting imperfectly is the first step to becoming great.
          </p>
        </div>

        <div>
          <h3 className="text-xl font-bold mb-4">Cities &amp; Hubs</h3>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {CITIES.map((c) => (
              <CityThumb key={c.name} city={c} />
            ))}
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {LAUNCHERS.map((l) => (
            <button
              key={l.id}
              type="button"
              onClick={() => onNavigatePage(l.id)}
              className={`cursor-pointer text-left rounded-2xl p-5 ${SURFACE} ${BORDER} hover:-translate-y-1 hover:border-orange-500 transition`}
            >
              <span className="text-3xl">{l.icon}</span>
              <p className="font-bold mt-3">{l.title}</p>
              <p className="text-sm opacity-70 mt-1">{l.desc}</p>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
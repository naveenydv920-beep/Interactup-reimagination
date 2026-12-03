// src/components/ImmersionPortal.jsx
import React, { useMemo, useState } from 'react';

const wiki = (file) =>
  `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(file)}?width=1000`;

export const CITIES = [
  {
    name: 'Delhi',
    landmark: 'India Gate',
    imageUrl: 'https://images.pexels.com/photos/789750/pexels-photo-789750.jpeg?auto=compress&cs=tinysrgb&w=900',
    gradient: 'from-orange-600 to-rose-700',
    blurb: 'Policy, media and legacy institutions. Immersion built around debate, public speaking and civic leadership.',
    hubs: ['Connaught Place', 'Hauz Khas', 'South Campus'],
    universities: ['Delhi University', 'JNU', 'Jamia Millia Islamia'],
  },
  {
    name: 'Gurugram',
    landmark: 'Cyber Hub',
    imageUrl: 'https://images.pexels.com/photos/325185/pexels-photo-325185.jpeg?auto=compress&cs=tinysrgb&w=900',
    gradient: 'from-sky-600 to-indigo-700',
    blurb: 'Corporate and startup capital of the NCR. Pitch rooms, mock interviews and founder meetups.',
    hubs: ['Cyber Hub', 'Udyog Vihar', 'Golf Course Road'],
    universities: ['Ashoka University', 'MDI Gurgaon', 'Amity Gurgaon'],
  },
  {
    name: 'Noida',
    landmark: 'Knowledge Park Campus',
    imageUrl: 'https://images.pexels.com/photos/207692/pexels-photo-207692.jpeg?auto=compress&cs=tinysrgb&w=900',
    gradient: 'from-emerald-600 to-teal-800',
    blurb: 'Media, tech and fast-growing campuses. Strong for communication labs and content creation tracks.',
    hubs: ['Sector 62', 'Sector 18', 'Knowledge Park'],
    universities: ['Amity Noida', 'Sharda University', 'Bennett University'],
  },
  {
    name: 'Mumbai',
    landmark: 'Gateway of India',
    imageUrl: wiki('Gateway of India Mumbai.jpg'),
    gradient: 'from-amber-600 to-red-700',
    blurb: 'Finance, film and entrepreneurship. Immersion focused on storytelling, networking and brand building.',
    hubs: ['Nariman Point', 'BKC', 'Andheri'],
    universities: ['Mumbai University', 'NMIMS', 'St. Xavier’s College'],
  },
  {
    name: 'Bengaluru',
    landmark: 'Vidhana Soudha',
    imageUrl: wiki('Vidhana Soudha, Bengaluru.jpg'),
    gradient: 'from-violet-600 to-fuchsia-700',
    blurb: 'India’s startup engine. Product thinking, tech communication and investor-style pitching.',
    hubs: ['Koramangala', 'Indiranagar', 'Whitefield'],
    universities: ['IISc', 'Christ University', 'PES University'],
  },
  {
    name: 'Hyderabad',
    landmark: 'Charminar',
    imageUrl: wiki('Charminar Hyderabad Telangana.jpg'),
    gradient: 'from-cyan-600 to-blue-800',
    blurb: 'Pharma, IT and heritage. Immersion mixing leadership labs with cultural exploration.',
    hubs: ['HITEC City', 'Banjara Hills', 'Gachibowli'],
    universities: ['University of Hyderabad', 'ISB', 'IIIT Hyderabad'],
  },
];

const MIND_GAMES = [
  { name: 'Rapid Reframe', desc: 'Turn a negative statement into an opportunity in 20 seconds.' },
  { name: 'One-Word Story', desc: 'Build a story as a group, one word per person, no pauses.' },
  { name: 'Elevator Pitch Roulette', desc: 'Pitch a random object as a startup in 60 seconds.' },
  { name: 'Devil’s Advocate', desc: 'Argue hard against your own opinion, then switch back.' },
  { name: 'Blind Brief', desc: 'Explain a concept without using its key words.' },
  { name: 'Question Ladder', desc: 'Only ask questions; first to answer instead loses a rung.' },
  { name: 'Emotion Switch', desc: 'Deliver one script in three different emotional tones.' },
  { name: 'Pattern Break', desc: 'Spot the odd one out in a rapid-fire logic sequence.' },
  { name: 'Silent Consensus', desc: 'Reach a team decision with zero spoken words.' },
  { name: 'Mirror Talk', desc: 'Paraphrase your partner perfectly before you reply.' },
];

function SplitImage({ src, alt, gradient, label }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className={`relative w-full h-64 md:h-80 overflow-hidden rounded-3xl group bg-gradient-to-br ${gradient}`}>
      {!failed && (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          crossOrigin="anonymous"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
      <span className="absolute bottom-4 left-5 text-white font-semibold tracking-wide drop-shadow">{label}</span>
    </div>
  );
}

const BORDER = 'border border-[color-mix(in_srgb,var(--text-primary)_15%,transparent)]';
const SURFACE = 'bg-[color-mix(in_srgb,var(--text-primary)_6%,transparent)]';

function BudgetCalculator() {
  const [v, setV] = useState({ people: 20, days: 3, stay: 2500, food: 800, travel: 1500, activity: 1200, buffer: 10 });
  const set = (k) => (e) => setV((p) => ({ ...p, [k]: Math.max(0, Number(e.target.value) || 0) }));

  const t = useMemo(() => {
    const perPerson = v.stay * v.days + v.food * v.days + v.travel + v.activity * v.days;
    const subtotal = perPerson * v.people;
    const buffer = (subtotal * v.buffer) / 100;
    return { perPerson, subtotal, buffer, total: subtotal + buffer };
  }, [v]);

  const fmt = (n) => '₹' + Math.round(n).toLocaleString('en-IN');
  const fields = [
    ['people', 'Participants'],
    ['days', 'Days'],
    ['stay', 'Stay / person / day (₹)'],
    ['food', 'Food / person / day (₹)'],
    ['travel', 'Travel / person (₹)'],
    ['activity', 'Activities / person / day (₹)'],
    ['buffer', 'Contingency (%)'],
  ];

  return (
    <div className={`rounded-3xl p-6 md:p-8 ${SURFACE} ${BORDER}`}>
      <h3 className="text-2xl font-bold mb-6">Cohort Budget Calculator</h3>
      <div className="grid sm:grid-cols-2 gap-4">
        {fields.map(([k, label]) => (
          <label key={k} className="flex flex-col gap-1 text-sm">
            <span className="opacity-70">{label}</span>
            <input
              type="number"
              min="0"
              value={v[k]}
              onChange={set(k)}
              className={`rounded-xl px-3 py-2 bg-transparent text-[var(--text-primary)] ${BORDER} focus:outline-none focus:ring-2 focus:ring-orange-500`}
            />
          </label>
        ))}
      </div>
      <div className="mt-6 grid grid-cols-2 gap-3 text-sm">
        <div className={`rounded-xl p-3 ${BORDER}`}><div className="opacity-70">Per person</div><div className="text-lg font-bold">{fmt(t.perPerson)}</div></div>
        <div className={`rounded-xl p-3 ${BORDER}`}><div className="opacity-70">Subtotal</div><div className="text-lg font-bold">{fmt(t.subtotal)}</div></div>
        <div className={`rounded-xl p-3 ${BORDER}`}><div className="opacity-70">Contingency</div><div className="text-lg font-bold">{fmt(t.buffer)}</div></div>
        <div className="rounded-xl p-3 bg-orange-500 text-white"><div className="opacity-90">Total cohort budget</div><div className="text-xl font-extrabold">{fmt(t.total)}</div></div>
      </div>
    </div>
  );
}

export default function ImmersionPortal() {
  return (
    <section className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] px-5 md:px-10 py-12">
      <div className="max-w-6xl mx-auto">
        <header className="mb-12">
          <p className="text-orange-500 font-semibold tracking-widest text-sm uppercase">University Immersion</p>
          <h2 className="text-3xl md:text-5xl font-extrabold mt-2">Learn where the city lives.</h2>
          <p className="opacity-70 mt-3 max-w-2xl">
            Every city is a classroom. Pick a destination, meet its campuses and hubs, and plan your cohort.
          </p>
        </header>

        <div className="space-y-16">
          {CITIES.map((c, i) => (
            <article key={c.name} className="grid md:grid-cols-2 gap-8 items-center">
              <div className={i % 2 === 1 ? 'md:order-2' : ''}>
                <SplitImage src={c.imageUrl} alt={`${c.landmark}, ${c.name}`} gradient={c.gradient} label={`${c.name} · ${c.landmark}`} />
              </div>
              <div className={i % 2 === 1 ? 'md:order-1' : ''}>
                <p className="text-sm font-semibold text-orange-500 uppercase tracking-widest">{c.landmark}</p>
                <h3 className="text-3xl font-bold mt-1">{c.name}</h3>
                <p className="opacity-80 mt-3">{c.blurb}</p>
                <div className="mt-5">
                  <p className="text-xs uppercase opacity-60 mb-2">Hubs</p>
                  <div className="flex flex-wrap gap-2">
                    {c.hubs.map((h) => (
                      <span key={h} className={`px-3 py-1 rounded-full text-sm ${BORDER}`}>{h}</span>
                    ))}
                  </div>
                </div>
                <div className="mt-4">
                  <p className="text-xs uppercase opacity-60 mb-2">Campuses</p>
                  <div className="flex flex-wrap gap-2">
                    {c.universities.map((u) => (
                      <span key={u} className={`px-3 py-1 rounded-full text-sm ${SURFACE} ${BORDER}`}>{u}</span>
                    ))}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-8 mt-20 items-start">
          <div>
            <h3 className="text-2xl font-bold mb-5">10 Mind Games</h3>
            <ol className="space-y-3">
              {MIND_GAMES.map((g, i) => (
                <li key={g.name} className={`flex gap-4 rounded-2xl p-4 ${SURFACE} ${BORDER}`}>
                  <span className="flex-none w-8 h-8 rounded-full bg-orange-500 text-white font-bold grid place-items-center">{i + 1}</span>
                  <div>
                    <p className="font-semibold">{g.name}</p>
                    <p className="text-sm opacity-70">{g.desc}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <BudgetCalculator />
        </div>
      </div>
    </section>
  );
}
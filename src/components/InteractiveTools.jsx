import React, { useEffect, useRef, useState } from 'react';

const BORDER = 'border border-[color-mix(in_srgb,var(--text-primary)_15%,transparent)]';
const SURFACE = 'bg-[color-mix(in_srgb,var(--text-primary)_6%,transparent)]';
const INPUT = `w-full rounded-xl px-3 py-2 bg-transparent text-[var(--text-primary)] ${BORDER} focus:outline-none focus:ring-2 focus:ring-orange-500`;

/* -------------------------------------------------------------------------- */
/*  Shared helpers                                                            */
/* -------------------------------------------------------------------------- */
const copyText = async (text) => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch {
      return false;
    }
  }
};

const openWindow = (url) => window.open(url, '_blank', 'noopener,noreferrer');

const readJSON = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const writeJSON = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* ignore */
  }
};

const todayKey = () => new Date().toISOString().slice(0, 10);

const formatDate = (iso) => {
  try {
    return new Date(iso).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
  } catch {
    return iso;
  }
};

/* -------------------------------------------------------------------------- */
/*  SPEAK BOOTH                                                               */
/* -------------------------------------------------------------------------- */
const TOPICS = [
  'Describe a failure that taught you something.',
  'Sell a pen to someone who hates writing.',
  'What does leadership mean to you?',
  'Explain your favourite hobby to a 10-year-old.',
  'One habit that changed your life.',
  'Should college attendance be optional? Argue one side.',
  'Pitch an app that solves a problem on your campus.',
  'Describe the best teacher you ever had.',
];

const DURATION = 30;
const BARS = 28;
const HISTORY_KEY = 'interactup-speech-history';
const MAX_HISTORY = 20;

const DEMO_SCRIPT =
  "So, um, I think this is a really great question. Basically, the most important thing I have learned is that practice builds confidence. When I first started I was nervous, but like every single day I spoke a little more, and slowly it felt natural. My message is simple: show up, speak up, and keep going.";

const FILLERS = ['um', 'umm', 'uh', 'uhh', 'er', 'erm', 'ah', 'like', 'basically', 'actually', 'literally', 'you know', 'i mean', 'kind of', 'sort of'];

function countFillers(text) {
  const t = ` ${text.toLowerCase().replace(/[^a-z'\s]/g, ' ').replace(/\s+/g, ' ').trim()} `;
  const found = {};
  let total = 0;
  FILLERS.forEach((f) => {
    const m = t.match(new RegExp(`(?= ${f} )`, 'g'));
    if (m && m.length) {
      found[f] = m.length;
      total += m.length;
    }
  });
  return { total, found };
}

function paceLabel(wpm, words) {
  if (!words) return 'No speech captured. Try again and speak closer to the mic.';
  if (wpm < 90) return 'A bit slow. Pick up the energy and trim long pauses.';
  if (wpm < 110) return 'Slightly relaxed pace. Great for clarity, add a little momentum.';
  if (wpm <= 160) return 'Ideal conversational pace. Clear and easy to follow.';
  if (wpm <= 180) return 'Quick delivery. Breathe and let key points land.';
  return 'Rushing. Slow down and pause between ideas.';
}

function analyse(script, elapsed) {
  const clean = script.trim();
  const words = clean ? clean.split(/\s+/).length : 0;
  const wpm = words ? Math.round(words / (elapsed / 60)) : 0;
  const { total: fillers, found } = countFillers(clean);
  const fillerPct = words ? (fillers / words) * 100 : 0;
  const paceScore = !words
    ? 0
    : wpm >= 110 && wpm <= 160
      ? 100
      : wpm < 110
        ? Math.max(0, 100 - (110 - wpm) * 1.4)
        : Math.max(0, 100 - (wpm - 160) * 1.2);
  const fillerScore = !words ? 0 : Math.max(0, 100 - fillerPct * 10);
  const timeScore = Math.min(100, (elapsed / DURATION) * 100);
  const confidence = words ? Math.round(paceScore * 0.5 + fillerScore * 0.3 + timeScore * 0.2) : 0;
  return { words, wpm, fillers, found, confidence, feedback: paceLabel(wpm, words) };
}

function StatTile({ label, value, sub }) {
  return (
    <div className={`rounded-2xl p-4 text-center ${SURFACE} ${BORDER}`}>
      <p className="text-xs uppercase opacity-60">{label}</p>
      <p className="text-3xl font-extrabold tabular-nums mt-1">{value}</p>
      {sub && <p className="text-xs opacity-60 mt-1">{sub}</p>}
    </div>
  );
}

function SpeakBooth() {
  const [topic, setTopic] = useState(TOPICS[0]);
  const [left, setLeft] = useState(DURATION);
  const [running, setRunning] = useState(false);
  const [audioUrl, setAudioUrl] = useState(null);
  const [error, setError] = useState('');
  const [script, setScript] = useState('');
  const [interim, setInterim] = useState('');
  const [simulated, setSimulated] = useState(false);
  const [levels, setLevels] = useState(() => Array(BARS).fill(6));
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState(() => {
    const h = readJSON(HISTORY_KEY, []);
    return Array.isArray(h) ? h : [];
  });
  const [copied, setCopied] = useState('');

  const runningRef = useRef(false);
  const leftRef = useRef(DURATION);
  const scriptRef = useRef('');
  const interimRef = useRef('');
  const timerRef = useRef(null);
  const levelTimerRef = useRef(null);
  const demoRef = useRef(null);
  const recRef = useRef(null);
  const srRef = useRef(null);
  const srFailedRef = useRef(false);
  const streamRef = useRef(null);
  const audioCtxRef = useRef(null);
  const analyserRef = useRef(null);
  const audioUrlRef = useRef(null);
  const copiedTimerRef = useRef(null);
  const finishRef = useRef(() => {});

  const stopTracks = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  };

  const teardownCapture = () => {
    const sr = srRef.current;
    if (sr) {
      try { sr.onresult = null; sr.onend = null; sr.onerror = null; sr.stop(); } catch { /* ignore */ }
      srRef.current = null;
    }
    const rec = recRef.current;
    if (rec && rec.state !== 'inactive') {
      try { rec.stop(); } catch { stopTracks(); }
    } else {
      stopTracks();
    }
    recRef.current = null;
    try { audioCtxRef.current?.close(); } catch { /* ignore */ }
    audioCtxRef.current = null;
    analyserRef.current = null;
  };

  const clearTimers = () => {
    clearInterval(timerRef.current);
    clearInterval(levelTimerRef.current);
    clearInterval(demoRef.current);
  };

  useEffect(() => () => {
    runningRef.current = false;
    clearTimers();
    clearTimeout(copiedTimerRef.current);
    if (recRef.current) recRef.current.onstop = stopTracks;
    teardownCapture();
    if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const tickLevels = () => {
    const an = analyserRef.current;
    if (an) {
      const data = new Uint8Array(an.frequencyBinCount);
      an.getByteFrequencyData(data);
      setLevels(
        Array.from({ length: BARS }, (_, i) => {
          const v = data[Math.floor((i / BARS) * data.length * 0.8)] || 0;
          return Math.max(6, Math.round((v / 255) * 100));
        })
      );
    } else {
      const now = Date.now();
      setLevels((prev) =>
        prev.map((p, i) => {
          const target = 12 + Math.random() * 70 * (0.5 + 0.5 * Math.sin(now / 300 + i / 3));
          return Math.round(p * 0.4 + target * 0.6);
        })
      );
    }
  };

  const start = async () => {
    if (runningRef.current) return;
    setError('');
    setResult(null);
    setScript('');
    setInterim('');
    scriptRef.current = '';
    interimRef.current = '';
    srFailedRef.current = false;
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
      setAudioUrl(null);
    }
    leftRef.current = DURATION;
    setLeft(DURATION);

    let micOk = false;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      micOk = true;

      try {
        if (typeof MediaRecorder !== 'undefined') {
          const chunks = [];
          const rec = new MediaRecorder(stream);
          rec.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
          rec.onstop = () => {
            if (chunks.length) {
              const url = URL.createObjectURL(new Blob(chunks, { type: rec.mimeType || 'audio/webm' }));
              audioUrlRef.current = url;
              setAudioUrl(url);
            }
            stopTracks();
          };
          rec.start();
          recRef.current = rec;
        }
      } catch { /* recording optional */ }

      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) {
          const ctx = new AC();
          ctx.resume?.();
          const src = ctx.createMediaStreamSource(stream);
          const an = ctx.createAnalyser();
          an.fftSize = 128;
          src.connect(an);
          audioCtxRef.current = ctx;
          analyserRef.current = an;
        }
      } catch { /* equalizer falls back to simulation */ }
    } catch {
      micOk = false;
    }

    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    let srOk = false;
    if (micOk && SR) {
      try {
        const sr = new SR();
        sr.continuous = true;
        sr.interimResults = true;
        sr.lang = 'en-IN';
        sr.onresult = (e) => {
          let finals = '';
          let interimText = '';
          for (let i = e.resultIndex; i < e.results.length; i += 1) {
            const r = e.results[i];
            if (r.isFinal) finals += `${r[0].transcript} `;
            else interimText += r[0].transcript;
          }
          if (finals) {
            scriptRef.current = `${scriptRef.current} ${finals}`.replace(/\s+/g, ' ').trim();
            setScript(scriptRef.current);
          }
          interimRef.current = interimText;
          setInterim(interimText);
        };
        sr.onerror = (e) => {
          if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
            srFailedRef.current = true;
            setSimulated(true);
            setError('Speech recognition was blocked. Switched to simulated script mode: type below or use the demo transcript.');
          }
        };
        sr.onend = () => {
          if (runningRef.current && !srFailedRef.current) {
            try { sr.start(); } catch { /* ignore */ }
          }
        };
        sr.start();
        srRef.current = sr;
        srOk = true;
      } catch {
        srOk = false;
      }
    }

    if (!micOk) {
      setSimulated(true);
      setError('Microphone unavailable. Simulated script mode is on: type your script below or use the demo transcript.');
    } else if (!srOk) {
      setSimulated(true);
      setError('Live transcription is not supported in this browser. Your audio is still recorded; type your script below for a score.');
    } else {
      setSimulated(false);
    }

    runningRef.current = true;
    setRunning(true);

    timerRef.current = setInterval(() => {
      leftRef.current -= 1;
      setLeft(Math.max(0, leftRef.current));
      if (leftRef.current <= 0) finishRef.current();
    }, 1000);
    levelTimerRef.current = setInterval(tickLevels, 90);
  };

  const finish = () => {
    if (!runningRef.current) return;
    runningRef.current = false;
    clearTimers();
    setRunning(false);
    teardownCapture();
    setLevels(Array(BARS).fill(6));

    const elapsed = Math.max(1, DURATION - Math.max(0, leftRef.current));
    const text = `${scriptRef.current} ${interimRef.current}`.replace(/\s+/g, ' ').trim();
    scriptRef.current = text;
    interimRef.current = '';
    setScript(text);
    setInterim('');

    const res = analyse(text, elapsed);
    const entry = { id: Date.now(), topic, ts: new Date().toISOString(), elapsed, script: text, ...res };
    setResult(entry);
    if (res.words > 0) {
      const next = [entry, ...history].slice(0, MAX_HISTORY);
      setHistory(next);
      writeJSON(HISTORY_KEY, next);
    }
  };
  finishRef.current = finish;

  const runDemo = () => {
    if (!runningRef.current) return;
    clearInterval(demoRef.current);
    const words = DEMO_SCRIPT.split(' ');
    let i = 0;
    scriptRef.current = '';
    demoRef.current = setInterval(() => {
      if (i >= words.length || !runningRef.current) {
        clearInterval(demoRef.current);
        return;
      }
      scriptRef.current = `${scriptRef.current} ${words[i]}`.trim();
      setScript(scriptRef.current);
      i += 1;
    }, 220);
  };

  const onType = (e) => {
    scriptRef.current = e.target.value;
    setScript(e.target.value);
  };

  const newTopic = () => {
    let next = topic;
    while (next === topic) next = TOPICS[Math.floor(Math.random() * TOPICS.length)];
    setTopic(next);
  };

  const flashCopied = (key) => {
    setCopied(key);
    clearTimeout(copiedTimerRef.current);
    copiedTimerRef.current = setTimeout(() => setCopied(''), 1500);
  };

  const copyScript = async (key, text) => {
    if (await copyText(text)) flashCopied(key);
  };

  const shareWhatsApp = (r) => {
    const msg = `🎙️ InteractUp Speak Booth\nTopic: ${r.topic}\nWPM: ${r.wpm} | Fillers: ${r.fillers} | Confidence: ${r.confidence}/100\n\nMy script:\n"${r.script}"`;
    openWindow(`https://wa.me/?text=${encodeURIComponent(msg)}`);
  };

  const clearHistory = () => {
    setHistory([]);
    writeJSON(HISTORY_KEY, []);
  };

  const pct = ((DURATION - left) / DURATION) * 100;
  const hasScript = script || interim;

  return (
    <div className="max-w-3xl mx-auto">
      <p className="text-orange-500 font-semibold tracking-widest text-sm uppercase">Speak Booth</p>
      <h2 className="text-3xl md:text-5xl font-extrabold mt-2">30 seconds. One topic. Go.</h2>

      <div className={`mt-8 rounded-3xl p-6 md:p-8 ${SURFACE} ${BORDER}`}>
        <p className="text-xs uppercase opacity-60">Your topic</p>
        <p className="text-xl md:text-2xl font-semibold mt-1">{topic}</p>

        {/* Timer */}
        <div className="mt-8 text-center">
          <div className="text-7xl font-extrabold tabular-nums">{String(left).padStart(2, '0')}</div>
          <div className={`h-2 rounded-full overflow-hidden mt-4 ${BORDER}`}>
            <div className="h-full bg-orange-500 transition-all duration-1000 ease-linear" style={{ width: `${pct}%` }} />
          </div>
        </div>

        {/* Equalizer */}
        <div className="mt-6 flex items-center justify-center gap-2" aria-hidden={!running}>
          {running && <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-pulse" />}
          <div className="flex items-end justify-center gap-[3px] h-14 flex-1 max-w-md">
            {levels.map((h, i) => (
              <div
                key={i}
                className={`flex-1 rounded-full transition-all duration-100 ease-out ${running ? 'bg-orange-500' : 'bg-[color-mix(in_srgb,var(--text-primary)_20%,transparent)]'}`}
                style={{ height: `${running ? h : 8}%` }}
              />
            ))}
          </div>
          {running && <span className="text-xs font-semibold uppercase text-red-600">Rec</span>}
        </div>

        {/* Live Spoken Script */}
        <div className={`mt-6 rounded-2xl p-4 ${BORDER} bg-[color-mix(in_srgb,var(--text-primary)_4%,transparent)]`}>
          <div className="flex items-center justify-between mb-2 gap-2 flex-wrap">
            <p className="text-xs uppercase opacity-60 font-semibold tracking-wider">Live Spoken Script</p>
            <div className="flex items-center gap-3">
              {simulated && (
                <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-orange-500/15 text-orange-500">
                  Simulated mode
                </span>
              )}
              {running && simulated && (
                <button type="button" onClick={runDemo} className="text-xs font-semibold text-orange-500">
                  Auto-fill demo
                </button>
              )}
            </div>
          </div>
          {running && simulated ? (
            <textarea
              autoFocus
              value={script}
              onChange={onType}
              rows={5}
              placeholder="Type what you would say. Words count live toward your score…"
              className={`${INPUT} text-sm resize-none`}
            />
          ) : (
            <div className="min-h-[7rem] text-sm leading-relaxed whitespace-pre-wrap">
              {hasScript ? (
                <>
                  <span>{script}</span>
                  {interim && <span className="opacity-50"> {interim}</span>}
                  {running && <span className="inline-block w-0.5 h-4 bg-orange-500 align-middle ml-0.5 animate-pulse" />}
                </>
              ) : (
                <span className="opacity-50">
                  {running ? 'Listening… start speaking.' : 'Press Start and speak. Your words will appear here in real time.'}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Controls */}
        <div className="mt-8 flex flex-wrap gap-3 justify-center">
          {!running ? (
            <button type="button" onClick={start} className="px-8 py-3 rounded-full bg-orange-500 text-white font-bold hover:brightness-110 transition">
              {result || audioUrl ? 'Record again' : 'Start'}
            </button>
          ) : (
            <button type="button" onClick={finish} className="px-8 py-3 rounded-full bg-red-600 text-white font-bold hover:brightness-110 transition">
              Finish Early
            </button>
          )}
          <button type="button" onClick={newTopic} disabled={running} className={`px-6 py-3 rounded-full font-semibold ${BORDER} disabled:opacity-40`}>
            New topic
          </button>
        </div>

        {error && <p className="text-sm text-center mt-4 opacity-80" role="status">{error}</p>}

        {/* Scorecard */}
        {result && (
          <div className="mt-8">
            <h3 className="font-bold text-lg mb-3">Fluency &amp; WPM Scorecard</h3>
            <div className="grid grid-cols-3 gap-3">
              <StatTile label="Words / min" value={result.wpm} sub={`${result.words} words`} />
              <StatTile
                label="Filler words"
                value={result.fillers}
                sub={result.fillers === 0 ? 'Clean delivery' : result.fillers <= 2 ? 'Low' : 'Trim these'}
              />
              <StatTile label="Confidence" value={`${result.confidence}`} sub="out of 100" />
            </div>

            <div className={`h-2 rounded-full overflow-hidden mt-4 ${BORDER}`}>
              <div className="h-full bg-orange-500 transition-all duration-700 ease-out" style={{ width: `${result.confidence}%` }} />
            </div>
            <p className="text-sm mt-3 opacity-80">{result.feedback}</p>

            {result.fillers > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {Object.entries(result.found).map(([w, n]) => (
                  <span key={w} className={`text-xs px-3 py-1 rounded-full ${BORDER}`}>
                    “{w}” × {n}
                  </span>
                ))}
              </div>
            )}

            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => copyScript('result', result.script)}
                disabled={!result.script}
                className="px-5 py-2 rounded-full bg-orange-500 text-white font-semibold text-sm hover:brightness-110 transition disabled:opacity-40"
              >
                {copied === 'result' ? 'Copied ✓' : 'Copy Script'}
              </button>
              <button
                type="button"
                onClick={() => shareWhatsApp(result)}
                disabled={!result.script}
                className={`px-5 py-2 rounded-full font-semibold text-sm ${BORDER} disabled:opacity-40`}
              >
                Share on WhatsApp
              </button>
            </div>
          </div>
        )}

        {audioUrl && (
          <div className="mt-6">
            <p className="text-sm opacity-70 mb-2">Play back your recording:</p>
            <audio controls src={audioUrl} className="w-full" />
          </div>
        )}
      </div>

      {/* History */}
      <div className={`mt-8 rounded-3xl p-6 md:p-8 ${SURFACE} ${BORDER}`}>
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <h3 className="font-bold text-lg">Your Recent Speech History</h3>
          <button
            type="button"
            onClick={clearHistory}
            disabled={!history.length}
            className={`px-4 py-1.5 rounded-full text-sm font-semibold ${BORDER} disabled:opacity-40`}
          >
            Clear History
          </button>
        </div>

        {history.length === 0 ? (
          <p className="text-sm opacity-60 mt-4">No sessions yet. Finish a recording and it will be saved here.</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {history.map((h) => (
              <li key={h.id} className={`rounded-2xl p-4 ${BORDER}`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-sm">{h.topic}</p>
                    <p className="text-xs opacity-60 mt-0.5">{formatDate(h.ts)}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-2xl font-extrabold text-orange-500 tabular-nums leading-none">{h.wpm}</p>
                    <p className="text-[10px] uppercase opacity-60">WPM</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 mt-3 text-xs">
                  <span className={`px-3 py-1 rounded-full ${BORDER}`}>{h.words} words</span>
                  <span className={`px-3 py-1 rounded-full ${BORDER}`}>{h.fillers} fillers</span>
                  <span className={`px-3 py-1 rounded-full ${BORDER}`}>Confidence {h.confidence}</span>
                </div>
                <details className="mt-3">
                  <summary className="text-xs font-semibold text-orange-500 cursor-pointer">View full script</summary>
                  <p className="text-sm mt-2 whitespace-pre-wrap opacity-90">{h.script}</p>
                  <button
                    type="button"
                    onClick={() => copyScript(`h-${h.id}`, h.script)}
                    className="text-xs font-semibold text-orange-500 mt-2"
                  >
                    {copied === `h-${h.id}` ? 'Copied ✓' : 'Copy script'}
                  </button>
                </details>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  STREAK ARENA                                                              */
/* -------------------------------------------------------------------------- */
const LEADERBOARD = [
  { name: 'Aarav S.', streak: 42 },
  { name: 'Meera K.', streak: 37 },
  { name: 'Rohan D.', streak: 31 },
  { name: 'Ananya P.', streak: 26 },
  { name: 'Kabir M.', streak: 19 },
];

const TIERS = [
  { id: 'bronze-2', name: 'Bronze 2', min: 0, icon: '🥉', text: 'text-amber-700', bar: 'bg-amber-700', chip: 'bg-amber-700 text-white' },
  { id: 'bronze-1', name: 'Bronze 1', min: 3, icon: '🥉', text: 'text-amber-500', bar: 'bg-amber-500', chip: 'bg-amber-500 text-white' },
  { id: 'silver', name: 'Silver', min: 7, icon: '🥈', text: 'text-slate-400', bar: 'bg-slate-400', chip: 'bg-slate-400 text-white' },
  { id: 'gold', name: 'Gold', min: 14, icon: '🥇', text: 'text-yellow-500', bar: 'bg-yellow-500', chip: 'bg-yellow-500 text-white' },
  { id: 'platinum', name: 'Platinum', min: 25, icon: '💎', text: 'text-cyan-400', bar: 'bg-cyan-400', chip: 'bg-cyan-500 text-white' },
];

const XP_WIN = 25;
const XP_LOSS = 5;
const XP_CHECKIN = 10;
const ARENA_KEY = 'interactup-arena';

const getTierIndex = (streak) => {
  let idx = 0;
  TIERS.forEach((t, i) => { if (streak >= t.min) idx = i; });
  return idx;
};

function loadArena() {
  const saved = readJSON(ARENA_KEY, null);
  if (saved && typeof saved.streak === 'number') {
    return { streak: 0, xp: 0, wins: 0, losses: 0, pauses: 0, last: null, ...saved };
  }
  const legacy = readJSON('interactup-streak', null);
  const count = legacy && typeof legacy.count === 'number' ? legacy.count : 0;
  return { streak: count, xp: count * XP_WIN, wins: 0, losses: 0, pauses: 0, last: legacy?.last || null };
}

const PRESET_WINS = [
  'delivered a 30-second speech without notes',
  'won my first debate round',
  'solved my first business case',
  'hit a 7-day speaking streak',
  'pitched my idea to a panel',
  'overcame stage anxiety at a showcase',
];

const withArticle = (word) => `${/^[aeiou]/i.test(word) ? 'an' : 'a'} ${word}`;

function Output({ id, label, text, copied, onCopy }) {
  return (
    <div className={`rounded-2xl p-4 ${SURFACE} ${BORDER}`}>
      <div className="flex items-center justify-between mb-2">
        <p className="text-xs uppercase opacity-60">{label}</p>
        <button type="button" onClick={() => onCopy(id, text)} className="text-xs font-semibold text-orange-500">
          {copied === id ? 'Copied ✓' : 'Copy'}
        </button>
      </div>
      <p className="whitespace-pre-line text-sm">{text}</p>
    </div>
  );
}

function StreakArena() {
  const [arena, setArena] = useState(loadArena);
  const [message, setMessage] = useState('');
  const [flash, setFlash] = useState('');
  const [form, setForm] = useState({ name: '', role: '', skill: '', win: '' });
  const [copied, setCopied] = useState('');
  const flashTimer = useRef(null);
  const copyTimer = useRef(null);

  useEffect(() => { writeJSON(ARENA_KEY, arena); }, [arena]);
  useEffect(() => () => { clearTimeout(flashTimer.current); clearTimeout(copyTimer.current); }, []);

  const tierIdx = getTierIndex(arena.streak);
  const tier = TIERS[tierIdx];
  const nextTier = TIERS[tierIdx + 1];
  const progress = nextTier ? ((arena.streak - tier.min) / (nextTier.min - tier.min)) * 100 : 100;
  const checkedIn = arena.last === todayKey();

  const triggerFlash = (kind) => {
    setFlash(kind);
    clearTimeout(flashTimer.current);
    flashTimer.current = setTimeout(() => setFlash(''), 700);
  };

  const applyStreakGain = (xp, extra, label) => {
    const nextStreak = arena.streak + 1;
    const newIdx = getTierIndex(nextStreak);
    setArena({ ...arena, streak: nextStreak, xp: arena.xp + xp, ...extra });
    setMessage(
      newIdx > tierIdx
        ? `🎉 Promoted to ${TIERS[newIdx].name}! ${label}`
        : `${label} Streak is now ${nextStreak}.`
    );
    triggerFlash('win');
  };

  const winMatch = () => applyStreakGain(XP_WIN, { wins: arena.wins + 1 }, `Match won! +${XP_WIN} XP.`);

  const loseMatch = () => {
    setArena({ ...arena, xp: arena.xp + XP_LOSS, losses: arena.losses + 1, pauses: arena.pauses + 1 });
    setMessage(`🧊 Streak Freeze activated. Your ${arena.streak}-day streak is paused, not reset. +${XP_LOSS} XP for showing up.`);
    triggerFlash('lose');
  };

  const checkIn = () => {
    if (checkedIn) return;
    applyStreakGain(XP_CHECKIN, { last: todayKey() }, `Daily check-in! +${XP_CHECKIN} XP.`);
  };

  const resetArena = () => {
    setArena({ streak: 0, xp: 0, wins: 0, losses: 0, pauses: 0, last: null });
    setMessage('Progress reset. Fresh start!');
  };

  const entries = [...LEADERBOARD.map((p) => ({ ...p, you: false })), { name: 'You', streak: arena.streak, you: true }]
    .map((p, i) => ({ ...p, order: i }))
    .sort((a, b) => b.streak - a.streak || a.order - b.order);

  /* LinkedIn builder */
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const name = form.name.trim() || 'Your Name';
  const role = form.role.trim() || 'Aspiring professional';
  const skill = form.skill.trim() || 'communication';
  const win = form.win.trim() || 'completed a 30-second speaking challenge';

  const headline = `${role} | Building ${skill} skills | InteractUp Community Member`;
  const about = `I'm ${name}, ${withArticle(role.toLowerCase())} focused on ${skill}. Through InteractUp I practice speaking daily and learn alongside a community of ambitious peers. Recently, I ${win}. I'm open to conversations, collaborations and opportunities.`;
  const post = `Day ${arena.streak || 1} of my InteractUp speaking streak 🎙️ (${tier.name} tier ${tier.icon})\n\nThis week I ${win}.\nBiggest lesson: ${skill} improves only when you show up consistently.\n\nIf you're hesitating to start, start today.\n\n#InteractUp #Communication #Growth`;

  const copy = async (key, text) => {
    if (await copyText(text)) {
      setCopied(key);
      clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(() => setCopied(''), 1500);
    }
  };

  const shareLinkedIn = async () => {
    await copy('share', post);
    openWindow(`https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(post)}`);
  };

  const flashRing = flash === 'win' ? 'ring-2 ring-green-500' : flash === 'lose' ? 'ring-2 ring-sky-400' : '';

  return (
    <div className="max-w-6xl mx-auto">
      <p className="text-orange-500 font-semibold tracking-widest text-sm uppercase">Streak Arena</p>
      <h2 className="text-3xl md:text-5xl font-extrabold mt-2">Show up daily. Get seen.</h2>

      <div className="grid lg:grid-cols-2 gap-8 mt-10">
        <div className="space-y-6">
          {/* Tier card */}
          <div className={`rounded-3xl p-6 text-center transition-all duration-300 ${SURFACE} ${BORDER} ${flashRing}`}>
            <p className="text-sm opacity-70">Current rank</p>
            <p className={`text-3xl md:text-4xl font-extrabold mt-1 ${tier.text}`}>{tier.icon} {tier.name}</p>
            <p className={`text-7xl font-extrabold text-orange-500 mt-3 transition-transform duration-300 ${flash ? 'scale-110' : 'scale-100'}`}>
              🔥 {arena.streak}
            </p>
            <p className="text-sm opacity-70">day streak · {arena.xp} XP</p>

            <div className="mt-5 text-left">
              <div className="flex justify-between text-xs opacity-70 mb-1">
                <span>{tier.name}</span>
                <span>
                  {nextTier ? `${nextTier.min - arena.streak} to ${nextTier.name}` : 'Max tier reached'}
                </span>
              </div>
              <div className={`h-3 rounded-full overflow-hidden ${BORDER}`}>
                <div
                  className={`h-full rounded-full transition-all duration-700 ease-out ${tier.bar}`}
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            {/* Tier ladder */}
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              {TIERS.map((t, i) => (
                <span
                  key={t.id}
                  className={`text-xs font-semibold px-3 py-1 rounded-full transition-all ${
                    i <= tierIdx ? t.chip : `${BORDER} opacity-50`
                  } ${i === tierIdx ? 'scale-110 shadow' : ''}`}
                >
                  {t.name}
                </span>
              ))}
            </div>

            {/* Controls */}
            <div className="mt-6 flex flex-wrap gap-3 justify-center">
              <button
                type="button"
                onClick={winMatch}
                className="px-6 py-3 rounded-full bg-green-600 text-white font-bold hover:brightness-110 transition"
              >
                Win Match (+1 Streak &amp; XP)
              </button>
              <button
                type="button"
                onClick={loseMatch}
                className="px-6 py-3 rounded-full bg-sky-600 text-white font-bold hover:brightness-110 transition"
              >
                Lose Match (Streak Pause — No Reset!)
              </button>
            </div>
            <button
              type="button"
              onClick={checkIn}
              disabled={checkedIn}
              className="mt-3 px-8 py-3 rounded-full bg-orange-500 text-white font-bold disabled:opacity-50 hover:brightness-110 transition"
            >
              {checkedIn ? 'Checked in today ✓' : 'Check in today'}
            </button>

            <p className="text-sm mt-4 min-h-[2.5rem] opacity-90" aria-live="polite">
              {message || 'Win to grow your streak. Lose and your streak simply pauses. Burnout-proof by design.'}
            </p>

            <div className="grid grid-cols-3 gap-2 mt-3 text-center">
              <div className={`rounded-xl py-2 ${BORDER}`}>
                <p className="font-bold">{arena.wins}</p>
                <p className="text-[10px] uppercase opacity-60">Wins</p>
              </div>
              <div className={`rounded-xl py-2 ${BORDER}`}>
                <p className="font-bold">{arena.losses}</p>
                <p className="text-[10px] uppercase opacity-60">Losses</p>
              </div>
              <div className={`rounded-xl py-2 ${BORDER}`}>
                <p className="font-bold">🧊 {arena.pauses}</p>
                <p className="text-[10px] uppercase opacity-60">Freezes used</p>
              </div>
            </div>
            <button type="button" onClick={resetArena} className="text-xs opacity-60 mt-4 underline">
              Reset progress
            </button>
          </div>

          {/* Leaderboard */}
          <div className={`rounded-3xl p-6 ${SURFACE} ${BORDER}`}>
            <h3 className="font-bold mb-4">Community Leaderboard</h3>
            <ol className="space-y-2">
              {entries.map((p, i) => {
                const t = TIERS[getTierIndex(p.streak)];
                return (
                  <li
                    key={p.name}
                    className={`flex items-center justify-between rounded-xl px-3 py-2 transition-all ${
                      p.you ? 'bg-orange-500/15 ring-1 ring-orange-500' : ''
                    }`}
                  >
                    <span>
                      <span className="opacity-60 mr-3">#{i + 1}</span>
                      {p.name}
                      <span className={`ml-2 text-xs font-semibold ${t.text}`}>{t.icon} {t.name}</span>
                    </span>
                    <span className="font-semibold">{p.streak} days</span>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>

        {/* LinkedIn builder */}
        <div className={`rounded-3xl p-6 ${SURFACE} ${BORDER}`}>
          <h3 className="font-bold mb-4">LinkedIn Post &amp; Headline Generator</h3>
          <div className="grid sm:grid-cols-2 gap-3">
            <input className={INPUT} placeholder="Your name" value={form.name} onChange={set('name')} />
            <input className={INPUT} placeholder="Role (e.g. B.Tech Student)" value={form.role} onChange={set('role')} />
            <input className={INPUT} placeholder="Skill you’re building" value={form.skill} onChange={set('skill')} />
            <input className={INPUT} placeholder="Recent win" value={form.win} onChange={set('win')} />
          </div>

          <div className="mt-3">
            <p className="text-xs uppercase opacity-60 mb-2">Quick accomplishments</p>
            <div className="flex flex-wrap gap-2">
              {PRESET_WINS.map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, win: w }))}
                  className={`text-xs px-3 py-1.5 rounded-full transition ${
                    form.win === w ? 'bg-orange-500 text-white' : `${BORDER} hover:bg-orange-500/10`
                  }`}
                >
                  {w}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5 space-y-3">
            <Output id="h" label="LinkedIn Headline" text={headline} copied={copied} onCopy={copy} />
            <Output id="a" label="About Summary" text={about} copied={copied} onCopy={copy} />
            <Output id="p" label="Post" text={post} copied={copied} onCopy={copy} />
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => copy('all', `${headline}\n\n${about}\n\n${post}`)}
              className="px-5 py-2 rounded-full bg-orange-500 text-white font-semibold text-sm hover:brightness-110 transition"
            >
              {copied === 'all' ? 'Copied ✓' : 'Copy to Clipboard'}
            </button>
            <button
              type="button"
              onClick={shareLinkedIn}
              className="px-5 py-2 rounded-full bg-[#0A66C2] text-white font-semibold text-sm hover:brightness-110 transition"
            >
              {copied === 'share' ? 'Post copied · opening LinkedIn…' : 'Share on LinkedIn'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  ROUTER                                                                    */
/* -------------------------------------------------------------------------- */
export default function InteractiveTools({ section }) {
  if (section !== 'speak-booth' && section !== 'streak-arena') return null;
  return (
    <section className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] px-5 md:px-10 py-12">
      {section === 'speak-booth' && <SpeakBooth />}
      {section === 'streak-arena' && <StreakArena />}
    </section>
  );
}
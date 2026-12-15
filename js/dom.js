// Tiny DOM helper, saved progress, read-aloud, and a seeded random generator.
export function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === "html") el.innerHTML = v;
    else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (k === "class") el.className = v;
    else if (v === true) el.setAttribute(k, "");
    else el.setAttribute(k, v);
  }
  el.append(...kids.flat(Infinity).filter((x) => x != null && x !== false));
  return el;
}
let idn = 0;
export const uid = (p = "f") => `${p}${++idn}`;
export const newSeed = () => Math.floor(Math.random() * 2 ** 31);

export function makeRng(seed) {
  let s = seed >>> 0;
  const next = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const int = (a, b) => a + Math.floor(next() * (b - a + 1));
  const pick = (arr) => arr[int(0, arr.length - 1)];
  const shuffle = (arr) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = int(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  return { next, int, pick, shuffle, bool: () => next() < 0.5 };
}

// ---------- saved progress (this browser only) ----------
const KEY = "grade2-practice";
const blank = () => ({ stars: 0, topics: {}, tricky: {}, slow: false, sprint: null });
let state = blank();
const ls = typeof localStorage === "undefined" ? null : localStorage;
try { state = { ...blank(), ...JSON.parse(ls?.getItem(KEY) || "{}") }; } catch { /* private mode: progress lasts until the tab closes */ }
export const store = {
  get s() { return state; },
  save() { try { ls?.setItem(KEY, JSON.stringify(state)); } catch { /* same */ } if (typeof document !== "undefined") document.dispatchEvent(new Event("progress")); },
  reset() { state = blank(); this.save(); },
  star(n = 1) { state.stars += n; this.save(); },
  record(id, ok) {
    const t = (state.topics[id] ||= { last: [], tries: 0 });
    t.tries++; t.last = [...t.last, ok ? 1 : 0].slice(-5); this.save();
  },
  status(id) {
    const t = state.topics[id];
    if (!t || !t.tries) return "new";
    return t.last.length === 5 && t.last.reduce((a, b) => a + b, 0) >= 4 ? "mastered" : "started";
  },
  // Tricky words: a missed word stays until it is spelled right from memory twice.
  miss(word, sentence) { state.tricky[word] = { sentence, need: 2 }; this.save(); },
  hit(word) { const t = state.tricky[word]; if (!t) return; if (--t.need <= 0) delete state.tricky[word]; this.save(); },
};

// ---------- read-aloud ----------
const synth = typeof speechSynthesis === "undefined" ? null : speechSynthesis;
export const canSpeak = !!synth;
let voice = null;
function pickVoice() {
  const vs = synth.getVoices().filter((v) => /^en[-_]US/i.test(v.lang));
  voice = vs.find((v) => /Samantha|Google US English|Aria|Jenny/i.test(v.name)) || vs.find((v) => v.localService) || vs[0] || null;
}
if (synth) { pickVoice(); synth.addEventListener?.("voiceschanged", pickVoice); }
// Speak one or more pieces with a short pause between them.
export function say(...parts) {
  if (!synth) return;
  synth.cancel();
  for (const text of parts.flat().filter(Boolean)) {
    const u = new SpeechSynthesisUtterance(text);
    if (voice) u.voice = voice;
    u.lang = "en-US";
    u.rate = state.slow ? 0.65 : 0.85;
    synth.speak(u);
  }
}
export const hush = () => synth?.cancel();

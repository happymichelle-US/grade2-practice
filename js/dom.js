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
// Each kid has a separate save. Progress is kept per level, so moving up to
// Level 2 (or back) never loses what was done at the other level.
export const KIDS = [{ id: "julianna", name: "Julianna", icon: "🦄" }, { id: "johanna", name: "Johanna", icon: "🦋" }];
const OLD_KEY = "grade2-practice"; // one shared save, from before there were names
const keyFor = (id) => `grade2-practice:${id}`;
const blank = () => ({ stars: 0, level: 1, slow: false, tricky: {}, topics: { 1: {}, 2: {} }, sprint: { 1: null, 2: null } });
// In private mode storage can throw: progress then lasts until the tab closes.
const disk = (name) => {
  const mem = {}, real = () => globalThis[name];
  return {
    get(k) { try { return real().getItem(k) ?? mem[k] ?? null; } catch { return mem[k] ?? null; } },
    set(k, v) { mem[k] = v; try { real().setItem(k, v); } catch { /* kept in mem */ } },
    del(k) { delete mem[k]; try { real().removeItem(k); } catch { /* same */ } },
  };
};
const saved = disk("localStorage"), visit = disk("sessionStorage");
const isObj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
const readJson = (k) => { try { const v = JSON.parse(saved.get(k)); return isObj(v) ? v : null; } catch { return null; } };
export function readKid(id) {
  const v = readJson(keyFor(id)) || {}, b = blank();
  return { ...b, ...v, slow: false, level: v.level === 2 ? 2 : 1, stars: Number(v.stars) || 0, tricky: isObj(v.tricky) ? v.tricky : {}, topics: { ...b.topics, ...v.topics }, sprint: { ...b.sprint, ...v.sprint } };
}
// Who is practicing is remembered for this visit only, so every new visit asks.
let kid = KIDS.find((k) => k.id === visit.get("kid")) || null;
let state = kid ? readKid(kid.id) : blank();
const changed = () => { if (typeof document !== "undefined") document.dispatchEvent(new Event("progress")); };
export const store = {
  get s() { return state; },
  get kid() { return kid; },
  get level() { return state.level; },
  get best() { return state.sprint[state.level]; },
  set best(secs) { state.sprint[state.level] = secs; this.save(); },
  choose(id) {
    kid = KIDS.find((k) => k.id === id) || null;
    if (kid) visit.set("kid", kid.id); else visit.del("kid");
    state = kid ? readKid(kid.id) : blank();
    changed();
  },
  save() { if (kid) saved.set(keyFor(kid.id), JSON.stringify(state)); changed(); },
  // Clears only the kid who is practicing. The level stays, so the same work can be redone.
  reset() { state = { ...blank(), level: state.level }; this.save(); },
  setLevel(n) { state.level = n === 2 ? 2 : 1; this.save(); },
  star(n = 1) { state.stars += n; this.save(); },
  record(id, ok) {
    const t = (state.topics[state.level][id] ||= { last: [], tries: 0 });
    t.tries++; t.last = [...t.last, ok ? 1 : 0].slice(-5); this.save();
  },
  status(id, level = state.level) {
    const t = state.topics[level][id];
    if (!t || !t.tries) return "new";
    return t.last.length === 5 && t.last.reduce((a, b) => a + b, 0) >= 4 ? "mastered" : "started";
  },
  // Tricky words: a missed word stays until it is spelled right from memory twice.
  miss(word, sentence) { state.tricky[word] = { sentence, need: 2 }; this.save(); },
  hit(word) { const t = state.tricky[word]; if (!t) return; if (--t.need <= 0) delete state.tricky[word]; this.save(); },
  // Progress saved before names were added belongs to nobody until someone claims it.
  get unclaimed() { const o = readJson(OLD_KEY); return o && (o.stars > 0 || Object.keys(o.topics || {}).length) ? o : null; },
  claim(id) {
    const o = this.unclaimed;
    if (o && id) {
      const k = readKid(id);
      Object.assign(k, { stars: k.stars + (o.stars || 0), tricky: { ...o.tricky, ...k.tricky } });
      k.topics[1] = { ...o.topics, ...k.topics[1] }; k.sprint[1] ??= o.sprint ?? null;
      saved.set(keyFor(id), JSON.stringify(k));
    }
    saved.del(OLD_KEY);
  },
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

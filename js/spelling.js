// Spelling activities: listen and spell, learn a heart word, pick the right
// spelling, sort by pattern, build two-part words, sentence dictation, and a
// weekly-style spelling test.
import { h, store, say, canSpeak, makeRng, newSeed } from "./dom.js";
import { checkWord, letterDiff, checkSentence, misspell, diagnose, words } from "./spell.js";
import { HEART_TIPS, NUMBER_TIPS } from "./words.js";
import { HEART_TIPS2, NUMBER_TIPS2 } from "./words2.js";

const TIPS = { ...HEART_TIPS2, ...NUMBER_TIPS2, ...HEART_TIPS, ...NUMBER_TIPS };
export const tipFor = (w) => TIPS[w] || TIPS[w.toLowerCase()];

// "fr[ie]nd" -> friend with the bracketed part highlighted.
export function markedHtml(marked, kind = "heart") {
  return marked.replace(/\[([^\]]+)\]/g, `<mark class="${kind}">$1</mark>`).replace(/·/g, '<span class="dot">·</span>');
}
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const blankOut = (sentence, word) => esc(sentence).replace(new RegExp(`\\b${word}\\b`, "i"), '<span class="blank">_____</span>');
// replaceChildren, skipping the false/undefined left by `cond && el`
const put = (el, ...kids) => el.replaceChildren(...kids.flat(Infinity).filter((x) => x != null && x !== false));
// The first screen is built before it is on the page, so focus a moment later.
const soon = (fn) => setTimeout(fn, 0);
const ear = (label, fn) => h("button", { type: "button", class: "ear", onclick: fn }, h("span", { "aria-hidden": "true" }, "🔊 "), label);

function wordInput(label) {
  return h("input", { type: "text", class: "spell-in", autocomplete: "off", autocorrect: "off", autocapitalize: "none", spellcheck: "false", enterkeyhint: "done", "aria-label": label });
}
function diffHtml(typed, word) {
  // what the child typed, with wrong letters in color and a gap where a letter is missing
  return letterDiff(typed, word).map((p) => (p.ok ? `<span>${esc(p.t)}</span>` : p.missing ? '<span class="gap">_</span>' : `<b class="oops">${esc(p.extra ? p.ch : p.t)}</b>`)).join("");
}
export function starToast(n = 1) {
  store.star(n);
  const t = h("div", { class: "toast", "aria-hidden": "true" }, `⭐ +${n}`);
  document.body.append(t);
  setTimeout(() => t.remove(), 1400);
}
function summary({ results, again, back, unit = "words", saved = true }) {
  const first = results.filter((r) => r.ok).length;
  return h("div", { class: "card done" },
    h("p", { class: "big" }, first === results.length ? "🌟 Perfect! 🌟" : first >= results.length * 0.7 ? "Great work!" : "Good practice!"),
    h("p", {}, `You got ${first} of ${results.length} ${unit} right on the first try.`),
    h("ul", { class: "result-list", role: "list" }, results.map((r) => h("li", { class: r.ok ? "ok" : "miss" }, r.ok ? "✓ " : "✗ ", r.label))),
    saved && results.some((r) => !r.ok) && h("p", { class: "soft" }, "Words you missed are saved in Tricky words, so you can practice them again."),
    h("div", { class: "actions" }, h("button", { type: "button", class: "primary", onclick: again }, "Practice again"), back && h("a", { class: "quiet", href: back }, "Back")));
}

// ---------- listen and spell (also learn mode and test mode) ----------
// items: [{ word, marked, sentence }]. mode: "learn" shows the word first;
// "listen" says it; "test" gives no feedback until the end.
export function dictation({ items, mode = "listen", topic, kind = "heart", onEnd, back }) {
  const root = h("div", { class: "activity" });
  const results = [];
  let i = 0;
  const speakItem = (it) => say(it.word, it.sentence, it.word);
  const next = () => {
    if (i >= items.length) return onEnd ? onEnd(results) : root.replaceChildren(summary({ results, again: () => { results.length = 0; i = 0; next(); }, back }));
    const it = items[i++];
    let misses = 0;
    const count = h("p", { class: "count" }, `Word ${i} of ${items.length}`);
    const card = h("div", { class: "card" });
    const shown = h("div", { class: "word-big", html: markedHtml(it.marked, kind) });
    const tip = tipFor(it.word) && h("p", { class: "tip" }, "💡 ", tipFor(it.word));
    const input = wordInput("Type the word");
    const status = h("div", { class: "status", role: "status" });
    const form = h("form", { class: "spell-form", onsubmit: (e) => { e.preventDefault(); check(); } }, input, h("button", { type: "submit", class: "primary" }, mode === "test" ? "Next" : "Check"));
    const peek = h("button", { type: "button", class: "quiet small", onclick: () => { card.querySelector(".peek")?.remove(); const p = h("div", { class: "word-big peek" }, it.word); form.before(p); setTimeout(() => p.remove(), 2000); input.focus(); } }, "👀 Peek");
    const tools = h("div", { class: "row" }, ear("Hear it", () => speakItem(it)), ear("Slowly", () => { store.s.slow = true; speakItem(it); store.s.slow = false; }), !canSpeak && mode !== "test" && peek);
    const write = () => {
      put(card, h("p", { class: "ask" }, mode === "learn" ? "Now write it from memory." : canSpeak ? "Listen, then spell the word." : "Peek at the word, then spell it from memory."),
        canSpeak && h("p", { class: "soft sentence", html: blankOut(it.sentence, it.word) }),
        tools, form, status);
      if (canSpeak) speakItem(it);
      else if (mode !== "learn") peek.click();
      soon(() => input.focus());
    };
    const check = () => {
      const r = checkWord(input.value, it.word, TIPS);
      if (r.empty) { status.className = "status hint"; status.textContent = r.msg; return input.focus(); }
      if (mode === "test") { results.push({ label: it.word, ok: r.ok, typed: input.value.trim(), item: it }); return next(); }
      if (r.ok) {
        const first = misses === 0;
        if (first) { starToast(); store.hit(it.word); }
        results.push({ label: it.word, ok: first, item: it });
        if (topic) store.record(topic, first);
        input.disabled = true;
        status.className = "status good";
        status.replaceChildren(h("b", {}, first ? "Yes! ⭐ " : "You fixed it! "), r.caseNote || "", h("span", { class: "word-mid", html: " " + markedHtml(it.marked, kind) }));
        const nx = h("button", { type: "button", class: "primary", onclick: next }, i < items.length ? "Next word →" : "See my score");
        form.replaceWith(nx); nx.focus();
        return;
      }
      misses++;
      if (misses === 1) { store.miss(it.word, it.sentence); results.push({ label: it.word, ok: false, item: it }); if (topic) store.record(topic, false); }
      // Show what to fix, then copy it, then write it again from memory.
      status.className = "status bad";
      status.replaceChildren(h("p", {}, h("b", {}, "Almost. "), r.msg),
        h("p", { class: "diff", "aria-label": `You wrote ${input.value.trim()}. The word is ${it.word}.` }, h("span", { class: "lbl" }, "You wrote "), h("span", { class: "word-mid", html: diffHtml(input.value.trim(), it.word) })),
        h("p", {}, h("span", { class: "lbl" }, "The word is "), h("span", { class: "word-mid", html: markedHtml(it.marked, kind) })));
      const copy = wordInput("Copy the word");
      const copyForm = h("form", { class: "spell-form", onsubmit: (e) => {
        e.preventDefault();
        if (copy.value.trim().toLowerCase() !== it.word.toLowerCase()) { copy.select(); copyMsg.textContent = "Look carefully at each letter and try again."; return; }
        status.className = "status learn";
        status.replaceChildren(h("p", {}, h("b", {}, "Good copying. "), "Now the word is covered. Write it from memory."));
        copyForm.remove(); input.value = ""; input.disabled = false; form.hidden = false; input.focus();
      } }, copy, h("button", { type: "submit", class: "primary" }, "Copy"));
      const copyMsg = h("p", { class: "soft", "aria-live": "polite" }, "Type it while you look at it:");
      form.hidden = true;
      status.append(copyMsg, copyForm);
      copy.focus();
    };
    root.replaceChildren(count, card);
    if (mode === "learn") {
      put(card, h("p", { class: "ask" }, "Look at the word. Say each letter. ", kind === "heart" && it.marked.includes("[") ? "The ♥ part is tricky: learn it by heart." : ""), shown, tip, h("div", { class: "row" }, ear("Hear it", () => speakItem(it))),
        h("div", { class: "actions" }, h("button", { type: "button", class: "primary", onclick: write }, "Cover it and write")));
      if (canSpeak) say(it.word);
      soon(() => card.querySelector(".primary").focus());
    } else write();
  };
  next();
  return root;
}

// ---------- pick the right spelling ----------
export function pickGame({ items, topic, back, kind = "pat" }) {
  const root = h("div", { class: "activity" }), results = [];
  const r = makeRng(newSeed());
  const list = r.shuffle(items).slice(0, 8);
  let i = 0;
  const next = () => {
    if (i >= list.length) return root.replaceChildren(summary({ results, again: () => { results.length = 0; i = 0; next(); }, back }));
    const it = list[i++];
    const proper = /^[A-Z]/.test(it.word); // a capital must not give the answer away
    const opts = r.shuffle([it.word, ...misspell(it.word).slice(0, 2).map((x) => (proper ? x[0].toUpperCase() + x.slice(1) : x))]);
    const status = h("div", { class: "status", role: "status" });
    const buttons = opts.map((o) => h("button", { type: "button", class: "choice word-choice", onclick: () => {
      buttons.forEach((b) => (b.disabled = true));
      const ok = o === it.word;
      results.push({ label: it.word, ok }); if (topic) store.record(topic, ok);
      if (ok) { starToast(); status.className = "status good"; status.replaceChildren(h("b", {}, "Yes! "), h("span", { class: "word-mid", html: markedHtml(it.marked, kind) })); }
      else { store.miss(it.word, it.sentence); status.className = "status bad"; status.replaceChildren(h("p", {}, h("b", {}, `${o} is not right. `), diagnose(o, it.word, TIPS)), h("p", {}, "The word is ", h("span", { class: "word-mid", html: markedHtml(it.marked, kind) }))); }
      buttons.forEach((b) => b.classList.toggle("right", b.textContent === it.word));
      const nx = h("button", { type: "button", class: "primary", onclick: next }, i < list.length ? "Next →" : "See my score");
      status.append(h("div", { class: "actions" }, nx)); nx.focus();
    } }, o));
    root.replaceChildren(h("p", { class: "count" }, `${i} of ${list.length}`), h("div", { class: "card" },
      h("p", { class: "ask" }, "Which spelling is right?"), h("p", { class: "sentence", html: blankOut(it.sentence, it.word) }),
      h("div", { class: "row" }, ear("Hear it", () => say(it.word, it.sentence))), h("div", { class: "choices" }, buttons), status));
    say(it.word);
  };
  next();
  return root;
}

// ---------- sort ----------
export function sortGame({ pattern, topic, back }) {
  const root = h("div", { class: "activity" }), results = [];
  const r = makeRng(newSeed());
  const byEar = pattern.id !== "ed" && canSpeak; // -ed is sorted by sound, so show the word
  let list, i;
  const start = () => { list = r.shuffle(pattern.words).slice(0, 10); i = 0; results.length = 0; next(); };
  const next = () => {
    if (i >= list.length) return root.replaceChildren(summary({ results, again: start, back, saved: false }));
    const it = list[i++], want = pattern.sort.of(it.word);
    const status = h("div", { class: "status", role: "status" });
    const shown = h("div", { class: "word-big", hidden: byEar }, it.word);
    const bins = pattern.sort.bins.map(([id, label]) => h("button", { type: "button", class: "choice bin", onclick: () => {
      bins.forEach((b) => (b.disabled = true));
      const ok = id === want;
      results.push({ label: it.word, ok }); if (topic) store.record(topic, ok);
      shown.hidden = false; shown.innerHTML = markedHtml(it.marked, "pat");
      bins.forEach((b, k) => b.classList.toggle("right", pattern.sort.bins[k][0] === want));
      status.className = ok ? "status good" : "status bad";
      status.replaceChildren(h("b", {}, ok ? "Yes! " : "Not this time. "), `${it.word} goes in “${pattern.sort.bins.find((b) => b[0] === want)[1]}”.`);
      if (ok) starToast();
      const nx = h("button", { type: "button", class: "primary", onclick: next }, i < list.length ? "Next →" : "See my score");
      status.append(h("div", { class: "actions" }, nx)); nx.focus();
    } }, label));
    root.replaceChildren(h("p", { class: "count" }, `${i} of ${list.length}`), h("div", { class: "card" },
      h("p", { class: "ask" }, pattern.sort.ask), byEar && h("p", { class: "soft" }, "Listen to the word. Think about how it is spelled."),
      shown, h("div", { class: "row" }, ear("Hear it", () => say(it.word, it.sentence, it.word))), h("div", { class: "choices bins" }, bins), status));
    say(it.word);
  };
  start();
  return root;
}

// ---------- build a word from its parts ----------
export function buildGame({ pattern, topic, back }) {
  const root = h("div", { class: "activity" }), results = [];
  const r = makeRng(newSeed());
  const all = pattern.words.map((w) => w.marked.split("·"));
  let list, i;
  const start = () => { list = r.shuffle(pattern.words).slice(0, 8); i = 0; results.length = 0; next(); };
  const next = () => {
    if (i >= list.length) return root.replaceChildren(summary({ results, again: start, back }));
    const it = list[i++], parts = it.marked.split("·");
    const extra = r.shuffle([...new Set(all.flat())].filter((p) => !parts.includes(p))).slice(0, 3);
    const picked = [], slots = h("div", { class: "slots" }), status = h("div", { class: "status", role: "status" });
    let missed = false;
    const tiles = r.shuffle([...parts, ...extra]).map((p) => h("button", { type: "button", class: "tile", onclick: (e) => {
      if (picked.length >= parts.length) return;
      picked.push(p); e.currentTarget.disabled = true; draw();
      if (picked.length === parts.length) {
        const ok = picked.join("") === parts.join("");
        if (ok) {
          results.push({ label: it.word, ok: !missed }); if (topic) store.record(topic, !missed); if (!missed) starToast();
          status.className = "status good"; status.replaceChildren(h("b", {}, "You built it! "), it.marked.replaceAll("·", " · "));
          tiles.forEach((t) => (t.disabled = true));
          const nx = h("button", { type: "button", class: "primary", onclick: next }, i < list.length ? "Next →" : "See my score");
          status.append(h("div", { class: "actions" }, nx)); nx.focus();
        } else {
          if (!missed) store.miss(it.word, it.sentence);
          missed = true; status.className = "status bad"; status.replaceChildren(h("b", {}, "Not quite. "), "Clap it and listen for each part. Try again.");
          setTimeout(clear, 900);
        }
      }
    } }, p));
    const clear = () => { picked.length = 0; tiles.forEach((t) => (t.disabled = false)); draw(); };
    const draw = () => slots.replaceChildren(...parts.map((_, k) => h("span", { class: "slot-box" }, picked[k] || "")));
    draw();
    root.replaceChildren(h("p", { class: "count" }, `${i} of ${list.length}`), h("div", { class: "card" },
      h("p", { class: "ask" }, "Listen, then tap the parts in order."), h("div", { class: "row" }, ear("Hear it", () => say(it.word, it.sentence, it.word)), !canSpeak && h("span", { class: "soft" }, `The word is: ${it.word}`)),
      slots, h("div", { class: "tiles" }, tiles), h("div", { class: "row" }, h("button", { type: "button", class: "quiet small", onclick: clear }, "Start over")), status));
    say(it.word);
  };
  start();
  return root;
}

// ---------- sentence dictation ----------
export function sentenceGame({ sentences, topic, back, count = 5, onEnd, test = false }) {
  const root = h("div", { class: "activity" }), results = [];
  const r = makeRng(newSeed());
  let list, i;
  const start = () => { list = test ? sentences : r.shuffle(sentences).slice(0, count); i = 0; results.length = 0; next(); };
  const next = () => {
    if (i >= list.length) return onEnd ? onEnd(results) : root.replaceChildren(summary({ results, again: start, back, unit: "sentences" }));
    const s = list[i++];
    const box = h("textarea", { class: "sentence-in", rows: 2, autocomplete: "off", autocorrect: "off", autocapitalize: "sentences", spellcheck: "false", enterkeyhint: "done", "aria-label": "Type the sentence",
      onkeydown: (e) => { if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); form.requestSubmit(); } } });
    const status = h("div", { class: "status", role: "status" });
    const form = h("form", { onsubmit: (e) => {
      e.preventDefault();
      if (!box.value.trim()) { status.className = "status hint"; status.textContent = "Type the sentence first."; return box.focus(); }
      const res = checkSentence(box.value, s);
      if (test) { results.push({ label: s, ok: res.perfect, res }); return next(); }
      results.push({ label: s, ok: res.perfect }); if (topic) store.record(topic, res.perfect);
      res.parts.filter((p) => !p.ok && !p.extra && p.word.length > 1).forEach((p) => store.miss(p.word, s));
      if (res.perfect) starToast(2);
      box.disabled = true;
      status.className = res.perfect ? "status good" : "status bad";
      status.replaceChildren(h("p", {}, h("b", {}, res.perfect ? "Every word is right! ⭐⭐" : `${res.right} of ${res.total} words are right.`)),
        sentenceMarks(res), res.notes.length ? h("ul", { class: "notes" }, res.notes.map((n) => h("li", {}, n))) : "");
      const nx = h("button", { type: "button", class: "primary", onclick: next }, i < list.length ? "Next sentence →" : "See my score");
      form.querySelector("[type=submit]").replaceWith(nx); nx.focus();
    } }, box, h("div", { class: "actions" }, h("button", { type: "submit", class: "primary" }, test ? "Next" : "Check")));
    root.replaceChildren(h("p", { class: "count" }, `Sentence ${i} of ${list.length}`), h("div", { class: "card" },
      h("p", { class: "ask" }, canSpeak ? "Listen to the sentence, then write it." : "Read the sentence, then cover it and write it."),
      h("div", { class: "row" }, ear("Hear it", () => say(s)), ear("One word at a time", () => { store.s.slow = true; say(words(s)); store.s.slow = false; }),
        !canSpeak && h("button", { type: "button", class: "quiet small", onclick: (e) => { const p = h("p", { class: "sentence" }, s); e.currentTarget.after(p); setTimeout(() => p.remove(), 4000); } }, "👀 Peek")),
      h("p", { class: "soft" }, "Remember: a capital letter at the start and a period at the end."), form, status));
    if (canSpeak) say(s);
    soon(() => box.focus());
  };
  start();
  return root;
}
export function sentenceMarks(res) {
  return h("p", { class: "marks" }, res.parts.map((p) =>
    p.extra ? h("span", { class: "w extra" }, h("del", {}, p.typed))
      : p.ok ? h("span", { class: "w ok" }, p.word, h("i", { "aria-hidden": "true" }, "✓"))
        : h("span", { class: "w bad" }, p.missing ? h("span", { class: "missing" }, "(missing)") : h("del", { "aria-label": `you wrote ${p.typed}` }, p.typed), h("b", {}, p.word))));
}

// ---------- weekly-style spelling test ----------
export function weeklyTest({ pattern, hearts, back }) {
  const root = h("div", { class: "activity" });
  const r = makeRng(newSeed());
  const begin = () => {
    const pw = r.shuffle(pattern.words).slice(0, 3).map((w) => ({ ...w, group: "pattern" }));
    const hw = r.shuffle(hearts).slice(0, 3).map((w) => ({ ...w, group: "heart" }));
    const sentence = r.pick(pattern.sentences);
    root.replaceChildren(h("div", { class: "card" }, h("p", { class: "ask" }, "Spelling test"),
      h("p", {}, `3 words with ${pattern.short}, 3 heart words, and 1 sentence. Your answers are checked at the end, just like at school.`),
      h("div", { class: "actions" }, h("button", { type: "button", class: "primary", onclick: () => run(pw, hw, sentence) }, "Start the test"))));
  };
  const run = (pw, hw, sentence) => {
    root.replaceChildren(dictation({ items: [...pw, ...hw], mode: "test", onEnd: (wordRes) => {
      root.replaceChildren(sentenceGame({ sentences: [sentence], test: true, onEnd: ([sr]) => finish(wordRes, sr) }));
    } }));
  };
  const finish = (wordRes, sr) => {
    const p = wordRes.filter((x) => x.item.group === "pattern"), hh = wordRes.filter((x) => x.item.group === "heart");
    const pOk = p.filter((x) => x.ok).length, hOk = hh.filter((x) => x.ok).length;
    const total = pOk + hOk + sr.res.right, max = 6 + sr.res.total;
    wordRes.filter((x) => !x.ok).forEach((x) => store.miss(x.item.word, x.item.sentence));
    sr.res.parts.filter((x) => !x.ok && !x.extra && x.word.length > 1).forEach((x) => store.miss(x.word, sr.label));
    store.star(total >= max - 1 ? 3 : total >= max * 0.7 ? 2 : 1);
    store.record(`test-${pattern.id}`, total >= max - 1);
    const row = (x) => h("li", { class: x.ok ? "ok" : "miss" }, x.ok ? "✓ " : "✗ ", x.ok ? x.item.word : h("span", {}, h("del", {}, x.typed || "(blank)"), " → ", h("b", {}, x.item.word)));
    const missed = wordRes.filter((x) => !x.ok).map((x) => x.item);
    root.replaceChildren(h("div", { class: "card done" },
      h("p", { class: "big" }, `Total points: ${total} / ${max}`),
      h("h3", {}, `Pattern words (${pattern.short}): ${pOk} / 3`), h("ul", { class: "result-list", role: "list" }, p.map(row)),
      h("h3", {}, `Heart words ♥: ${hOk} / 3`), h("ul", { class: "result-list", role: "list" }, hh.map(row)),
      h("h3", {}, `Sentence: ${sr.res.right} / ${sr.res.total} words`), sentenceMarks(sr.res), sr.res.notes.length ? h("ul", { class: "notes" }, sr.res.notes.map((n) => h("li", {}, n))) : "",
      h("div", { class: "actions" },
        missed.length > 0 && h("button", { type: "button", class: "primary", onclick: () => root.replaceChildren(dictation({ items: missed, mode: "learn", back })) }, "Practice the words I missed"),
        h("button", { type: "button", class: missed.length ? "quiet" : "primary", onclick: begin }, "Take a new test"),
        back && h("a", { class: "quiet", href: back }, "Back"))));
  };
  begin();
  return root;
}

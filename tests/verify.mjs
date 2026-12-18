// Run with: node tests/verify.mjs
// Builds thousands of problems and checks every answer, word list, and sentence.
import assert from "node:assert/strict";
import { G, TOPICS, REVIEW, numWords } from "../js/mathgen.js";
import { makeRng } from "../js/dom.js";
import { HEART, NUMBER_WORDS, PATTERNS, MIXED_SENTENCES, HEART_TIPS } from "../js/words.js";
import { HEART2, NUMBER_WORDS2, PATTERNS2, MIXED_SENTENCES2, HEART_TIPS2, NUMBER_TIPS2 } from "../js/words2.js";
import { G2, TOPICS2, makeFact2, fmt } from "../js/mathgen2.js";
import { columnWork } from "../js/column.js";
import { checkWord, checkSentence, letterDiff, words, misspell } from "../js/spell.js";
import { PASSAGES, PASSAGES2 } from "../js/reading.js";

// ---------- math ----------
const RUNS = 1500;
let count = 0;
const ev = (s) => Function(`return (${s.replace(/−/g, "-")})`)();
for (const [id, gen] of Object.entries(G)) {
  for (let s = 1; s <= RUNS; s++) {
    const q = gen(makeRng(s * 7919)), at = `${id} seed ${s * 7919}`;
    count++;
    const text = q.prompt + q.speak + q.hint + q.steps.join(" ");
    assert.ok(!/undefined|NaN|\[object|null/.test(text), `${at}: broken text: ${text}`);
    assert.ok(q.fields.length > 0, at);
    for (const f of q.fields) {
      if (f.kind === "num") {
        assert.ok(Number.isInteger(f.answer) && f.answer >= 0 && f.answer <= 999, `${at}: answer ${f.answer}`);
        assert.ok(!(String(f.answer) in f.traps), `${at}: a trap equals the answer`);
        for (const k of Object.keys(f.traps)) assert.ok(/^\d+$/.test(k), `${at}: odd trap ${k}`);
      } else {
        assert.equal(f.options.filter((o) => o.ok).length, 1, `${at}: one right choice`);
        assert.equal(new Set(f.options.map((o) => o.label)).size, f.options.length, `${at}: repeated choice`);
        assert.ok(f.options.length >= 2, at);
      }
      for (const v of [...(q.lead || []), ...q.fields.filter((x) => x.kind === "num").map((x) => x.answer)]) assert.ok(v >= 0 && v <= 999, `${at}: number ${v}`);
    }
    // a second, independent check of the answer
    const plain = q.prompt.replace(/<[^>]+>/g, " ");
    if (id === "fact" || id === "add2" || id === "sub2") assert.equal(ev(plain.replace(/[^\d+−]/g, "")), q.fields[0].answer, `${at}: ${plain}`);
    if (id === "tensIn") assert.equal(Number(plain.match(/\d+/)[0]) / 10, q.fields[0].answer, at);
    if (id === "standard") assert.equal(ev(plain.match(/[\d+ ]+\d/g).pop()), q.fields[0].answer, at);
    if (id === "expanded") assert.equal(q.fields.reduce((a, f) => a + f.answer, 0), Number(plain.match(/\d+/)[0]), at);
    if (id === "fromWords") assert.equal(numWords(q.fields[0].answer), plain.split(":")[1].trim(), at);
    if (id === "regroup") { const p = [...plain.matchAll(/(\d+) (one|ten|hundred)s?/g)].reduce((a, m) => a + Number(m[1]) * { one: 1, ten: 10, hundred: 100 }[m[2]], 0); assert.equal(p, q.fields[0].answer, at); }
    if (id === "compare") { const [a, b] = plain.match(/\d+/g).map(Number); assert.equal(q.fields[0].options.find((o) => o.ok).label, a > b ? ">" : a < b ? "<" : "=", at); }
    if (id === "countBy" || id === "pattern") {
      const seq = [...q.lead, ...q.fields.map((f) => f.answer)], step = seq[1] - seq[0];
      seq.forEach((v, i) => i && assert.equal(v - seq[i - 1], step, `${at}: ${seq}`));
      assert.ok([1, 2, 5, 10, 25, 100].includes(Math.abs(step)), at);
    }
    if (id === "factBox") q.fields.forEach((f) => assert.equal(ev(f.before.replace("=", "")), f.answer, at));
    if (id === "add2" || id === "sub2") assert.ok(q.column, at);
  }
}
// ---------- Level 2 math ----------
const numsIn = (t) => (t.replace(/,(?=\d{3})/g, "").match(/\d+/g) || []).map(Number);
const unwords = (t) => { // read number words back into a number, separately from numWords
  const one = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" "), ten = "x x twenty thirty forty fifty sixty seventy eighty ninety".split(" ");
  let total = 0, cur = 0;
  for (const w of t.split(/[ -]+/)) { if (w === "thousand") { total += cur * 1000; cur = 0; } else if (w === "hundred") cur *= 100; else if (one.includes(w)) cur += one.indexOf(w); else if (ten.includes(w)) cur += ten.indexOf(w) * 10; else assert.fail(`number word ${w}`); }
  return total + cur;
};
const PLACE = { thousands: 1000, hundreds: 100, tens: 10, ones: 1 };
for (const [id, gen] of Object.entries(G2)) {
  for (let s = 1; s <= RUNS; s++) {
    const q = gen(makeRng(s * 7919)), at = `L2 ${id} seed ${s * 7919}`;
    count++;
    assert.ok(!/undefined|NaN|\[object|null|\b1 (ones|tens|hundreds|thousands)\b|−-|--/.test(q.prompt + q.speak + q.hint + q.steps.join(" ") + JSON.stringify(q.fields)), `${at}: broken text: ${q.prompt} ${q.steps}`);
    for (const f of q.fields) {
      if (f.kind === "num") {
        assert.ok(Number.isInteger(f.answer) && f.answer >= 0 && f.answer <= 9999, `${at}: answer ${f.answer}`);
        assert.ok(!(String(f.answer) in f.traps), `${at}: a trap equals the answer`);
        for (const k of Object.keys(f.traps)) assert.ok(/^\d+$/.test(k), `${at}: odd trap ${k}`);
      } else {
        assert.equal(f.options.filter((o) => o.ok).length, 1, at);
        assert.equal(new Set(f.options.map((o) => o.label)).size, f.options.length, `${at}: repeated choice`);
        assert.ok(f.options.length >= 3, at);
      }
    }
    const plain = q.prompt.replace(/<[^>]+>/g, " "), ans = q.fields[0].answer, ns = numsIn(plain);
    if (["fact", "add2", "sub2"].includes(id)) assert.equal(ev(plain.replace(/[^\d+−]/g, "")), ans, `${at}: ${plain}`);
    if (id === "factBox") q.fields.forEach((f) => assert.equal(ev(f.before.replace("=", "")), f.answer, at));
    if (id === "tensIn") assert.equal(ans * (/hundreds/.test(plain) ? 100 : 10), ns[0], at);
    if (id === "tensMake") assert.equal(ans, ns[0] * (/hundreds/.test(plain) ? 100 : 10), at);
    if (id === "showParts") assert.equal(q.fields.reduce((t, f) => t + f.answer * PLACE[f.label], 0), ns[0], at);
    if (id === "expanded") assert.equal(q.fields.reduce((t, f) => t + f.answer, 0), ns[0], at);
    if (id === "standard") assert.equal(ns.reduce((x, y) => x + y, 0), ans, at);
    if (id === "regroup") assert.equal([...plain.matchAll(/(\d+) (\w+?)s?\b/g)].reduce((t, m) => t + m[1] * PLACE[`${m[2]}s`], 0), ans, at);
    if (id === "fromWords") assert.equal(unwords(plain.split(":")[1].trim()), ans, at);
    if (id === "wordForm") assert.equal(unwords(q.fields[0].options.find((o) => o.ok).label), ns[0], at);
    if (id === "groups") assert.equal(ns[0] * ns[1], ans, at);
    if (id === "missing") { const [x, y] = plain.replace("___", `(${ans})`).split("="); assert.equal(ev(x), ev(y), `${at}: ${plain}`); }
    if (id === "compare") { const [x, y] = plain.replace(/,/g, "").replace(/.*(Compare\.|first\.)/, "").split("?").map(ev); assert.equal(q.fields[0].options.find((o) => o.ok).label, x > y ? ">" : x < y ? "<" : "=", `${at}: ${plain}`); }
    if (id === "countBy" || id === "pattern") {
      const seq = [...q.lead, ...q.fields.map((f) => f.answer)], step = seq[1] - seq[0];
      seq.forEach((v, i) => { assert.ok(v >= 0 && v <= 9999, `${at}: ${seq}`); if (i) assert.equal(v - seq[i - 1], step, `${at}: ${seq}`); });
      if (id === "countBy") assert.ok(new RegExp(`by ${{ 3: "threes", 4: "fours", 10: "tens", 20: "twenties", 25: "twenty-fives", 50: "fifties", 100: "hundreds" }[Math.abs(step)]}`).test(plain) && /back/.test(plain) === step < 0, `${at}: ${plain} ${seq}`);
    }
    if (id === "findRule") { const step = ev(q.fields[0].options.find((o) => o.ok).label), list = plain.split("?").pop().replace(/,(?=\d{3})/g, "").split(",").map((x) => x.trim()); list.forEach((x, i) => { if (x !== "___") assert.equal(Number(x) - i * step, Number(list[0]), `${at}: ${plain}`); assert.ok(x === "___" || Number(x) >= 0, at); }); }
    if (id === "sub2" || id === "add2") {
      const { a, b, op } = q.column, w = columnWork(a, b, op);
      assert.ok(a > 99 && b > 99, at);
      if (op === "−") { assert.equal(Number(w.now.map((x, i) => x - w.B[i]).join("")), ans, `${at}: borrowed digits`); assert.ok(w.now.every((x, i) => x >= w.B[i] && x < 20), at); }
      assert.ok(q.steps.some((t) => t.includes(`<b>${ans}</b>`)), at);
    }
    if (id === "story") assert.ok(q.steps[q.steps.length - 1].includes(`<b>${ans}</b>`), at);
    // every "x + y = z" written in the steps has to be true
    for (const t of q.steps) for (const m of t.replace(/<[^>]+>/g, "").replace(/,(?=\d{3})/g, "").matchAll(/(?<![\d+−×?] ?)(\d+(?: [+−] \d+)+) = (\d+)(?![\d]| [+−×])/g)) assert.equal(ev(m[1]), Number(m[2]), `${at}: step "${t}"`);
  }
}
for (let s = 1; s <= RUNS; s++) for (const op of ["+", "−"]) { const f = makeFact2(makeRng(s), op); assert.equal(ev(`${f.a}${f.op}${f.b}`), f.ans); assert.ok(f.ans > 10 && f.ans < 100); }
{ const w = columnWork(402, 157, "−"); assert.deepEqual([w.now, w.flipped, w.forgot], [[3, 9, 12], 355, 355]); }
assert.equal(fmt(1250) + fmt(999) + fmt(1000), "1,2509991,000");
assert.deepEqual(TOPICS2.map((t) => t.id), TOPICS.map((t) => t.id));
TOPICS2.forEach((t, i) => { t.gens.forEach((g) => assert.ok(G2[g], g)); assert.notEqual(t.title, TOPICS[i].title); assert.notEqual(t.teach, TOPICS[i].teach); });
for (const g of Object.keys(G)) assert.ok(G2[g], `no harder version of ${g}`);

// crossing a hundred should come up often in counting
let crosses = 0;
for (let s = 1; s <= 400; s++) { const q = G.countBy(makeRng(s)); const seq = [...q.lead, ...q.fields.map((f) => f.answer)]; if (Math.floor(seq[0] / 100) !== Math.floor(seq[3] / 100)) crosses++; }
assert.ok(crosses > 150, `counting crosses a hundred only ${crosses}/400 times`);
for (const t of TOPICS) t.gens.forEach((g) => assert.ok(G[g], `${t.id}: ${g}`));
REVIEW.forEach((slot) => slot.split("|").forEach((g) => assert.ok(G[g], g)));
assert.equal(numWords(786), "seven hundred eighty-six");
assert.equal(numWords(209), "two hundred nine");
assert.equal(numWords(140), "one hundred forty");

// ---------- spelling ----------
let wordsChecked = 0;
const lists = [...HEART, NUMBER_WORDS, ...PATTERNS, ...HEART2, NUMBER_WORDS2, ...PATTERNS2];
// both levels have the same lists, so every one has a harder partner
assert.deepEqual([...HEART2, NUMBER_WORDS2, ...PATTERNS2].map((x) => x.id), [...HEART, NUMBER_WORDS, ...PATTERNS].map((x) => x.id));
for (const w of [...Object.keys(HEART_TIPS2), ...Object.keys(NUMBER_TIPS2)]) assert.ok([...HEART2, NUMBER_WORDS2].some((L) => L.words.some((x) => x.word === w)), `tip for a word not in a list: ${w}`);
for (const L of lists) {
  const seen = new Set();
  for (const w of L.words) {
    wordsChecked++;
    assert.ok(/^[A-Za-z]+$/.test(w.word), `${L.id}: bad word "${w.word}"`);
    assert.ok(!seen.has(w.word), `${L.id}: ${w.word} twice`); seen.add(w.word);
    assert.ok(w.sentence && words(w.sentence).some((x) => x.toLowerCase() === w.word.toLowerCase()), `${L.id}: sentence for ${w.word} does not use it: ${w.sentence}`);
    assert.ok(/^[A-Z].*[.?!"]$/.test(w.sentence), `${L.id}: punctuation: ${w.sentence}`);
    assert.equal((w.marked.match(/\[/g) || []).length, (w.marked.match(/\]/g) || []).length, `${L.id}: brackets in ${w.marked}`);
    if (L.id !== "numbers" && L.id !== "syllables") assert.ok(w.marked.includes("["), `${L.id}: nothing marked in ${w.word}`);
    assert.ok(checkWord(w.word, w.word).ok, w.word);
    assert.ok(checkWord(` ${w.word.toLowerCase()} `, w.word).ok, `${w.word} lowercase should pass`);
    assert.ok(!checkWord(w.word.slice(0, -1), w.word).ok, `${w.word} minus a letter should fail`);
    const bad = misspell(w.word);
    assert.ok(bad.length >= 2 && !bad.includes(w.word.toLowerCase()), `${L.id}: misspellings of ${w.word}: ${bad}`);
  }
}
for (const P of [...PATTERNS, ...PATTERNS2]) {
  const bins = new Set(P.sort.bins.map((b) => b[0]));
  for (const w of P.words) assert.ok(bins.has(P.sort.of(w.word)), `${P.id}: ${w.word} sorts into ${P.sort.of(w.word)}`);
  for (const b of bins) assert.ok(P.words.some((w) => P.sort.of(w.word) === b), `${P.id}: empty bin ${b}`);
  assert.ok(P.sentences.length >= 4, P.id);
}
const ed = Object.fromEntries(PATTERNS.find((p) => p.id === "ed").words.map((w) => [w.word, PATTERNS.find((p) => p.id === "ed").sort.of(w.word)]));
assert.deepEqual([ed.dressed, ed.stacked, ed.jumped, ed.played, ed.filled, ed.landed, ed.wanted], ["t", "t", "t", "d", "d", "ed", "ed"]);
for (const s of [...PATTERNS, ...PATTERNS2].flatMap((p) => p.sentences).concat(MIXED_SENTENCES, MIXED_SENTENCES2)) {
  const r = checkSentence(s, s); assert.ok(r.perfect && !r.notes.length, `own sentence fails: ${s} ${JSON.stringify(r.notes)}`);
}
// the real mistakes from the worksheets get a specific note
const notes = { uv: "of", wus: "was", frst: "first", frmer: "farmer", stat: "state", drest: "dressed", thes: "this", rane: "rain", warm: "worm", mitens: "mittens" };
for (const [t, w] of Object.entries(notes)) { const r = checkWord(t, w, HEART_TIPS); assert.ok(!r.ok && !/^Close!/.test(r.msg), `${t} -> ${w}: ${r.msg}`); }
const edNotes = { stoped: ["stopped", /Double/], hopped: ["hoped", /no double/], hopeed: ["hoped", /Drop that e/], carryed: ["carried", /y to i/], stopt: ["stopped", /ends in -ed/] };
for (const [t, [w, re]] of Object.entries(edNotes)) assert.match(checkWord(t, w).msg, re, `${t} -> ${w}`);
assert.ok(checkWord("monday", "Monday").caseNote);
const sen = checkSentence("My for wus the frst frmer ie thes prt uv the stat", "My father was the first farmer in this part of the state.");
assert.equal(sen.right, 3); assert.equal(sen.total, 12);
assert.equal(letterDiff("mitens", "mittens").filter((x) => !x.ok).length, 1);

// ---------- reading ----------
assert.deepEqual(PASSAGES2.map((p) => p.id), PASSAGES.map((p) => p.id));
for (const p of [...PASSAGES, ...PASSAGES2]) {
  assert.ok(p.text.length >= 3, p.id);
  for (const q of p.questions) {
    assert.equal(q.options.filter((o) => o.ok).length, 1, `${p.id}: ${q.ask}`);
    assert.ok(q.from >= 0 && q.from < p.text.length, `${p.id}: evidence sentence for ${q.ask}`);
  }
}

// ---------- separate saves ----------
const fake = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; };
for (const n of ["localStorage", "sessionStorage"]) Object.defineProperty(globalThis, n, { value: fake(), configurable: true, writable: true });
localStorage.setItem("grade2-practice", JSON.stringify({ stars: 7, topics: { add2: { last: [1], tries: 1 } }, tricky: { of: { need: 2 } }, sprint: 40 }));
const { store, KIDS, readKid } = await import("../js/dom.js?saves");
const [A, B] = KIDS.map((k) => k.id);
assert.equal(store.kid, null);
store.claim(A); assert.equal(store.unclaimed, null);
assert.deepEqual([readKid(A).stars, readKid(A).sprint[1], readKid(B).stars], [7, 40, 0]);
store.choose(A); store.star(3); store.setLevel(2); store.record("add2", true); store.record("add2", true); store.best = 55; store.miss("thought", "x");
store.choose(B); assert.deepEqual([store.s.stars, store.level, store.best], [0, 1, null]);
store.star(5); store.record("add2", false);
store.choose(A); assert.deepEqual([store.s.stars, store.level, store.best, store.s.topics[1].add2.tries, store.s.topics[2].add2.tries], [10, 2, 55, 1, 2]);
store.reset(); assert.deepEqual([store.s.stars, store.level, store.best, store.s.topics, store.s.tricky], [0, 2, null, { 1: {}, 2: {} }, {}]);
store.choose(B); assert.deepEqual([store.s.stars, store.s.topics[1].add2.tries], [5, 1]);
localStorage.setItem(`grade2-practice:${A}`, "{broken"); store.choose(A); assert.equal(store.s.stars, 0);

console.log(`OK: ${count} math problems from ${Object.keys(G).length} Level 1 and ${Object.keys(G2).length} Level 2 types; ${wordsChecked} spelling words in ${lists.length} lists; ${PASSAGES.length + PASSAGES2.length} reading passages; each child's save is separate.`);

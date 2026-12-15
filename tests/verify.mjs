// Run with: node tests/verify.mjs
// Builds thousands of problems and checks every answer, word list, and sentence.
import assert from "node:assert/strict";
import { G, TOPICS, REVIEW, numWords } from "../js/mathgen.js";
import { makeRng } from "../js/dom.js";
import { HEART, NUMBER_WORDS, PATTERNS, MIXED_SENTENCES, HEART_TIPS } from "../js/words.js";
import { checkWord, checkSentence, letterDiff, words, misspell } from "../js/spell.js";
import { PASSAGES } from "../js/reading.js";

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
    if (id === "regroup") { const p = [...plain.matchAll(/(\d+) (ones|tens|hundreds)/g)].reduce((a, m) => a + Number(m[1]) * { ones: 1, tens: 10, hundreds: 100 }[m[2]], 0); assert.equal(p, q.fields[0].answer, at); }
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
const lists = [...HEART, NUMBER_WORDS, ...PATTERNS];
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
for (const P of PATTERNS) {
  const bins = new Set(P.sort.bins.map((b) => b[0]));
  for (const w of P.words) assert.ok(bins.has(P.sort.of(w.word)), `${P.id}: ${w.word} sorts into ${P.sort.of(w.word)}`);
  for (const b of bins) assert.ok(P.words.some((w) => P.sort.of(w.word) === b), `${P.id}: empty bin ${b}`);
  assert.ok(P.sentences.length >= 4, P.id);
}
const ed = Object.fromEntries(PATTERNS.find((p) => p.id === "ed").words.map((w) => [w.word, PATTERNS.find((p) => p.id === "ed").sort.of(w.word)]));
assert.deepEqual([ed.dressed, ed.stacked, ed.jumped, ed.played, ed.filled, ed.landed, ed.wanted], ["t", "t", "t", "d", "d", "ed", "ed"]);
for (const s of [...PATTERNS.flatMap((p) => p.sentences), ...MIXED_SENTENCES]) {
  const r = checkSentence(s, s); assert.ok(r.perfect && !r.notes.length, `own sentence fails: ${s} ${JSON.stringify(r.notes)}`);
}
// the real mistakes from the worksheets get a specific note
const notes = { uv: "of", wus: "was", frst: "first", frmer: "farmer", stat: "state", drest: "dressed", thes: "this", rane: "rain", warm: "worm", mitens: "mittens" };
for (const [t, w] of Object.entries(notes)) { const r = checkWord(t, w, HEART_TIPS); assert.ok(!r.ok && !/^Close!/.test(r.msg), `${t} -> ${w}: ${r.msg}`); }
assert.ok(checkWord("monday", "Monday").caseNote);
const sen = checkSentence("My for wus the frst frmer ie thes prt uv the stat", "My father was the first farmer in this part of the state.");
assert.equal(sen.right, 3); assert.equal(sen.total, 12);
assert.equal(letterDiff("mitens", "mittens").filter((x) => !x.ok).length, 1);

// ---------- reading ----------
for (const p of PASSAGES) {
  assert.ok(p.text.length >= 3, p.id);
  for (const q of p.questions) {
    assert.equal(q.options.filter((o) => o.ok).length, 1, `${p.id}: ${q.ask}`);
    assert.ok(q.from >= 0 && q.from < p.text.length, `${p.id}: evidence sentence for ${q.ask}`);
  }
}

console.log(`OK: ${count} math problems from ${Object.keys(G).length} types; ${wordsChecked} spelling words in ${lists.length} lists; ${PASSAGES.length} reading passages.`);

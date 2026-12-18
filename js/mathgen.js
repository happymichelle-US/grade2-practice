// Math problem makers. Each takes a seeded rng and returns
// { prompt, speak, fields, hint, steps, check() }.
// A field is { kind: "num", label, answer, traps } or { kind: "choice", options: [{ label, ok }] }.
// traps maps a likely wrong answer to a note that explains that exact mistake.

const ONES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
export function numWords(n) {
  if (n < 20) return ONES[n];
  if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? "-" + ONES[n % 10] : "");
  if (n < 1000) return ONES[Math.floor(n / 100)] + " hundred" + (n % 100 ? " " + numWords(n % 100) : "");
  return ONES[Math.floor(n / 1000)] + " thousand" + (n % 1000 ? " " + numWords(n % 1000) : "");
}
const digits = (n) => ({ h: Math.floor(n / 100), t: Math.floor(n / 10) % 10, o: n % 10 });
const noAns = (ans, t) => { delete t[ans]; for (const k of Object.keys(t)) if (Number(k) < 0) delete t[k]; return t; };
export const num = (label, answer, traps = {}, extra = {}) => ({ kind: "num", label, answer, traps: noAns(answer, { ...traps }), ...extra });
export const choice = (label, options, extra = {}) => ({ kind: "choice", label, options, ...extra });
export const NAMES = ["Maya", "Leo", "Ava", "Sam", "Nora", "Ben", "Ella", "Max", "Lily", "Omar", "Zoe", "Jack"];

// ---------------- place value ----------------
const tensIn = (r) => {
  const n = r.int(10, 99) * 10, d = digits(n);
  return {
    prompt: `How many tens are there in <b class="big">${n}</b>?`, speak: `How many tens are there in ${n}?`,
    fields: [num("tens", n / 10, { [d.t]: `${d.t} is just the digit in the tens place. The hundreds are made of tens too: ${d.h} hundred${d.h > 1 ? "s" : ""} = ${d.h * 10} tens.` })],
    hint: "Each hundred is 10 tens. Count the tens inside the hundreds too.",
    steps: [`${d.h} hundred${d.h > 1 ? "s" : ""} = ${d.h * 10} tens`, `plus ${d.t} more tens`, `${d.h * 10} + ${d.t} = <b>${n / 10} tens</b>`, `Quick trick: cover the ones digit. ${String(n).slice(0, -1)} tens.`],
    blocks: n,
  };
};
const tensMake = (r) => {
  const t = r.int(11, 59), n = t * 10;
  return {
    prompt: `<b class="big">${t} tens</b> is the same as ___ .`, speak: `${t} tens is the same as what number?`,
    fields: [num("number", n, { [t]: `${t} tens means ${t} groups of ten, so it is bigger than ${t}.`, [t * 100]: "Tens, not hundreds. Each ten is 10." })],
    hint: "Each ten is 10. Put a zero on the end of the number of tens.",
    steps: [`10 tens = 100, so ${t} tens = ${Math.floor(t / 10)} hundred${t >= 20 ? "s" : ""} and ${t % 10} tens`, `<b>${t} tens = ${n}</b>`],
    blocks: n,
  };
};
const showParts = (r) => {
  const n = r.int(101, 999), d = digits(n);
  const order = r.shuffle([["ones", d.o], ["tens", d.t], ["hundreds", d.h]]);
  return {
    prompt: `<b class="big">${n}</b> is the same as`, speak: `${n} is the same as how many ${order.map((x) => x[0]).join(", ")}? Watch the order.`,
    fields: order.map(([name, v]) => num(name, v, Object.fromEntries(Object.entries(d).filter(([, x]) => x !== v).map(([, x]) => [x, `Check the order: this box asks for ${name}.`])), { after: name })),
    hint: "Read the words after each box. They may not be in the usual order.",
    steps: [`${n}: ${d.h} is in the hundreds place, ${d.t} is in the tens place, ${d.o} is in the ones place.`, order.map(([name, v]) => `<b>${v}</b> ${name}`).join(", ")],
    blocks: n,
  };
};
const regroup = (r) => {
  let h, t, o;
  do { h = r.int(1, 7); t = r.int(0, 12); o = r.int(0, 19); } while ((t < 10 && o < 10) || h * 100 + t * 10 + o > 999);
  const n = h * 100 + t * 10 + o;
  const lines = r.shuffle([[o, "ones"], [t, "tens"], [h, "hundreds"]]);
  const joined = Number(`${h}${t}${o}`);
  return {
    prompt: `Write the number.<ul class="parts">${lines.map(([v, w]) => `<li>${v} ${w}</li>`).join("")}</ul>`,
    speak: `Write the number. ${lines.map(([v, w]) => `${v} ${w}`).join(", ")}.`,
    fields: [num("number", n, { [joined]: `You wrote the numbers side by side. ${o >= 10 ? `${o} ones is 1 ten and ${o - 10} ones` : `${t} tens is 1 hundred and ${t - 10} tens`}, so trade first.` })],
    hint: o >= 10 ? "10 ones make 1 ten. Trade first, then write the number." : "10 tens make 1 hundred. Trade first, then write the number.",
    steps: [`${h} hundreds = ${h * 100}`, `${t} tens = ${t * 10}`, `${o} ones = ${o}`, `${h * 100} + ${t * 10} + ${o} = <b>${n}</b>`],
    blocks: n,
  };
};
const standard = (r) => {
  const n = r.int(101, 999), d = digits(n);
  const parts = [d.h * 100, d.t * 10, d.o].filter((x) => x);
  const shown = r.int(1, 4) === 1 ? r.shuffle(parts) : parts;
  const joined = Number(parts.map(String).join(""));
  return {
    prompt: `Write the number in <b>standard form</b>.<span class="big">${shown.join(" + ")}</span>`,
    speak: `Write ${shown.join(" plus ")} in standard form.`,
    fields: [num("number", n, joined !== n ? { [joined]: `Too many zeros. ${shown.join(" + ")} is a 3-digit number. Put each digit in its place.` } : {})],
    hint: "Standard form is the regular way to write a number, with one digit in each place.",
    steps: [`hundreds: ${d.h}, tens: ${d.t}, ones: ${d.o}`, `<b>${n}</b>`],
    blocks: n,
  };
};
const expanded = (r) => {
  const d = { h: r.int(1, 9), t: r.int(1, 3) === 1 ? 0 : r.int(1, 9), o: r.int(1, 4) === 1 ? 0 : r.int(0, 9) }, n = d.h * 100 + d.t * 10 + d.o;
  const tr = (v, dg, name) => (v !== dg && dg ? { [dg]: `Write what the digit is worth: ${dg} ${name} is ${v}.` } : {});
  return {
    prompt: `Write <b class="big">${n}</b> in <b>expanded form</b>.`, speak: `Write ${n} in expanded form.`,
    fields: [num("hundreds", d.h * 100, tr(d.h * 100, d.h, "hundreds")), num("tens", d.t * 10, tr(d.t * 10, d.t, "tens"), { before: "+" }), num("ones", d.o, {}, { before: "+" })],
    hint: "Expanded form shows what each digit is worth. If a place has 0, write 0 in that box.",
    steps: [`${d.h} hundreds = ${d.h * 100}, ${d.t} tens = ${d.t * 10}, ${d.o} ones = ${d.o}`, `<b>${d.h * 100} + ${d.t * 10} + ${d.o}</b>`],
    blocks: n,
  };
};
const wordForm = (r) => {
  let n; do { n = r.int(101, 999); } while (n % 10 === 0 || Math.floor(n / 10) % 10 < 2 || n % 10 === Math.floor(n / 10) % 10);
  const d = digits(n);
  const wrong = [d.h * 100 + d.o * 10 + d.t, d.t * 100 + d.h * 10 + d.o, d.h * 100 + ((d.t + 1) % 10 || 2) * 10 + d.o];
  const opts = r.shuffle([{ label: numWords(n), ok: true }, ...[...new Set(wrong)].filter((x) => x !== n && x > 99).slice(0, 3).map((x) => ({ label: numWords(x) }))]);
  return {
    prompt: `Which shows <b class="big">${n}</b> in <b>word form</b>?`, speak: `Which shows ${n} in word form?`,
    fields: [choice("word form", opts)],
    hint: "Read it in parts: the hundreds, then the last two digits together.",
    steps: [`${d.h} hundreds → ${numWords(d.h * 100)}`, `${d.t * 10 + d.o} → ${numWords(d.t * 10 + d.o)}`, `<b>${numWords(n)}</b>`, "Use a dash in numbers like eighty-six. You don't need the word and."],
  };
};
const fromWords = (r) => {
  const d = { h: r.int(1, 9), t: r.int(1, 3) === 1 ? 0 : r.int(2, 9), o: r.int(1, 9) }, n = d.h * 100 + d.t * 10 + d.o;
  const bad = Number(`${d.h}00${d.t ? d.t * 10 + d.o : d.o}`);
  return {
    prompt: `Write the number: <span class="big">${numWords(n)}</span>`, speak: `Write the number ${numWords(n)}.`,
    fields: [num("number", n, { [bad]: `Too many zeros. ${numWords(n)} has 3 digits.`, [d.t * 10 + d.o]: "Don't forget the hundreds." })],
    hint: "How many hundreds? Then what are the last two digits?",
    steps: [`${numWords(d.h * 100)} → ${d.h} in the hundreds place`, `${numWords(d.t * 10 + d.o)} → ${String(d.t * 10 + d.o).padStart(2, "0")}`, `<b>${n}</b>`],
    blocks: n,
  };
};

// ---------------- counting and patterns ----------------
const STEP_NAME = { 1: "ones", 2: "twos", 5: "fives", 10: "tens", 25: "twenty-fives", 100: "hundreds" };
export const sign = (s) => (s > 0 ? `+${s}` : `−${-s}`);
function seqTraps(prev, want, step) {
  const t = {};
  if (Math.abs(step) !== 100 && prev + step * 10 >= 0) t[prev + step * 10] = `That jumped ${Math.abs(step * 10)}. The rule is ${sign(step)}.`;
  if (Math.abs(step) === 10) t[prev + step * 10] = `That jumped 100. Count by tens: only the tens digit changes${Math.floor(want / 100) !== Math.floor(prev / 100) ? ", and here the hundreds go up too" : ""}.`;
  if (want + step >= 0) t[want + step] = "You skipped one. Make one hop at a time.";
  if (Math.abs(step) !== 100 && Math.floor(want / 100) !== Math.floor(prev / 100)) { t[want - 100 * Math.sign(step)] = `You passed a hundred here, so the hundreds digit changes to ${Math.floor(want / 100)}.`; }
  delete t[want];
  return t;
}
function nearHundred(r, step) {
  // start a few hops before a hundred, so the count crosses it
  const hops = r.int(1, 2), base = r.int(2, 9) * 100, off = Math.abs(step) < 100 ? r.int(0, Math.abs(step) - 1) % 10 : r.int(0, 99);
  return step > 0 ? base - step * hops + off : base + Math.abs(step) * hops - 1 - off;
}
const countBy = (r) => {
  const size = r.pick([5, 5, 10, 10, 2, 100, 1]), back = r.int(1, 4) === 1 && size !== 100, step = back ? -size : size;
  let start = r.int(1, 3) > 1 ? nearHundred(r, step) : r.int(120, 860);
  if (size === 100) start = r.int(101, 499);
  const seq = [1, 2, 3].map((k) => start + k * step);
  return {
    prompt: `Count ${back ? "back" : "forward"} by ${STEP_NAME[size]}.`, speak: `Count ${back ? "back" : "forward"} by ${STEP_NAME[size]}, starting at ${start}.`,
    lead: [start], fields: seq.map((v, i) => num(`number ${i + 1}`, v, seqTraps(i ? seq[i - 1] : start, v, step))),
    hint: `Each hop is ${sign(step)}. ${size === 10 || size === 100 ? `Only the ${size === 10 ? "tens" : "hundreds"} digit changes, until you pass a ${size === 10 ? "hundred" : "thousand"}.` : "Watch for when you pass a hundred."}`,
    steps: [start, ...seq].slice(0, -1).map((v, i) => `${v} ${sign(step)} = ${seq[i]}`).concat(`<b>${seq.join(", ")}</b>`),
    line: { start, step, count: 3 },
  };
};
const RULES = [1, -1, 2, -2, 5, -5, 10, -10, 25, 100, -100];
const pattern = (r) => {
  const step = r.pick(RULES);
  let start = Math.abs(step) >= 100 ? r.int(step > 0 ? 10 : 560, step > 0 ? 399 : 999) : r.int(1, 3) > 1 ? nearHundred(r, step) - step : r.int(100, 900);
  if (step === 25) start = r.int(1, 12) * 25;
  if (start + step * 5 < 0) start = -step * 5 + r.int(0, 50);
  const all = [0, 1, 2, 3, 4, 5].map((k) => start + k * step);
  return {
    prompt: `Rule: <b class="big">${sign(step)}</b> Fill in the pattern.`, speak: `The rule is ${step > 0 ? "plus" : "minus"} ${Math.abs(step)}. Fill in the pattern.`,
    lead: all.slice(0, 2), fields: all.slice(2).map((v, i) => num(`number ${i + 3}`, v, seqTraps(all[i + 1], v, step))),
    hint: `Do ${sign(step)} to each number to get the next one.`,
    steps: all.slice(1, -1).map((v, i) => `${v} ${sign(step)} = ${all[i + 2]}`).concat(`<b>${all.join(", ")}</b>`),
    line: { start: all[1], step, count: 4 },
  };
};
const findRule = (r) => {
  const step = r.pick(RULES), start = step < 0 ? r.int(300, 950) : r.int(100, 600);
  const all = [0, 1, 2, 3].map((k) => start + k * step);
  const others = r.shuffle(RULES.filter((x) => x !== step && (Math.abs(x) === Math.abs(step) || Math.sign(x) === Math.sign(step)))).slice(0, 3);
  return {
    prompt: `What is the rule?<span class="big">${all.join(", ")}</span>`, speak: `What is the rule? ${all.join(", ")}.`,
    fields: [choice("rule", r.shuffle([{ label: sign(step), ok: true }, ...others.map((x) => ({ label: sign(x) }))]), { traps: { [sign(-step)]: "Look: are the numbers getting bigger or smaller?" } })],
    hint: "Are the numbers getting bigger (+) or smaller (−)? Then find the difference between two numbers next to each other.",
    steps: [`${all[0]} → ${all[1]}: the numbers get ${step > 0 ? "bigger" : "smaller"} by ${Math.abs(step)}`, `<b>Rule: ${sign(step)}</b>`],
  };
};

// ---------------- comparing ----------------
const compare = (r) => {
  let a = r.int(100, 999), b;
  const kind = r.int(1, 10);
  const d = String(a).split("");
  if (kind <= 3) b = Number([d[1], d[0], d[2]].join("")); // swap hundreds and tens: 121 vs 211
  else if (kind <= 6) b = Number([d[0], d[2], d[1]].join("")); // swap tens and ones: 309 vs 390
  else if (kind <= 8) b = a + r.pick([-1, 1]) * r.int(1, 9); // only ones differ
  else if (kind === 9) b = a;
  else b = r.int(100, 999);
  while (b < 100 || b > 999 || (b === a && kind !== 9)) b = r.int(100, 999);
  const ans = a > b ? ">" : a < b ? "<" : "=";
  const A = digits(a), B = digits(b);
  const where = A.h !== B.h ? ["hundreds", A.h, B.h] : A.t !== B.t ? ["tens", A.t, B.t] : ["ones", A.o, B.o];
  return {
    prompt: `Compare the numbers.<span class="cmp"><b>${a}</b> <span class="slot">?</span> <b>${b}</b></span>`, speak: `Compare ${a} and ${b}. Is it greater than, less than, or equal?`,
    fields: [choice("symbol", [">", "<", "="].map((s) => ({ label: s, ok: s === ans, say: { ">": "greater than", "<": "less than", "=": "equal to" }[s] })), { wide: true, traps: { [ans === ">" ? "<" : ">"]: "The open mouth eats the bigger number. Start with the hundreds." } })],
    hint: "Start with the hundreds. If they are the same, look at the tens, then the ones.",
    steps: a === b ? ["Every digit is the same.", `<b>${a} = ${b}</b>`] : [`${where[0]}: ${where[1]} and ${where[2]}`, `${Math.max(where[1], where[2])} is bigger, so ${Math.max(a, b)} is the bigger number.`, `<b>${a} ${ans} ${b}</b>`, "The open mouth faces the bigger number."],
  };
};

// ---------------- facts ----------------
function makeFact(r, op) {
  if (op === "+") { const s = r.int(5, 20), a = r.int(Math.max(1, s - 10), Math.min(s - 1, 15)); return { a, b: s - a, op, ans: s }; }
  const a = r.int(6, 20), b = r.int(a > 12 && r.bool() ? a - 9 : 1, Math.min(a - 1, 12)); return { a, b, op, ans: a - b };
}
export const factTraps = (f) => noAns(f.ans, { [f.op === "+" ? Math.abs(f.a - f.b) : f.a + f.b]: f.op === "+" ? "Look at the sign: this one adds." : "Look at the sign: this one takes away." , [f.ans + 1]: "So close! Count again.", [f.ans - 1]: "So close! Count again." });
function factSteps(f) {
  const { a, b, op, ans } = f;
  if (op === "+") {
    if (a === b) return [`Doubles: ${a} + ${a} = ${ans}`];
    if (Math.abs(a - b) === 1) { const m = Math.min(a, b); return [`Near doubles: ${m} + ${m} = ${m * 2}`, `one more: <b>${ans}</b>`]; }
    const big = Math.max(a, b), small = Math.min(a, b);
    if (big < 10 && ans > 10) return [`Make a ten: ${big} + ${10 - big} = 10`, `${small} − ${10 - big} = ${small - (10 - big)} left over`, `10 + ${small - (10 - big)} = <b>${ans}</b>`];
    return [`${a} + ${b} = <b>${ans}</b>`];
  }
  return [`Think addition: ${b} + ? = ${a}`, `${b} + ${ans} = ${a}, so <b>${a} − ${b} = ${ans}</b>`];
}
const fact = (r) => {
  const f = makeFact(r, r.pick(["+", "−"]));
  return { prompt: `<span class="big">${f.a} ${f.op} ${f.b} =</span>`, speak: `${f.a} ${f.op === "+" ? "plus" : "minus"} ${f.b}`, fields: [num("answer", f.ans, factTraps(f))], hint: factSteps(f)[0], steps: factSteps(f), fact: f };
};
const missing = (r) => {
  const s = r.int(8, 20), a = r.int(Math.max(1, s - 10), Math.min(s - 1, 12)), b = s - a;
  return { prompt: `<span class="big">${a} + ___ = ${s}</span>`, speak: `${a} plus what equals ${s}?`, fields: [num("missing number", b, { [a + s]: `Find what you add to ${a} to get ${s}.` })], hint: `Count up from ${a} to ${s}.`, steps: [`Count up from ${a} to ${s}, or take away: ${s} − ${a}`, `<b>${b}</b>`, `Check: ${a} + ${b} = ${s}`] };
};
// The worksheet's "Solve" box: six facts at once.
const factBox = (r) => {
  const fs = r.shuffle([0, 1, 2, 3, 4, 5].map((i) => makeFact(r, i % 2 ? "−" : "+")));
  return {
    prompt: "Solve.", speak: "Solve each fact.", grid: true,
    fields: fs.map((f) => num(`${f.a} ${f.op} ${f.b}`, f.ans, factTraps(f), { before: `${f.a} ${f.op} ${f.b} =` })),
    hint: "For take-away facts, think addition: 16 − 12 → 12 + ? = 16.",
    steps: fs.map((f) => `${f.a} ${f.op} ${f.b} = <b>${f.ans}</b>`),
  };
};

// ---------------- two-digit adding and subtracting ----------------
function addPair(r, regroup) {
  for (;;) {
    const a = r.int(12, 79), b = r.int(11, 79);
    if (a + b > 99) continue;
    if ((a % 10 + b % 10 >= 10) === regroup) return [a, b];
  }
}
const add2 = (r) => {
  const re = r.int(1, 10) <= 7, [a, b] = addPair(r, re), s = a + b;
  const A = digits(a), B = digits(b), os = A.o + B.o, ts = A.t + B.t;
  const traps = {};
  if (re) { traps[ts * 10 + (os - 10)] = `${os} ones is 1 ten and ${os - 10} ones. Did you add the extra ten to the tens?`; traps[Number(`${ts}${os}`)] = `${os} ones is too many for one place. Trade 10 ones for 1 ten.`; }
  traps[Math.abs(a - b)] = "This one adds. Look at the + sign.";
  const round = B.o >= 7 ? [`Round and fix: ${b} is close to ${b + 10 - B.o}.`, `${a} + ${b + 10 - B.o} = ${a + b + 10 - B.o}`, `Take back the extra ${10 - B.o}: ${a + b + 10 - B.o} − ${10 - B.o} = <b>${s}</b>`] : null;
  return {
    prompt: `Find the sum.<span class="big">${a} + ${b}</span>`, speak: `Use a strategy to find the sum of ${a} plus ${b}.`,
    fields: [num("sum", s, traps)], column: { a, b, op: "+" },
    hint: re ? `Add the ones first: ${A.o} + ${B.o} = ${os}. That makes a new ten.` : "Add the ones, then add the tens.",
    steps: [`Tens: ${A.t * 10} + ${B.t * 10} = ${ts * 10}`, `Ones: ${A.o} + ${B.o} = ${os}`, `${ts * 10} + ${os} = <b>${s}</b>`, ...(round ? ["Another way:", ...round] : [])],
  };
};
function subPair(r, regroup) {
  for (;;) {
    const a = r.int(21, 99), b = r.int(11, a - 5);
    if ((a % 10 < b % 10) === regroup) return [a, b];
  }
}
const sub2 = (r) => {
  const re = r.int(1, 10) <= 7, [a, b] = subPair(r, re), d = a - b;
  const A = digits(a), B = digits(b);
  const traps = { [a + b]: "This one takes away. Look at the − sign." };
  if (re) {
    traps[(A.t - B.t) * 10 + (B.o - A.o)] = `You can't take ${B.o} from ${A.o}, so don't flip them. Trade 1 ten for 10 ones: now you have ${A.o + 10} ones.`;
    traps[(A.t - B.t) * 10 + (A.o + 10 - B.o)] = `You traded a ten, so there is one less ten: ${A.t} tens became ${A.t - 1} tens.`;
  }
  delete traps[d];
  const up = Math.ceil(b / 10) * 10;
  const countUp = up === b ? null : [`Count up from ${b}: ${b} → ${up} is ${up - b}`, `${up} → ${a} is ${a - up}`, `${up - b} + ${a - up} = <b>${d}</b>`];
  return {
    prompt: `Find the difference.<span class="big">${a} − ${b}</span>`, speak: `Use a strategy to find the difference of ${a} minus ${b}.`,
    fields: [num("difference", d, traps)], column: { a, b, op: "−" },
    hint: re ? `Ones first: ${A.o} − ${B.o}? There aren't enough ones, so trade 1 ten for 10 ones.` : "Take away the ones, then take away the tens.",
    steps: re
      ? [`Trade 1 ten: ${A.t} tens ${A.o} ones → ${A.t - 1} tens ${A.o + 10} ones`, `Ones: ${A.o + 10} − ${B.o} = ${A.o + 10 - B.o}`, `Tens: ${A.t - 1} − ${B.t} = ${A.t - 1 - B.t}`, `<b>${d}</b>`, ...(countUp ? ["Another way:", ...countUp] : [])]
      : [`Ones: ${A.o} − ${B.o} = ${A.o - B.o}`, `Tens: ${A.t} − ${B.t} = ${A.t - B.t}`, `<b>${d}</b>`, `Check: ${d} + ${b} = ${a}`],
  };
};

// ---------------- word problems ----------------
const STORIES = [
  (r, n) => { const x = r.int(6, 15), y = r.int(2, x - 2), z = r.int(2, 9); return { text: `${n[0]} has ${x} toy cars. ${n[0]} gives ${y} to a friend. Then ${n[0]}'s mom gives ${n[0]} ${z} more cars. How many toy cars does ${n[0]} have now?`, ans: x - y + z, first: x - y, all: x + y + z, steps: [`Gives away ${y}: ${x} − ${y} = ${x - y}`, `Gets ${z} more: ${x - y} + ${z} = <b>${x - y + z}</b>`] }; },
  (r, n) => { const x = r.int(5, 12), y = r.int(3, 9), z = r.int(2, x + y - 2); return { text: `${n[0]} has ${x} grapes. ${n[0]} gets ${y} more from the refrigerator. Then ${n[0]} eats ${z} grapes. How many grapes are left?`, ans: x + y - z, first: x + y, all: x + y + z, steps: [`Gets ${y} more: ${x} + ${y} = ${x + y}`, `Eats ${z}: ${x + y} − ${z} = <b>${x + y - z}</b>`] }; },
  (r, n) => { const x = r.int(20, 40), y = r.int(3, 9), z = r.int(3, 9); return { text: `There are ${x} crayons in the bucket. ${n[0]} takes ${y} crayons, and ${n[1]} takes ${z} crayons. How many crayons are left in the bucket?`, ans: x - y - z, first: x - y, all: x + y + z, steps: [`${n[0]} takes ${y}: ${x} − ${y} = ${x - y}`, `${n[1]} takes ${z}: ${x - y} − ${z} = <b>${x - y - z}</b>`] }; },
  (r, n) => { const x = r.int(12, 35), y = r.int(8, 20), z = r.int(5, 15); return { text: `At the beach, ${n[0]} collected ${x} white shells and ${y} brown shells. Then ${n[0]} lost ${z} shells. How many shells does ${n[0]} have now?`, ans: x + y - z, first: x + y, all: x + y + z, steps: [`All the shells: ${x} + ${y} = ${x + y}`, `Lost ${z}: ${x + y} − ${z} = <b>${x + y - z}</b>`] }; },
  (r, n) => { const x = r.int(15, 40), y = r.int(10, 30); return { text: `${n[0]} read ${x} pages on Monday and ${y} pages on Tuesday. How many pages did ${n[0]} read in all?`, ans: x + y, steps: [`"In all" means put together: ${x} + ${y} = <b>${x + y}</b>`] }; },
  (r, n) => { const x = r.int(40, 95), y = r.int(12, x - 10); return { text: `The class had ${x} stickers. They gave away ${y} stickers. How many stickers are left?`, ans: x - y, steps: [`"Gave away" means take away: ${x} − ${y} = <b>${x - y}</b>`] }; },
  (r, n) => { const x = r.int(25, 60), y = r.int(30, 99); if (y <= x) return null; return { text: `${n[0]} has ${x} marbles. ${n[1]} has ${y} marbles. How many more marbles does ${n[1]} have than ${n[0]}?`, ans: y - x, steps: [`"How many more" means find the difference: ${y} − ${x} = <b>${y - x}</b>`] }; },
  (r, n) => { const x = r.int(3, 9), y = r.int(4, 9), z = r.int(2, 8); return { text: `${n[0]} saw ${x} red birds, ${y} blue birds, and ${z} yellow birds. How many birds did ${n[0]} see?`, ans: x + y + z, first: x + y, steps: [`${x} + ${y} = ${x + y}`, `${x + y} + ${z} = <b>${x + y + z}</b>`, "Tip: look for a pair that makes 10 first."] }; },
];
const story = (r) => {
  let s; do { s = r.pick(STORIES)(r, r.shuffle(NAMES)); } while (!s || s.ans < 0);
  const traps = {};
  if (s.first != null && s.first !== s.ans) traps[s.first] = "That's the answer after the first part. Read the next sentence: what happens after that?";
  if (s.all != null && s.all !== s.ans) traps[s.all] = "You added every number. Check each sentence: does it add more or take away?";
  return {
    prompt: `<p class="story">${s.text}</p>`, speak: s.text, fields: [num("answer", s.ans, traps)],
    hint: s.steps.length > 1 ? "This story has two parts. Solve the first part, then the second." : "Is the story putting things together or taking some away?",
    steps: s.steps,
  };
};

// "1 tens" -> "1 ten", everywhere a problem shows words.
const one = (t) => (typeof t === "string" ? t.replace(/(?<![\d,.])1 (one|ten|hundred|thousand)s\b/g, "1 $1") : t);
export const tidy = (makers) => Object.fromEntries(Object.entries(makers).map(([id, make]) => [id, (r) => {
  const q = make(r);
  for (const f of q.fields) if (f.traps) for (const k of Object.keys(f.traps)) f.traps[k] = one(f.traps[k]);
  return Object.assign(q, { prompt: one(q.prompt), speak: one(q.speak), hint: one(q.hint), steps: q.steps.map(one) });
}]));
export const G = tidy({ tensIn, tensMake, showParts, regroup, standard, expanded, wordForm, fromWords, countBy, pattern, findRule, compare, fact, missing, factBox, add2, sub2, story });

export const TOPICS = [
  { id: "place", title: "Place value", icon: "🧱", gens: ["tensIn", "showParts", "regroup", "tensMake", "standard", "expanded", "wordForm", "fromWords"], widget: "blocks",
    teach: "A 3-digit number has <b>hundreds</b>, <b>tens</b>, and <b>ones</b>. 10 ones make 1 ten. 10 tens make 1 hundred. So 160 has <b>16 tens</b> (10 tens in the hundred + 6 more)." },
  { id: "skip", title: "Skip counting and patterns", icon: "🐸", gens: ["countBy", "countBy", "pattern", "findRule"], widget: "hops",
    teach: "Skip counting means making the same hop each time. When the count passes a hundred, the hundreds digit goes up: <b>190, 195, 200, 205</b> and <b>650, 660, 670</b>." },
  { id: "compare", title: "Compare numbers", icon: "🐊", gens: ["compare"],
    teach: "Compare the <b>hundreds</b> first. If they match, compare the tens, then the ones. The open mouth eats the bigger number: <b>211 &gt; 121</b>." },
  { id: "facts", title: "Add and subtract within 20", icon: "⚡", gens: ["fact", "fact", "missing", "factBox"],
    teach: "Use a strategy: <b>make a ten</b> (8 + 5 = 8 + 2 + 3 = 13), <b>doubles</b> (7 + 7 = 14), and <b>think addition</b> to subtract (16 − 12: 12 + 4 = 16, so the answer is 4)." },
  { id: "add2", title: "Add two-digit numbers", icon: "➕", gens: ["add2"], widget: "column",
    teach: "Add the <b>ones</b> first. If you get 10 or more, trade 10 ones for 1 ten and carry it to the tens. 28 + 24: 8 + 4 = 12 → 1 ten and 2 ones. 2 + 2 + 1 = 5 tens. <b>52</b>." },
  { id: "sub2", title: "Subtract two-digit numbers", icon: "➖", gens: ["sub2"], widget: "trade",
    teach: "Look at the <b>ones</b> first. If the top has fewer ones, <b>trade 1 ten for 10 ones</b>. 63 − 26: 3 ones is not enough, so 63 becomes 5 tens and 13 ones. 13 − 6 = 7, 5 − 2 = 3. <b>37</b>." },
  { id: "story", title: "Word problems", icon: "📖", gens: ["story"],
    teach: "Read one sentence at a time. Ask: does this <b>put together</b> (gets, more, in all) or <b>take away</b> (gives, eats, loses, left)? Some stories have two steps." },
];
// The weekly review sheet: one of each kind of box.
export const REVIEW = ["tensIn|showParts|regroup|tensMake", "countBy", "standard|expanded|fromWords|wordForm", "compare", "factBox", "add2", "sub2", "story"];
export { makeFact };

// Level 2 math: each maker here is the harder version of the one with the same
// name in mathgen.js, so "Make harder problems" swaps every kind of problem
// for its next step: 4-digit place value, bigger hops, three-digit adding and
// subtracting, and stories with two steps.
import { TOPICS, NAMES, num, choice, sign, numWords, factTraps, tidy } from "./mathgen.js";
import { columnWork } from "./column.js";

export const fmt = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ",");
const PLACES = ["thousands", "hundreds", "tens", "ones"];
const digs = (n) => [Math.floor(n / 1000), Math.floor(n / 100) % 10, Math.floor(n / 10) % 10, n % 10];
const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;

// ---------------- place value to 9,999 ----------------
const tensIn = (r) => {
  if (r.bool()) {
    const n = r.int(11, 99) * 100, [th, h] = digs(n);
    return {
      prompt: `How many hundreds are there in <b class="big">${fmt(n)}</b>?`, speak: `How many hundreds are there in ${n}?`,
      fields: [num("hundreds", n / 100, { [h]: `${h} is just the digit in the hundreds place. The thousands are made of hundreds too: ${plural(th, "thousand")} = ${th * 10} hundreds.` })],
      hint: "Each thousand is 10 hundreds. Count the hundreds inside the thousands too.",
      steps: [`${plural(th, "thousand")} = ${th * 10} hundreds`, `plus ${h} more hundreds`, `${th * 10} + ${h} = <b>${n / 100} hundreds</b>`],
    };
  }
  const n = r.int(101, 399) * 10, [th, h, t] = digs(n);
  return {
    prompt: `How many tens are there in <b class="big">${fmt(n)}</b>?`, speak: `How many tens are there in ${n}?`,
    fields: [num("tens", n / 10, { [t]: `${t} is just the digit in the tens place. The thousands and hundreds are made of tens too.`, [h * 10 + t]: `Don't forget the thousands: ${plural(th, "thousand")} = ${th * 100} tens.` })],
    hint: "Each hundred is 10 tens, and each thousand is 100 tens.",
    steps: [`${plural(th, "thousand")} = ${th * 100} tens`, `${plural(h, "hundred")} = ${h * 10} tens`, `${th * 100} + ${h * 10} + ${t} = <b>${n / 10} tens</b>`, "Quick trick: cover the ones digit."],
  };
};
const tensMake = (r) => {
  const hund = r.bool(), t = hund ? r.int(11, 89) : r.int(101, 399), n = t * (hund ? 100 : 10), name = hund ? "hundreds" : "tens";
  return {
    prompt: `<b class="big">${t} ${name}</b> is the same as ___ .`, speak: `${t} ${name} is the same as what number?`,
    fields: [num("number", n, { [t]: `${t} ${name} means ${t} groups of ${hund ? "one hundred" : "ten"}, so it is bigger than ${t}.`, [t * (hund ? 10 : 100)]: `Check the word: these are ${name}. Each one is worth ${hund ? 100 : 10}.` })],
    hint: hund ? "10 hundreds make 1,000. Each hundred is 100." : "10 tens make 100, and 100 tens make 1,000. Each ten is 10.",
    steps: [`Each ${hund ? "hundred" : "ten"} is ${hund ? 100 : 10}, so put ${hund ? "two zeros" : "one zero"} after ${t}.`, `<b>${t} ${name} = ${fmt(n)}</b>`],
  };
};
const showParts = (r) => {
  const n = r.int(1001, 9999), d = digs(n);
  const order = r.shuffle(PLACES.map((name, i) => [name, d[i]]));
  return {
    prompt: `<b class="big">${fmt(n)}</b> is the same as`, speak: `${n} is the same as how many ${order.map((x) => x[0]).join(", ")}? Watch the order.`,
    fields: order.map(([name, v]) => num(name, v, Object.fromEntries(d.filter((x) => x !== v).map((x) => [x, `Check the order: this box asks for ${name}.`])), { after: name })),
    hint: "Read the words after each box. They may not be in the usual order.",
    steps: [`${fmt(n)}: ${d.map((v, i) => `${v} in the ${PLACES[i]} place`).join(", ")}.`, order.map(([name, v]) => `<b>${v}</b> ${name}`).join(", ")],
  };
};
const regroup = (r) => {
  let d, n;
  do { d = [r.int(1, 8), r.int(0, 14), r.int(0, 14), r.int(0, 19)]; n = d[0] * 1000 + d[1] * 100 + d[2] * 10 + d[3]; } while (d.slice(1).every((x) => x < 10) || n > 9999);
  const worth = [1000, 100, 10, 1], lines = r.shuffle(d.map((v, i) => [v, PLACES[i]]));
  const first = [3, 2, 1].find((i) => d[i] >= 10), up = PLACES[first - 1].slice(0, -1);
  const rest = d[first] - 10, trade = `10 ${PLACES[first]} make 1 ${up}`;
  const joined = Number(d.join(""));
  return {
    prompt: `Write the number.<ul class="parts">${lines.map(([v, w]) => `<li>${v} ${w}</li>`).join("")}</ul>`,
    speak: `Write the number. ${lines.map(([v, w]) => `${v} ${w}`).join(", ")}.`,
    fields: [num("number", n, { [joined]: `You wrote the numbers side by side. ${d[first]} ${PLACES[first]} is 1 ${up} and ${rest} ${PLACES[first]}, so trade first.` })],
    hint: `${trade}. Trade first, then write the number.`,
    steps: [...d.map((v, i) => `${v} ${PLACES[i]} = ${fmt(v * worth[i])}`), `${d.map((v, i) => fmt(v * worth[i])).join(" + ")} = <b>${fmt(n)}</b>`],
  };
};
// 4-digit numbers where a zero in the middle is common, since that is the hard part
const withZeros = (r) => { const d = [r.int(1, 9), r.int(0, 2) ? r.int(1, 9) : 0, r.int(0, 2) ? r.int(1, 9) : 0, r.int(0, 4) ? r.int(1, 9) : 0]; return d[1] || d[2] || d[3] ? d : [d[0], 0, 4, d[3]]; };
const standard = (r) => {
  const d = withZeros(r), n = Number(d.join(""));
  const parts = [d[0] * 1000, d[1] * 100, d[2] * 10, d[3]].filter((x) => x), shown = r.bool() ? r.shuffle(parts) : parts;
  const noZeros = Number(d.filter((x) => x).join(""));
  return {
    prompt: `Write the number in <b>standard form</b>.<span class="big">${shown.map(fmt).join(" + ")}</span>`, speak: `Write ${shown.join(" plus ")} in standard form.`,
    fields: [num("number", n, { [noZeros]: "A place is empty. Put a 0 there to hold the place." })],
    hint: "Find the thousands, hundreds, tens, and ones. If a place is missing, write 0 there.",
    steps: [d.map((v, i) => `${PLACES[i]}: ${v}`).join(", "), `<b>${fmt(n)}</b>`],
  };
};
const expanded = (r) => {
  const d = withZeros(r), n = Number(d.join("")), worth = [1000, 100, 10, 1];
  return {
    prompt: `Write <b class="big">${fmt(n)}</b> in <b>expanded form</b>.`, speak: `Write ${n} in expanded form.`,
    fields: d.map((v, i) => num(PLACES[i], v * worth[i], v && i < 3 ? { [v]: `Write what the digit is worth: ${v} ${PLACES[i]} is ${fmt(v * worth[i])}.` } : {}, i ? { before: "+" } : {})),
    hint: "Expanded form shows what each digit is worth. If a place has 0, write 0 in that box.",
    steps: [d.map((v, i) => `${v} ${PLACES[i]} = ${fmt(v * worth[i])}`).join(", "), `<b>${d.map((v, i) => fmt(v * worth[i])).join(" + ")}</b>`],
  };
};
const wordForm = (r) => {
  const n = Number([r.int(1, 9), r.int(1, 9), r.int(2, 9), r.int(1, 9)].join("")), d = digs(n);
  const mixed = [[0, 1, 3, 2], [0, 2, 1, 3], [1, 0, 2, 3], [0, 3, 2, 1], [3, 1, 2, 0]].map((o) => Number(o.map((i) => d[i]).join("")));
  const wrong = [...new Set([...mixed, n + 100 > 9999 ? n - 100 : n + 100, n + 1000 > 9999 ? n - 1000 : n + 1000, n % 100 < 90 ? n + 10 : n - 10])].filter((x) => x !== n && x > 999 && x <= 9999).slice(0, 3);
  return {
    prompt: `Which shows <b class="big">${fmt(n)}</b> in <b>word form</b>?`, speak: `Which shows ${n} in word form?`,
    fields: [choice("word form", r.shuffle([{ label: numWords(n), ok: true }, ...wrong.map((x) => ({ label: numWords(x) }))]))],
    hint: "Read it in parts: the thousands, the hundreds, then the last two digits together.",
    steps: [`${d[0]} thousands → ${numWords(d[0] * 1000)}`, `${d[1]} hundreds → ${numWords(d[1] * 100)}`, `${d[2] * 10 + d[3]} → ${numWords(d[2] * 10 + d[3])}`, `<b>${numWords(n)}</b>`],
  };
};
const fromWords = (r) => {
  const d = withZeros(r), n = Number(d.join("")), noZeros = Number(d.filter((x) => x).join(""));
  return {
    prompt: `Write the number: <span class="big">${numWords(n)}</span>`, speak: `Write the number ${numWords(n)}.`,
    fields: [num("number", n, { [noZeros]: "A place is empty. Put a 0 there to hold the place.", [n % 1000]: "Don't forget the thousands." })],
    hint: "Write the thousands digit first. Then fill the hundreds, tens, and ones. Use 0 for a place you don't hear.",
    steps: [`Thousands: ${d[0]}`, `Hundreds: ${d[1]}`, `Tens: ${d[2]}`, `Ones: ${d[3]}`, `<b>${fmt(n)}</b>`],
  };
};

// ---------------- counting and patterns ----------------
const HOPS = { 3: "threes", 4: "fours", 10: "tens", 20: "twenties", 25: "twenty-fives", 50: "fifties", 100: "hundreds" };
function seqTraps(prev, want, step) {
  return {
    [want + step]: "You skipped one. Make one hop at a time.",
    [prev - step]: `Check which way to go. The rule is ${sign(step)}.`,
    ...(Math.abs(step) === 10 ? { [prev + step * 10]: "That jumped 100. Count by tens." } : {}),
    ...(Math.abs(step) === 100 ? { [prev + step / 10]: "That jumped 10. Count by hundreds." } : {}),
    ...(Math.abs(step) < 10 ? { [want + 1]: `So close! Hop exactly ${Math.abs(step)}.`, [want - 1]: `So close! Hop exactly ${Math.abs(step)}.` } : {}),
  };
}
// A start that makes the count pass a hundred, or a thousand for the big hops.
function startNear(r, step, hops) {
  const size = Math.abs(step), big = size >= 50, wall = big || (size >= 10 && r.bool()) ? r.int(1, 8) * 1000 : r.int(2, 9) * 100;
  const off = size === 25 || size === 50 ? 0 : size >= 10 ? r.int(0, 9) : r.int(0, size - 1);
  const k = r.int(1, hops);
  return step > 0 ? wall - size * k + off : wall + size * k - off;
}
const countBy = (r) => {
  const size = r.pick([3, 4, 10, 10, 20, 25, 50, 100, 100]), back = r.int(1, 3) === 1, step = back ? -size : size;
  const start = startNear(r, step, 3), seq = [1, 2, 3, 4].map((k) => start + k * step);
  return {
    prompt: `Count ${back ? "back" : "forward"} by ${HOPS[size]}.`, speak: `Count ${back ? "back" : "forward"} by ${HOPS[size]}, starting at ${start}.`,
    lead: [start], fields: seq.map((v, i) => num(`number ${i + 1}`, v, seqTraps(i ? seq[i - 1] : start, v, step))),
    hint: `Each hop is ${sign(step)}. Watch what happens when you pass a hundred or a thousand.`,
    steps: [start, ...seq].slice(0, -1).map((v, i) => `${fmt(v)} ${sign(step)} = ${fmt(seq[i])}`).concat(`<b>${seq.map(fmt).join(", ")}</b>`),
    line: { start, step, count: 4 },
  };
};
const RULES = [3, -3, 4, -4, 10, -10, 20, -20, 25, 50, -50, 100, -100];
const pattern = (r) => {
  const step = r.pick(RULES), start = startNear(r, step, 4), all = [0, 1, 2, 3, 4, 5].map((k) => start + k * step);
  return {
    prompt: "Find the rule yourself, then keep the pattern going.", speak: `Find the rule, then keep the pattern going. ${all.slice(0, 3).join(", ")}.`,
    lead: all.slice(0, 3), fields: all.slice(3).map((v, i) => num(`number ${i + 4}`, v, seqTraps(all[i + 2], v, step))),
    hint: `Look at the first two numbers. Do they get bigger or smaller? By how much?`,
    steps: [`${fmt(all[0])} → ${fmt(all[1])}: the rule is ${sign(step)}`, ...all.slice(2, -1).map((v, i) => `${fmt(v)} ${sign(step)} = ${fmt(all[i + 3])}`), `<b>${all.map(fmt).join(", ")}</b>`],
    line: { start: all[2], step, count: 3 },
  };
};
const findRule = (r) => {
  const step = r.pick(RULES), start = startNear(r, step, 3), all = [0, 1, 2, 3].map((k) => start + k * step), gone = r.int(1, 2);
  const others = r.shuffle(RULES.filter((x) => x !== step && x !== -step && Math.sign(x) === Math.sign(step))).slice(0, 2);
  return {
    prompt: `One number is missing. What is the rule?<span class="big">${all.map((v, i) => (i === gone ? "___" : fmt(v))).join(", ")}</span>`, speak: `One number is missing. What is the rule? ${all.map((v, i) => (i === gone ? "blank" : v)).join(", ")}.`,
    fields: [choice("rule", r.shuffle([step, -step, ...others]).map((x) => ({ label: sign(x), ok: x === step })), { traps: { [sign(-step)]: "Look: are the numbers getting bigger or smaller?" } })],
    hint: "Use two numbers that are next to each other. Then test the rule on the missing number.",
    steps: [gone === 1 ? `${fmt(all[2])} → ${fmt(all[3])}: the numbers get ${step > 0 ? "bigger" : "smaller"} by ${Math.abs(step)}` : `${fmt(all[0])} → ${fmt(all[1])}: the numbers get ${step > 0 ? "bigger" : "smaller"} by ${Math.abs(step)}`, `<b>Rule: ${sign(step)}</b>`, `The missing number is ${fmt(all[gone])}.`],
  };
};

// ---------------- comparing numbers and sums ----------------
const compare = (r) => {
  let a, b, left, right, work = [];
  if (r.bool()) {
    a = r.int(1001, 9999);
    const d = digs(a), k = r.int(0, 3);
    b = k === 0 ? Number([d[0], d[2], d[1], d[3]].join("")) : k === 1 ? Number([d[0], d[1], d[3], d[2]].join("")) : k === 2 ? a + r.pick([-10, 10, -1, 1]) : r.int(101, 999);
    if (b > 9999 || b < 100) b = a - 7;
    left = fmt(a); right = fmt(b);
    if (r.bool()) { [a, b] = [b, a]; [left, right] = [right, left]; }
  } else {
    const x = r.int(12, 69), y = r.int(12, 69), sum = x + y, diff = r.pick([0, 0, 1, -1, 10, -10, r.int(2, 8)]);
    a = sum; b = sum + diff; left = `${x} + ${y}`; right = String(b);
    if (r.bool()) { const s = r.int(b > 20 ? 3 : 1, 19); right = `${b + s} − ${s}`; }
    work = [`${left} = ${a}`, ...(right === String(b) ? [] : [`${right} = ${b}`])];
  }
  const ans = a > b ? ">" : a < b ? "<" : "=";
  const say = (t) => t.replace("−", "minus").replace("+", "plus").replace(/,/g, "");
  return {
    prompt: `Compare. ${work.length ? "Solve each side first." : ""}<span class="cmp"><b>${left}</b> <span class="slot">?</span> <b>${right}</b></span>`, speak: `Compare ${say(left)} and ${say(right)}. Is it greater than, less than, or equal?`,
    fields: [choice("symbol", [">", "<", "="].map((s) => ({ label: s, ok: s === ans, say: { ">": "greater than", "<": "less than", "=": "equal to" }[s] })), { wide: true, traps: work.length ? {} : { [ans === ">" ? "<" : ">"]: "The open mouth eats the bigger number. Count the digits, then start with the biggest place." } })],
    hint: work.length ? "Find the number on each side first. Then compare the two numbers." : "First count the digits. If they match, start with the thousands and look for the first place that is different.",
    steps: [...work, a === b ? `<b>${fmt(a)} = ${fmt(b)}</b>, so the sides are equal.` : `${fmt(Math.max(a, b))} is the bigger number.`, `<b>${left} ${ans === "<" ? "&lt;" : ans === ">" ? "&gt;" : "="} ${right}</b>`],
  };
};

// ---------------- bigger facts ----------------
// A two-digit number plus or minus a one-digit number, most often passing a ten.
export function makeFact2(r, op) {
  const pass = r.int(1, 4) > 1;
  for (;;) {
    const a = r.int(op === "+" ? 13 : 21, op === "+" ? 88 : 95), b = r.int(3, 9), o = a % 10;
    if ((op === "+" ? o + b > 9 : o < b) === pass) return { a, b, op, ans: op === "+" ? a + b : a - b };
  }
}
function steps2({ a, b, op, ans }) {
  const o = a % 10, go = op === "+" ? 10 - o : o;
  if (op === "+" ? o + b <= 10 : o >= b) return [`Only the ones change: ${o} ${op} ${b} = ${op === "+" ? o + b : o - b}`, `${a} ${op} ${b} = <b>${ans}</b>`];
  if (!go) return [`Take from the next ten: ${a} − 10 = ${a - 10}`, `Give back ${10 - b}: ${a - 10} + ${10 - b} = <b>${ans}</b>`];
  const ten = op === "+" ? a + go : a - go;
  return [`Go to the next ten: ${a} ${op} ${go} = ${ten}`, `${b} is ${go} and ${b - go}, so ${b - go} is left`, `${ten} ${op} ${b - go} = <b>${ans}</b>`];
}
const traps2 = (f) => {
  const passed = Math.floor(f.a / 10) !== Math.floor(f.ans / 10);
  return { ...factTraps(f), ...(passed ? { [f.op === "+" ? f.ans - 10 : f.ans + 10]: "You passed a ten, so the tens digit changes too." } : {}) };
};
const fact = (r) => {
  const f = makeFact2(r, r.pick(["+", "−"]));
  return { prompt: `<span class="big">${f.a} ${f.op} ${f.b} =</span>`, speak: `${f.a} ${f.op === "+" ? "plus" : "minus"} ${f.b}`, fields: [num("answer", f.ans, traps2(f))], hint: "Use the next ten as a stepping stone.", steps: steps2(f) };
};
const missing = (r) => {
  const b = r.int(4, 9), kind = r.int(0, 2);
  if (kind === 0) { const x = r.int(11, 30); return { prompt: `<span class="big">___ − ${b} = ${x - b}</span>`, speak: `What minus ${b} equals ${x - b}?`, fields: [num("missing number", x, { [Math.abs(x - 2 * b)]: "The missing number is what you START with, so it is bigger. Put the parts back together." })], hint: `Put it back together: ${x - b} + ${b}.`, steps: [`Start − ${b} = ${x - b}, so put ${b} back`, `${x - b} + ${b} = <b>${x}</b>`, `Check: ${x} − ${b} = ${x - b}`] }; }
  if (kind === 1) { const a = r.int(21, 60); return { prompt: `<span class="big">${a} − ___ = ${a - b}</span>`, speak: `${a} minus what equals ${a - b}?`, fields: [num("missing number", b, { [2 * a - b]: "Don't add them. Find how far apart they are." })], hint: `How far is it from ${a - b} up to ${a}?`, steps: [`Count up from ${a - b} to ${a}, or take away: ${a} − ${a - b}`, `<b>${b}</b>`, `Check: ${a} − ${b} = ${a - b}`] }; }
  const a = r.int(15, 60); return { prompt: `<span class="big">___ + ${b} = ${a + b}</span>`, speak: `What plus ${b} equals ${a + b}?`, fields: [num("missing number", a, { [a + 2 * b]: "Don't add them. Take the part you know from the whole." })], hint: `Take the part you know from the whole: ${a + b} − ${b}.`, steps: [`${a + b} − ${b} = <b>${a}</b>`, `Check: ${a} + ${b} = ${a + b}`] };
};
const factBox = (r) => {
  const fs = r.shuffle([0, 1, 2, 3, 4, 5].map((i) => makeFact2(r, i % 2 ? "−" : "+")));
  return {
    prompt: "Solve.", speak: "Solve each fact.", grid: true,
    fields: fs.map((f) => num(`${f.a} ${f.op} ${f.b}`, f.ans, traps2(f), { before: `${f.a} ${f.op} ${f.b} =` })),
    hint: "Use the next ten as a stepping stone: 46 + 7 → 46 + 4 = 50, then 3 more.",
    steps: fs.map((f) => `${f.a} ${f.op} ${f.b} = <b>${f.ans}</b>`),
  };
};
// The first step toward times tables: equal groups as repeated adding.
const groups = (r) => {
  const size = r.pick([2, 3, 4, 5, 5, 10]), g = r.int(3, size === 10 ? 9 : 6);
  const add = Array(g).fill(size).join(" + "), row = "●".repeat(size);
  return {
    prompt: `<b>${g} groups of ${size}</b><span class="dots" aria-hidden="true">${Array(g).fill(`<span>${row}</span>`).join("")}</span><span class="big">${g} × ${size} =</span>`, speak: `${g} groups of ${size}. ${g} times ${size} equals what?`,
    fields: [num("answer", g * size, { [g + size]: `${g} × ${size} means ${g} groups of ${size}, not ${g} + ${size}. Add ${size} again and again.`, [g * size - size]: "You missed one group. Count the groups.", [g * size + size]: "That's one group too many. Count the groups." })],
    hint: `Skip count by ${size}, ${g} times.`,
    steps: [`${g} groups of ${size} = ${add}`, `Skip count: ${Array.from({ length: g }, (_, k) => (k + 1) * size).join(", ")}`, `<b>${g} × ${size} = ${g * size}</b>`],
  };
};

// ---------------- three-digit adding and subtracting ----------------
const NAME3 = ["Hundreds", "Tens", "Ones"];
const add2 = (r) => {
  const trades = r.pick([0, 1, 1, 1, 2, 2]);
  let a, b, w;
  do { a = r.int(115, 789); b = r.int(104, 689); w = columnWork(a, b, "+"); } while (a + b > 999 || w.carries !== trades);
  const s = a + b, A = w.A, B = w.B;
  return {
    prompt: `Find the sum.<span class="big">${a} + ${b}</span>`, speak: `Find the sum of ${a} plus ${b}.`,
    fields: [num("sum", s, { ...(trades ? { [w.noCarry]: "Some columns made 10 or more. Did you add the extra 1 to the next place?", [Number(A.map((x, i) => x + B[i]).join(""))]: "Each place can hold only one digit. Trade 10 for 1 in the next place." } : {}), [Math.abs(a - b)]: "This one adds. Look at the + sign." })],
    column: { a, b, op: "+" },
    hint: `Add the ones first: ${A[2]} + ${B[2]} = ${A[2] + B[2]}. ${A[2] + B[2] > 9 ? "Trade 10 ones for 1 ten." : "Then the tens, then the hundreds."}`,
    steps: [2, 1, 0].map((i) => { const c = w.top[i] ? 1 : 0, t = A[i] + B[i] + c; return `${NAME3[i]}: ${A[i]} + ${B[i]}${c ? " + 1" : ""} = ${t}${t > 9 ? ` → write ${t - 10}, carry 1` : ""}`; }).concat(`<b>${s}</b>`),
  };
};
const sub2 = (r) => {
  const kind = r.pick(["none", "one", "one", "one", "two", "two", "zero"]);
  let a, b, w;
  do {
    a = r.int(210, 980); b = r.int(104, 789);
    if (kind === "zero") a = r.int(2, 9) * 100 + r.int(0, 8);
    if (b > a - 20) continue;
    w = columnWork(a, b, "−");
  } while (b > a - 20 || w.borrows !== { none: 0, one: 1, two: 2, zero: 2 }[kind] || (kind !== "zero" && w.A[1] === 0 && w.borrows === 2));
  const d = a - b, { A, B } = w, T = w.now;
  const line = (i) => `${NAME3[i]}: ${T[i]} − ${B[i]} = ${T[i] - B[i]}`;
  const onesShort = A[2] < B[2];
  const trades = [];
  if (onesShort && A[1] === 0) trades.push(`There are no tens to trade, so go to the hundreds: ${A[0]} hundreds → ${A[0] - 1} hundreds and 10 tens`, `Now trade 1 ten: 10 tens → 9 tens, and ${A[2]} ones → ${A[2] + 10} ones`);
  else {
    if (onesShort) trades.push(`Not enough ones, so trade 1 ten: ${A[1]} tens → ${A[1] - 1} tens, and ${A[2]} ones → ${A[2] + 10} ones`);
    if (A[1] - (onesShort ? 1 : 0) < B[1]) trades.push(`Not enough tens, so trade 1 hundred: ${A[0]} hundreds → ${A[0] - 1}, and ${A[1] - (onesShort ? 1 : 0)} tens → ${T[1]} tens`);
  }
  return {
    prompt: `Find the difference.<span class="big">${a} − ${b}</span>`, speak: `Find the difference of ${a} minus ${b}.`,
    fields: [num("difference", d, { [a + b]: "This one takes away. Look at the − sign.", ...(w.borrows ? { [w.flipped]: "It looks like you flipped a column to make it easier. Always take the bottom from the top. If there isn't enough, trade.", [w.forgot]: "When you trade, the place you traded from has one less. Check the tens and the hundreds." } : {}) })],
    column: { a, b, op: "−" },
    hint: onesShort ? (A[1] === 0 ? "There aren't enough ones, and there are no tens to trade. Break a hundred first." : `${A[2]} ones is not enough to take away ${B[2]}. Trade 1 ten for 10 ones.`) : "Start with the ones, then the tens, then the hundreds. Trade if there isn't enough.",
    steps: [...trades, line(2), line(1), line(0), `<b>${d}</b>`, `Check: ${d} + ${b} = ${a}`],
  };
};

// ---------------- two-step stories ----------------
const STORIES = [
  (r, n) => { const x = r.int(45, 90), y = r.int(15, 35), z = r.int(12, 40); return { text: `${n[0]} has ${x} toy cars. ${n[0]} gives ${y} to a friend. Then ${n[0]}'s grandpa gives ${n[0]} ${z} more cars. How many toy cars does ${n[0]} have now?`, ans: x - y + z, first: x - y, all: x + y + z, steps: [`Gives away ${y}: ${x} − ${y} = ${x - y}`, `Gets ${z} more: ${x - y} + ${z} = <b>${x - y + z}</b>`] }; },
  (r, n) => { const x = r.int(120, 350), y = r.int(105, 300), z = r.int(25, 95); return { text: `A farm picked ${x} apples on Monday and ${y} apples on Tuesday. Then ${z} apples were sold. How many apples are left?`, ans: x + y - z, first: x + y, all: x + y + z, steps: [`All the apples: ${x} + ${y} = ${x + y}`, `Sold ${z}: ${x + y} − ${z} = <b>${x + y - z}</b>`] }; },
  (r, n) => { const x = r.int(70, 99), y = r.int(14, 28), z = r.int(14, 28); return { text: `There are ${x} crayons in the bucket. ${n[0]} takes ${y} crayons, and ${n[1]} takes ${z} crayons. How many crayons are left in the bucket?`, ans: x - y - z, first: x - y, all: x + y + z, steps: [`${n[0]} takes ${y}: ${x} − ${y} = ${x - y}`, `${n[1]} takes ${z}: ${x - y} − ${z} = <b>${x - y - z}</b>`] }; },
  (r, n) => { const x = r.int(24, 48), more = r.int(8, 19); return { text: `${n[0]} collected ${x} shells. ${n[1]} collected ${more} more shells than ${n[0]}. How many shells did they collect together?`, ans: x + x + more, first: x + more, steps: [`${n[1]}: ${x} + ${more} = ${x + more}`, `Together: ${x} + ${x + more} = <b>${x + x + more}</b>`] }; },
  (r, n) => { const x = r.int(120, 280), y = r.int(60, 110), z = r.int(25, 50); return { text: `${n[0]}'s book has ${x} pages. ${n[0]} read ${y} pages last week and ${z} pages this week. How many pages are left to read?`, ans: x - y - z, first: y + z, all: x + y + z, steps: [`Pages read: ${y} + ${z} = ${y + z}`, `Left: ${x} − ${y + z} = <b>${x - y - z}</b>`] }; },
  (r, n) => { const g = r.int(3, 6), s = r.pick([2, 5, 10]), z = r.int(2, 9); return { text: `${n[0]} has ${g} bags with ${s} marbles in each bag. ${n[0]} finds ${z} more marbles. How many marbles does ${n[0]} have now?`, ans: g * s + z, first: g * s, all: g + s + z, allNote: `There are ${s} marbles in EACH bag. Add ${s} for every bag first.`, steps: [`${g} groups of ${s}: ${Array(g).fill(s).join(" + ")} = ${g * s}`, `Finds ${z} more: ${g * s} + ${z} = <b>${g * s + z}</b>`] }; },
  (r, n) => { const x = r.int(25, 45), y = r.int(25, 45), z = r.int(60, 99); if (z <= x + y) return null; return { text: `${n[0]} needs ${z} points to win a prize. ${n[0]} got ${x} points in the first game and ${y} points in the second game. How many more points does ${n[0]} need?`, ans: z - x - y, first: x + y, all: x + y + z, steps: [`Points so far: ${x} + ${y} = ${x + y}`, `"How many more" means find the difference: ${z} − ${x + y} = <b>${z - x - y}</b>`] }; },
  (r, n) => { const g = r.int(3, 8), z = r.int(3, 12); return { text: `${n[0]} has ${g} dimes and ${z} pennies. A dime is 10 cents and a penny is 1 cent. How many cents does ${n[0]} have?`, ans: g * 10 + z, first: g * 10, all: g + z, allNote: "Each dime is worth 10 cents, so count the dimes by tens first.", steps: [`${g} dimes: ${g} groups of 10 = ${g * 10} cents`, `Add the pennies: ${g * 10} + ${z} = <b>${g * 10 + z}</b>`] }; },
];
const story = (r) => {
  let s; do { s = r.pick(STORIES)(r, r.shuffle(NAMES)); } while (!s || s.ans < 0);
  const traps = {};
  if (s.all != null) traps[s.all] = s.allNote || "You added every number. Check each sentence: does it add more or take away?";
  traps[s.first] = "That's the answer after the first part. Read the question again: what else do you need to find?";
  return { prompt: `<p class="story">${s.text}</p>`, speak: s.text, fields: [num("answer", s.ans, traps)], hint: "This story has two parts. Solve the first part, then use that answer in the second.", steps: s.steps };
};

export const G2 = tidy({ tensIn, tensMake, showParts, regroup, standard, expanded, wordForm, fromWords, countBy, pattern, findRule, compare, fact, missing, factBox, groups, add2, sub2, story });

const HARDER = {
  place: { title: "Place value to 9,999", teach: "A 4-digit number has <b>thousands</b>, <b>hundreds</b>, <b>tens</b>, and <b>ones</b>. 10 hundreds make 1 thousand. So 2,400 has <b>24 hundreds</b>. If a place is empty, a <b>0</b> holds its spot: 3,052." },
  skip: { title: "Bigger hops and secret rules", teach: "Now count by <b>3s, 4s, 20s, 25s, and 50s</b>, and pass a thousand: <b>980, 990, 1,000, 1,010</b>. For a secret rule, look at two numbers side by side: how far apart are they?" },
  compare: { title: "Compare bigger numbers and sums", teach: "A number with more digits is bigger: <b>1,002 &gt; 998</b>. If there is adding or subtracting on a side, <b>solve that side first</b>: 30 + 45 is 75, so 30 + 45 &lt; 80." },
  facts: { title: "Bigger facts and equal groups", gens: ["fact", "fact", "missing", "groups", "groups", "factBox"], teach: "Use the next ten as a stepping stone: 46 + 7 → 46 + 4 = <b>50</b>, then 3 more is <b>53</b>. For equal groups, skip count: <b>4 × 5</b> means 4 groups of 5: 5, 10, 15, <b>20</b>." },
  add2: { title: "Add three-digit numbers", teach: "Start with the <b>ones</b>, then tens, then hundreds. Any time a column makes 10 or more, carry 1 to the next place. 268 + 154: 8 + 4 = 12, 6 + 5 + 1 = 12, 2 + 1 + 1 = 4. <b>422</b>." },
  sub2: { title: "Subtract three-digit numbers", teach: "Start with the <b>ones</b>. Not enough? Trade 1 ten for 10 ones. Not enough tens? Trade 1 hundred for 10 tens. 342 − 168: 12 − 8 = 4, 13 − 6 = 7, 2 − 1 = 1. <b>174</b>." },
  story: { title: "Two-step word problems", teach: "These stories take <b>two steps</b>. Solve the first part, write it down, then use it for the second part. Read the question one more time before you answer." },
};
export const TOPICS2 = TOPICS.map((t) => ({ ...t, ...HARDER[t.id] }));

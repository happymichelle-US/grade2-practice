// Pictures (base-ten blocks, number-line hops, column math) and the
// hands-on tools shown on math topic pages.
import { h, say } from "./dom.js";
import { numWords } from "./mathgen.js";

const U = 7; // one small cube, in px
const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
export function blocksSvg(hund, tens, ones, { gone = { t: 0, o: 0 } } = {}) {
  const parts = [];
  let x = 4;
  const hs = U * 10;
  for (let i = 0; i < hund; i++) {
    parts.push(`<rect x="${x}" y="4" width="${hs}" height="${hs}" class="b-h"/>`);
    for (let k = 1; k < 10; k++) parts.push(`<path d="M${x + k * U} 4v${hs}M${x} ${4 + k * U}h${hs}" class="b-line"/>`);
    x += hs + 8;
  }
  for (let i = 0; i < tens; i++) {
    const out = i >= tens - gone.t;
    parts.push(`<rect x="${x}" y="4" width="${U}" height="${hs}" class="b-t${out ? " b-gone" : ""}"/>`);
    for (let k = 1; k < 10; k++) parts.push(`<path d="M${x} ${4 + k * U}h${U}" class="b-line"/>`);
    if (out) parts.push(`<path d="M${x - 3} 2l${U + 6} ${hs + 4}" class="b-x"/>`);
    x += U + 5;
  }
  if (tens) x += 6;
  for (let i = 0; i < ones; i++) {
    const out = i >= ones - gone.o, cx = x + Math.floor(i / 5) * (U + 5), cy = 4 + (i % 5) * (U + 5);
    parts.push(`<rect x="${cx}" y="${cy}" width="${U}" height="${U}" class="b-o${out ? " b-gone" : ""}"/>`);
    if (out) parts.push(`<path d="M${cx - 2} ${cy - 2}l${U + 4} ${U + 4}" class="b-x"/>`);
  }
  const w = Math.max(x + Math.ceil(ones / 5) * (U + 5) + 4, 40);
  const label = [hund && plural(hund, "hundred"), tens && plural(tens, "ten"), ones && plural(ones, "one")].filter(Boolean).join(", ") || "no blocks";
  return `<svg class="blocks" viewBox="0 0 ${w} ${hs + 8}" width="${w}" height="${hs + 8}" role="img" aria-label="Base-ten blocks: ${label}">${parts.join("")}</svg>`;
}
export const blocksFor = (n) => blocksSvg(Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10);

export function hopsSvg(start, step, count) {
  const vals = Array.from({ length: count + 1 }, (_, k) => start + k * step);
  const W = 120 + count * 110, y = 70;
  const xs = vals.map((_, k) => 50 + k * 110);
  const arcs = vals.slice(1).map((v, k) => {
    const a = xs[k], b = xs[k + 1], m = (a + b) / 2;
    return `<path d="M${a} ${y - 4}Q${m} ${y - 52} ${b} ${y - 4}" class="hop"/><text x="${m}" y="${y - 34}" class="hop-l">${step > 0 ? "+" : "−"}${Math.abs(step)}</text>`;
  });
  const ticks = vals.map((v, k) => `<path d="M${xs[k]} ${y - 8}v16" class="tick"/><text x="${xs[k]}" y="${y + 30}" class="tick-l${v % 100 === 0 ? " hundred" : ""}">${v}</text>`);
  return `<svg class="hops" viewBox="0 0 ${W} 110" role="img" aria-label="Number line: ${vals.join(", ")}"><path d="M10 ${y}H${W - 10}" class="axis"/>${arcs.join("")}${ticks.join("")}</svg>`;
}

// Column addition or subtraction, with the carried ten or traded ten shown.
// Answers here are always 0-99.
export function columnHtml({ a, b, op }) {
  const A = [Math.floor(a / 10), a % 10], B = [Math.floor(b / 10), b % 10];
  const ans = op === "+" ? a + b : a - b;
  let top = ["", ""], row = A.map(String);
  if (op === "+" && A[1] + B[1] >= 10) top = ["1", ""];
  if (op === "−" && A[1] < B[1]) { top = [String(A[0] - 1), String(A[1] + 10)]; row = row.map((d) => `<s>${d}</s>`); }
  const res = ans < 10 ? ["", String(ans)] : String(ans).split("");
  const c = (x, cls = "") => `<span class="${cls}">${x}</span>`;
  return `<div class="column" role="img" aria-label="${a} ${op === "+" ? "plus" : "minus"} ${b} equals ${ans}">${c("")}${top.map((x) => c(x, "carry")).join("")}${c("")}${row.map((x) => c(x)).join("")}${c(op)}${B.map((x) => c(x)).join("")}<span class="rule"></span>${c("")}${res.map((x) => c(x, "ans")).join("")}</div>`;
}

// ---------- hands-on tools ----------
const btn = (label, onclick, cls = "chip") => h("button", { type: "button", class: cls, onclick }, label);

function blocksTool() {
  let H = 1, T = 6, O = 0;
  const pic = h("div", { class: "pic" }), read = h("div", { class: "readout", "aria-live": "polite" }), trades = h("div", { class: "row" });
  const draw = () => {
    const n = H * 100 + T * 10 + O;
    pic.innerHTML = blocksSvg(H, T, O);
    const tidy = T < 10 && O < 10;
    read.innerHTML = `<b class="big">${n}</b><span>${plural(H, "hundred")}, ${plural(T, "ten")}, ${plural(O, "one")}</span><span>${tidy ? `${H * 100} + ${T * 10} + ${O}` : "Trade to put one digit in each place."}</span><span>${numWords(n)}</span><span>${Math.floor(n / 10)} tens in all</span>`;
    trades.replaceChildren(...[
      O >= 10 && btn("Trade 10 ones → 1 ten", () => { O -= 10; T++; draw(); }, "chip go"),
      T >= 10 && btn("Trade 10 tens → 1 hundred", () => { T -= 10; H++; draw(); }, "chip go"),
      H > 0 && btn("Break 1 hundred → 10 tens", () => { H--; T += 10; draw(); }),
      T > 0 && btn("Break 1 ten → 10 ones", () => { T--; O += 10; draw(); }),
    ].filter(Boolean));
  };
  const ctl = (name, get, set, max) => h("div", { class: "ctl" }, h("span", {}, name),
    btn("−", () => { if (get() > 0) { set(get() - 1); draw(); } }), btn("+", () => { if (get() < max && H * 100 + T * 10 + O < 999) { set(get() + 1); draw(); } }));
  draw();
  return h("section", { class: "tool" }, h("h2", {}, "Build a number"),
    h("p", {}, "Add hundreds, tens, and ones. When you have 10 or more of one kind, trade them up."),
    h("div", { class: "row" }, ctl("hundreds", () => H, (v) => (H = v), 9), ctl("tens", () => T, (v) => (T = v), 19), ctl("ones", () => O, (v) => (O = v), 19)),
    pic, read, trades);
}

function hopsTool() {
  let start = 180, step = 5, hops = 0;
  const pic = h("div", { class: "pic scroll" }), list = h("p", { class: "readout", "aria-live": "polite" });
  const sel = (label, opts, get, set) => h("label", { class: "ctl" }, label, h("select", { onchange: (e) => { set(Number(e.target.value)); hops = 0; draw(); } }, opts.map((o) => h("option", { value: o, selected: o === get() }, o > 0 && label === "Hop by" ? `+${o}` : String(o).replace("-", "−")))));
  const draw = () => {
    pic.innerHTML = hopsSvg(start, step, hops);
    list.innerHTML = Array.from({ length: hops + 1 }, (_, k) => start + k * step).map((v) => (v % 100 === 0 ? `<b>${v}</b>` : v)).join(", ");
    hopBtn.disabled = hops >= 8 || start + (hops + 1) * step < 0;
  };
  const hopBtn = btn("Hop!", () => { hops++; draw(); say(String(start + hops * step)); }, "primary");
  const tool = h("section", { class: "tool" }, h("h2", {}, "Hop along the number line"),
    h("p", {}, "Pick a start and a hop. Watch what happens when you pass a hundred."),
    h("div", { class: "row" }, sel("Start at", [180, 270, 385, 640, 785, 910, 205, 330], () => start, (v) => (start = v)), sel("Hop by", [1, 2, 5, 10, 25, 100, -5, -10], () => step, (v) => (step = v)), hopBtn, btn("Start over", () => { hops = 0; draw(); })),
    pic, list);
  draw();
  return tool;
}

function tradeTool() {
  const probs = [[63, 26], [38, 19], [76, 27], [52, 18], [81, 45], [47, 32], [70, 34], [64, 29]];
  let i = 0, stage;
  const head = h("p", { class: "big" }), pic = h("div", { class: "pic" }), msg = h("p", { class: "readout", "aria-live": "polite" }), row = h("div", { class: "row" });
  const load = () => {
    const [a, b] = probs[i % probs.length];
    let T = Math.floor(a / 10), O = a % 10;
    const bt = Math.floor(b / 10), bo = b % 10;
    head.textContent = `${a} − ${b}`;
    const show = (gone) => { pic.innerHTML = blocksSvg(0, T, O, { gone }); };
    show();
    const take = () => { show({ t: bt, o: bo }); msg.innerHTML = `Take away ${bt} tens and ${bo} ones. Left: ${T - bt} tens and ${O - bo} ones = <b>${a - b}</b>.`; row.replaceChildren(btn("Next problem", () => { i++; load(); }, "primary")); };
    if (O < bo) {
      msg.textContent = `We need to take away ${bo} ones, but there are only ${O}. Trade 1 ten for 10 ones.`;
      row.replaceChildren(btn("Trade 1 ten", () => { T--; O += 10; show(); msg.textContent = `Now there are ${T} tens and ${O} ones. That is still ${a}. Now we can take away.`; row.replaceChildren(btn("Take away", take, "primary")); }, "primary"));
    } else {
      msg.textContent = `There are ${O} ones, enough to take away ${bo}. No trade needed this time.`;
      row.replaceChildren(btn("Take away", take, "primary"));
    }
  };
  load();
  return h("section", { class: "tool" }, h("h2", {}, "Trade a ten"), h("p", {}, "Use blocks to see why we trade."), head, pic, msg, row);
}

export const TOOLS = { blocks: blocksTool, hops: hopsTool, trade: tradeTool };

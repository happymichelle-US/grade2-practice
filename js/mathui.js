// Math screens: one-at-a-time practice, the weekly review sheet, and the fact sprint.
import { h, store, say, canSpeak, makeRng, newSeed, uid } from "./dom.js";
import { lesson } from "./levels.js";
import { fmt } from "./mathgen2.js";
import { blocksFor, hopsSvg, columnHtml } from "./widgets.js";
import { starToast } from "./spelling.js";

const numIn = (label) => h("input", { type: "text", inputmode: "numeric", pattern: "[0-9,]*", maxlength: 6, autocomplete: "off", class: "num-in", enterkeyhint: "done", "aria-label": label });
// Typed numbers may have a comma or spaces: "1,250" and "1250" are the same.
const typed = (inp) => inp.value.replace(/[,\s]/g, "");
const isRight = (inp, answer) => /^\d+$/.test(typed(inp)) && Number(typed(inp)) === answer;
const topicOfGen = (g) => lesson().topics.find((t) => t.gens.includes(g));
const ear = (text) => canSpeak && h("button", { type: "button", class: "ear small", "aria-label": "Read it to me", onclick: () => say(text) }, "🔊");

// Draw a question's answer area. Returns { el, read(), mark(), lock() }.
// In sheet mode, choice buttons only select; otherwise tapping a choice answers.
function fieldsFor(q, { sheet = false, onChoice } = {}) {
  const inputs = [];
  let chosen = null;
  const numField = (f) => { const inp = numIn(f.label); inputs.push({ f, inp }); return inp; };
  let el;
  if (q.grid) {
    el = h("div", { class: "fact-grid" }, q.fields.map((f) => h("label", { class: "fact" }, h("span", {}, f.before.replace("−", " − ").replace(/\s+/g, " ")), numField(f))));
  } else if (q.lead) {
    el = h("div", { class: "seq" }, q.lead.map((v) => h("span", { class: "given" }, fmt(v))), q.fields.map((f) => numField(f)));
  } else if (q.fields[0].kind === "choice") {
    const f = q.fields[0];
    el = h("div", { class: `choices${f.wide ? " cmp-choices" : ""}`, role: "group", "aria-label": "Answer choices" }, f.options.map((o) => {
      const b = h("button", { type: "button", class: "choice", "aria-label": o.say || null, "aria-pressed": sheet ? "false" : null, onclick: () => {
        if (sheet) { chosen = o; el.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); }
        else onChoice?.(o, b);
      } }, o.label);
      o.btn = b; return b;
    }));
  } else {
    el = h("div", { class: "num-row" }, q.fields.map((f) => [f.before && h("span", { class: "op" }, f.before), numField(f), f.after && h("span", { class: "unit" }, f.after)]));
  }
  return {
    el, inputs,
    first: () => inputs[0]?.inp || el.querySelector("button"),
    // returns { ok, empty, trap }
    read() {
      if (q.fields[0].kind === "choice") {
        if (!chosen) return { empty: true };
        return { ok: !!chosen.ok, trap: q.fields[0].traps?.[chosen.label] };
      }
      let ok = true, empty = false, trap = null;
      for (const { f, inp } of inputs) {
        const v = typed(inp);
        if (!v) { empty = true; ok = false; continue; }
        const good = isRight(inp, f.answer);
        if (!good) { ok = false; trap ||= f.traps[Number(v)]; }
      }
      return { ok, empty, trap };
    },
    mark(showRight) {
      for (const { f, inp } of inputs) {
        const good = isRight(inp, f.answer);
        inp.classList.toggle("is-ok", good); inp.classList.toggle("is-bad", !good);
        inp.setAttribute("aria-invalid", String(!good));
        if (showRight && !good) { inp.value = fmt(f.answer); inp.classList.replace("is-bad", "is-shown"); inp.removeAttribute("aria-invalid"); }
      }
      if (q.fields[0].kind === "choice" && showRight) q.fields[0].options.forEach((o) => o.btn.classList.toggle("right", !!o.ok));
    },
    lock() { inputs.forEach(({ inp }) => (inp.readOnly = true)); el.querySelectorAll("button").forEach((b) => (b.disabled = true)); },
  };
}

export function visualsFor(q) {
  const v = [];
  if (q.blocks) v.push(h("div", { class: "pic", html: blocksFor(q.blocks) }));
  if (q.line) v.push(h("div", { class: "pic scroll", html: hopsSvg(q.line.start, q.line.step, q.line.count) }));
  if (q.column) v.push(h("div", { class: "pic", html: columnHtml(q.column) }));
  return v;
}
const stepsList = (q) => {
  const k = q.steps.indexOf("Another way:"), main = k < 0 ? q.steps : q.steps.slice(0, k), alt = k < 0 ? [] : q.steps.slice(k + 1);
  const ol = (list) => h("ol", { class: "steps" }, list.map((s) => h("li", { html: String(s) })));
  return h("div", { class: "how" }, ol(main), visualsFor(q), alt.length > 0 && [h("p", { class: "alt" }, "Another way:"), ol(alt)]);
};

// ---------- practice: one problem at a time ----------
export function practice({ gens, topic }) {
  const root = h("div", { class: "activity" }), { G } = lesson();
  const rng = makeRng(newSeed());
  let streak = 0;
  const load = (focus) => {
    const g = rng.pick(gens), q = G[g](makeRng(newSeed()));
    let misses = 0, done = false;
    const status = h("div", { class: "status", role: "status" });
    const how = h("div");
    const finish = (ok) => {
      done = true; f.lock(); f.mark(!ok);
      const first = ok && misses === 0;
      store.record(topic || topicOfGen(g).id, first);
      streak = first ? streak + 1 : 0;
      if (first) starToast();
      status.className = ok ? "status good" : "status learn";
      status.replaceChildren(h("b", {}, ok ? (first ? (streak >= 3 ? `Yes! ${streak} in a row! 🔥` : "Yes! ⭐") : "You got it!") : "Let's see how it works."));
      how.replaceChildren(ok && first ? h("details", {}, h("summary", {}, "See how"), stepsList(q)) : stepsList(q));
      actions.replaceChildren(h("button", { type: "button", class: "primary", onclick: () => load(true) }, "Next problem →"));
      actions.firstChild.focus({ preventScroll: true });
    };
    const attempt = (res) => {
      if (done) return;
      if (res.empty) { status.className = "status hint"; status.textContent = q.fields[0].kind === "choice" ? "Pick an answer." : "Fill in every box."; return; }
      if (res.ok) return finish(true);
      misses++;
      f.mark(false);
      if (misses >= 2) return finish(false);
      status.className = "status bad";
      status.replaceChildren(h("b", {}, "Not yet. "), res.trap || q.hint, " Try again.");
      hintBtn.hidden = true;
    };
    const f = fieldsFor(q, { onChoice: (o, b) => { b.classList.add(o.ok ? "right" : "wrong"); if (!o.ok) b.disabled = true; attempt({ ok: !!o.ok, trap: q.fields[0].traps?.[o.label] }); } });
    const hintBtn = h("button", { type: "button", class: "quiet", onclick: () => { status.className = "status hint"; status.replaceChildren(h("b", {}, "Hint: "), q.hint); if (q.blocks) status.append(h("div", { class: "pic", html: blocksFor(q.blocks) })); hintBtn.hidden = true; } }, "💡 Hint");
    const actions = h("div", { class: "actions" }, q.fields[0].kind !== "choice" && h("button", { type: "submit", class: "primary" }, "Check"), hintBtn);
    const form = h("form", { class: "card problem", novalidate: true, onsubmit: (e) => { e.preventDefault(); attempt(f.read()); } },
      h("div", { class: "prompt-row" }, h("div", { class: "prompt", html: q.prompt }), ear(q.speak)), f.el, status, actions, how);
    root.replaceChildren(form);
    if (focus) { f.first()?.focus({ preventScroll: true }); form.scrollIntoView({ block: "nearest" }); }
  };
  load(false);
  return root;
}

// ---------- the weekly review sheet ----------
export function reviewSheet(slots) {
  const root = h("div", { class: "sheet-wrap" }), { G } = lesson();
  const build = () => {
    const rng = makeRng(newSeed());
    const items = slots.map((slot) => { const g = rng.pick(slot.split("|")); return { g, q: G[g](makeRng(newSeed())) }; });
    const boxes = items.map(({ q }, k) => {
      const f = fieldsFor(q, { sheet: true });
      const mark = h("span", { class: "box-mark", "aria-live": "polite" });
      const more = h("div");
      const box = h("section", { class: "box", "aria-labelledby": `b${k}` }, h("div", { class: "box-head" }, h("h3", { id: `b${k}` }, `${k + 1}.`), mark, ear(q.speak)), h("div", { class: "prompt", html: q.prompt }), f.el, more);
      return { q, f, box, mark, more };
    });
    const status = h("div", { class: "status", role: "status" });
    const checkBtn = h("button", { type: "submit", class: "primary" }, "Check my sheet");
    const form = h("form", { novalidate: true, onsubmit: (e) => {
      e.preventDefault();
      const res = boxes.map((b) => b.f.read());
      const blanks = res.filter((r) => r.empty).length;
      if (blanks && !form.dataset.warned) { form.dataset.warned = "1"; status.className = "status hint"; status.textContent = `${blanks} box${blanks > 1 ? "es are" : " is"} not finished. Finish them, or press Check again to check anyway.`; return; }
      let right = 0;
      boxes.forEach((b, k) => {
        const ok = res[k].ok; if (ok) right++;
        store.record(topicOfGen(items[k].g).id, ok);
        b.f.mark(false); b.f.lock();
        b.box.classList.add(ok ? "is-ok" : "is-bad");
        b.mark.textContent = ok ? "✓" : "✗"; b.mark.setAttribute("aria-label", ok ? "right" : "needs fixing");
        if (!ok) b.more.replaceChildren(h("details", {}, h("summary", {}, "Show me how"), res[k].trap ? h("p", { class: "tip" }, res[k].trap) : "", stepsList(b.q)));
      });
      if (right) store.star(right);
      status.className = right === boxes.length ? "status good" : "status learn";
      status.replaceChildren(h("b", {}, `${right} of ${boxes.length} boxes right.${right ? ` ⭐ +${right}` : ""}`), right < boxes.length ? " Open “Show me how” in the boxes with ✗." : " Perfect sheet!");
      checkBtn.replaceWith(h("button", { type: "button", class: "primary", onclick: build }, "New sheet"));
      status.scrollIntoView({ block: "nearest" });
    } }, h("div", { class: "sheet" }, boxes.map((b) => b.box)), status, h("div", { class: "actions" }, checkBtn));
    root.replaceChildren(form);
  };
  build();
  return root;
}

// ---------- fact sprint ----------
export function sprint() {
  const root = h("div", { class: "activity" }), { makeFact } = lesson();
  const N = 10;
  const intro = () => {
    const best = store.best;
    root.replaceChildren(h("div", { class: "card" }, h("p", { class: "ask" }, `${N} quick facts. Answer each one to go on.`),
      best && h("p", {}, `Your best time: ${best} seconds.`),
      h("div", { class: "actions" }, h("button", { type: "button", class: "primary", onclick: run }, "Go! ⚡"))));
    root.querySelector(".primary").focus();
  };
  const run = () => {
    const r = makeRng(newSeed());
    const facts = Array.from({ length: N }, (_, k) => makeFact(r, k % 2 ? "−" : "+"));
    const t0 = performance.now(), redo = [];
    let i = 0;
    const clock = h("span", { class: "clock", "aria-hidden": "true" }, "0s");
    const timer = setInterval(() => { if (!root.isConnected) return clearInterval(timer); clock.textContent = `${Math.floor((performance.now() - t0) / 1000)}s`; }, 250);
    const big = h("p", { class: "sprint-fact", "aria-live": "polite" });
    const inp = numIn("Answer");
    const bar = h("progress", { max: N, value: 0 });
    const form = h("form", { class: "sprint-form", onsubmit: (e) => {
      e.preventDefault();
      const f = facts[i];
      if (!typed(inp)) return;
      if (!isRight(inp, f.ans)) { if (!redo.includes(f)) redo.push(f); inp.classList.add("is-bad"); inp.select(); return; }
      inp.classList.remove("is-bad"); inp.value = ""; i++; bar.value = i;
      if (i < N) show(); else end();
    } }, big, inp, h("button", { type: "submit", class: "primary" }, "Enter"));
    const show = () => { const f = facts[i]; big.textContent = `${f.a} ${f.op} ${f.b} =`; inp.focus(); };
    const end = () => {
      clearInterval(timer);
      const secs = Math.round((performance.now() - t0) / 1000);
      const best = store.best, record = !best || secs < best;
      if (record) store.best = secs;
      store.record("facts", redo.length === 0);
      store.star(redo.length === 0 ? 3 : 1);
      root.replaceChildren(h("div", { class: "card done" }, h("p", { class: "big" }, record ? `🏆 New best: ${secs} second${secs === 1 ? "" : "s"}!` : `${secs} second${secs === 1 ? "" : "s"}`),
        redo.length ? h("div", {}, h("p", {}, "These took a second try. Practice them:"), h("ul", { class: "result-list", role: "list" }, redo.map((f) => h("li", {}, `${f.a} ${f.op} ${f.b} = ${f.ans}`))))
          : h("p", {}, "Every fact right on the first try! ⭐⭐⭐"),
        h("div", { class: "actions" }, h("button", { type: "button", class: "primary", onclick: run }, "Go again"))));
      root.querySelector(".primary").focus();
    };
    root.replaceChildren(h("div", { class: "card" }, h("div", { class: "row spread" }, bar, clock), form));
    show();
  };
  intro();
  return root;
}
export { uid };

// Pages and routing.
import { h, store, say, canSpeak, hush, makeRng, newSeed, KIDS, readKid } from "./dom.js";
import { LEVELS, lesson, lists } from "./levels.js";
import { dictation, pickGame, sortGame, buildGame, sentenceGame, weeklyTest, markedHtml, starToast } from "./spelling.js";
import { REVIEW } from "./mathgen.js";
import { practice, reviewSheet, sprint } from "./mathui.js";
import { TOOLS } from "./widgets.js";

const app = document.getElementById("app");
const title = (text, sub) => [h("h1", { id: "main-title", tabindex: "-1" }, text), sub && h("p", { class: "lede" }, sub)];
const crumb = (href, label) => h("p", { class: "crumb" }, h("a", { href }, "← ", label));
const card = (href, icon, head, text, extra) => h("a", { class: "tile-link", href }, h("span", { class: "icon", "aria-hidden": "true" }, icon), h("span", {}, h("b", {}, head), text && h("small", {}, text)), extra);
const STATUS = { new: "", started: "🌱", mastered: "⭐" };
const badge = (id) => { const s = store.status(id); return s === "new" ? null : h("span", { class: `badge ${s}`, title: s === "mastered" ? "Mastered" : "Started" }, STATUS[s], h("span", { class: "sr" }, s === "mastered" ? " mastered" : " started")); };
const shuffled = (arr, n) => makeRng(newSeed()).shuffle(arr).slice(0, n);
const trickyItems = () => {
  const all = Object.values(LEVELS).flatMap((L) => [...lists(L), ...L.patterns]).flatMap((s) => s.words);
  return Object.entries(store.s.tricky).map(([w, t]) => all.find((x) => x.word === w) || { word: w, marked: w, sentence: t.sentence });
};

// ---------- who is practicing ----------
let notice = ""; // a short message shown once, on the next page
function go(hash, message) {
  notice = message || "";
  if (location.hash === hash || (hash === "#/" && !location.hash)) render(true); else location.hash = hash;
}
function pick(id) { store.choose(id); go("#/"); }
function whoPage() {
  const old = store.unclaimed;
  const give = (id) => { store.claim(id); if (id) pick(id); else render(true); };
  return [h("div", { class: "who" }, ...title("Who is practicing today?", "Tap your name and start. Your stars and progress save by themselves."),
    h("div", { class: "who-grid" }, KIDS.map((k) => {
      const s = readKid(k.id);
      return h("button", { type: "button", class: "who-card", onclick: () => pick(k.id) }, h("span", { class: "face", "aria-hidden": "true" }, k.icon), h("b", {}, k.name), h("small", {}, `⭐ ${s.stars} · Level ${s.level}`));
    })),
    old && h("div", { class: "card" }, h("p", {}, h("b", {}, `There are ⭐ ${old.stars || 0} stars on this device from before there were names. `), "Whose are they?"),
      h("div", { class: "actions" }, KIDS.map((k) => h("button", { type: "button", class: "quiet", onclick: () => give(k.id) }, `${k.name}'s`)), h("button", { type: "button", class: "quiet", onclick: () => give(null) }, "Nobody's, erase them"))))];
}

// ---------- level and starting over ----------
function setLevel(n) {
  store.setLevel(n);
  notice = n === 2 ? "🚀 New harder problems are ready! Your Level 1 progress is saved." : "Back to Level 1. Your Level 2 progress is saved.";
  render(true);
}
function levelBar() {
  const two = store.level === 2;
  return h("div", { class: `level-bar${two ? " two" : ""}` }, h("p", {}, h("b", {}, two ? "🚀 Level 2:" : "🌱 Level 1:"), two ? " harder problems" : " regular problems"),
    two ? h("button", { type: "button", class: "quiet small", onclick: () => setLevel(1) }, "Go back to Level 1")
      : h("button", { type: "button", class: "primary small", onclick: () => setLevel(2) }, "🚀 Make harder problems"));
}
const clearButton = () => h("button", { type: "button", class: "quiet small danger", onclick: askClear }, "🗑️ Clear my history and start over");
function askClear() {
  const { name } = store.kid, others = KIDS.filter((k) => k !== store.kid).map((k) => k.name).join(" and ");
  const box = h("dialog", { class: "ask-box", "aria-labelledby": "clear-title" },
    h("h1", { id: "clear-title" }, `Clear ${name}'s history?`),
    h("p", {}, `This erases ${name}'s ⭐ ${store.s.stars} stars, finished topics, tricky words, and best times at both levels. It can't be undone.`),
    h("p", {}, `${name} stays at Level ${store.level} and can do everything again. ${others}'s progress is not changed.`),
    h("form", { method: "dialog", class: "actions" }, h("button", { value: "keep", class: "primary", autofocus: true }, "Cancel"), h("button", { value: "clear", class: "quiet danger" }, "Clear and start over")));
  box.addEventListener("close", () => {
    const yes = box.returnValue === "clear";
    box.remove();
    if (yes) { store.reset(); go("#/", "All cleared. You have a fresh start!"); }
  });
  document.body.append(box);
  box.showModal();
}

// ---------- my progress ----------
function progressPage() {
  const dots = (last) => h("span", { class: "dots5", role: "img", "aria-label": `Last ${last.length}: ${last.filter(Boolean).length} right` }, last.map((x) => h("i", { class: x ? "y" : "n" }, x ? "✓" : "✗")));
  const block = (L) => {
    const done = store.s.topics[L.level], best = store.s.sprint[L.level];
    const names = [...L.topics.map((t) => [t.id, `Math: ${t.title}`]), ...lists(L).map((x) => [x.id, x.title]), ...L.patterns.map((p) => [p.id, `Pattern: ${p.title}`]), ...L.patterns.map((p) => [`test-${p.id}`, `Spelling test: ${p.title}`]), ["sentences", "Sentence dictation"], ["tricky", "Tricky words"], ...L.passages.map((p) => [`read-${p.id}`, `Reading: ${p.title}`])].filter(([id]) => done[id]);
    return [h("h2", {}, `Level ${L.level}`), best ? h("p", { class: "soft" }, `⚡ Best fact sprint: ${best} second${best === 1 ? "" : "s"}`) : "",
      names.length ? h("div", { class: "table-wrap" }, h("table", { class: "progress" }, h("thead", {}, h("tr", {}, ["Practice", "Times", "Last 5", ""].map((x) => h("th", { scope: "col" }, x || h("span", { class: "sr" }, "Status"))))),
        h("tbody", {}, names.map(([id, label]) => h("tr", {}, h("th", { scope: "row" }, label), h("td", {}, done[id].tries), h("td", {}, dots(done[id].last)), h("td", {}, store.status(id, L.level) === "mastered" ? ["⭐", h("span", { class: "word" }, " Mastered")] : ["🌱", h("span", { class: "word" }, " Started")]))))))
        : h("p", { class: "soft" }, "Nothing here yet.")];
  };
  const tricky = Object.keys(store.s.tricky);
  return [...title(`${store.kid.icon} ${store.kid.name}'s progress`, `⭐ ${store.s.stars} star${store.s.stars === 1 ? "" : "s"} so far. 4 right out of the last 5 earns a ⭐ Mastered.`),
    Object.values(LEVELS).map(block),
    h("h2", {}, "Tricky words"), tricky.length ? h("p", {}, tricky.join(", "), ". ", h("a", { href: "#/spell/tricky" }, "Practice them")) : h("p", { class: "soft" }, "None right now."),
    h("h2", {}, "Start over"), h("div", { class: "row" }, clearButton())];
}

// ---------- home ----------
function home() {
  const tricky = Object.keys(store.s.tricky).length;
  const { patterns, topics } = lesson();
  const nextPattern = patterns.find((p) => store.status(p.id) !== "mastered") || patterns[0];
  const nextTopic = topics.find((t) => store.status(t.id) !== "mastered") || topics[0];
  return [
    h("div", { class: "hero" }, ...title(`Hi, ${store.kid.name}! ${store.kid.icon}`, "Practice your spelling words and math. Every right answer earns a star.")),
    h("section", { class: "today" }, h("h2", {}, "Today's plan (about 15 minutes)"),
      h("ol", { class: "plan", role: "list" },
        h("li", {}, card(tricky ? "#/spell/tricky" : `#/spell/pattern/${nextPattern.id}/listen`, "✏️", tricky ? `Tricky words (${tricky})` : nextPattern.title, tricky ? "Fix the words you missed before." : "Listen and spell.")),
        h("li", {}, card("#/math/sprint", "⚡", "Fact sprint", "10 quick add and subtract facts.")),
        h("li", {}, card(`#/math/${nextTopic.id}`, nextTopic.icon, nextTopic.title, "A few problems.")))),
    h("section", {}, h("h2", {}, "Pick something"),
      h("div", { class: "tiles-grid" },
        card("#/spell", "🔤", "Spelling", "Heart words, sound patterns, sentences, and tests."),
        card("#/math", "🔢", "Math", "Place value, counting, comparing, facts, adding, and subtracting."),
        card("#/review", "🗓️", "Daily math review", "A whole review sheet, like at school."),
        card("#/read", "📚", "Read and find facts", "Short stories about space."))),
    h("section", {}, h("h2", {}, "My progress"), h("div", { class: "row" }, h("a", { class: "quiet small", href: "#/me" }, "📈 See my progress"), clearButton())),
  ];
}

// ---------- spelling ----------
function spellHub() {
  const { patterns } = lesson();
  const tricky = Object.keys(store.s.tricky).length;
  return [
    ...title("Spelling", "Heart words have a tricky part to learn by heart. Sound patterns follow a rule."),
    tricky ? h("p", { class: "callout" }, h("a", { href: "#/spell/tricky" }, `✏️ You have ${tricky} tricky word${tricky > 1 ? "s" : ""} to fix`)) : "",
    h("h2", {}, "♥ Heart words"),
    h("div", { class: "tiles-grid" }, lists().map((s) => card(`#/spell/list/${s.id}`, s.id === "numbers" ? "🔢" : s.id === "test" ? "📝" : "♥", s.title.replace("Heart words: ", ""), `${s.words.length} words`, badge(s.id)))),
    h("h2", {}, "🔊 Sound patterns"),
    h("div", { class: "tiles-grid" }, patterns.map((p) => card(`#/spell/pattern/${p.id}`, "🔤", p.title, p.short, badge(p.id)))),
    h("h2", {}, "More"),
    h("div", { class: "tiles-grid" },
      card("#/spell/sentences", "✍️", "Sentence dictation", "Listen and write a whole sentence."),
      card("#/spell/test", "📝", "Spelling test", "Words and a sentence, like the test at school."),
      card("#/spell/tricky", "🎯", "Tricky words", tricky ? `${tricky} to fix` : "Nothing to fix yet.")),
  ];
}

function listPage(id, mode) {
  const set = lists().find((x) => x.id === id);
  if (!set) return notFound();
  const back = `#/spell/list/${id}`;
  if (mode === "learn") return [crumb(back, set.title), ...title(`Learn: ${set.title}`), dictation({ items: shuffled(set.words, 8), mode: "learn", topic: id, back })];
  if (mode === "listen") return [crumb(back, set.title), ...title(`Spelling quiz: ${set.title}`), dictation({ items: shuffled(set.words, 10), mode: "listen", topic: id, back })];
  if (mode === "pick") return [crumb(back, set.title), ...title(`Pick the spelling: ${set.title}`), pickGame({ items: set.words, topic: id, back, kind: "heart" })];
  return [
    crumb("#/spell", "Spelling"), ...title(set.title, set.id === "numbers" ? "Number words help you write numbers in word form, like seven hundred eighty-six." : "The highlighted ♥ part doesn't follow the usual rule. Learn it by heart."),
    h("div", { class: "modes" },
      card(`${back}/learn`, "👀", "Look, cover, write", "See the word, then write it from memory."),
      card(`${back}/listen`, "🔊", "Spelling quiz", "Hear 10 words and spell them."),
      card(`${back}/pick`, "✅", "Pick the spelling", "Choose the right one.")),
    h("h2", {}, "All the words"),
    h("ul", { class: "word-wall", role: "list" }, set.words.map((w) => h("li", {}, h("button", { type: "button", class: "wall-word", onclick: () => say(w.word, w.sentence), "aria-label": `${w.word}${canSpeak ? ", hear it" : ""}`, html: markedHtml(w.marked, "heart") })))),
    canSpeak && h("p", { class: "soft" }, "Tap a word to hear it."),
  ];
}

function patternPage(id, mode) {
  const p = lesson().patterns.find((x) => x.id === id);
  if (!p) return notFound();
  const back = `#/spell/pattern/${id}`;
  const head = (name) => [crumb(back, p.title), ...title(name)];
  if (mode === "listen") return [...head("Listen and spell"), dictation({ items: shuffled(p.words, 10), topic: id, kind: "pat", back })];
  if (mode === "pick") return [...head("Pick the right spelling"), pickGame({ items: p.words, topic: id, back })];
  if (mode === "sort") return [...head("Sort the words"), sortGame({ pattern: p, topic: id, back })];
  if (mode === "build") return [...head("Build the word"), buildGame({ pattern: p, topic: id, back })];
  if (mode === "sentences") return [...head("Sentence dictation"), sentenceGame({ sentences: p.sentences, topic: id, back })];
  if (mode === "test") return [...head("Spelling test"), weeklyTest({ pattern: p, hearts: lesson().hearts.flatMap((s) => s.words), back })];
  return [
    crumb("#/spell", "Spelling"), ...title(p.title),
    h("div", { class: "rule-card" }, h("p", { html: p.rule }), h("p", { class: "examples" }, p.examples.map((e) => h("button", { type: "button", class: "wall-word", onclick: () => say(e.replace(/[[\]·]/g, "")), html: markedHtml(e, "pat") })))),
    h("div", { class: "modes" },
      card(`${back}/listen`, "🔊", "Listen and spell", "Hear a word, spell it."),
      card(`${back}/pick`, "✅", "Pick the spelling", "Which one is right?"),
      card(`${back}/sort`, "🗂️", "Sort", p.sort.ask),
      p.id === "syllables" && card(`${back}/build`, "🧩", "Build the word", "Tap the parts in order."),
      card(`${back}/sentences`, "✍️", "Sentences", "Write a whole sentence."),
      card(`${back}/test`, "📝", "Spelling test", "3 pattern words, 3 heart words, 1 sentence.")),
    h("h2", {}, "Words with this pattern"),
    h("ul", { class: "word-wall", role: "list" }, p.words.map((w) => h("li", {}, h("button", { type: "button", class: "wall-word", onclick: () => say(w.word, w.sentence), html: markedHtml(w.marked, "pat") })))),
  ];
}

function sentencesPage() {
  const { patterns, mixed } = lesson(), all = [...new Set([...patterns.flatMap((p) => p.sentences), ...mixed])];
  return [crumb("#/spell", "Spelling"), ...title("Sentence dictation", "Listen to a sentence, then write the whole thing. Each word gets a check mark."), sentenceGame({ sentences: all, topic: "sentences", back: "#/spell" })];
}
function testPage() {
  return [crumb("#/spell", "Spelling"), ...title("Spelling test", "Pick a sound pattern for your test."),
    h("div", { class: "tiles-grid" }, lesson().patterns.map((p) => card(`#/spell/pattern/${p.id}/test`, "📝", p.title, p.short, badge(`test-${p.id}`))))];
}
function trickyPage() {
  const items = trickyItems();
  if (!items.length) return [crumb("#/spell", "Spelling"), ...title("Tricky words"), h("div", { class: "card" }, h("p", {}, "No tricky words right now. 🎉 When you miss a word, it shows up here until you spell it right twice."), h("p", {}, h("a", { href: "#/spell" }, "Go practice spelling")))];
  return [crumb("#/spell", "Spelling"), ...title("Tricky words", `${items.length} word${items.length > 1 ? "s" : ""} to fix. Spell each one right twice to clear it.`),
    dictation({ items: shuffled(items, 10), mode: "learn", topic: "tricky", back: "#/spell" })];
}

// ---------- math ----------
function mathHub() {
  return [
    ...title("Math", "Pick a topic. Each one has a short lesson, a hands-on tool, and practice problems."),
    h("div", { class: "tiles-grid" },
      card("#/review", "🗓️", "Daily math review", "One of everything, like the sheet at school."),
      card("#/math/sprint", "⚡", "Fact sprint", store.best ? `Best time: ${store.best}s` : "10 quick facts. How fast can you go?")),
    h("h2", {}, "Topics"),
    h("div", { class: "tiles-grid" }, lesson().topics.map((t) => card(`#/math/${t.id}`, t.icon, t.title, "", badge(t.id)))),
  ];
}
function topicPage(id) {
  const t = lesson().topics.find((x) => x.id === id);
  if (!t) return notFound();
  return [crumb("#/math", "Math"), ...title(`${t.icon} ${t.title}`), h("div", { class: "rule-card", html: t.teach }),
    t.widget && TOOLS[t.widget] ? TOOLS[t.widget]() : "",
    h("h2", {}, "Practice"), practice({ gens: t.gens, topic: t.id })];
}
function reviewPage() {
  const day = new Date().toLocaleDateString("en-US", { weekday: "long" });
  return [crumb("#/math", "Math"), ...title(`Daily math review: ${day}`, "Do every box, then check the whole sheet. Tap 🔊 to hear a box read aloud."), reviewSheet(REVIEW)];
}

// ---------- reading ----------
function readHub() {
  return [...title("Read and find facts", "Read a short story about space. Then answer questions. Look back in the story to find each answer."),
    h("div", { class: "tiles-grid" }, lesson().passages.map((p) => card(`#/read/${p.id}`, p.icon, p.title, `${p.questions.length} questions`, badge(`read-${p.id}`))))];
}
function readPage(id) {
  const p = lesson().passages.find((x) => x.id === id);
  if (!p) return notFound();
  const spans = p.text.map((s, k) => h("span", { class: "sent", "data-k": k }, s, " "));
  const story = h("div", { class: "story-box" }, h("p", {}, spans));
  const clear = () => spans.forEach((s) => s.classList.remove("found"));
  const qbox = h("div", { class: "activity" });
  let i = 0, right = 0;
  const next = () => {
    clear();
    if (i >= p.questions.length) {
      store.record(`read-${p.id}`, right === p.questions.length);
      qbox.replaceChildren(h("div", { class: "card done" }, h("p", { class: "big" }, right === p.questions.length ? "🌟 You found every fact!" : `You got ${right} of ${p.questions.length} on the first try.`),
        h("div", { class: "actions" }, h("a", { class: "primary", href: "#/read" }, "Pick another story"))));
      return;
    }
    const q = p.questions[i++];
    let miss = false;
    const status = h("div", { class: "status", role: "status" });
    const show = () => { clear(); spans[q.from].classList.add("found"); spans[q.from].scrollIntoView({ block: "nearest" }); };
    const opts = makeRng(newSeed()).shuffle(q.options).map((o) => h("button", { type: "button", class: "choice", onclick: (e) => {
      if (o.ok) {
        opts.forEach((b) => (b.disabled = true)); e.currentTarget.classList.add("right");
        if (!miss) { right++; starToast(); }
        show();
        status.className = "status good"; status.replaceChildren(h("b", {}, "Yes! "), "The highlighted sentence tells you.");
        const nx = h("button", { type: "button", class: "primary", onclick: next }, i < p.questions.length ? "Next question →" : "Finish");
        status.append(h("div", { class: "actions" }, nx)); nx.focus({ preventScroll: true });
      } else {
        miss = true; e.currentTarget.disabled = true; e.currentTarget.classList.add("wrong");
        show();
        status.className = "status bad"; status.replaceChildren(h("b", {}, "Look back. "), "Read the highlighted sentence again, then try another answer.");
      }
    } }, o.label));
    qbox.replaceChildren(h("div", { class: "card" }, h("p", { class: "count" }, `Question ${i} of ${p.questions.length}`),
      h("div", { class: "prompt-row" }, h("p", { class: "ask" }, q.ask), canSpeak && h("button", { type: "button", class: "ear small", "aria-label": "Read the question", onclick: () => say(q.ask, ...q.options.map((o) => o.label)) }, "🔊")),
      h("div", { class: "choices stack" }, opts), h("div", { class: "row" }, h("button", { type: "button", class: "quiet small", onclick: show }, "🔎 Where does it say?")), status));
  };
  next();
  return [crumb("#/read", "Read and find facts"), ...title(`${p.icon} ${p.title}`),
    canSpeak && h("div", { class: "row" }, h("button", { type: "button", class: "ear", onclick: () => say(p.text) }, "🔊 Read it to me"), h("button", { type: "button", class: "quiet small", onclick: hush }, "Stop")),
    story, qbox];
}

// ---------- grown-ups ----------
function grownups() {
  return [...title("For grown-ups", "How this site works and how to use it."),
    h("div", { class: "prose" },
      h("h2", {}, "What's here"),
      h("ul", {},
        h("li", {}, h("b", {}, "Spelling: "), "the 2nd grade UFLI heart word lists for all four quarters, number words, and seven sound patterns (ai/ay, silent e, short i vs. short e, -ed endings, Bossy R, two-part words, and ck/ng/nk). Each pattern has listen-and-spell, pick-the-spelling, sorting, sentence dictation, and a test set up like the weekly school test: 3 pattern words, 3 heart words, and 1 sentence."),
        h("li", {}, h("b", {}, "Math: "), "place value to 999 (including “how many tens in 160?” and regrouped forms like 11 ones, 7 tens, 1 hundred), skip counting by 1s, 2s, 5s, 10s, 25s, and 100s across hundreds, comparing with <, >, and =, facts within 20, two-digit adding and subtracting with regrouping, and one- and two-step word problems. The daily review mirrors the weekly school review sheet."),
        h("li", {}, h("b", {}, "Level 2: "), "a harder partner for every list, topic, and story: longer words with the same patterns, 4-digit place value, three-digit adding and subtracting, equal groups, two-step stories, and longer passages. “Make harder problems” switches a child to Level 2, and “Go back to Level 1” switches back. Each level keeps its own progress."),
        h("li", {}, h("b", {}, "Reading: "), "short space passages with find-the-fact questions that point back to the sentence with the answer.")),
      h("h2", {}, "How it helps"),
      h("ul", {},
        h("li", {}, "Words are read aloud by the device's built-in voice. Without a voice, a 👀 Peek button shows the word briefly instead."),
        h("li", {}, "A missed word gets specific feedback (for example, “Bossy R needs a vowel in front of it”). Your child then copies the word and writes it again from memory, and it stays on the Tricky words list until it's spelled right twice."),
        h("li", {}, "Common math mistakes get their own note, such as flipping the digits in subtraction instead of trading a ten, or writing 6 for the number of tens in 160."),
        h("li", {}, "About 15 minutes a day works well: the home page suggests a plan.")),
      h("h2", {}, "Privacy"),
      h("p", {}, "There are no passwords and no tracking. Each child taps a name, and stars and progress save automatically after every answer, with no save button. A spelling test or review sheet counts once it is finished and checked. Everything is saved only in this browser on this device. They don't move to another tablet or computer, and clearing the browser's website data erases them. Anyone using this device can open either name."),
      h("p", {}, "Spell-check and autocorrect are turned off in the answer boxes so the device doesn't fix the spelling."),
      h("p", {}, "To start over, tap “Clear my history and start over” on a child's home page. It clears only that child.")),
  ];
}
function notFound() { return [...title("Page not found"), h("p", {}, h("a", { href: "#/" }, "Go home"))]; }

// ---------- router ----------
const NAV = { "": "home", spell: "spell", math: "math", review: "math", read: "read", grownups: "grownups", me: "me" };
function route() {
  const [a = "", b, c, d] = location.hash.replace(/^#\/?/, "").split("/");
  if (a === "grownups") return grownups();
  if (!store.kid) return whoPage();
  if (a === "me") return progressPage();
  if (a === "spell") {
    if (!b) return spellHub();
    if (b === "list") return listPage(c, d);
    if (b === "pattern") return patternPage(c, d);
    if (b === "sentences") return sentencesPage();
    if (b === "test") return testPage();
    if (b === "tricky") return trickyPage();
  }
  if (a === "math") return !b ? mathHub() : b === "sprint" ? [crumb("#/math", "Math"), ...title("⚡ Fact sprint"), sprint()] : topicPage(b);
  if (a === "review") return reviewPage();
  if (a === "read") return b ? readPage(b) : readHub();
  if (a === "") return home();
  return notFound();
}
function render(moveFocus) {
  hush();
  document.querySelector("dialog[open]")?.remove();
  const top = location.hash.replace(/^#\/?/, "").split("/")[0];
  const bars = store.kid && top !== "grownups" && top !== "me" ? levelBar() : "";
  app.replaceChildren(...[bars, notice && h("p", { class: "callout", role: "status" }, notice), ...route()].flat(Infinity).filter(Boolean));
  notice = "";
  document.querySelectorAll("[data-nav]").forEach((a) => a.toggleAttribute("aria-current", a.dataset.nav === (NAV[top] || "")));
  if (moveFocus) { window.scrollTo(0, 0); document.getElementById("main-title")?.focus({ preventScroll: true }); }
  const h1 = document.getElementById("main-title");
  document.title = h1 && location.hash.length > 2 ? `${h1.textContent} · Star Practice` : "Star Practice: 2nd Grade Spelling and Math";
}
const stars = document.getElementById("stars");
const who = document.getElementById("who");
const showStars = () => {
  document.body.classList.toggle("no-kid", !store.kid);
  stars.textContent = store.s.stars;
  who.textContent = store.kid ? `${store.kid.icon} ${store.kid.name}` : "";
};
document.getElementById("switch").addEventListener("click", () => pick(null));
document.addEventListener("progress", showStars);
window.addEventListener("hashchange", () => { if (location.hash !== "#main-title") render(true); });
document.querySelector(".skip").addEventListener("click", (e) => { e.preventDefault(); document.getElementById("main-title")?.focus(); });
showStars();
render(false);

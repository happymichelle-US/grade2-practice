// Spelling checks. Pure functions, so tests can run them in Node.

const PROPER = /^(Monday|Tuesday|Wednesday|Thursday|Saturday|January|February|August|September|Earth)$/;
export const norm = (s) => s.trim().replace(/[’‘]/g, "'").replace(/\s+/g, " ");

// Compare one word. Returns { ok, caseNote, msg }.
export function checkWord(typed, target, tips = {}) {
  const t = norm(typed);
  if (!t) return { ok: false, empty: true, msg: "Type the word first." };
  if (t === target) return { ok: true };
  if (t.toLowerCase() === target.toLowerCase()) {
    if (PROPER.test(target)) return { ok: true, caseNote: `${target} starts with a capital letter.` };
    return { ok: true };
  }
  return { ok: false, msg: diagnose(t.toLowerCase(), target.toLowerCase(), tips) };
}

// The word before -ed was added: stopped -> stop, hoped -> hope, carried -> carry.
const DROPPED_E = /^(hop|smil|bak|clos|shar)ed$/;
const DOUBLED = /([bdgmnprt])\1ed$/; // not ll or ss: filled and dressed keep both letters
export function baseOf(w) {
  if (/[^aeiou]ied$/.test(w)) return w.slice(0, -3) + "y";
  if (DROPPED_E.test(w)) return w.slice(0, -1);
  if (DOUBLED.test(w)) return w.slice(0, -3);
  return w.slice(0, -2);
}
function edChange(t, w) {
  const base = baseOf(w);
  if (/ied$/.test(w) && /y(ed|d|t)?$/.test(t)) return `${cap(base)} ends in y after a consonant. Change the y to i, then add -ed.`;
  if (DOUBLED.test(w) && t === base + "ed") return `${cap(base)} ends with one short vowel and one consonant. Double the last letter, then add -ed.`;
  if (DROPPED_E.test(w) && t === base.slice(0, -1) + base.at(-2) + "ed") return `${cap(base)} has a silent e. Drop the e and add -ed, with no double letter.`;
  if (DROPPED_E.test(w) && t === base + "ed") return `${cap(base)} already ends in e. Drop that e, then add -ed.`;
  return null;
}

// Name the most likely mistake in a kid-friendly way.
export function diagnose(t, w, tips = {}) {
  if (w === "of" && /^u[vf]$|^uv$|^ov$/.test(t)) return "Of is a heart word: o-f. The f says /v/.";
  if (w === "was" && /^w[uo]z?s?$|^wuz$/.test(t)) return "Was is a heart word: w-a-s.";
  if (w.endsWith("ed") && edChange(t, w)) return edChange(t, w);
  if (w.endsWith("ed") && !t.endsWith("ed") && t.length >= w.length - 4)
    return /[td]$/.test(t) || t === w.slice(0, -2)
      ? "This word ends in -ed. Even when it sounds like /t/ or /d/, it is spelled e-d."
      : `Write the whole base word (${baseOf(w)}), ${baseOf(w) === w.slice(0, -2) ? "then add -ed" : "then think about how it changes before -ed"}.`;
  if (w.endsWith("e") && t === w.slice(0, -1)) return "Don't forget the silent e at the end. It makes the vowel say its name.";
  if (/[aeiou]r/.test(w) && dropRVowel(w).includes(t)) return "Bossy R needs a vowel in front of it: ar, or, er, ir, or ur.";
  const r = w.match(/[aeiou]r/g);
  if (r && t.length === w.length && swapsOnly(t, w, "aeiou") && t.replace(/[aeiou]r/g, "") === w.replace(/[aeiou]r/g, "")) return `Right sound, wrong Bossy R. This word uses ${r.join(" and ")}.`;
  if (/ai|ay/.test(w) && (t === w.replace("ai", "ay") || t === w.replace("ay", "ai"))) return "Long a: ai goes in the middle, ay goes at the end of a word or word part.";
  if (/ai./.test(w) && t === w.replace(/ai(.)/, "a$1e")) return "This long a is in the middle, so it is spelled ai, not a silent e.";
  if (/ai/.test(w) && t === w.replace("ai", "a")) return "You need two letters for long a here: ai.";
  if (/ck/.test(w) && (t === w.replace("ck", "k") || t === w.replace("ck", "c"))) return "After a short vowel, the /k/ sound is spelled ck.";
  if (/(.)\1/.test(w) && t === w.replace(/(.)\1/, "$1")) return `Clap it: ${w.replace(/(.)\1/, "$1 · $1")}. Each part needs its own letter, so there are two ${w.match(/(.)\1/)[1]}'s.`;
  if (/le$/.test(w) && /(el|il|ul|l)$/.test(t) && t.replace(/(el|il|ul|l)$/, "") === w.slice(0, -2)) return "The last part is consonant + le, like ta-ble.";
  if (t.length === w.length && differsAt(t, w).every((i) => "ie".includes(t[i]) && "ie".includes(w[i]))) return "Listen to the short vowel: /i/ as in itch or /e/ as in egg?";
  if (tips[w] || tips[cap(w)]) return tips[w] || tips[cap(w)];
  if (t.length < w.length - 1) return "Some sounds are missing. Say it slowly and write a letter for every sound.";
  return "Close! Look at the letters in color to see what to fix.";
}
// every way of dropping the vowel(s) in front of r: farmer -> frmer, farmr, frmr
function dropRVowel(w) {
  const at = [...w.matchAll(/[aeiou](?=r)/g)].map((m) => m.index), out = new Set();
  for (let mask = 1; mask < 1 << at.length; mask++) out.add([...w].filter((_, i) => !at.some((p, k) => p === i && mask & (1 << k))).join(""));
  return [...out];
}
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const differsAt = (a, b) => [...a].map((c, i) => (c === b[i] ? -1 : i)).filter((i) => i >= 0);
const swapsOnly = (a, b, set) => differsAt(a, b).every((i) => set.includes(a[i]) && set.includes(b[i]));

// Letter-by-letter comparison for display. Returns parts of the CORRECT word:
// { ch, ok } and, between them, letters the child added { ch, extra: true }.
export function letterDiff(typed, target) {
  const a = typed.toLowerCase(), b = target.toLowerCase();
  const n = a.length, m = b.length;
  const d = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: m + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
  for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  const out = [];
  let i = n, j = m;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && d[i][j] === d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)) { out.push({ ch: target[j - 1], t: typed[i - 1], ok: a[i - 1] === b[j - 1] }); i--; j--; }
    else if (j > 0 && d[i][j] === d[i][j - 1] + 1) { out.push({ ch: target[j - 1], ok: false, missing: true }); j--; }
    else { out.push({ ch: typed[i - 1], extra: true }); i--; }
  }
  return out.reverse();
}

// Sentence dictation: line the typed words up with the target words.
export const words = (s) => (s.match(/[A-Za-z']+/g) || []);
export function checkSentence(typed, target) {
  const a = words(typed), b = words(target);
  const A = a.map((x) => x.toLowerCase()), B = b.map((x) => x.toLowerCase());
  const n = A.length, m = B.length;
  // edit distance over words; a substitution pairs a misspelled word with its target
  const d = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: m + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
  for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (A[i - 1] === B[j - 1] ? 0 : 1));
  const res = [];
  let i = n, j = m;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && d[i][j] === d[i - 1][j - 1] + (A[i - 1] === B[j - 1] ? 0 : 1)) { res.push({ word: b[j - 1], typed: a[i - 1], ok: A[i - 1] === B[j - 1] }); i--; j--; }
    else if (j > 0 && d[i][j] === d[i][j - 1] + 1) { res.push({ word: b[j - 1], typed: "", ok: false, missing: true }); j--; }
    else { res.push({ extra: true, typed: a[i - 1] }); i--; }
  }
  res.reverse();
  const t = norm(typed);
  const notes = [];
  if (t && !/^[A-Z]/.test(t)) notes.push("Start a sentence with a capital letter.");
  if (t && !/[.?!]["”]?$/.test(t)) notes.push(`End it with ${/\?$/.test(target) ? "a question mark" : "a period"}.`);
  const capsMissed = res.filter((r) => r.ok && /^[A-Z]/.test(r.word) && r !== res.find((x) => !x.extra) && !/^[A-Z]/.test(r.typed));
  if (capsMissed.length) notes.push(`${capsMissed.map((r) => r.word).join(", ")} needs a capital letter.`);
  if (res.some((r) => r.word === "I" && r.ok && r.typed === "i")) notes.push("The word I is always a capital letter.");
  const right = res.filter((r) => r.ok).length;
  return { parts: res, right, total: b.length, perfect: right === b.length && !res.some((r) => r.extra), notes };
}

// How kids often write short heart words by sound.
const SOUND_IT_OUT = { to: ["tu", "tue"], of: ["uv", "ov"], no: ["noe", "nowe"], so: ["soe", "sowe"], go: ["goe", "gowe"], my: ["mi", "mie"], by: ["bi", "bie"], she: ["shee", "shea"], who: ["hoo", "hu"], one: ["wun", "wone"], two: ["tu", "tuw"], was: ["wuz", "wus"], what: ["whut", "wut"], the: ["thu", "tha"], they: ["thay", "thai"], any: ["eny", "enny"], many: ["meny", "menny"], been: ["bin", "ben"], does: ["duz", "dus"], said: ["sed", "sayd"], your: ["yor", "yur"], eye: ["i", "ie"], buy: ["bie", "bigh"], guy: ["gie", "gy"], hour: ["our", "owr"], sure: ["shur", "shure"], laugh: ["laf", "laff"], son: ["sun", "sunn"], won: ["wun", "wonn"], four: ["for", "fore"], both: ["bowth", "bothe"], other: ["uther", "othur"], mother: ["muther", "mothur"], brother: ["bruther", "brothur"], father: ["fother", "fathur"], people: ["peeple", "pepol"], friend: ["frend", "freind"], above: ["ubuv", "abuv"],
  would: ["wud", "wood"], could: ["cud", "cood"], their: ["ther", "thare"], where: ["wair", "whare"], once: ["wuns", "wonce"], everyone: ["evrywun", "everywon"], nobody: ["nobuddy", "nowbody"], anything: ["enything", "anythin"], sometimes: ["sumtimes", "somtimes"], friendly: ["frendly", "freindly"], friendship: ["frendship", "freindship"], improve: ["improov", "impruve"], remove: ["remoov", "remuve"], whoever: ["hooever", "whoevr"], yourself: ["yorself", "yurself"], together: ["tugether", "togethar"],
  another: ["anuther", "anothur"], grandmother: ["grandmuther", "granmother"], grandfather: ["grandfother", "granfather"], beautiful: ["butiful", "beutiful"], underwater: ["underwoter", "undrwater"], although: ["altho", "allthough"], already: ["allready", "alredy"], discover: ["discuver", "diskover"], cover: ["cuver", "covr"], wonderful: ["wunderful", "wonderfull"], monkey: ["munkey", "monky"], money: ["muney", "mony"], country: ["cuntry", "contry"], double: ["dubble", "duble"], trouble: ["trubble", "truble"],
  tuesday: ["tusday", "teusday"], thursday: ["thersday", "thirsday"], saturday: ["saterday", "satturday"], january: ["janyouary", "januery"], august: ["awgust", "ogust"], laughter: ["lafter", "laffter"], building: ["bilding", "billding"], business: ["bizness", "busness"], know: ["kno", "knoe"], write: ["wriet", "wryte"], wrong: ["rong", "wronge"], island: ["iland", "ilend"], listen: ["lisen", "lissen"], castle: ["casel", "cassle"], climb: ["clime", "clim"], thumb: ["thum", "thumm"], measure: ["mesure", "mezhure"], treasure: ["tresure", "trezure"],
  throughout: ["thruout", "throuout"], thought: ["thot", "thawt"], brought: ["brot", "brawt"], bought: ["bawt", "baught"], caught: ["cawt", "cought"], taught: ["tawt", "tought"], daughter: ["dawter", "doughter"], early: ["erly", "urly"], heard: ["herd", "hurd"], heavy: ["hevy", "hevvy"], breakfast: ["brekfast", "breckfast"], weather: ["wether", "wethur"], neighbor: ["naybor", "nieghbor"], weight: ["wate", "wieght"],
  because: ["becuz", "becuase"], said: ["sed", "siad"], were: ["wer", "wur"], others: ["uthers", "othurs"], brothers: ["bruthers", "brothurs"], whatever: ["whutever", "watever"], someone: ["sumone", "somewun"], different: ["diffrent", "diferent"], favorite: ["favrit", "favorit"], family: ["famly", "familly"], important: ["importint", "inportant"], idea: ["idia", "ideea"],
  thirteen: ["therteen", "thirten"], fourteen: ["forteen", "fourten"], eighteen: ["eightteen", "ateteen"], thousand: ["thousend", "thowsand"], second: ["secend", "sekond"], third: ["therd", "thrid"], fourth: ["forth", "foureth"], fifth: ["fith", "fiveth"], eighth: ["eigth", "eightth"], ninth: ["nineth", "nith"], twelfth: ["twelveth", "twelth"], dozen: ["duzen", "dozin"],
  umbrella: ["umbrela", "umbella"], banana: ["bananna", "bunana"], tomato: ["tomatoe", "tamato"], elephant: ["elefant", "elephent"], caterpillar: ["catapillar", "caterpiller"], alligator: ["aligator", "alligater"], helicopter: ["helecopter", "helicoptor"], computer: ["computor", "compewter"], difficult: ["dificult", "difficalt"], remember: ["rember", "remembur"], hospital: ["hospitle", "hosptal"], animal: ["animul", "aminal"], watermelon: ["watermelen", "wattermelon"], fantastic: ["fantastik", "fantistic"], butterfly: ["buterfly", "butterfli"], september: ["septembur", "setember"] };

// Believable wrong spellings, for "pick the right spelling".
export function misspell(word) {
  const w = word.toLowerCase(), out = new Set();
  const add = (x) => { if (x && x !== w && /^[a-z]+$/.test(x)) out.add(x); };
  add(w.replace("ai", "ay")); add(w.replace("ay", "ai")); add(w.replace(/ai(.)/, "a$1e")); add(w.replace(/ay$/, "a"));
  if (/[aiou][^aeiou]e$/.test(w)) { add(w.slice(0, -1)); add(w.replace(/([aiou])([^aeiou])e$/, "$1$1$2")); }
  if (w.endsWith("ed")) { add(w.slice(0, -2) + "t"); add(w.slice(0, -2) + "d"); add(w.replace(/(.)\1ed$/, "$1t")); if (baseOf(w) !== w.slice(0, -2)) { out.clear(); const b = baseOf(w); add(b.endsWith("e") ? b.slice(0, -1) + b.at(-2) + "ed" : b + "ed"); add(b.endsWith("e") ? b + "ed" : b.endsWith("y") ? b.slice(0, -1) + "yd" : b + "t"); } }
  for (const v of dropRVowel(w)) add(v);
  const rv = w.match(/[eiu]r/); if (rv) for (const x of ["er", "ir", "ur"]) add(w.replace(rv[0], x));
  if (/wor/.test(w)) add(w.replace("wor", "wer"));
  add(w.replace("ck", "k")); add(w.replace(/(.)\1/, "$1"));
  if (w.endsWith("le")) add(w.slice(0, -2) + "el");
  if (/[ie]/.test(w)) add(w.replace(/[ie]/, (c) => (c === "i" ? "e" : "i")));
  if (w.endsWith("ng")) add(w.slice(0, -1)); if (w.endsWith("nk")) add(w.slice(0, -2) + "ngk");
  if (w.length > 3) add(w.slice(0, 1) + w.slice(2)); // drop the second letter
  add(w.replace(/[aeiou]/, (c) => ({ a: "u", e: "i", i: "e", o: "u", u: "o" })[c]));
  (SOUND_IT_OUT[w] || []).forEach(add);
  if (out.size < 3) { if (!w.endsWith("e")) add(w + "e"); add(w.replace(/([^aeiouy])$/, "$1$1")); add(w.replace(/y$/, "ie")); }
  return [...out].sort((a, b) => (SOUND_IT_OUT[w]?.includes(b) ? 1 : 0) - (SOUND_IT_OUT[w]?.includes(a) ? 1 : 0));
}

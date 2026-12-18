// Everything the pages need for each level, in one place. Both levels use the
// same topic and list ids, so moving up swaps each activity for its harder partner.
import { store } from "./dom.js";
import { HEART, NUMBER_WORDS, PATTERNS, MIXED_SENTENCES } from "./words.js";
import { HEART2, NUMBER_WORDS2, PATTERNS2, MIXED_SENTENCES2 } from "./words2.js";
import { G, TOPICS, makeFact } from "./mathgen.js";
import { G2, TOPICS2, makeFact2 } from "./mathgen2.js";
import { PASSAGES, PASSAGES2 } from "./reading.js";

export const LEVELS = {
  1: { level: 1, hearts: HEART, numbers: NUMBER_WORDS, patterns: PATTERNS, mixed: MIXED_SENTENCES, G, topics: TOPICS, makeFact, passages: PASSAGES },
  2: { level: 2, hearts: HEART2, numbers: NUMBER_WORDS2, patterns: PATTERNS2, mixed: MIXED_SENTENCES2, G: G2, topics: TOPICS2, makeFact: makeFact2, passages: PASSAGES2 },
};
// The lessons for whoever is practicing now, at their level.
export const lesson = () => LEVELS[store.level];
export const lists = (L = lesson()) => [...L.hearts, L.numbers];

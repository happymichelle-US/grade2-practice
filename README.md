# Star Practice

Free practice for 2nd grade spelling and math.

**Live site:** https://happymichelle-us.github.io/grade2-practice/

- **Spelling:** the 2nd grade UFLI heart words for all four quarters, number words, and seven sound patterns (ai/ay, silent e, short i vs. short e, -ed, Bossy R, two-part words, ck/ng/nk). Words and sentences are read aloud. There are listen-and-spell, pick-the-spelling, sorting, and sentence dictation activities, plus a weekly-style test.
- **Math:** place value to 999, skip counting across hundreds, comparing numbers, facts within 20, two-digit adding and subtracting with regrouping, and word problems. Includes hands-on block and number line tools, a daily review sheet, and a fact sprint.
- **Reading:** short space passages with find-the-fact questions.

- **Names:** each child taps a name and gets separate stars and progress. The names are in `KIDS` in `js/dom.js`.
- **Levels:** Level 2 has a harder partner for every list, topic, and story. Each child has a level, and each level keeps its own progress.
- **Start over:** a child's history can be cleared without changing anyone else's.

Plain HTML, CSS, and JavaScript. No frameworks, no passwords, no tracking. Progress is saved only in the visitor's browser.

## Run it

    python3 -m http.server

Then open http://localhost:8000.

## Check the content

    node tests/verify.mjs

This builds 1,500 versions of each math problem type and checks every answer a second way. It also checks every spelling word, sentence, sorting rule, and reading question.

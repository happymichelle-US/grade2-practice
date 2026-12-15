// Word lists and dictation sentences.
// Square brackets mark letters to notice: in a heart word, the part that does not
// follow the usual rule; in a pattern word, the spelling pattern being practiced.
// Each word line is "word|sentence that uses the word".

const parse = (lines) => lines.trim().split("\n").map((line) => {
  const [marked, sentence] = line.trim().split("|");
  return { word: marked.replace(/[[\]·]/g, ""), marked, sentence };
});

export const HEART_TIPS = {
  of: "The o says /u/ and the f says /v/. Never u-v.",
  was: "The a says /u/. It is w-a-s.",
  what: "Starts with wh, and the a says /u/.",
  two: "Two has a w, like twin and twelve.",
  one: "One sounds like it starts with w, but it starts with o.",
  friend: "Fri + end. A friend is there to the end.",
  people: "The eo says /ee/, and it ends in le.",
  eye: "Eye looks like a face: two e's for eyes and a y for the nose.",
  they: "The ey says long a, like in hey.",
  there: "There has here inside it. Over there, over here.",
  February: "Say it like a robot: Feb-ru-ar-y. Months start with a capital letter.",
  Wednesday: "Say it like a robot: Wed-nes-day. Days start with a capital letter.",
  Monday: "Mon + day. Days start with a capital letter.",
  Earth: "Earth starts with ear. Planet names start with a capital letter.",
  laugh: "The augh says /af/.",
  enough: "The ough says /uf/, like in tough.",
  tough: "The ough says /uf/, like in enough.",
  through: "The ough says /oo/.",
  build: "The ui says short i. Build and built go together.",
  built: "The ui says short i. Build and built go together.",
  answer: "The w is silent: ans-wer.",
  hour: "The h is silent. It sounds like our.",
  honest: "The h is silent.",
  honor: "The h is silent.",
  mother: "The o says /u/: m-o-ther. Same as brother and other.",
  brother: "The o says /u/: br-o-ther. Same as mother and other.",
  other: "The o says /u/. Other is inside mother and brother.",
  father: "The a says /ah/: f-a-ther.",
  above: "a + bove. The o says /u/, and it ends with a silent e.",
  both: "The o says its name, even without a silent e.",
};

export const HEART = [
  { id: "q1", title: "Heart words: Quarter 1", words: parse(`
    t[o]|We walk to school.
    fr[o]m|I got a card from Grandma.
    y[our]|Is this your hat?
    w[a]nt|I want a snack.
    n[o]|There is no milk left.
    s[o]|I was tired, so I went to bed.
    g[o]|We go to the park on Sunday.
    sh[e]|She can run fast.
    th[ey]|They are my cousins.
    sh[oul]d|You should wear a coat.
    th[ere]|Put the box over there.
    [who]|Who is at the door?
    m[y]|My dog is brown.
    b[y]|Sit by me.
    [one]|I have one sister.
    t[wo]|I have two hands.
    d[oe]s|Where does the cat sleep?
    m[a]ny|How many stars are in the sky?
    [a]ny|Do you have any crayons?
    b[ee]n|I have been to the zoo.
    int[o]|Jump into the pool.
    fr[ie]nd|My friend sat next to me.
    w[o]m[e]n|Two women sang a song.
    m[o]ve|Please move your chair.`) },
  { id: "q2", title: "Heart words: Quarter 2", words: parse(`
    b[o]th|Both of my shoes are red.
    f[our]|A cat has four legs.
    p[eo]pl[e]|Many people came to the show.
    pr[e]tty|That is a pretty flower.
    n[o]thing|There is nothing in the box.
    [o]ther|Where is my other sock?
    m[o]ther|My mother reads to me.
    f[a]ther|My father made pancakes.
    w[a]ter|I drink water at lunch.
    t[o]day|Today is a sunny day.
    ver[y]|The soup is very hot.
    [a]b[o]ve|The bird flew above the tree.
    [a]m[o]ng|The bunny hid among the plants.
    [a]g[ai]n|Read the story again.
    [a]g[ai]nst|Lean the bike against the wall.
    [a]lways|I always brush my teeth.
    [a]lmost|It is almost time for lunch.
    fl[oo]r|The ball rolled on the floor.
    p[oo]r|The poor puppy was wet.
    d[oo]r|Please shut the door.
    w[o]n|Our team won the game.
    s[o]n|The farmer has a son.
    m[o]nth|My birthday is next month.`) },
  { id: "q3", title: "Heart words: Quarter 3", words: parse(`
    [h]our|We play for one hour.
    min[u]t[e]|Wait one minute.
    M[o]nday|We have art on Monday.
    We[d]n[e]sday|Wednesday is the middle of the week.
    Feb[r]u[a]ry|February is a short month.
    [eye]|I have something in my eye.
    h[ea]rt|My heart beats fast when I run.
    [a]bout|This book is about stars.
    ans[w]er|Raise your hand to answer.
    [h]onest|Always be honest.
    [h]onor|It is an honor to win.
    tr[u]th|Tell the truth.
    tr[u]ly|I truly like this song.
    b[u]sy|The bees are busy.
    b[ui]ld|Let's build a fort.
    b[ui]lt|We built a snowman.
    [s]ure|Are you sure?
    l[augh]|That joke made me laugh.
    [wh]om|To whom is this card?
    [wh]ose|Whose coat is this?`) },
  { id: "q4", title: "Heart words: Quarter 4", words: parse(`
    t[o]w[a]rd|The dog ran toward me.
    thr[ough]|We walked through the woods.
    l[ea]rn|I want to learn to swim.
    [Ea]rth|We live on planet Earth.
    b[uy]|Mom will buy bread.
    g[u]y|That guy is my coach.
    g[u]ess|Can you guess my number?
    g[u]est|We have a guest for dinner.
    y[ou]ng|The young bird can not fly yet.
    t[ou]ch|Do not touch the hot pan.
    en[ough]|Do we have enough cups?
    t[ough]|The meat is too tough to cut.`) },
  { id: "test", title: "Words from my spelling tests", words: parse(`
    [of]|The main idea of the story is to be a kind friend.
    w[a]s|My father was a farmer.
    wh[a]t|What is your name?
    [o]ther|I want the other one.
    m[o]ther|My mother has a blue hat.
    br[o]ther|My brother likes to run.
    f[a]ther|My father was the first farmer in this part of the state.
    p[eo]pl[e]|Many people live in this town.
    fr[ie]nd|Be a kind friend.
    [a]b[o]ve|The kite is above the trees.
    b[o]th|We both like pizza.
    th[e]|The sky is blue.`) },
];

export const NUMBER_WORDS = {
  id: "numbers", title: "Number words", words: parse(`
    one|One cat sat on the mat.
    two|I have two shoes.
    three|A triangle has three sides.
    four|A table has four legs.
    five|I have five fingers on one hand.
    six|An ant has six legs.
    seven|There are seven days in a week.
    eight|A spider has eight legs.
    nine|The game ends at nine.
    ten|I can count to ten.
    eleven|Eleven comes after ten.
    twelve|A dozen eggs is twelve eggs.
    fifteen|We waited fifteen minutes.
    twenty|Twenty is two tens.
    thirty|Thirty is three tens.
    forty|Forty is four tens.
    fifty|Fifty is five tens.
    sixty|Sixty is six tens.
    seventy|Seventy is seven tens.
    eighty|Eighty is eight tens.
    ninety|Ninety is nine tens.
    hundred|Ten tens make one hundred.`),
};
export const NUMBER_TIPS = {
  forty: "Forty has no u, even though four does.",
  eighty: "Eighty starts with eight: eight + y.",
  eight: "The eigh says long a.",
  twelve: "Twelve has a w, like two.",
  two: "Two has a w, like twin and twelve.",
  fifteen: "Fif + teen, not five-teen.",
  fifty: "Fif + ty, not five-ty.",
  hundred: "Hun + dred. The r comes before the e.",
};

// ---------- sound patterns ----------
// Each pattern: rule shown to the child, words with the pattern marked, a sort
// game (bins + which bin each word goes in), and dictation sentences.
export const PATTERNS = [
  {
    id: "ai-ay", title: "Long a: ai and ay", short: "ai · ay",
    rule: "When you hear long <b>a</b> (it says its name), <b>ai</b> goes in the middle of a word and <b>ay</b> goes at the end.",
    examples: ["r[ai]n", "tr[ai]n", "pl[ay]", "tr[ay]"],
    words: parse(`
      r[ai]n|The rain made the grass wet.
      tr[ai]n|The train is long.
      m[ai]n|The main road is busy.
      p[ai]nt|I paint a picture.
      w[ai]t|Wait for me.
      t[ai]l|The dog wags its tail.
      m[ai]l|We got mail today.
      sn[ai]l|A snail is slow.
      pl[ay]|Let's play tag.
      d[ay]|It is a hot day.
      st[ay]|Can you stay for lunch?
      tr[ay]|Put the cups on the tray.
      gr[ay]|The sky is gray.
      spr[ay]|The waves spray the rocks.`),
    sort: { ask: "Where does the long a go?", bins: [["ai", "ai in the middle"], ["ay", "ay at the end"]], of: (w) => (w.includes("ai") ? "ai" : "ay") },
    sentences: ["The main idea of the story is to be a kind friend.", "The train will wait for us.", "We play in the rain.", "A gray snail is on the tray.", "Can you stay and paint with me?"],
  },
  {
    id: "silent-e", title: "Silent e makes the vowel say its name", short: "a_e · i_e · o_e",
    rule: "A silent <b>e</b> at the end jumps over one letter and makes the vowel say its name: <b>cap</b> → <b>cape</b>, <b>kit</b> → <b>kite</b>. If you hear the vowel say its name, check for the silent e.",
    examples: ["bl[a]m[e]", "st[a]t[e]", "b[i]k[e]", "h[o]m[e]"],
    words: parse(`
      bl[a]m[e]|Do not blame the dog.
      st[a]t[e]|We live in a big state.
      s[a]m[e]|We have the same shoes.
      g[a]v[e]|She gave me a gift.
      m[a]d[e]|We made a cake.
      pl[a]n[e]|The plane is in the sky.
      g[a]m[e]|We won the game.
      l[a]t[e]|Do not be late.
      b[i]k[e]|I ride my bike.
      sh[i]n[e]|The stars shine at night.
      h[o]m[e]|We went home.
      r[o]p[e]|Hold on to the rope.
      c[u]t[e]|The puppy is cute.`),
    sort: { ask: "Which vowel says its name?", bins: [["a", "long a"], ["i", "long i"], ["o", "long o"], ["u", "long u"]], of: (w) => w.match(/[aiou](?=[^aeiou]e$)/)[0] },
    sentences: ["My father was the first farmer in this part of the state.", "We made a cake for the game.", "The plane came home late.", "Do not blame me for the mess.", "I ride my bike home."],
  },
  {
    id: "short-i-e", title: "Short i or short e?", short: "i · e",
    rule: "Short <b>i</b> says /i/ like in <b>itch</b>. Short <b>e</b> says /e/ like in <b>egg</b>. Say the word slowly and feel your mouth: for /e/ your mouth opens a little more.",
    examples: ["th[i]s", "[i]n", "b[e]d", "t[e]n"],
    words: parse(`
      [i]n|The cat is in the box.
      th[i]s|This is my bag.
      [i]f|Tell me if you need help.
      w[i]ll|I will help you.
      s[i]t|Sit on the rug.
      p[i]ck|Pick a card.
      f[i]sh|The fish can swim.
      d[i]g|Dogs like to dig.
      t[e]n|I have ten toes.
      b[e]d|It is time for bed.
      p[e]t|A cat is a good pet.
      d[e]sk|My book is on my desk.
      th[e]n|First eat, then play.
      b[e]st|You are my best friend.
      sl[e]d|We rode the sled.`),
    sort: { ask: "Which short vowel do you hear?", bins: [["i", "i as in itch"], ["e", "e as in egg"]], of: (w) => (/[i]/.test(w) ? "i" : "e") },
    sentences: ["This fish is in the net.", "Will you sit next to me?", "Then the pet went to bed.", "The best desk is in this room.", "Pick a sled and get in."],
  },
  {
    id: "ed", title: "The ending -ed", short: "-ed",
    rule: "<b>-ed</b> means it already happened. It can sound like /t/ (jump<b>ed</b>), /d/ (play<b>ed</b>), or /ed/ (land<b>ed</b>), but it is <b>always spelled e-d</b>. Write the whole base word first, then add -ed.",
    examples: ["dress[ed]", "play[ed]", "land[ed]"],
    words: parse(`
      dress[ed]|She dressed for the party.
      stack[ed]|We stacked the blocks.
      cross[ed]|We crossed the street.
      jump[ed]|The frog jumped.
      help[ed]|He helped me.
      kick[ed]|She kicked the ball.
      play[ed]|We played outside.
      rain[ed]|It rained all day.
      fill[ed]|I filled my cup.
      yell[ed]|The coach yelled, "Go!"
      land[ed]|The plane landed.
      want[ed]|I wanted to run.
      rest[ed]|We rested in the shade.
      paint[ed]|I painted a boat.
      plant[ed]|We planted seeds.`),
    sort: { ask: "What sound does -ed make?", bins: [["t", "/t/ like jumped"], ["d", "/d/ like played"], ["ed", "/ed/ like landed"]], of: (w) => (/[td]ed$/.test(w) ? "ed" : /(ss|ck|p|sh|ch|x|k|f)ed$/.test(w) ? "t" : "d") },
    sentences: ["I wanted to go to the track to run.", "The sky is blue so we played outside.", "He crossed the street and helped his friend.", "The plane landed after it rained.", "We planted seeds and rested in the shade."],
  },
  {
    id: "bossy-r", title: "Bossy R: ar, or, er, ir, ur", short: "ar · or · er",
    rule: "When <b>r</b> comes after a vowel, it changes the sound. <b>ar</b> says /ar/ (car). <b>or</b> says /or/ (corn). <b>er</b>, <b>ir</b>, and <b>ur</b> all say /er/ (her, bird, turn). After <b>w</b>, <b>or</b> says /er/ (worm). Bossy R always needs a vowel in front of it.",
    examples: ["sh[ar]p", "c[or]n", "f[ir]st", "t[ur]tle", "w[or]m"],
    words: parse(`
      sh[ar]p|The pencil is sharp.
      f[ar]m|Cows live on the farm.
      f[ar]mer|The farmer grows corn.
      p[ar]t|This is my part of the cake.
      st[ar]|I see a bright star.
      p[ar]k|We play at the park.
      d[ar]k|It is dark at night.
      f[or]|This gift is for you.
      c[or]n|We ate corn.
      h[or]se|The horse can run fast.
      sh[or]t|The movie was short.
      st[or]m|The storm was loud.
      h[er]|I gave her a book.
      f[ir]st|I was first in line.
      b[ir]d|A bird sang.
      g[ir]l|The girl jumped.
      t[ur]tle|The turtle is slow.
      t[ur]n|It is your turn.
      b[ur]n|Do not burn the toast.
      w[or]m|A worm is in the dirt.
      w[or]d|Spell the word.
      w[or]k|I finished my work.`),
    sort: { ask: "Which Bossy R spelling is in the word?", bins: [["ar", "ar"], ["or", "or"], ["er", "er"], ["ir", "ir"], ["ur", "ur"]], of: (w) => w.match(/ar|or|er|ir|ur/)[0] },
    sentences: ["My father was the first farmer in this part of the state.", "The girl saw a bird in the park.", "A turtle and a worm are in the dirt.", "The storm was short but dark.", "Her horse ate corn on the farm."],
  },
  {
    id: "syllables", title: "Two-part words", short: "mit·tens",
    rule: "Clap the word and spell one part at a time. <b>mit · tens</b> has two parts, and each part has its own vowel. Words like <b>ta · ble</b> and <b>tur · tle</b> end in a consonant + <b>le</b>.",
    examples: ["mit·tens", "rab·bit", "ca·ble", "tur·tle"],
    words: parse(`
      mit·tens|I wear mittens in the snow.
      kit·ten|The kitten is soft.
      rab·bit|The rabbit hops.
      but·ton|Push the button.
      hap·pen|What will happen next?
      sun·set|We watched the sunset.
      nap·kin|Put a napkin on your lap.
      ca·ble|Plug in the cable.
      ta·ble|Set the table for dinner.
      tur·tle|The turtle hid in its shell.
      lit·tle|I have a little brother.
      ap·ple|I ate an apple.
      pur·ple|My coat is purple.
      can·dle|Blow out the candle.
      sim·ple|This game is simple.`),
    sort: { ask: "How does the second part end?", bins: [["le", "consonant + le (ta·ble)"], ["closed", "ends in a consonant (mit·tens)"]], of: (w) => (w.endsWith("le") ? "le" : "closed") },
    sentences: ["The kitten has little mittens.", "Put the apple on the table.", "A rabbit hid in the purple box.", "The turtle landed in the pond.", "We watched the sunset."],
  },
  {
    id: "ck-ng-nk", title: "Endings: ck, ng, nk", short: "ck · ng · nk",
    rule: "After a short vowel at the end of a short word, /k/ is spelled <b>ck</b> (du<b>ck</b>). <b>ng</b> (ri<b>ng</b>) and <b>nk</b> (ba<b>nk</b>) are glued sounds: keep the letters together.",
    examples: ["tra[ck]", "st[ung]", "b[ank]"],
    words: parse(`
      tra[ck]|We ran on the track.
      sta[ck]|Stack the cups.
      du[ck]|The duck can swim.
      ba[ck]|Come back soon.
      ne[ck]|A giraffe has a long neck.
      ki[ck]|Kick the ball.
      s[ing]|We sing songs.
      r[ing]|I hear the bell ring.
      st[ung]|A bee stung me.
      l[ong]|The rope is long.
      b[ank]|I put money in the bank.
      th[ink]|I think it will rain.
      tr[unk]|An elephant has a trunk.
      p[ink]|My shirt is pink.`),
    sort: { ask: "Which ending do you hear?", bins: [["ck", "ck (duck)"], ["ng", "ng (ring)"], ["nk", "nk (bank)"]], of: (w) => w.slice(-2) },
    sentences: ["A bee stung my neck.", "Stack the blocks in the trunk.", "I think the duck can sing.", "We ran back to the track.", "The pink ring is long."],
  },
];

// Extra sentences that mix heart words with the patterns above.
export const MIXED_SENTENCES = [
  "The sky is blue so we played outside.",
  "My mother and brother want to come.",
  "What does your friend want to eat?",
  "Two people live in the other house.",
  "We read a story about a busy farmer.",
  "Both of my friends were there.",
  "My father was the first one home.",
  "Who wants to play a game?",
  "I always laugh at that joke.",
  "There are many stars above us.",
];

export const ALL_SETS = [...HEART, NUMBER_WORDS];
export const setById = (id) => ALL_SETS.find((s) => s.id === id);
export const patternById = (id) => PATTERNS.find((p) => p.id === id);
// Patterns write syllables with a dot; the spelling itself has no dot.
export const clean = (w) => w.replace(/·/g, "");

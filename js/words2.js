// Level 2 spelling: the next step up from the lists in words.js.
// The lists keep the same ids, so each Level 1 list has a harder partner:
// the same tricky parts and sound patterns, now in longer words.
import { parse } from "./words.js";

export const HEART_TIPS2 = {
  would: "The oul says the same thing in would, could, and should.",
  could: "The oul says the same thing in would, could, and should.",
  their: "Their means it belongs to them. It has the word the in it: the + ir.",
  where: "Where has here inside it, just like there.",
  once: "Once starts like one: on + ce.",
  everyone: "every + one.",
  nobody: "no + body.",
  anything: "any + thing.",
  sometimes: "some + times. Some ends with an e.",
  friendly: "friend + ly. Fri + end comes first.",
  friendship: "friend + ship. Fri + end comes first.",
  together: "to + get + her. Three little words in one!",
  beautiful: "Remember b-e-a-u: Big Elephants Are Useful. Then ti + ful, with one l.",
  although: "al + though. The ough says long o.",
  already: "al + ready, with one l.",
  another: "an + other.",
  underwater: "under + water.",
  money: "The o says /u/, and ey says long e, like in monkey.",
  monkey: "The o says /u/, and ey says long e, like in money.",
  country: "The ou says /u/, like in double and trouble.",
  double: "The ou says /u/, like in trouble and country.",
  trouble: "The ou says /u/, like in double and country.",
  Tuesday: "Tues + day. Days start with a capital letter.",
  Thursday: "Thurs + day. Days start with a capital letter.",
  Saturday: "Sat + ur + day. Days start with a capital letter.",
  January: "Jan + u + ary. Months start with a capital letter.",
  August: "Au says /aw/. Months start with a capital letter.",
  laughter: "laugh + ter. The augh says /af/.",
  building: "build + ing. The ui says short i.",
  business: "Say it like a robot: bus-i-ness.",
  know: "The k is silent: k + now. It sounds just like no.",
  write: "The w is silent: w + rite.",
  wrong: "The w is silent.",
  island: "The s is silent: is + land.",
  listen: "The t is silent: lis-ten.",
  castle: "The t is silent: cas-tle.",
  climb: "The b is silent, like in thumb.",
  thumb: "The b is silent, like in climb.",
  measure: "The ea says short e and the s says /zh/, like in treasure.",
  treasure: "The ea says short e and the s says /zh/, like in measure.",
  throughout: "through + out.",
  thought: "The ough says /aw/, like in brought and bought.",
  brought: "The ough says /aw/, like in thought and bought.",
  bought: "The ough says /aw/, like in thought and brought.",
  caught: "The augh says /aw/, like in taught.",
  taught: "The augh says /aw/, like in caught.",
  daughter: "The augh says /aw/, like in taught.",
  early: "Early starts with ear.",
  heard: "Heard has ear inside it. You hear with your ear!",
  heavy: "The ea says short e, like in breakfast.",
  breakfast: "break + fast.",
  weather: "The ea says short e, like in heavy.",
  neighbor: "The eigh says long a, like in eight.",
  weight: "The eigh says long a, like in eight.",
  because: "be + cause. Cause has au and a silent e.",
  said: "The ai says short e in this word.",
  were: "We + re. The ere says /er/.",
  someone: "some + one.",
  whatever: "what + ever.",
  different: "Say it like a robot: dif-fer-ent. Two f's.",
  favorite: "Say it like a robot: fa-vor-ite.",
  family: "Say it like a robot: fam-i-ly.",
  idea: "Three parts: i-de-a.",
};

export const HEART2 = [
  { id: "q1", title: "Heart words: Challenge 1", words: parse(`
    w[oul]d|I would like some soup.
    c[oul]d|We could see the lake.
    th[eir]|The kids love their dog.
    wh[ere]|Where is my other shoe?
    [once]|We went to the beach once.
    every[one]|Everyone came to the party.
    n[o]body|Nobody was home.
    [a]nything|Is there anything in the box?
    s[ome]times|Sometimes it snows in March.
    fr[ie]ndly|The friendly puppy licked my hand.
    impr[o]ve|Practice helps you improve.
    rem[o]ve|Please remove your muddy boots.
    [who]ever|Whoever made this cake did a great job.
    y[our]self|Did you make that by yourself?
    t[o]gether|We built the fort together.`) },
  { id: "q2", title: "Heart words: Challenge 2", words: parse(`
    an[o]ther|May I have another cookie?
    grandm[o]ther|My grandmother tells funny stories.
    grandf[a]ther|My grandfather grows tomatoes.
    b[eau]tiful|The sunset is beautiful.
    underw[a]ter|A whale sings underwater.
    alth[ough]|Although it was cold, we played outside.
    alr[ea]dy|I already ate my lunch.
    disc[o]ver|You can discover new things at the museum.
    c[o]ver|Cover your mouth when you cough.
    w[o]nderful|We had a wonderful day.
    m[o]nk[ey]|The monkey ate a banana.
    m[o]n[ey]|I am saving my money.
    c[ou]ntry|We live in a big country.
    d[ou]ble|Double five to get ten.
    tr[ou]ble|The puppy got into trouble.`) },
  { id: "q3", title: "Heart words: Challenge 3", words: parse(`
    T[ue]sday|We have music on Tuesday.
    Th[ur]sday|Thursday comes after Wednesday.
    Sat[ur]day|We sleep late on Saturday.
    Jan[u]ary|January is the first month of the year.
    [Au]gust|The weather is hot in August.
    l[augh]ter|I heard laughter in the next room.
    b[ui]lding|That building is very tall.
    b[usi]ness|My aunt has her own business.
    [k]now|I know how to swim.
    [w]rite|Write your name at the top.
    [w]rong|We got on the wrong bus.
    i[s]land|We took a boat to the island.
    lis[t]en|Listen to the birds.
    cas[t]le|The king lived in a castle.
    clim[b]|We will climb the hill.
    thum[b]|I hurt my thumb.
    m[ea][s]ure|Measure the table with a ruler.
    tr[ea][s]ure|The map leads to treasure.`) },
  { id: "q4", title: "Heart words: Challenge 4", words: parse(`
    thr[ough]out|It rained throughout the night.
    th[ough]t|I thought about the story.
    br[ough]t|I brought my lunch.
    b[ough]t|Mom bought a new lamp.
    c[augh]t|I caught the ball.
    t[augh]t|My coach taught me to swim.
    d[augh]ter|The queen had a daughter.
    [ear]ly|We woke up early.
    h[ear]d|I heard a loud noise.
    h[ea]vy|The box is too heavy to lift.
    br[ea]kfast|I ate eggs for breakfast.
    w[ea]ther|The weather is sunny today.
    n[eigh]bor|Our neighbor has a garden.
    w[eigh]t|Check the weight of the box.`) },
  { id: "test", title: "Next step from my spelling tests", words: parse(`
    bec[au]se|I stayed home because I was sick.
    s[ai]d|My teacher said we can go outside.
    w[ere]|We were late for school.
    [o]thers|Be kind to others.
    br[o]thers|I have two brothers.
    fr[ie]ndship|Their friendship lasted for years.
    wh[a]tever|Eat whatever you like.
    s[ome]one|Someone left a coat here.
    diff[er]ent|My socks are two different colors.
    fav[or]ite|Blue is my favorite color.
    fam[i]ly|My family eats dinner together.
    imp[or]tant|Sleep is important.
    [i]dea|The main idea tells what a story is about.`) },
];

export const NUMBER_WORDS2 = {
  id: "numbers", title: "Bigger number words", words: parse(`
    thirteen|Thirteen is ten and three more.
    fourteen|Two weeks is fourteen days.
    sixteen|Sixteen is ten and six more.
    seventeen|Seventeen is ten and seven more.
    eighteen|Eighteen is ten and eight more.
    nineteen|Nineteen comes before twenty.
    thousand|Ten hundreds make one thousand.
    second|I was second in line.
    third|The third house is ours.
    fourth|We have a parade on the fourth day.
    fifth|My cousin is in fifth grade.
    eighth|The eighth month is August.
    ninth|The ninth month is September.
    twelfth|December is the twelfth month.
    dozen|A dozen is twelve.`),
};
export const NUMBER_TIPS2 = {
  thirteen: "Thir + teen, like third and thirty.",
  fourteen: "Four + teen. Fourteen keeps the u, even though forty drops it.",
  eighteen: "Eight + een. There is only one t.",
  thousand: "The ou says /ow/: thou + sand.",
  fourth: "Four + th. Keep the u.",
  fifth: "Fif + th, like fifty and fifteen.",
  eighth: "Eight + h. There is only one t.",
  ninth: "Nine drops its e: nin + th.",
  twelfth: "The v in twelve turns into f: twelf + th.",
};

const syllableCount = {};
const threePart = parse(`
  re·mem·ber|Remember to feed the fish.
  fan·tas·tic|The show was fantastic.
  com·pu·ter|We type on the computer.
  hos·pi·tal|The nurse works at the hospital.
  but·ter·fly|A butterfly landed on the flower.
  el·e·phant|The elephant has a long trunk.
  an·i·mal|A fox is a wild animal.
  um·brel·la|Take an umbrella in the rain.
  ba·nan·a|I ate a banana for a snack.
  to·ma·to|Slice the tomato for the salad.
  dif·fi·cult|The puzzle was difficult.
  Sep·tem·ber|School starts in September.
  cat·er·pil·lar|The caterpillar ate a leaf.
  wa·ter·mel·on|We ate watermelon at the picnic.
  al·li·ga·tor|The alligator swam in the swamp.
  hel·i·cop·ter|The helicopter landed on the roof.`);
threePart.forEach((w) => { syllableCount[w.word] = w.marked.split("·").length; });

export const PATTERNS2 = [
  {
    id: "ai-ay", title: "Long a in longer words", short: "ai · ay · a_e",
    rule: "In longer words, <b>ai</b> is still in the middle of a part (ex·pl<b>ai</b>n) and <b>ay</b> is still at the end of a part (cr<b>ay</b>·on). Some long words use <b>a</b> with a silent <b>e</b> (mis·t<b>a</b>k<b>e</b>).",
    examples: ["expl[ai]n", "cr[ay]on", "mist[a]k[e]"],
    words: parse(`
      expl[ai]n|Can you explain the game?
      cont[ai]n|These boxes contain books.
      compl[ai]n|Please do not complain about the rain.
      s[ai]lor|The sailor steered the ship.
      r[ai]ncoat|Wear your raincoat today.
      d[ai]ly|We take a daily walk.
      afr[ai]d|Are you afraid of the dark?
      holid[ay]|My favorite holiday is in July.
      birthd[ay]|My birthday is next month.
      cr[ay]on|I need a red crayon.
      pl[ay]ground|We ran to the playground.
      mist[a]k[e]|Everyone makes a mistake.
      esc[a]p[e]|The hamster tried to escape.
      par[a]d[e]|The band marched in the parade.
      cupc[a]k[e]|I had a cupcake for dessert.`),
    sort: { ask: "Which spelling of long a is in the word?", bins: [["ai", "ai"], ["ay", "ay"], ["a_e", "a with a silent e"]], of: (w) => (w.includes("ai") ? "ai" : w.includes("ay") ? "ay" : "a_e") },
    sentences: ["The sailor was not afraid of the storm.", "Can you explain why the paint is still wet?", "I made a mistake with my crayon.", "We had cupcakes at my birthday party.", "Do not complain about the rain on a holiday."],
  },
  {
    id: "silent-e", title: "Silent e in longer words", short: "in·side · a·lone",
    rule: "The silent <b>e</b> still works at the end of a longer word. It makes the vowel in the <b>last part</b> say its name: in·s<b>i</b>d<b>e</b>, a·l<b>o</b>n<b>e</b>, com·pl<b>e</b>t<b>e</b>.",
    examples: ["ins[i]d[e]", "al[o]n[e]", "compl[e]t[e]", "conf[u]s[e]"],
    words: parse(`
      ins[i]d[e]|Come inside and get warm.
      outs[i]d[e]|We play outside after lunch.
      inv[i]t[e]|I will invite my friend.
      rept[i]l[e]|A snake is a reptile.
      sunsh[i]n[e]|Plants need sunshine.
      aw[a]k[e]|The baby is awake.
      panc[a]k[e]|I ate one more pancake.
      al[o]n[e]|The cat likes to be alone.
      expl[o]d[e]|The balloon might explode.
      tadp[o]l[e]|A tadpole turns into a frog.
      compl[e]t[e]|Write a complete sentence.
      athl[e]t[e]|The athlete ran a long race.
      exc[u]s[e]|Excuse me, may I sit here?
      conf[u]s[e]|The two signs confuse me.`),
    sort: { ask: "Which vowel says its name in the last part?", bins: [["a", "long a"], ["e", "long e"], ["i", "long i"], ["o", "long o"], ["u", "long u"]], of: (w) => w.match(/[aeiou](?=[^aeiou]e$)/)[0] },
    sentences: ["I will invite everyone to come inside.", "The reptile likes the sunshine.", "Were you awake when the sun came up?", "Write one complete sentence about a tadpole.", "The athlete went for a run alone."],
  },
  {
    id: "short-i-e", title: "Short i and e in longer words", short: "in·sect · lem·on",
    rule: "Longer words can have short <b>i</b> and short <b>e</b> close together: <b>i</b>n·s<b>e</b>ct. Clap the parts and listen to <b>one part at a time</b>: /i/ as in itch, /e/ as in egg.",
    examples: ["[i]ns[e]ct", "k[i]tch[e]n", "l[e]mon"],
    words: parse(`
      [i]ns[e]ct|An ant is an insect.
      p[i]cn[i]c|We had a picnic at the park.
      k[i]tch[e]n|Dad is cooking in the kitchen.
      [i]nv[e]nt|I want to invent a robot.
      f[i]n[i]sh|Finish your homework first.
      v[i]s[i]t|We will visit my aunt.
      h[i]dd[e]n|The key was hidden in a box.
      m[i]tt[e]n|I lost one mitten in the snow.
      p[e]nc[i]l|My pencil needs to be sharp.
      d[e]nt[i]st|The dentist cleaned my teeth.
      h[e]lm[e]t|Wear a helmet when you ride.
      l[e]mon|The lemon tastes sour.
      s[e]v[e]n|There are seven days in a week.
      l[e]sson|My piano lesson is at four.
      t[e]nn[i]s|We played tennis on Sunday.`),
    sort: { ask: "Which short vowel is in the first part?", bins: [["i", "i as in itch"], ["e", "e as in egg"]], of: (w) => w.match(/[ie]/)[0] },
    sentences: ["An insect landed on the picnic basket.", "The dentist will visit our class.", "I left my pencil in the kitchen.", "Finish the lesson before you play tennis.", "Seven kids had a red helmet."],
  },
  {
    id: "ed", title: "-ed when the base word changes", short: "stopped · hoped · carried",
    rule: "Sometimes the base word changes before <b>-ed</b>. <b>Double</b> the last letter after one short vowel: stop → sto<b>pp</b>ed. <b>Drop</b> a silent e: hope → hop<b>ed</b>. <b>Change y to i</b> after a consonant: carry → carr<b>ied</b>.",
    examples: ["sto[pped]", "hop[ed]", "carr[ied]"],
    words: parse(`
      sto[pped]|The bus stopped at the corner.
      cla[pped]|Everyone clapped at the end.
      gra[bbed]|I grabbed my coat.
      pla[nned]|We planned a surprise party.
      sli[pped]|He slipped on the ice.
      dro[pped]|She dropped her ice cream.
      hop[ed]|I hoped it would snow.
      smil[ed]|The baby smiled at me.
      bak[ed]|We baked bread together.
      clos[ed]|The store closed early.
      shar[ed]|My friend shared a snack.
      carr[ied]|Dad carried the heavy box.
      hurr[ied]|We hurried to catch the bus.
      tr[ied]|I tried a new food.
      cr[ied]|The baby cried for milk.
      stud[ied]|We studied the planets.`),
    sort: { ask: "What happened to the base word before -ed?", bins: [["double", "doubled the last letter"], ["drop", "dropped the silent e"], ["y", "changed y to i"]], of: (w) => (/ied$/.test(w) ? "y" : /(.)\1ed$/.test(w) ? "double" : "drop") },
    sentences: ["The bus stopped and we hurried inside.", "She smiled and shared her snack.", "He slipped, but he tried again.", "We planned a party and baked a cake.", "I carried the box and closed the door."],
  },
  {
    id: "bossy-r", title: "Bossy R in longer words", short: "gar·den · per·fect",
    rule: "Bossy R works the same way in longer words: g<b>ar</b>·den, m<b>or</b>n·ing, p<b>er</b>·fect, th<b>ir</b>s·ty, t<b>ur</b>·key. Every part needs a vowel, so check for one in front of each <b>r</b>. After <b>w</b>, <b>or</b> still says /er/ (w<b>or</b>ld).",
    examples: ["g[ar]den", "m[or]ning", "p[er]fect", "th[ir]sty", "t[ur]key"],
    words: parse(`
      g[ar]den|We planted beans in the garden.
      m[ar]ket|Mom buys fruit at the market.
      c[ar]pet|The cat slept on the carpet.
      p[ar]ty|The party starts at noon.
      m[or]ning|I eat toast in the morning.
      f[or]est|A fox lives in the forest.
      c[or]n[er]|Turn left at the corner.
      p[er]son|One person can ride at a time.
      p[er]fect|You got a perfect score.
      n[er]vous|I was nervous before the show.
      th[ir]sty|The thirsty dog drank water.
      c[ir]cus|We saw a clown at the circus.
      t[ur]key|A turkey ran across the road.
      b[ur]g[er]|I ate a burger for lunch.
      w[or]ld|Our world is a planet.
      w[or]th|This coin is worth ten cents.
      w[or]st|That was the worst storm this year.`),
    sort: { ask: "Which Bossy R spelling comes first in the word?", bins: [["ar", "ar"], ["or", "or"], ["er", "er"], ["ir", "ir"], ["ur", "ur"]], of: (w) => w.match(/ar|or|er|ir|ur/)[0] },
    sentences: ["The thirsty turkey ran to the garden.", "One person sat in the corner of the market.", "It was a perfect morning for a party.", "The farmer was nervous about the storm.", "The first burger was for my brother."],
  },
  {
    id: "syllables", title: "Words with three or four parts", short: "re·mem·ber",
    rule: "Long words are just small parts joined together. Clap <b>re · mem · ber</b>, then spell one part at a time. Each part has its own vowel sound.",
    examples: ["re·mem·ber", "fan·tas·tic", "wa·ter·mel·on"],
    words: threePart,
    sort: { ask: "How many parts do you clap?", bins: [["3", "3 parts (re·mem·ber)"], ["4", "4 parts (wa·ter·mel·on)"]], of: (w) => String(syllableCount[w]) },
    sentences: ["Remember to take an umbrella.", "The elephant ate a banana.", "A caterpillar turns into a butterfly.", "The alligator is a fantastic animal.", "We ate watermelon and tomato salad."],
  },
  {
    id: "ck-ng-nk", title: "ck, ng, nk in longer words", short: "poc·ket · blan·ket",
    rule: "<b>ck</b> still comes right after a short vowel, even in the middle of a word (po<b>ck</b>et). Keep the glued sounds <b>ng</b> (spri<b>ng</b>) and <b>nk</b> (bla<b>nk</b>et) together too.",
    examples: ["po[ck]et", "str[ong]", "bl[ank]et"],
    words: parse(`
      po[ck]et|The coin is in my pocket.
      ja[ck]et|Zip up your jacket.
      ro[ck]et|The rocket went into space.
      ti[ck]et|You need a ticket to get in.
      chi[ck]en|The chicken laid an egg.
      bu[ck]et|Fill the bucket with sand.
      str[ong]|The wind is very strong.
      spr[ing]|Flowers bloom in spring.
      str[ing]|Tie the kite to a string.
      even[ing]|We read in the evening.
      bl[ank]et|I sleep with a warm blanket.
      th[ank]ful|I am thankful for my friends.
      shr[ink]|Hot water made my sweater shrink.
      ch[unk]|I ate a chunk of cheese.
      sk[unk]|The skunk has a white stripe.`),
    sort: { ask: "Which spelling do you hear?", bins: [["ck", "ck (pocket)"], ["ng", "ng (spring)"], ["nk", "nk (blanket)"]], of: (w) => (w.includes("ck") ? "ck" : w.includes("nk") ? "nk" : "ng") },
    sentences: ["The rocket ticket is in my jacket pocket.", "A strong wind blew in the spring.", "The chicken hid behind the bucket.", "I am thankful for my warm blanket.", "We saw a skunk in the evening."],
  },
];

export const MIXED_SENTENCES2 = [
  "We could hear laughter throughout the building.",
  "My grandmother brought a beautiful blanket.",
  "Everyone thought the castle was fantastic.",
  "Their neighbor already bought a ticket.",
  "Would you like another pancake for breakfast?",
  "I stayed inside because the weather was cold.",
  "My favorite animal is the elephant.",
  "We hurried home and listened to the storm.",
  "Someone left a heavy bucket in the garden.",
  "Where were you on Saturday morning?",
];

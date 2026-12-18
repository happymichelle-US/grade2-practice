// Short read-and-find-the-fact passages about space. Each question names the
// sentence ("from", counted from 0) that holds the answer, so the page can
// show the child where to look back.
export const PASSAGES = [
  {
    id: "moon", title: "Our Moon", icon: "🌙",
    text: [
      "The Moon is Earth's closest neighbor in space.",
      "It does not make its own light.",
      "The Moon shines because light from the Sun bounces off it.",
      "The Moon has no air and no water to drink.",
      "Its ground is covered with gray dust and big holes called craters.",
      "Astronauts first walked on the Moon in 1969.",
    ],
    questions: [
      { ask: "Why does the Moon shine?", from: 2, options: [{ label: "Light from the Sun bounces off it.", ok: true }, { label: "It makes its own light." }, { label: "It is on fire." }] },
      { ask: "What are the big holes on the Moon called?", from: 4, options: [{ label: "craters", ok: true }, { label: "caves" }, { label: "lakes" }] },
      { ask: "What does the Moon NOT have?", from: 3, options: [{ label: "air", ok: true }, { label: "dust" }, { label: "craters" }] },
      { ask: "When did astronauts first walk on the Moon?", from: 5, options: [{ label: "in 1969", ok: true }, { label: "last year" }, { label: "never" }] },
    ],
  },
  {
    id: "planets", title: "The Planets", icon: "🪐",
    text: [
      "Eight planets travel around the Sun.",
      "Mercury is the planet closest to the Sun.",
      "Jupiter is the biggest planet.",
      "It is so big that more than one thousand Earths could fit inside it.",
      "Saturn has bright rings made of ice and rock.",
      "Earth is the only planet where we know living things are found.",
    ],
    questions: [
      { ask: "How many planets travel around the Sun?", from: 0, options: [{ label: "eight", ok: true }, { label: "four" }, { label: "one thousand" }] },
      { ask: "Which planet is the biggest?", from: 2, options: [{ label: "Jupiter", ok: true }, { label: "Mercury" }, { label: "Earth" }] },
      { ask: "What are Saturn's rings made of?", from: 4, options: [{ label: "ice and rock", ok: true }, { label: "fire" }, { label: "gray dust" }] },
      { ask: "Which planet is closest to the Sun?", from: 1, options: [{ label: "Mercury", ok: true }, { label: "Saturn" }, { label: "Jupiter" }] },
    ],
  },
  {
    id: "sun", title: "The Sun Is a Star", icon: "☀️",
    text: [
      "The Sun is a star, just like the stars we see at night.",
      "It looks much bigger and brighter because it is the closest star to Earth.",
      "The Sun is a giant ball of very hot gas.",
      "It gives Earth light and heat.",
      "Plants need sunlight to grow.",
      "Never look right at the Sun, because it can hurt your eyes.",
    ],
    questions: [
      { ask: "Why does the Sun look bigger than other stars?", from: 1, options: [{ label: "It is the closest star to Earth.", ok: true }, { label: "It is the only star." }, { label: "It is made of ice." }] },
      { ask: "What is the Sun made of?", from: 2, options: [{ label: "very hot gas", ok: true }, { label: "rock and dust" }, { label: "water" }] },
      { ask: "What do plants need to grow?", from: 4, options: [{ label: "sunlight", ok: true }, { label: "moonlight" }, { label: "rings" }] },
      { ask: "Why should you never look right at the Sun?", from: 5, options: [{ label: "It can hurt your eyes.", ok: true }, { label: "It is too far away." }, { label: "It is only there at night." }] },
    ],
  },
  {
    id: "telescope", title: "Looking Up", icon: "🔭",
    text: [
      "A telescope helps people see things that are very far away.",
      "It makes stars and planets look bigger and clearer.",
      "Scientists who study space are called astronomers.",
      "Some telescopes are so big that they sit inside round buildings with a roof that opens.",
      "One telescope even floats in space, high above the clouds.",
    ],
    questions: [
      { ask: "What does a telescope help people do?", from: 0, options: [{ label: "see things that are far away", ok: true }, { label: "hear the stars" }, { label: "fly to the Moon" }] },
      { ask: "What are scientists who study space called?", from: 2, options: [{ label: "astronomers", ok: true }, { label: "astronauts" }, { label: "farmers" }] },
      { ask: "Where does one telescope float?", from: 4, options: [{ label: "in space", ok: true }, { label: "in the ocean" }, { label: "on a lake" }] },
    ],
  },
];

// Level 2: the same four topics, with longer stories and how/why questions.
export const PASSAGES2 = [
  {
    id: "moon", title: "Why the Moon Looks Different", icon: "🌙",
    text: [
      "Some nights the Moon looks round, and other nights it looks like a thin slice.",
      "The Moon does not really change its shape.",
      "The Sun lights up one half of the Moon at a time.",
      "As the Moon travels around Earth, we see different amounts of the lit half.",
      "The different shapes we see are called phases.",
      "When we can see all of the lit half, we call it a full moon.",
      "When the lit half faces away from us, the Moon is hard to see, and we call it a new moon.",
      "It takes about one month for the Moon to go through all of its phases.",
    ],
    questions: [
      { ask: "Why does the Moon seem to change shape?", from: 3, options: [{ label: "We see different amounts of the lit half.", ok: true }, { label: "Pieces of the Moon break off." }, { label: "The Moon grows and shrinks." }] },
      { ask: "What does the word phases mean in this story?", from: 4, options: [{ label: "the different Moon shapes we see", ok: true }, { label: "the people who study the Moon" }, { label: "the holes on the Moon" }] },
      { ask: "When is there a full moon?", from: 5, options: [{ label: "when we can see all of the lit half", ok: true }, { label: "when the lit half faces away from us" }, { label: "every night" }] },
      { ask: "Why is a new moon hard to see?", from: 6, options: [{ label: "The lit half faces away from us.", ok: true }, { label: "The Moon is too far from the Sun." }, { label: "The Moon is gone." }] },
      { ask: "About how long does it take to go through all the phases?", from: 7, options: [{ label: "one month", ok: true }, { label: "one day" }, { label: "one year" }] },
    ],
  },
  {
    id: "planets", title: "Rocky Planets and Giant Planets", icon: "🪐",
    text: [
      "The eight planets can be sorted into two groups.",
      "The four planets closest to the Sun are small and rocky.",
      "They are Mercury, Venus, Earth, and Mars.",
      "The other four planets are giants.",
      "Jupiter and Saturn are giants made mostly of gas.",
      "Uranus and Neptune are called ice giants.",
      "They are very far from the Sun, so they are very cold.",
      "You could not stand on a giant planet, because it has no hard ground.",
    ],
    questions: [
      { ask: "How are Mercury and Mars alike?", from: 1, options: [{ label: "They are both small and rocky.", ok: true }, { label: "They are both made of gas." }, { label: "They are both very cold giants." }] },
      { ask: "How many planets are giants?", from: 3, options: [{ label: "four", ok: true }, { label: "two" }, { label: "eight" }] },
      { ask: "Which planet is made mostly of gas?", from: 4, options: [{ label: "Saturn", ok: true }, { label: "Venus" }, { label: "Earth" }] },
      { ask: "Why are Uranus and Neptune so cold?", from: 6, options: [{ label: "They are very far from the Sun.", ok: true }, { label: "They are very small." }, { label: "They have no moons." }] },
      { ask: "Why could you not stand on Jupiter?", from: 7, options: [{ label: "It has no hard ground.", ok: true }, { label: "It is too small." }, { label: "It is covered with sharp rocks." }] },
    ],
  },
  {
    id: "sun", title: "Why We Have Day and Night", icon: "☀️",
    text: [
      "Every day the Sun seems to rise, cross the sky, and set.",
      "It looks like the Sun is moving around us, but really Earth is turning.",
      "Earth spins all the way around about once every 24 hours.",
      "The side of Earth that faces the Sun has day.",
      "The side that faces away from the Sun has night.",
      "So when it is noon for you, it is the middle of the night on the other side of the world.",
      "Earth also travels around the Sun.",
      "One full trip around the Sun takes about one year.",
    ],
    questions: [
      { ask: "Why does the Sun seem to move across the sky?", from: 1, options: [{ label: "Earth is turning.", ok: true }, { label: "The Sun flies around Earth." }, { label: "The wind pushes the Sun." }] },
      { ask: "How long does it take Earth to spin around once?", from: 2, options: [{ label: "about 24 hours", ok: true }, { label: "about one month" }, { label: "about one year" }] },
      { ask: "Which side of Earth has night?", from: 4, options: [{ label: "the side that faces away from the Sun", ok: true }, { label: "the side that faces the Sun" }, { label: "both sides at the same time" }] },
      { ask: "You are eating lunch at noon. What might a child on the other side of the world be doing?", from: 5, options: [{ label: "sleeping", ok: true }, { label: "eating lunch at noon too" }, { label: "playing in the bright sun" }] },
      { ask: "What takes about one year?", from: 7, options: [{ label: "one trip around the Sun", ok: true }, { label: "one spin of Earth" }, { label: "one night" }] },
    ],
  },
  {
    id: "telescope", title: "Telescopes Big and Small", icon: "🔭",
    text: [
      "About four hundred years ago, Galileo pointed a small telescope at the night sky.",
      "He discovered four moons traveling around Jupiter.",
      "Today, the biggest telescopes use curved mirrors to collect light.",
      "A bigger mirror collects more light, so it can show things that are dimmer and farther away.",
      "Many telescopes are built on mountaintops, where the air is clear and dry.",
      "The James Webb Space Telescope works far out in space.",
      "Its big mirror has 18 pieces, and it was folded up to fit inside a rocket.",
    ],
    questions: [
      { ask: "What did Galileo discover?", from: 1, options: [{ label: "four moons around Jupiter", ok: true }, { label: "the first rocket" }, { label: "a mountain on Earth" }] },
      { ask: "Why is a bigger mirror better?", from: 3, options: [{ label: "It collects more light.", ok: true }, { label: "It is easier to carry." }, { label: "It makes the sky darker." }] },
      { ask: "What does dimmer mean in this story?", from: 3, options: [{ label: "less bright", ok: true }, { label: "much hotter" }, { label: "closer to us" }] },
      { ask: "Why are telescopes built on mountaintops?", from: 4, options: [{ label: "The air is clear and dry there.", ok: true }, { label: "Mountains are near the Moon." }, { label: "It is warmer there." }] },
      { ask: "How did the big mirror fit inside a rocket?", from: 6, options: [{ label: "It was folded up.", ok: true }, { label: "It was melted." }, { label: "The rocket pulled it on a rope." }] },
    ],
  },
];

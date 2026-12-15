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
export const passageById = (id) => PASSAGES.find((p) => p.id === id);

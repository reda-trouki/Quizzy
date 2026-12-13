/** Demo data. Run with `npm run db:seed`. Safe to re-run: it skips when data exists. */
import { randomUUID } from "node:crypto";

import bcrypt from "bcryptjs";
import { eq, like } from "drizzle-orm";

import { levelForXp } from "../../lib/game/levels";
import { db } from "./client";
import { attemptAnswers, attempts, questions, quizzes, userBadges, users } from "./schema";

type Q = { p: string; o?: string[]; a: number | string[]; t?: "mcq" | "tf" | "type"; e?: string };

const mcq = (p: string, o: string[], a: number, e = ""): Q => ({ p, o, a, e });
const tf = (p: string, truth: boolean, e = ""): Q => ({ p, o: ["True", "False"], a: truth ? 0 : 1, t: "tf", e });
const typed = (p: string, a: string[], e = ""): Q => ({ p, a, t: "type", e });

const QUIZZES = [
  {
    slug: "SOLAR7", title: "Solar System Showdown", category: "science", difficulty: "easy", plays: 1280,
    description: "Planets, moons and the occasional black hole. Blast off!",
    qs: [
      mcq("Which planet is closest to the Sun?", ["Venus", "Mercury", "Mars", "Earth"], 1, "Mercury orbits the Sun every 88 days."),
      mcq("Which planet has the most famous rings?", ["Jupiter", "Neptune", "Saturn", "Uranus"], 2),
      tf("The Sun is a star.", true, "It's a G-type main-sequence star."),
      mcq("What is the largest planet in our solar system?", ["Saturn", "Jupiter", "Neptune", "Earth"], 1),
      typed("Which planet is known as the Red Planet?", ["Mars"], "Iron oxide dust gives Mars its colour."),
      mcq("How many planets are in the solar system?", ["7", "8", "9", "10"], 1, "Pluto was reclassified as a dwarf planet in 2006."),
      tf("A day on Venus is longer than its year.", true, "Venus spins very slowly: one day is about 243 Earth days."),
      mcq("What is the name of Earth's only natural satellite?", ["Phobos", "Titan", "The Moon", "Europa"], 2),
      typed("Which planet spins on its side?", ["Uranus"], "Uranus is tilted about 98 degrees."),
      mcq("Roughly how long does sunlight take to reach Earth?", ["8 seconds", "8 minutes", "8 hours", "8 days"], 1),
    ],
  },
  {
    slug: "CAPIT4", title: "Capital Cities Sprint", category: "geography", difficulty: "medium", plays: 940,
    description: "Can you name the capital before the clock runs out?",
    qs: [
      typed("What is the capital of Australia?", ["Canberra"], "Not Sydney! Canberra was purpose-built as the capital."),
      typed("What is the capital of Canada?", ["Ottawa"]),
      mcq("Which city is the capital of Morocco?", ["Casablanca", "Marrakech", "Rabat", "Fez"], 2),
      mcq("What is the capital of Brazil?", ["Rio de Janeiro", "São Paulo", "Brasília", "Salvador"], 2),
      tf("Istanbul is the capital of Turkey.", false, "The capital is Ankara."),
      typed("What is the capital of Japan?", ["Tokyo"]),
      mcq("Which of these capitals is the furthest south?", ["Wellington", "Cape Town", "Buenos Aires", "Santiago"], 0),
    ],
  },
  {
    slug: "MOVIE9", title: "Movie Magic Marathon", category: "film", difficulty: "medium", plays: 2210,
    description: "Quotes, directors and plot twists from the big screen.",
    qs: [
      mcq("Who directed Jurassic Park (1993)?", ["James Cameron", "Steven Spielberg", "Ridley Scott", "George Lucas"], 1),
      mcq("Which film features the line 'I'll be back'?", ["Predator", "RoboCop", "The Terminator", "Commando"], 2),
      tf("Titanic won 11 Academy Awards.", true, "It tied the record with Ben-Hur and later The Return of the King."),
      mcq("What is the name of the toy cowboy in Toy Story?", ["Buzz", "Woody", "Rex", "Slinky"], 1),
      typed("Which studio made Spirited Away?", ["Studio Ghibli", "Ghibli"]),
      mcq("In which film do you find the Shire?", ["Narnia", "Harry Potter", "The Lord of the Rings", "Eragon"], 2),
      mcq("Who played Jack Sparrow?", ["Orlando Bloom", "Johnny Depp", "Brad Pitt", "Tom Hardy"], 1),
    ],
  },
  {
    slug: "FOOD55", title: "Foodie Face-Off", category: "food", difficulty: "easy", plays: 610,
    description: "From sushi to sourdough. How well do you know your plate?",
    qs: [
      mcq("Which country invented pizza?", ["France", "Italy", "Greece", "Spain"], 1),
      mcq("What is the main ingredient of guacamole?", ["Tomato", "Avocado", "Pepper", "Lime"], 1),
      tf("Tomatoes are botanically a fruit.", true),
      typed("What fish is traditionally used in sushi rolls with nori and rice, often raw and orange?", ["Salmon"]),
      mcq("Which spice is the most expensive by weight?", ["Vanilla", "Saffron", "Cardamom", "Cinnamon"], 1),
      mcq("Tagine is a traditional dish from which region?", ["North Africa", "Scandinavia", "South America", "East Asia"], 0),
    ],
  },
  {
    slug: "CODE88", title: "Web Dev Brain Teasers", category: "tech", difficulty: "hard", plays: 430,
    description: "HTML, CSS, JavaScript and the odd browser quirk.",
    qs: [
      mcq("What does CSS stand for?", ["Computer Style Sheets", "Cascading Style Sheets", "Creative Style System", "Colorful Style Sheets"], 1),
      mcq("Which keyword declares a block-scoped variable in JavaScript?", ["var", "let", "def", "dim"], 1),
      tf("`typeof null` returns \"object\" in JavaScript.", true, "A famous historical quirk of the language."),
      typed("Which HTML tag creates a hyperlink?", ["a", "<a>", "anchor"]),
      mcq("What does `===` check in JavaScript?", ["Value only", "Type only", "Value and type", "Reference only"], 2),
      mcq("Which HTTP status code means 'Not Found'?", ["200", "301", "404", "500"], 2),
      mcq("Which CSS property controls the stacking order of positioned elements?", ["order", "z-index", "stack", "layer"], 1),
    ],
  },
  {
    slug: "ANCI42", title: "Ancient Civilizations", category: "history", difficulty: "medium", plays: 760,
    description: "Pharaohs, emperors and the wonders they left behind.",
    qs: [
      mcq("Which civilization built the pyramids of Giza?", ["Romans", "Egyptians", "Greeks", "Mayans"], 1),
      mcq("Who was the first emperor of Rome?", ["Julius Caesar", "Nero", "Augustus", "Trajan"], 2, "Caesar was dictator; Augustus became the first emperor in 27 BC."),
      tf("The Great Wall of China is visible from the Moon with the naked eye.", false, "A popular myth. It is far too narrow to see from the Moon."),
      typed("Which ancient city was destroyed by Mount Vesuvius in 79 AD?", ["Pompeii"], "Herculaneum was buried too."),
      mcq("The Parthenon stands in which city?", ["Rome", "Athens", "Sparta", "Alexandria"], 1),
      mcq("What writing system did ancient Egyptians use?", ["Cuneiform", "Hieroglyphs", "Runes", "Linear B"], 1),
      mcq("Which empire was ruled by Cyrus the Great?", ["Persian", "Ottoman", "Mongol", "Byzantine"], 0),
      tf("The Library of Alexandria was in Egypt.", true),
    ],
  },
  {
    slug: "BALL10", title: "Sports Trivia Blitz", category: "sport", difficulty: "easy", plays: 1520,
    description: "Goals, records and legends from the world of sport.",
    qs: [
      mcq("How many players are on the pitch for one football team?", ["9", "10", "11", "12"], 2),
      mcq("Which country has won the most men's World Cups?", ["Germany", "Argentina", "Italy", "Brazil"], 3),
      typed("In which sport would you perform a slam dunk?", ["Basketball"]),
      mcq("How many rings are on the Olympic flag?", ["4", "5", "6", "7"], 1),
      tf("A marathon is 42.195 kilometres long.", true),
      mcq("Which sport uses a shuttlecock?", ["Tennis", "Squash", "Badminton", "Golf"], 2),
      mcq("In tennis, what score comes after 30?", ["35", "40", "45", "50"], 1),
    ],
  },
  {
    slug: "TUNE77", title: "Name That Genre", category: "music", difficulty: "medium", plays: 880,
    description: "From jazz to K-pop: how well do you know your music?",
    qs: [
      mcq("Which instrument has 88 keys?", ["Organ", "Piano", "Accordion", "Harp"], 1),
      mcq("Which genre was born in New Orleans?", ["Jazz", "Techno", "Country", "Reggae"], 0),
      typed("How many strings does a standard guitar have?", ["6", "six"]),
      mcq("Which band released 'Bohemian Rhapsody'?", ["The Beatles", "Queen", "Led Zeppelin", "Pink Floyd"], 1),
      tf("Reggae music originated in Jamaica.", true),
      mcq("What do we call a song sung without instruments?", ["Falsetto", "A cappella", "Staccato", "Crescendo"], 1),
      mcq("Which of these is a woodwind instrument?", ["Trumpet", "Violin", "Clarinet", "Cello"], 2),
    ],
  },
  {
    slug: "FLAG33", title: "Flags and Landmarks", category: "geography", difficulty: "hard", plays: 520,
    description: "Rivers, mountains and monuments from every continent.",
    qs: [
      mcq("Which is the longest river in Africa?", ["Congo", "Niger", "Nile", "Zambezi"], 2),
      typed("Which mountain is the highest above sea level?", ["Mount Everest", "Everest"]),
      mcq("The Taj Mahal is in which country?", ["Pakistan", "India", "Bangladesh", "Nepal"], 1),
      mcq("Which desert is the largest hot desert?", ["Gobi", "Kalahari", "Sahara", "Arabian"], 2),
      tf("Russia spans more than 10 time zones.", true, "It spans 11."),
      mcq("Which country has a maple leaf on its flag?", ["Canada", "Japan", "Switzerland", "Peru"], 0),
      mcq("What is the smallest country in the world?", ["Monaco", "Vatican City", "San Marino", "Malta"], 1),
    ],
  },
  {
    slug: "BODY12", title: "Human Body Basics", category: "science", difficulty: "easy", plays: 690,
    description: "Bones, brains and everything in between.",
    qs: [
      mcq("How many bones does an adult human have?", ["106", "206", "306", "406"], 1),
      mcq("Which organ pumps blood around the body?", ["Liver", "Lungs", "Heart", "Kidney"], 2),
      typed("What is the largest organ of the human body?", ["Skin"]),
      tf("Humans use only 10% of their brains.", false, "A myth. We use virtually all of our brain."),
      mcq("Which blood cells carry oxygen?", ["White", "Red", "Platelets", "Plasma"], 1),
      mcq("What is the hardest substance in the human body?", ["Bone", "Enamel", "Nail", "Cartilage"], 1),
    ],
  },
  {
    slug: "WILD21", title: "Animal Kingdom", category: "science", difficulty: "easy", plays: 1340,
    description: "Fast, strong, weird and wonderful animals.",
    qs: [
      mcq("What is the fastest land animal?", ["Lion", "Cheetah", "Horse", "Gazelle"], 1),
      mcq("Which mammal can fly?", ["Flying squirrel", "Bat", "Sugar glider", "Lemur"], 1),
      tf("Octopuses have three hearts.", true),
      typed("What is a baby kangaroo called?", ["Joey"]),
      mcq("Which is the largest animal ever?", ["Blue whale", "African elephant", "Megalodon", "Brontosaurus"], 0),
      mcq("How many legs does a spider have?", ["6", "8", "10", "12"], 1),
      mcq("Which bird cannot fly?", ["Owl", "Penguin", "Eagle", "Swan"], 1),
    ],
  },
  {
    slug: "GAME64", title: "Gaming Legends", category: "tech", difficulty: "medium", plays: 1710,
    description: "Consoles, characters and classics across the decades.",
    qs: [
      mcq("Which plumber is Nintendo's mascot?", ["Luigi", "Mario", "Wario", "Toad"], 1),
      mcq("In which game do you mine blocks and craft items?", ["Roblox", "Terraria", "Minecraft", "Fortnite"], 2),
      typed("What is the name of the princess Mario usually rescues?", ["Peach", "Princess Peach"]),
      tf("Tetris was created in the Soviet Union.", true),
      mcq("Which company makes the PlayStation?", ["Microsoft", "Sony", "Sega", "Nintendo"], 1),
      mcq("What is the main currency in Animal Crossing?", ["Rupees", "Bells", "Coins", "Gil"], 1),
      mcq("Which character is Sonic's sidekick?", ["Knuckles", "Tails", "Shadow", "Amy"], 1),
    ],
  },
  {
    slug: "BAKE90", title: "Bake Off Basics", category: "food", difficulty: "medium", plays: 470,
    description: "Flour, butter and a pinch of science.",
    qs: [
      mcq("Which ingredient makes bread rise?", ["Salt", "Yeast", "Sugar", "Butter"], 1),
      mcq("Croissants originally come from which country?", ["France", "Austria", "Italy", "Belgium"], 1, "They descend from the Austrian kipferl."),
      typed("What do you call a dough that has no yeast and is flat, like in Mexican cuisine?", ["Tortilla"]),
      tf("Baking soda and baking powder are the same thing.", false),
      mcq("Which spice is used in gingerbread?", ["Ginger", "Paprika", "Turmeric", "Cumin"], 0),
      mcq("What is the main ingredient in meringue?", ["Egg whites", "Cream", "Butter", "Flour"], 0),
    ],
  },
] as const;

const USERS = [
  { name: "Maya", avatar: "maya7x3k", email: "maya@demo.quizzy", xp: 2450, streak: 9 },
  { name: "Omar", avatar: "omar2q9d", email: "omar@demo.quizzy", xp: 1980, streak: 4 },
  { name: "Lena", avatar: "lena8m4v", email: "lena@demo.quizzy", xp: 1610, streak: 12 },
  { name: "Theo", avatar: "theo5c1z", email: "theo@demo.quizzy", xp: 980, streak: 2 },
  { name: "Aya", avatar: "aya9w6bt", email: "aya@demo.quizzy", xp: 420, streak: 1 },
];

const passwordHash = await bcrypt.hash("quizzy123", 10);
const now = Date.now();
const day = 86_400_000;

// Demo players: create them once, reuse them on later runs, and give old ones an avatar.
let userRows = await db.select().from(users).where(like(users.email, "%@demo.quizzy"));
const isFirstRun = userRows.length === 0;
if (isFirstRun) {
  const fresh = USERS.map((u) => ({
    id: randomUUID(), ...u, passwordHash, showOnBoards: true,
    lastPlayedOn: new Date(now).toISOString().slice(0, 10), createdAt: new Date(now - 30 * day),
  }));
  await db.insert(users).values(fresh);
  userRows = await db.select().from(users).where(like(users.email, "%@demo.quizzy"));
} else {
  for (const u of USERS) await db.update(users).set({ avatar: u.avatar }).where(eq(users.email, u.email));
}

// Quizzes are added only when their code is missing, so re-running the seed is safe and tops up new ones.
const have = new Set((await db.select({ slug: quizzes.slug }).from(quizzes)).map((q) => q.slug));
let added = 0;

for (const [i, quiz] of QUIZZES.entries()) {
  if (have.has(quiz.slug)) continue;
  added++;
  const author = userRows[i % userRows.length]!;
  const quizId = randomUUID();
  const createdAt = new Date(now - (QUIZZES.length - i) * day);
  await db.insert(quizzes).values({
    id: quizId, slug: quiz.slug, authorId: author.id, title: quiz.title, description: quiz.description,
    category: quiz.category, difficulty: quiz.difficulty, status: "published", visibility: "public",
    plays: quiz.plays, createdAt, updatedAt: createdAt,
  });
  const rows = quiz.qs.map((q: Q, position: number) => ({
    id: randomUUID(), quizId, position, type: q.t ?? "mcq", prompt: q.p, options: q.o ?? [], answer: q.a,
    timeLimit: 20, points: 100, explanation: q.e ?? "",
  }));
  await db.insert(questions).values(rows);

  // A few completed rounds so leaderboards aren't empty.
  for (const [j, player] of userRows.entries()) {
    const correct = Math.max(1, rows.length - ((i + j) % 3) - (j % 2));
    const score = correct * 135 - j * 20;
    const attemptId = randomUUID();
    const completedAt = new Date(now - (j + 1) * (day / 3));
    await db.insert(attempts).values({
      id: attemptId, quizId, userId: player.id, nickname: player.name, status: "completed",
      order: rows.map((r) => r.id), currentIndex: rows.length - 1, score, correctCount: correct,
      xpEarned: Math.round(score / 10) + 25, xpBefore: 0, durationMs: 40_000 + j * 7_000 + i * 3_000,
      startedAt: new Date(completedAt.getTime() - 60_000), completedAt,
    });
    await db.insert(attemptAnswers).values(rows.map((r, k) => ({
      attemptId, questionId: r.id, response: "", correct: k < correct, elapsedMs: 5000 + k * 400,
      points: k < correct ? 135 : 0, speedBonus: k < correct ? 35 : 0, streakBonus: 0,
    })));
  }
}

if (isFirstRun) {
  await db.insert(userBadges).values([
    { userId: userRows[0]!.id, badgeId: "quiz_maker", earnedAt: new Date() },
    { userId: userRows[0]!.id, badgeId: "perfect_round", earnedAt: new Date() },
    { userId: userRows[2]!.id, badgeId: "streak_7", earnedAt: new Date() },
  ]);
}

console.log(`Seed done: ${added} new quiz(zes) added (${QUIZZES.length} in the catalogue).`);
console.log("Demo login: maya@demo.quizzy / quizzy123");
console.log(`(Top demo player is level ${levelForXp(USERS[0]!.xp)}.)`);

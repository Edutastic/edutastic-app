export type Choice = { art: string; label: string };
export type Scene = { title: string; text: string; art: readonly string[] };

export type Question = {
  id: string;
  prompt: string;
  art: readonly string[];
  choices: readonly [Choice, Choice, Choice];
  correct: 0 | 1 | 2;
  success: string;
  hint: string;
};

type Guided =
  | { kind: "count"; prompt: string; art: string; count: number }
  | { kind: "explore"; prompt: string; items: readonly Choice[] }
  | { kind: "choose"; explanation: string; question: Question }
  | { kind: "split"; prompt: string };

export type LessonModule = {
  story: readonly [Scene, Scene, Scene];
  guided: Guided;
  exercises: readonly [Question, Question, Question];
  test: Question;
};

const choice = (art: string, label: string = art): Choice => ({ art, label });
const circle = choice("🔵", "Circle");
const square = choice("🟨", "Square");
const triangle = choice("🔺", "Triangle");
const red = choice("🔴", "Red light");
const blue = choice("🔵", "Blue light");
const yellow = choice("🟡", "Yellow light");
const pair = (first: number, second: number, icon = "🫐") =>
  choice(`🍽️ ${icon.repeat(first)}  |  🍽️ ${icon.repeat(second)}`,
    `First plate: ${first}. Second plate: ${second}.`);

export const modules: Record<string, LessonModule | undefined> = {
  "number-forest": {
    story: [
      { title: "Welcome to Number Forest", text: "Fox is waiting under the apple tree. He has a hungry tummy and a little problem.", art: ["🌳", "🦊", "🍎"] },
      { title: "Fox lost his apples", text: "Fox collected five apples for his snack, but they rolled away. Can you help him find them?", art: ["🦊", "💭", "🍎", "🍎", "🍎", "🍎", "🍎"] },
      { title: "Let’s count together", text: "We will touch one apple at a time and say the numbers out loud. Ready, little explorer?", art: ["1️⃣", "2️⃣", "3️⃣", "4️⃣", "5️⃣"] },
    ],
    guided: { kind: "count", prompt: "Tap each apple as we count together.", art: "🍎", count: 5 },
    exercises: [
      { id: "forest-apples", prompt: "How many apples are here?", art: ["🍎", "🍎", "🍎"],
        choices: [choice("2"), choice("3"), choice("4")], correct: 1,
        success: "Three apples! Great counting.", hint: "Point to each apple once as you count." },
      { id: "forest-butterflies", prompt: "Find four butterflies.", art: ["🦋", "🦋", "🦋", "🦋"],
        choices: [choice("🦋 🦋 🦋", "Three butterflies"), choice("🦋 🦋 🦋 🦋", "Four butterflies"), choice("🦋 🦋 🦋 🦋 🦋", "Five butterflies")], correct: 1,
        success: "Four butterflies! They are ready to fly.", hint: "Count the butterflies in one group at a time." },
      { id: "forest-acorns", prompt: "Give the squirrel two acorns.", art: ["🌰", "🌰"],
        choices: [choice("🌰", "One acorn"), choice("🌰 🌰", "Two acorns"), choice("🌰 🌰 🌰", "Three acorns")], correct: 1,
        success: "Two acorns! The squirrel is very happy.", hint: "Count each acorn in the group before you pick it." },
    ],
    test: { id: "forest-test", prompt: "Squirrel needs three acorns. Which group has three?", art: ["🐿️"],
      choices: [choice("🌰 🌰", "Two acorns"), choice("🌰 🌰 🌰", "Three acorns"), choice("🌰 🌰 🌰 🌰", "Four acorns")], correct: 1,
      success: "Three acorns! The squirrel is ready for supper.", hint: "Try counting one group at a time." },
  },
  "shape-castle": {
    story: [
      { title: "Welcome to Shape Castle", text: "The castle is getting ready for a party. Three windows need new panes.", art: ["🏰", "🪟", "🎉"] },
      { title: "Look at the corners", text: "A circle is round. It has no corners. A triangle has three corners. A square has four sides and four corners.", art: ["🔵", "🔺", "🟨"] },
      { title: "Help the builder", text: "The builder needs panes that match the window shapes. Let’s look at the shapes together.", art: ["👷", "🪟", "🔵", "🔺", "🟨"] },
    ],
    guided: { kind: "explore", prompt: "Tap each pane to hear its shape and corners.", items: [
      choice("🔺", "Triangle. It has three corners."),
      choice("🔵", "Circle. It is round and has no corners."),
      choice("🟨", "Square. It has four sides and four corners."),
    ] },
    exercises: [
      { id: "castle-window", prompt: "Which pane fits the round window?", art: ["⚪"],
        choices: [triangle, circle, square], correct: 1,
        success: "The circle fits the round window.", hint: "Look for a pane with a smooth, round edge." },
      { id: "castle-roof", prompt: "Find the tile with three corners.", art: [],
        choices: [square, circle, triangle], correct: 2,
        success: "The triangle has three corners.", hint: "Point to each corner as you count." },
      { id: "castle-sort", prompt: "Which basket holds only squares?", art: ["🟨"],
        choices: [choice("🟨 🟨", "Two squares"), choice("🟨 🔵", "A square and a circle"), choice("🔺 🔺", "Two triangles")], correct: 0,
        success: "Both tiles in that basket are squares.", hint: "Check both tiles against the square above." },
    ],
    test: { id: "castle-test", prompt: "Which flag has no corners?", art: [],
      choices: [choice("🟪", "Square"), choice("🔻", "Triangle"), choice("🟠", "Circle")], correct: 2,
      success: "The circle has no corners.", hint: "Look all the way around each shape." },
  },
  "giants-garden": {
    story: [
      { title: "Welcome to Giants’ Garden", text: "Two giants are picking berries for the celebration.", art: ["🌻", "🧺", "🫐"] },
      { title: "More berries", text: "This basket has two berries. That basket has four. Four is more than two.", art: ["🧺 🫐🫐", "🧺 🫐🫐🫐🫐"] },
      { title: "Look at size, too", text: "One plant is tall and one is short. Put their pots side by side to see which reaches higher.", art: ["🌱", "🌻"] },
    ],
    guided: { kind: "choose", explanation: "One basket has two berries and one has four. Point to one berry at a time in each basket.", question: {
      id: "garden-together", prompt: "Tap the basket with more berries.", art: [],
      choices: [choice("🧺 🫐🫐", "Basket with two berries"), choice("🧺 🫐🫐🫐🫐", "Basket with four berries"), choice("🤝", "Same amount")], correct: 1,
      success: "Four is more than two. That basket has more berries.", hint: "Count the berries inside each basket." },
    },
    exercises: [
      { id: "garden-fewer", prompt: "Which basket has fewer carrots?", art: ["🥕"],
        choices: [choice("🥕🥕🥕", "Three carrots"), choice("🥕🥕🥕🥕", "Four carrots"), choice("🥕", "One carrot")], correct: 2,
        success: "One carrot is fewer than three or four.", hint: "Find the basket with the smallest number of carrots." },
      { id: "garden-equal", prompt: "Pick the tray with as many flowers as this one.", art: ["🌼", "🌼", "🌼"],
        choices: [choice("🌷🌷🌷", "Three flowers"), choice("🌷🌷", "Two flowers"), choice("🌷🌷🌷🌷", "Four flowers")], correct: 0,
        success: "Three flowers on each tray. That’s the same amount.", hint: "Count the flowers on the first tray, then find the same number." },
      { id: "garden-length", prompt: "Which garden path is longest? The paving stones are all the same size.", art: [],
        choices: [choice("🟫🟫", "Path with two stones"), choice("🟫🟫🟫🟫", "Path with four stones"), choice("🟫🟫🟫", "Path with three stones")], correct: 1,
        success: "The four-stone path reaches the farthest.", hint: "Look from the first stone to the last stone in each path." },
    ],
    test: { id: "garden-test", prompt: "Which crate has more pumpkins than the giant’s crate?", art: ["🎃", "🎃", "🎃"],
      choices: [choice("🎃🎃🎃", "Three pumpkins"), choice("🎃🎃", "Two pumpkins"), choice("🎃🎃🎃🎃", "Four pumpkins")], correct: 2,
      success: "Four pumpkins is more than three.", hint: "Compare each crate with the giant’s crate." },
  },
  "potion-shop": {
    story: [
      { title: "Welcome to the Potion Shop", text: "The shopkeeper dropped a tray of magic ingredients. Now everything is mixed up.", art: ["🧙", "🧪", "🔴", "🔵", "🟡"] },
      { title: "Sort by colour", text: "Red ingredients go together, even when they have different shapes.", art: ["🔴", "🔺", "🔵"] },
      { title: "Change the sorting rule", text: "We can also sort by shape or size. Listen for the rule before choosing.", art: ["🧪", "🔶", "🔸", "🔵"] },
    ],
    guided: { kind: "choose", explanation: "The blue jar holds blue ingredients. They can be round or square.", question: {
      id: "potion-together", prompt: "What goes in the blue jar?", art: ["🫙", "🔵"],
      choices: [choice("🟥", "Red square"), choice("🟨", "Yellow square"), choice("🟦", "Blue square")], correct: 2,
      success: "The blue square matches the jar’s colour.", hint: "Look for the same colour as the dot on the jar." },
    },
    exercises: [
      { id: "potion-colour", prompt: "Which tray has only red ingredients?", art: ["🔴"],
        choices: [choice("🔺 🔴", "Red triangle and red circle"), choice("🔺 🟨", "Red triangle and yellow square"), choice("🔵 🔴", "Blue and red circles")], correct: 0,
        success: "Both ingredients are red, even though their shapes differ.", hint: "Check the colour of both ingredients." },
      { id: "potion-shape", prompt: "Which tray has only diamonds?", art: ["🔶"],
        choices: [choice("🔶 🔵", "Diamond and circle"), choice("🔶 🔷", "Orange and blue diamonds"), choice("🟠 🔵", "Two circles")], correct: 1,
        success: "Both are diamonds. Their colours can be different.", hint: "Check the shapes on the tray." },
      { id: "potion-size", prompt: "Which tray has only small orange diamonds?", art: ["🔶", "🔸"],
        choices: [choice("🔶 🔶", "Two large diamonds"), choice("🔸 🔶", "A small diamond and a large diamond"), choice("🔸 🔸", "Two small diamonds")], correct: 2,
        success: "Both orange diamonds on that tray are small.", hint: "Find two diamonds that are both the size of the little one." },
    ],
    test: { id: "potion-test", prompt: "Which two ingredients can go in the yellow jar?", art: ["🫙", "🟡"],
      choices: [choice("🔺 🔴", "Red triangle and red circle"), choice("🟡 🟨", "Yellow circle and yellow square"), choice("🟡 🔵", "Yellow circle and blue circle")], correct: 1,
      success: "Both ingredients are yellow. They belong together.", hint: "Check the colour of each ingredient in the pair." },
  },
  "pattern-bridge": {
    story: [
      { title: "Welcome to Pattern Bridge", text: "The bridge lights show the way to the picnic.", art: ["🌉", "🔴", "🔵"] },
      { title: "A pair that repeats", text: "Red, blue. Red, blue. The same pair repeats in the same order.", art: ["🔴", "🔵", "🔴", "🔵"] },
      { title: "A light went out", text: "One spot is dark. Look at the lights that repeat to work out what belongs there.", art: ["🔴", "🔵", "🔴", "❔"] },
    ],
    guided: { kind: "choose", explanation: "Say the pair with me. Red, blue. Red, blue. Now start the pair again.", question: {
      id: "bridge-together", prompt: "Which light comes next?", art: ["🔴", "🔵", "🔴", "🔵", "❔"],
      choices: [yellow, red, blue], correct: 1,
      success: "Red starts the pair again.", hint: "Look at the first light in each pair." },
    },
    exercises: [
      { id: "bridge-next", prompt: "Which light comes next?", art: ["🔵", "🟡", "🔵", "🟡", "❔"],
        choices: [blue, yellow, red], correct: 0,
        success: "Blue starts the blue, yellow pair again.", hint: "Point to the first light in each pair." },
      { id: "bridge-gap", prompt: "Which light fills the gap?", art: ["🔴", "🔵", "🔴", "❔", "🔴", "🔵"],
        choices: [red, yellow, blue], correct: 2,
        success: "Blue follows red every time in this row.", hint: "See which light comes after the first red light." },
      { id: "bridge-copy", prompt: "Which row copies the lights in the same order?", art: ["🟡", "🔴", "🟡", "🔴"],
        choices: [choice("🔴 🟡 🔴 🟡", "Red, yellow, red, yellow"), choice("🟡 🔴 🟡 🔴", "Yellow, red, yellow, red"), choice("🟡 🟡 🔴 🔴", "Yellow, yellow, red, red")], correct: 1,
        success: "Yellow, red, yellow, red. The rows match.", hint: "Compare the lights from left to right." },
    ],
    test: { id: "bridge-test", prompt: "What comes next in the flag pattern?", art: ["🟪", "🟩", "🟪", "🟩", "❔"],
      choices: [choice("🟩", "Green flag"), choice("🟨", "Yellow flag"), choice("🟪", "Purple flag")], correct: 2,
      success: "Purple comes next. Purple and green repeat.", hint: "Find the part that repeats." },
  },
  "picnic-village": {
    story: [
      { title: "Welcome to Picnic Village", text: "Rabbit brought five berries and two empty plates to the picnic.", art: ["🐰", "🧺", "🍽️", "🍽️"] },
      { title: "One group becomes two", text: "Rabbit puts two berries on one plate and three on the other. There are still five berries altogether.", art: ["🍽️ 🫐🫐", "🍽️ 🫐🫐🫐"] },
      { title: "Try another split", text: "One and four also make five. We can split the same group in different ways.", art: ["🍽️ 🫐", "🍽️ 🫐🫐🫐🫐"] },
    ],
    guided: { kind: "split", prompt: "Tap a plate to put the next berry on it. Put berries on both plates." },
    exercises: [
      { id: "picnic-five", prompt: "Which pair of plates has five berries altogether?", art: ["🧺"],
        choices: [pair(1, 1), pair(2, 3), pair(2, 2)], correct: 1,
        success: "Two berries and three berries make five.", hint: "Count across both plates in each choice." },
      { id: "picnic-three", prompt: "One berry is already on this plate. Pick the other plate so there are three berries altogether.", art: ["🍽️ 🫐"],
        choices: [choice("🍽️ 🫐🫐", "Two berries"), choice("🍽️ 🫐", "One berry"), choice("🍽️ 🫐🫐🫐", "Three berries")], correct: 0,
        success: "One berry and two berries make three.", hint: "Start your count with the berry already on the plate." },
      { id: "picnic-share", prompt: "Share four berries so both plates have the same number.", art: ["🫐", "🫐", "🫐", "🫐"],
        choices: [pair(1, 3), pair(1, 1), pair(2, 2)], correct: 2,
        success: "Two on each plate. That uses all four berries.", hint: "Check that the plates match and that all four berries are used." },
    ],
    test: { id: "picnic-test", prompt: "Which plates together have four berries?", art: ["🧺"],
      choices: [pair(1, 2), pair(2, 3), pair(1, 3)], correct: 2,
      success: "One berry and three berries make four.", hint: "Count the berries on both plates in each choice." },
  },
};

export const assessmentQuestions = {
  baseline: [
    { id: "baseline-count", prompt: "How many stars do you see?", art: ["⭐", "⭐", "⭐", "⭐"],
      choices: [choice("3"), choice("4"), choice("5")], correct: 1,
      success: "There are four stars.", hint: "Count each star once." },
    { id: "baseline-shape", prompt: "Which shape has three corners?", art: [],
      choices: [triangle, circle, square], correct: 0,
      success: "The triangle has three corners.", hint: "Count the corners of each shape." },
  ],
  final: [
    { id: "final-count", prompt: "How many shells do you see?", art: ["🐚", "🐚", "🐚", "🐚"],
      choices: [choice("5"), choice("3"), choice("4")], correct: 2,
      success: "There are four shells.", hint: "Count each shell once." },
    { id: "final-shape", prompt: "Which shape has three corners?", art: [],
      choices: [choice("🟢", "Circle"), choice("🔻", "Triangle"), choice("🟪", "Square")], correct: 1,
      success: "The triangle still has three corners when it points down.", hint: "Count the corners of each shape." },
  ],
} satisfies Record<"baseline" | "final", readonly [Question, Question]>;

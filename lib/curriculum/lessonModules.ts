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

const choice = (art: string, label = art): Choice => ({ art, label });
const circle = choice("🔵", "Circle");
const square = choice("🟨", "Square");
const triangle = choice("🔺", "Triangle");
const red = choice("🔴", "Red light");
const blue = choice("🔵", "Blue light");
const yellow = choice("🟡", "Yellow light");
const pair = (first: number, second: number, icon = "🫐") => choice(
  `🍽️ ${icon.repeat(first)} | 🍽️ ${icon.repeat(second)}`,
  `First plate: ${first}. Second plate: ${second}.`,
);

function lesson(title: string, topic: string, emoji: string, objective: string,
  exercises: readonly [Question, Question, Question], test: Question,
): LessonModule {
  return {
    story: [
      { title: `Welcome to ${title}`, text: `${emoji} Today we are learning about ${topic}. ${objective}`, art: [emoji, "✨", "📘"] },
      { title: `Explore ${topic}`, text: `${objective} Look carefully at the examples and think about the steps.`, art: ["🔎", emoji, "💡"] },
      { title: "Try it with Felix", text: `Use what you have learned about ${topic}. Felix can help you think it through.`, art: ["🦊", "✏️", "⭐"] },
    ],
    guided: { kind: "choose", explanation: objective, question: exercises[0] },
    exercises,
    test,
  };
}

export const modules: Record<string, Record<string, LessonModule | undefined>> = {
  "4-5": {
    "number-forest": {
      story: [
        { title: "Welcome to Number Forest", text: "Fox is waiting under the apple tree. He has a hungry tummy and a little problem.", art: ["🌳", "🦊", "🍎"] },
        { title: "Fox lost his apples", text: "Fox collected five apples for his snack, but they rolled away. Can you help him find them?", art: ["🦊", "💭", "🍎", "🍎", "🍎", "🍎", "🍎"] },
        { title: "Let’s count together", text: "We will touch one apple at a time and say the numbers out loud. Ready, little explorer?", art: ["1️⃣", "2️⃣", "3️⃣", "4️⃣", "5️⃣"] },
      ],
      guided: { kind: "count", prompt: "Tap each apple as we count together.", art: "🍎", count: 5 },
      exercises: [
        { id: "forest-apples", prompt: "How many apples are here?", art: ["🍎", "🍎", "🍎"], choices: [choice("2"), choice("3"), choice("4")], correct: 1, success: "Three apples! Great counting.", hint: "Point to each apple once as you count." },
        { id: "forest-butterflies", prompt: "Find four butterflies.", art: ["🦋", "🦋", "🦋", "🦋"], choices: [choice("🦋 🦋 🦋", "Three butterflies"), choice("🦋 🦋 🦋 🦋", "Four butterflies"), choice("🦋 🦋 🦋 🦋 🦋", "Five butterflies")], correct: 1, success: "Four butterflies! They are ready to fly.", hint: "Count the butterflies in one group at a time." },
        { id: "forest-acorns", prompt: "Give the squirrel two acorns.", art: ["🌰", "🌰"], choices: [choice("🌰", "One acorn"), choice("🌰 🌰", "Two acorns"), choice("🌰 🌰 🌰", "Three acorns")], correct: 1, success: "Two acorns! The squirrel is very happy.", hint: "Count each acorn in the group before you pick it." },
      ],
      test: { id: "forest-test", prompt: "Squirrel needs three acorns. Which group has three?", art: ["🐿️"], choices: [choice("🌰 🌰", "Two acorns"), choice("🌰 🌰 🌰", "Three acorns"), choice("🌰 🌰 🌰 🌰", "Four acorns")], correct: 1, success: "Three acorns! The squirrel is ready for supper.", hint: "Try counting one group at a time." },
    },
    "shape-castle": {
      story: [
        { title: "Welcome to Shape Castle", text: "The castle is getting ready for a party. Three windows need new panes.", art: ["🏰", "🪟", "🎉"] },
        { title: "Look at the corners", text: "A circle is round. It has no corners. A triangle has three corners. A square has four sides and four corners.", art: ["🔵", "🔺", "🟨"] },
        { title: "Help the builder", text: "The builder needs panes that match the window shapes. Let’s look at the shapes together.", art: ["👷", "🪟", "🔵", "🔺", "🟨"] },
      ],
      guided: { kind: "explore", prompt: "Tap each pane to hear its shape and corners.", items: [choice("🔺", "Triangle. It has three corners."), choice("🔵", "Circle. It is round and has no corners."), choice("🟨", "Square. It has four sides and four corners.")] },
      exercises: [
        { id: "castle-window", prompt: "Which pane fits the round window?", art: ["⚪"], choices: [triangle, circle, square], correct: 1, success: "The circle fits the round window.", hint: "Look for a pane with a smooth, round edge." },
        { id: "castle-roof", prompt: "Find the tile with three corners.", art: [], choices: [square, circle, triangle], correct: 2, success: "The triangle has three corners.", hint: "Point to each corner as you count." },
        { id: "castle-sort", prompt: "Which basket holds only squares?", art: ["🟨"], choices: [choice("🟨 🟨", "Two squares"), choice("🟨 🔵", "A square and a circle"), choice("🔺 🔺", "Two triangles")], correct: 0, success: "Both tiles in that basket are squares.", hint: "Check both tiles against the square above." },
      ],
      test: { id: "castle-test", prompt: "Which flag has no corners?", art: [], choices: [choice("🟪", "Square"), choice("🔻", "Triangle"), choice("🟠", "Circle")], correct: 2, success: "The circle has no corners.", hint: "Look all the way around each shape." },
    },
    "giants-garden": lesson("Giants’ Garden", "comparing groups", "🌻", "Compare groups by counting each item once.", [
      { id: "garden-fewer", prompt: "Which basket has fewer carrots?", art: ["🥕"], choices: [choice("🥕🥕🥕", "Three carrots"), choice("🥕🥕🥕🥕", "Four carrots"), choice("🥕", "One carrot")], correct: 2, success: "One carrot is fewer than three or four.", hint: "Find the basket with the smallest number of carrots." },
      { id: "garden-equal", prompt: "Pick the tray with as many flowers as this one.", art: ["🌼", "🌼", "🌼"], choices: [choice("🌷🌷🌷", "Three flowers"), choice("🌷🌷", "Two flowers"), choice("🌷🌷🌷🌷", "Four flowers")], correct: 0, success: "Three flowers on each tray. That’s the same amount.", hint: "Count the flowers on the first tray, then find the same number." },
      { id: "garden-length", prompt: "Which garden path is longest?", art: [], choices: [choice("🟫🟫", "Two stones"), choice("🟫🟫🟫🟫", "Four stones"), choice("🟫🟫🟫", "Three stones")], correct: 1, success: "The four-stone path reaches the farthest.", hint: "Compare the number of equal paving stones." },
    ], { id: "garden-test", prompt: "Which crate has more pumpkins than a crate of three?", art: ["🎃", "🎃", "🎃"], choices: [choice("🎃🎃🎃", "Three pumpkins"), choice("🎃🎃", "Two pumpkins"), choice("🎃🎃🎃🎃", "Four pumpkins")], correct: 2, success: "Four pumpkins is more than three.", hint: "Compare each crate with the three pumpkins shown." }),
    "potion-shop": lesson("Potion Shop", "sorting", "🧪", "Sort objects by one feature at a time.", [
      { id: "potion-colour", prompt: "Which tray has only red ingredients?", art: ["🔴"], choices: [choice("🔺 🔴", "Two red ingredients"), choice("🔺 🟨", "Red and yellow"), choice("🔵 🔴", "Blue and red")], correct: 0, success: "Both ingredients are red, even though their shapes differ.", hint: "Check the colour of both ingredients." },
      { id: "potion-shape", prompt: "Which tray has only diamonds?", art: ["🔶"], choices: [choice("🔶 🔵", "Diamond and circle"), choice("🔶 🔷", "Two diamonds"), choice("🟠 🔵", "Two circles")], correct: 1, success: "Both are diamonds. Their colours can be different.", hint: "Check the shapes on the tray." },
      { id: "potion-size", prompt: "Which tray has only small orange diamonds?", art: ["🔶", "🔸"], choices: [choice("🔶 🔶", "Two large diamonds"), choice("🔸 🔶", "Small and large"), choice("🔸 🔸", "Two small diamonds")], correct: 2, success: "Both orange diamonds on that tray are small.", hint: "Find two diamonds that are both the size of the little one." },
    ], { id: "potion-test", prompt: "Which pair belongs in the yellow jar?", art: ["🫙", "🟡"], choices: [choice("🔺 🔴", "Red items"), choice("🟡 🟨", "Yellow items"), choice("🟡 🔵", "Yellow and blue")], correct: 1, success: "Both ingredients are yellow. They belong together.", hint: "Check the colour of each ingredient in the pair." }),
    "pattern-bridge": lesson("Pattern Bridge", "patterns", "🌈", "Find the repeating part, then use it to continue the pattern.", [
      { id: "bridge-next", prompt: "Which light comes next?", art: ["🔵", "🟡", "🔵", "🟡", "❔"], choices: [blue, yellow, red], correct: 0, success: "Blue starts the blue, yellow pair again.", hint: "Point to the first light in each pair." },
      { id: "bridge-gap", prompt: "Which light fills the gap?", art: ["🔴", "🔵", "🔴", "❔", "🔴", "🔵"], choices: [red, yellow, blue], correct: 2, success: "Blue follows red every time in this row.", hint: "See which light comes after the first red light." },
      { id: "bridge-copy", prompt: "Which row copies this order?", art: ["🟡", "🔴", "🟡", "🔴"], choices: [choice("🔴 🟡 🔴 🟡", "Red, yellow, red, yellow"), choice("🟡 🔴 🟡 🔴", "Yellow, red, yellow, red"), choice("🟡 🟡 🔴 🔴", "Yellow, yellow, red, red")], correct: 1, success: "Yellow, red, yellow, red. The rows match.", hint: "Compare the lights from left to right." },
    ], { id: "bridge-test", prompt: "What comes next: purple, green, purple, green?", art: ["🟪", "🟩", "🟪", "🟩", "❔"], choices: [choice("Green"), choice("Yellow"), choice("Purple")], correct: 2, success: "Purple comes next. Purple and green repeat.", hint: "Find the part that repeats." }),
    "picnic-village": lesson("Picnic Village", "number bonds", "🧺", "Split a group into parts, then count all the parts together.", [
      { id: "picnic-five", prompt: "Which pair of plates has five berries altogether?", art: ["🧺"], choices: [pair(1, 1), pair(2, 3), pair(2, 2)], correct: 1, success: "Two berries and three berries make five.", hint: "Count across both plates in each choice." },
      { id: "picnic-three", prompt: "One berry is on this plate. Pick another plate to make three altogether.", art: ["🍽️ 🫐"], choices: [choice("🍽️ 🫐🫐", "Two berries"), choice("🍽️ 🫐", "One berry"), choice("🍽️ 🫐🫐🫐", "Three berries")], correct: 0, success: "One berry and two berries make three.", hint: "Start your count with the berry already on the plate." },
      { id: "picnic-share", prompt: "Share four berries so both plates have the same number.", art: ["🫐", "🫐", "🫐", "🫐"], choices: [pair(1, 3), pair(1, 1), pair(2, 2)], correct: 2, success: "Two on each plate. That uses all four berries.", hint: "Check that the plates match and that all four berries are used." },
    ], { id: "picnic-test", prompt: "Which plates together have four berries?", art: ["🧺"], choices: [pair(1, 2), pair(2, 3), pair(1, 3)], correct: 2, success: "One berry and three berries make four.", hint: "Count the berries on both plates." }),
  },
  "6-8": {
    "addition-island": lesson("Addition Island", "addition and subtraction", "🏝️", "Break numbers into tens and ones to make calculations easier.", [
      { id: "island-add", prompt: "What is 28 + 15?", art: ["2️⃣8️⃣", "➕", "1️⃣5️⃣"], choices: [choice("33"), choice("43"), choice("53")], correct: 1, success: "28 plus 10 is 38, then add 5 to get 43.", hint: "Add 10 first, then add the remaining 5." },
      { id: "island-subtract", prompt: "What is 62 − 27?", art: ["6️⃣2️⃣", "➖", "2️⃣7️⃣"], choices: [choice("35"), choice("45"), choice("39")], correct: 0, success: "62 minus 20 is 42, then subtract 7 to get 35.", hint: "Subtract 20 first, then subtract 7." },
      { id: "island-estimate", prompt: "Which is closest to 39 + 22?", art: ["🔢", "🎯"], choices: [choice("40"), choice("60"), choice("90")], correct: 1, success: "39 plus 22 is 61, which is closest to 60.", hint: "Round 39 to 40 and 22 to 20." },
    ], { id: "island-test", prompt: "What is 46 + 18?", art: ["4️⃣6️⃣", "➕", "1️⃣8️⃣"], choices: [choice("54"), choice("64"), choice("74")], correct: 1, success: "46 plus 10 is 56, then 8 more makes 64.", hint: "Add 10 first, then add 8." }),
    "times-table-trail": lesson("Times Table Trail", "multiplication and division", "🧮", "Multiplication counts equal groups. Division shares a total equally.", [
      { id: "trail-groups", prompt: "What is 6 groups of 4?", art: ["4️⃣", "4️⃣", "4️⃣", "4️⃣", "4️⃣", "4️⃣"], choices: [choice("20"), choice("24"), choice("28")], correct: 1, success: "Six groups of four make 24.", hint: "Add six fours, or use five groups and one more." },
      { id: "trail-share", prompt: "Share 35 equally between 5 teams. How many per team?", art: ["⚽", "⚽", "⚽", "⚽", "⚽"], choices: [choice("5"), choice("7"), choice("8")], correct: 1, success: "35 shared between 5 teams gives 7 each.", hint: "Find the number that makes five equal groups total 35." },
      { id: "trail-missing", prompt: "Which number makes 8 × ? = 48?", art: ["8️⃣", "✖️", "❔", "🟰", "4️⃣8️⃣"], choices: [choice("5"), choice("6"), choice("7")], correct: 1, success: "Eight times six is 48.", hint: "How many eights add up to 48?" },
    ], { id: "trail-test", prompt: "What is 9 × 7?", art: ["9️⃣", "✖️", "7️⃣"], choices: [choice("56"), choice("63"), choice("72")], correct: 1, success: "Nine groups of seven make 63.", hint: "Use ten groups of seven, then take away seven." }),
    "fraction-fair": lesson("Fraction Fair", "fractions", "🥧", "A fraction names equal parts of one whole.", [
      { id: "fair-half", prompt: "Which fraction means one of two equal parts?", art: ["🥧", "➗", "2️⃣"], choices: [choice("1/2"), choice("1/3"), choice("2/3")], correct: 0, success: "One of two equal parts is one half.", hint: "The bottom number tells how many equal parts make the whole." },
      { id: "fair-quarter", prompt: "How many quarters make one whole?", art: ["🟦", "🟦", "🟦", "🟦"], choices: [choice("2"), choice("3"), choice("4")], correct: 2, success: "Four quarters make one whole.", hint: "Count all four equal parts." },
      { id: "fair-compare", prompt: "Which is larger: 1/2 or 1/4?", art: ["½", "❔", "¼"], choices: [choice("1/4"), choice("Same size"), choice("1/2")], correct: 2, success: "One half is larger than one quarter.", hint: "Imagine the same whole split into two pieces or four pieces." },
    ], { id: "fair-test", prompt: "What is 1/4 of 20?", art: ["2️⃣0️⃣", "➗", "4️⃣"], choices: [choice("4"), choice("5"), choice("10")], correct: 1, success: "20 divided into four equal groups gives five in each.", hint: "Split 20 into four equal groups." }),
  },
  "9-10": {
    "number-lab": lesson("Number Lab", "place value", "🧪", "The position of a digit tells its value.", [
      { id: "lab-value", prompt: "What is the value of the 7 in 3,742?", art: ["3️⃣", "7️⃣", "4️⃣", "2️⃣"], choices: [choice("70"), choice("700"), choice("7,000")], correct: 1, success: "The 7 is in the hundreds place, so its value is 700.", hint: "Read the place values from right to left." },
      { id: "lab-round", prompt: "Round 6,482 to the nearest hundred.", art: ["6️⃣4️⃣8️⃣2️⃣"], choices: [choice("6,400"), choice("6,500"), choice("6,000")], correct: 1, success: "The tens digit is 8, so round 6,400 up to 6,500.", hint: "Check the tens digit to decide whether to round up or down." },
      { id: "lab-multiply", prompt: "What is 24 × 6?", art: ["2️⃣4️⃣", "✖️", "6️⃣"], choices: [choice("124"), choice("144"), choice("164")], correct: 1, success: "20 times 6 is 120 and 4 times 6 is 24; together that is 144.", hint: "Split 24 into 20 and 4, then multiply each part by 6." },
    ], { id: "lab-test", prompt: "What is 3,650 + 2,780?", art: ["3️⃣6️⃣5️⃣0️⃣", "➕", "2️⃣7️⃣8️⃣0️⃣"], choices: [choice("6,330"), choice("6,430"), choice("6,530")], correct: 1, success: "3,650 plus 2,780 equals 6,430.", hint: "Add the thousands and hundreds, keeping each place aligned." }),
    "fraction-frontier": lesson("Fraction Frontier", "fractions and decimals", "🧭", "Equivalent fractions name the same amount in different ways.", [
      { id: "frontier-equivalent", prompt: "Which fraction is equivalent to 3/4?", art: ["3️⃣/4️⃣", "🟰", "❔"], choices: [choice("6/8"), choice("4/6"), choice("3/8")], correct: 0, success: "Multiply the top and bottom of 3/4 by two to get 6/8.", hint: "Multiply both the numerator and denominator by the same number." },
      { id: "frontier-decimal", prompt: "What decimal is equal to 7/10?", art: ["7️⃣/🔟", "🟰", "❔"], choices: [choice("0.07"), choice("0.7"), choice("7.0")], correct: 1, success: "Seven tenths is written as 0.7.", hint: "The tenths place is the first digit after the decimal point." },
      { id: "frontier-add", prompt: "What is 1/4 + 2/4?", art: ["¼", "➕", "²⁄₄"], choices: [choice("2/4"), choice("3/4"), choice("3/8")], correct: 1, success: "The denominators match, so add the numerators.", hint: "When the denominators match, add the top numbers." },
    ], { id: "frontier-test", prompt: "Which is greater: 0.6 or 1/2?", art: ["0.6", "❔", "½"], choices: [choice("1/2"), choice("They are equal"), choice("0.6")], correct: 2, success: "One half is 0.5, and 0.6 is greater than 0.5.", hint: "Write one half as a decimal to compare." }),
    "geometry-quest": lesson("Geometry Quest", "geometry and measurement", "📐", "Perimeter is the total distance around the outside of a shape.", [
      { id: "quest-angle", prompt: "An angle is 90°. What type is it?", art: ["📐", "9️⃣0️⃣°"], choices: [choice("Acute"), choice("Right"), choice("Obtuse")], correct: 1, success: "A 90-degree angle is a right angle.", hint: "Think of the square corner of a book." },
      { id: "quest-perimeter", prompt: "A rectangle is 6 cm by 4 cm. What is its perimeter?", art: ["▭", "6 cm", "4 cm"], choices: [choice("10 cm"), choice("20 cm"), choice("24 cm")], correct: 1, success: "Add all four sides: 6 + 4 + 6 + 4 = 20 cm.", hint: "A rectangle has two sides of each length." },
      { id: "quest-area", prompt: "How many 1 cm squares cover a 4 by 3 rectangle?", art: ["🟦", "🟦", "🟦"], choices: [choice("7"), choice("12"), choice("14")], correct: 1, success: "Four rows of three squares make 12 square centimetres.", hint: "Multiply the number of rows by the number in each row." },
    ], { id: "quest-test", prompt: "A square has sides of 5 cm. What is its perimeter?", art: ["⬜", "5 cm"], choices: [choice("10 cm"), choice("20 cm"), choice("25 cm")], correct: 1, success: "Four equal sides of 5 cm make a perimeter of 20 cm.", hint: "Add the four equal sides." }),
  },
  "11-12": {
    "ratio-rally": lesson("Ratio Rally", "ratio and proportion", "🚀", "A ratio compares amounts, and a percentage is a number out of 100.", [
      { id: "rally-ratio", prompt: "There are 2 red and 3 blue counters. What is red to blue?", art: ["🔴", "🔴", "🔵", "🔵", "🔵"], choices: [choice("2:3"), choice("3:2"), choice("2:5")], correct: 0, success: "Two red counters compared with three blue counters is 2:3.", hint: "Write the red amount first and the blue amount second." },
      { id: "rally-percent", prompt: "What is 25% of 80?", art: ["8️⃣0️⃣", "¼"], choices: [choice("15"), choice("20"), choice("25")], correct: 1, success: "25% is one quarter, and one quarter of 80 is 20.", hint: "Find one quarter of 80." },
      { id: "rally-scale", prompt: "A recipe uses 3 cups for 2 batches. How many cups for 4 batches?", art: ["🥣", "🥣", "🥣", "🥣"], choices: [choice("5"), choice("6"), choice("8")], correct: 1, success: "Four batches is twice as many, so double 3 cups to get 6.", hint: "If the batches double, what happens to the cups?" },
    ], { id: "rally-test", prompt: "A £40 item is reduced by 10%. What is the new price?", art: ["£40", "🔟%"], choices: [choice("£30"), choice("£36"), choice("£39")], correct: 1, success: "10% of £40 is £4, so the reduced price is £36.", hint: "Find 10% of £40, then subtract it." }),
    "algebra-arcade": lesson("Algebra Arcade", "algebra", "🎮", "Use inverse operations to find an unknown value.", [
      { id: "arcade-solve", prompt: "Solve x + 7 = 19.", art: ["x", "➕", "7️⃣", "🟰", "1️⃣9️⃣"], choices: [choice("10"), choice("12"), choice("26")], correct: 1, success: "Subtract 7 from both sides to find x = 12.", hint: "Use the opposite of adding 7." },
      { id: "arcade-simplify", prompt: "Simplify 3a + 2a.", art: ["3a", "➕", "2a"], choices: [choice("5a"), choice("5a²"), choice("6a")], correct: 0, success: "Add the coefficients of matching terms: 3a + 2a = 5a.", hint: "Combine the numbers in front of the same variable." },
      { id: "arcade-expand", prompt: "What is 3(x + 2)?", art: ["3", "(x + 2)"], choices: [choice("3x + 2"), choice("3x + 6"), choice("x + 6")], correct: 1, success: "Multiply both terms inside the brackets by 3.", hint: "Use 3 times x, then 3 times 2." },
    ], { id: "arcade-test", prompt: "Solve 4y = 28.", art: ["4y", "🟰", "28"], choices: [choice("6"), choice("7"), choice("24")], correct: 1, success: "Divide both sides by 4 to get y = 7.", hint: "What is the inverse operation of multiplying by 4?" }),
    "data-detectives": lesson("Data Detectives", "statistics and probability", "📊", "The mean is the total divided equally across the values.", [
      { id: "data-mean", prompt: "What is the mean of 4, 6, and 8?", art: ["4️⃣", "6️⃣", "8️⃣"], choices: [choice("6"), choice("8"), choice("18")], correct: 0, success: "The total is 18, and 18 divided by 3 is 6.", hint: "Add the values, then divide by how many values there are." },
      { id: "data-range", prompt: "What is the range of 3, 9, and 5?", art: ["3️⃣", "9️⃣", "5️⃣"], choices: [choice("4"), choice("6"), choice("9")], correct: 1, success: "The range is the largest minus the smallest: 9 − 3 = 6.", hint: "Subtract the smallest value from the largest." },
      { id: "data-chance", prompt: "A fair coin is tossed. What is the chance of heads?", art: ["🪙", "🪙"], choices: [choice("1/4"), choice("1/2"), choice("1")], correct: 1, success: "A fair coin has two equally likely sides, so heads is 1/2.", hint: "There is one heads side out of two equally likely sides." },
    ], { id: "data-test", prompt: "What is the mean of 5, 7, 9, and 11?", art: ["5️⃣", "7️⃣", "9️⃣", "1️⃣1️⃣"], choices: [choice("7"), choice("8"), choice("9")], correct: 1, success: "The total is 32 and there are 4 numbers, so the mean is 8.", hint: "Add all four numbers, then divide by four." }),
  },
};

export const assessmentQuestions = {
  baseline: [
    { id: "baseline-count", prompt: "How many stars do you see?", art: ["⭐", "⭐", "⭐", "⭐"], choices: [choice("3"), choice("4"), choice("5")], correct: 1, success: "There are four stars.", hint: "Count each star once." },
    { id: "baseline-shape", prompt: "Which shape has three corners?", art: [], choices: [triangle, circle, square], correct: 0, success: "The triangle has three corners.", hint: "Count the corners of each shape." },
  ],
  final: [
    { id: "final-count", prompt: "How many shells do you see?", art: ["🐚", "🐚", "🐚", "🐚"], choices: [choice("5"), choice("3"), choice("4")], correct: 2, success: "There are four shells.", hint: "Count each shell once." },
    { id: "final-shape", prompt: "Which shape has three corners?", art: [], choices: [choice("🟢", "Circle"), choice("🔻", "Triangle"), choice("🟪", "Square")], correct: 1, success: "The triangle still has three corners when it points down.", hint: "Count the corners of each shape." },
  ],
} satisfies Record<"baseline" | "final", readonly [Question, Question]>;

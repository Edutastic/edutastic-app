import type { Curriculum } from "./types";

function stages(topic: string, practice: string): Curriculum[string][string]["stages"] {
  return {
    tutorial: { title: "Tutorial", emoji: "📖", description: `Learn the key ideas in ${topic}.` },
    "guided-interaction": { title: "Guided Interaction", emoji: "🧭", description: `Explore ${topic} with a worked example.` },
    exercise: { title: "Exercise", emoji: "🧩", description: practice },
    test: { title: "Test", emoji: "🏆", description: `Show what you know about ${topic}.` },
  };
}

export const curriculum: Curriculum = {
  "4-5": {
    "number-forest": {
      title: "Number Forest",
      emoji: "🌳",
      description: "Practise counting with forest friends.",
      stages: {
        tutorial: { title: "Tutorial", emoji: "📖", description: "Meet the numbers." },
        "guided-interaction": { title: "Guided Interaction", emoji: "🧭", description: "Try a few examples together." },
        exercise: { title: "Exercise", emoji: "🧩", description: "Practise counting on your own." },
        test: { title: "Test", emoji: "🏆", description: "Show what you have learned." },
      },
    },
    "shape-castle": { title: "Shape Castle", emoji: "🏰", description: "Match and sort circles, squares and triangles.", stages: stages("shapes", "Practise identifying and sorting shapes.") },
    "giants-garden": { title: "Giants’ Garden", emoji: "🌻", description: "Compare big, small, more and fewer.", stages: stages("comparing groups", "Practise comparing quantities and lengths.") },
    "potion-shop": { title: "Potion Shop", emoji: "🧪", description: "Sort magical objects by colour, shape and size.", stages: stages("sorting", "Practise sorting by colour, shape, and size.") },
    "pattern-bridge": { title: "Pattern Bridge", emoji: "🌈", description: "Copy repeating patterns and predict what comes next.", stages: stages("patterns", "Practise extending repeating patterns.") },
    "picnic-village": { title: "Picnic Village", emoji: "🧺", description: "Split small groups into two parts and share fairly.", stages: stages("number bonds", "Practise splitting groups and sharing equally.") },
  },
  "6-8": {
    "addition-island": { title: "Addition Island", emoji: "🏝️", description: "Add and subtract within 100 using friendly number strategies.", stages: stages("addition and subtraction", "Practise addition and subtraction strategies within 100.") },
    "times-table-trail": { title: "Times Table Trail", emoji: "🧮", description: "Explore equal groups, multiplication, and division facts.", stages: stages("multiplication and division", "Practise multiplication and sharing into equal groups.") },
    "fraction-fair": { title: "Fraction Fair", emoji: "🥧", description: "Recognise halves, thirds, and quarters in everyday shapes.", stages: stages("fractions", "Practise recognising and comparing simple fractions.") },
  },
  "9-10": {
    "number-lab": { title: "Number Lab", emoji: "🧪", description: "Work with larger numbers, place value, and rounding.", stages: stages("place value", "Practise place value, rounding, and written strategies.") },
    "fraction-frontier": { title: "Fraction Frontier", emoji: "🧭", description: "Compare fractions and connect them to decimals.", stages: stages("fractions and decimals", "Practise equivalent fractions and decimal notation.") },
    "geometry-quest": { title: "Geometry Quest", emoji: "📐", description: "Explore angles, shapes, and measurement.", stages: stages("geometry and measurement", "Practise angles and perimeter reasoning.") },
  },
  "11-12": {
    "ratio-rally": { title: "Ratio Rally", emoji: "🚀", description: "Use ratios and percentages in practical situations.", stages: stages("ratio and proportion", "Practise ratios, proportions, and percentages.") },
    "algebra-arcade": { title: "Algebra Arcade", emoji: "🎮", description: "Simplify expressions and solve one-step equations.", stages: stages("algebra", "Practise simplifying expressions and solving equations.") },
    "data-detectives": { title: "Data Detectives", emoji: "📊", description: "Read charts and reason about averages and chance.", stages: stages("statistics and probability", "Practise interpreting data and simple probability.") },
  },
};

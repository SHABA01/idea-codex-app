import { currentMode } from "../../shared/modes.js";
import tonyElumelu from "../../checker/funders/tony-elumelu.js";

// The thinking modes from IdeaCodex Studio. What each one tells the AI is in
// server/modes.js, under the same ids.
export const modes = [
  { id: "reality-lens", label: "Reality Lens", hint: "Shows what you can’t see from inside, or what matters in messy notes" },
  { id: "reality-breaker", label: "Reality Breaker", hint: "Attacks your thinking as a customer, competitor or investor would" },
  { id: "idea-funeral", label: "Idea Funeral", hint: "Explains how the idea dies, and what could save it" },
  { id: "minimal-viable-spark", label: "Minimal Viable Spark", hint: "Finds the smallest thing to test this week, step by step" },
  { id: "market-sniper", label: "Market Sniper", hint: "Pins down your first customer and whether they would get it" },
  { id: "decision-matrix", label: "Decision Matrix", hint: "Weighs up a choice" }
];

// Judges score a whole application against what one funder has published
export const judges = [
  {
    id: "grant-reviewer",
    label: "Grant Reviewer",
    hint: "Scores your application and asks the hard questions",
    funder: tonyElumelu
  }
];

export const findMode = (id) => [...modes, ...judges].find((mode) => mode.id === currentMode(id));

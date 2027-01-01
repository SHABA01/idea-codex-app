import tonyElumelu from "../../checker/funders/tony-elumelu.js";

// The thinking modes from IdeaCodex Studio. What each one tells the AI is in
// server/modes.js, under the same ids.
export const modes = [
  { id: "reality-lens", label: "Reality Lens", hint: "Shows what you can’t see from inside" },
  { id: "constraint-engine", label: "Constraint Engine", hint: "Sharpens the idea with limits" },
  { id: "idea-funeral", label: "Idea Funeral", hint: "Explains how the idea dies" },
  { id: "minimal-viable-spark", label: "Minimal Viable Spark", hint: "Finds the smallest thing to test" },
  { id: "reality-breaker", label: "Reality Breaker", hint: "Attacks your thinking until it holds" },
  { id: "devils-advocate", label: "Devil’s Advocate", hint: "Argues against you" },
  { id: "execution-map", label: "Execution Map", hint: "Turns it into steps" },
  { id: "market-sniper", label: "Market Sniper", hint: "Pins down the first customer" },
  { id: "risk-radar", label: "Risk Radar", hint: "Ranks what could go wrong" },
  { id: "narrative-builder", label: "Narrative Builder", hint: "Makes the message clear" },
  { id: "leverage-finder", label: "Leverage Finder", hint: "Looks for growth without growing costs" },
  { id: "signal-extractor", label: "Signal Extractor", hint: "Pulls out what matters" },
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

export const findMode = (id) => [...modes, ...judges].find((mode) => mode.id === id);

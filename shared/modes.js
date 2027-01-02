/** Thinking modes that were merged on 2 January 2027. Old chats, links and counts use these ids. */
const MERGED = {
  "signal-extractor": "reality-lens",
  "devils-advocate": "reality-breaker",
  "risk-radar": "idea-funeral",
  "constraint-engine": "minimal-viable-spark",
  "execution-map": "minimal-viable-spark",
  "narrative-builder": "market-sniper",
  "leverage-finder": "market-sniper"
};

export const currentMode = (id) => (Object.hasOwn(MERGED, id) ? MERGED[id] : id);

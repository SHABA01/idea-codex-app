/** The report as plain text, for copying and for the chat that follows it. */
export function reportText({ overall, verdict, strength, criteria, checklist, weakPoints, questions, contradictions }) {
  return [
    `Practice score: ${overall} out of 100`,
    verdict,
    strength && `Strongest part: ${strength}`,
    "SCORES",
    ...criteria.map((c) => `${c.label} (${c.weight}%): ${c.score}\n${c.reason}`),
    checklist && checklist.title.toUpperCase(),
    ...(checklist?.groups ?? []).flatMap((group) =>
      group.questions.map((q) => `${q.met ? "Yes" : "Not yet"}: ${q.text}\n${q.reason}`)
    ),
    "WEAK POINTS",
    ...weakPoints.map(
      (w, i) =>
        `${i + 1}. ${w.title}\n${w.quote ? `You wrote: "${w.quote}"\n` : ""}${w.problem}\nTo fix it: ${w.fix}`
    ),
    contradictions?.length > 0 && "WHERE YOUR APPLICATION AND YOUR FORMS DISAGREE",
    ...(contradictions ?? []).map(
      (c, i) => `${i + 1}. Your application: "${c.applicationQuote}"\nYour ${c.form} form: "${c.formQuote}"\n${c.question}`
    ),
    "QUESTIONS A JUDGE COULD ASK",
    ...questions.map((q, i) => `${i + 1}. ${q.question}\n${q.why}`)
  ]
    .filter(Boolean)
    .join("\n\n");
}

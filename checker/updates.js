/**
 * Finds out whether a funder has changed its published criteria, and decides
 * what may happen without a person. No AI reads the pages: a changed page either
 * fits the shape we know, or nothing is published.
 *
 *   same     nothing changed
 *   updated  a change passed every check, so it is used at once
 *   settling a change passed, but the page was edited less than a day ago
 *   drastic  the change looks real but is big, so the owner has to approve it
 *   unclear  the page no longer fits what we know, so a person has to read it
 *   offline  the page could not be read
 */

const DAY = 24 * 60 * 60 * 1000;
const HEAVY = 20; // a criterion that counts for this much or more
const BIG_SHIFT = 20; // points of weight that move between criteria

const key = (label) => label.toLowerCase().replace(/[^a-z]+/g, "_").replace(/^_|_$/g, "");
const isSame = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// Words from the page end up in the instructions to the AI
const isSafe = (text) => !/https?:|[<>{}`\\]|\b(ignore|disregard|prompt|instructions?)\b/i.test(text);

/** Why these criteria can't be trusted, or an empty list. */
export function findProblems(criteria, before) {
  const problems = [];
  const labels = criteria.map((c) => key(c.label));
  if (criteria.length < 3 || criteria.length > 8) problems.push("The number of criteria is unusual");
  if (new Set(labels).size !== labels.length) problems.push("Two criteria have the same name");
  if (criteria.reduce((sum, c) => sum + c.weight, 0) !== 100) problems.push("The weights do not add up to 100");
  if (criteria.some((c) => !(c.weight >= 5 && c.weight <= 60))) problems.push("A weight is unusual");
  if (criteria.some((c) => c.label.length < 3 || c.label.length > 60)) problems.push("A name is unusual");
  if (criteria.some((c) => c.questions.length < 1 || c.questions.length > 15)) {
    problems.push("The number of questions is unusual");
  }
  const texts = criteria.flatMap((c) => [c.label, ...c.questions]);
  if (criteria.some((c) => c.questions.some((q) => q.length < 15 || q.length > 400))) {
    problems.push("A question is unusual");
  }
  if (!texts.every(isSafe)) problems.push("The text holds something that is not a criterion");
  // A table that shares almost nothing with the old one is probably a different table
  const kept = before.filter((c) => labels.includes(key(c.label))).length;
  if (kept < 2) problems.push("It does not look like the same table");
  return problems;
}

/** What changed, in words for the owner, and whether the owner must approve it. */
export function describeChange(before, after) {
  const find = (list, label) => list.find((c) => key(c.label) === key(label));
  const changes = [];
  let isDrastic = after.filter((c) => !find(before, c.label)).length >= 2;
  let moved = 0;

  for (const old of before) {
    const next = find(after, old.label);
    moved += Math.abs((next?.weight ?? 0) - old.weight);
    if (!next) {
      changes.push(`"${old.label}" (${old.weight}%) was removed.`);
      if (old.weight >= HEAVY) isDrastic = true;
      continue;
    }
    if (next.weight !== old.weight) changes.push(`"${old.label}" went from ${old.weight}% to ${next.weight}%.`);
    const dropped = old.questions.filter((q) => !next.questions.includes(q)).length;
    const added = next.questions.filter((q) => !old.questions.includes(q)).length;
    if (dropped || added) {
      changes.push(`"${old.label}": ${added} new or reworded questions, ${dropped} old ones gone.`);
    }
    if (dropped > old.questions.length / 2 && old.weight >= HEAVY) isDrastic = true;
  }
  for (const c of after) {
    if (find(before, c.label)) continue;
    moved += c.weight;
    changes.push(`"${c.label}" (${c.weight}%) is new.`);
  }
  return { changes, isDrastic: isDrastic || moved / 2 >= BIG_SHIFT };
}

/** Our own wording for what did not change, and the funder's for what did. */
const merge = (funder, before, after) =>
  after.map(({ label, weight, questions }) => {
    const i = before.findIndex((c) => key(c.label) === key(label));
    const ours = funder.criteria[i];
    const asks = ours && isSame(before[i].questions, questions) ? ours.asks : questions.join(" ");
    return { id: ours?.id ?? key(label), label: ours?.label ?? label, weight, asks };
  });

/**
 * `published` says how to read this funder's pages, and what they said when a
 * person last read them. See funders/tony-elumelu.published.js.
 */
export async function checkForUpdate(funder, published, now = Date.now()) {
  const [table, documents] = await Promise.all([
    checkTable(funder, published, now),
    published.findNewDocuments().catch(() => [])
  ]);
  return { funder: funder.id, checkedAt: new Date(now).toISOString(), ...table, newDocuments: documents };
}

async function checkTable(funder, published, now) {
  let copies;
  try {
    copies = await published.read();
  } catch (error) {
    console.error("Criteria page not read:", error.message);
    return { status: "offline" };
  }

  if (!copies) return { status: "drastic", changes: ["The page with the criteria was removed."] };

  const [page, copy] = copies.map((text) => published.parse(text));
  const before = published.criteria;
  const unclear = (...reasons) => ({ status: "unclear", reasons });

  if (!page || !copy) return unclear("The criteria could not be found on the page");
  if (!isSame(page, copy)) return unclear("The page and the website's own copy of it disagree");
  if (page.scoreBands !== published.scoreBands) return unclear("The meaning of the scores has changed");
  if (isSame(page.criteria, before)) return { status: "same" };

  const problems = findProblems(page.criteria, before);
  if (problems.length) return unclear(...problems);

  const { changes, isDrastic } = describeChange(before, page.criteria);
  const criteria = merge(funder, before, page.criteria);
  if (isDrastic) return { status: "drastic", changes, criteria };
  const editedAt = Date.parse(copies.editedAt);
  if (!(now - editedAt >= DAY)) return { status: "settling", changes };
  return { status: "updated", changes, criteria };
}

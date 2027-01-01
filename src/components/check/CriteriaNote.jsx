import { useEffect, useState } from "react";

let request; // one check for the whole visit
const getStatus = () =>
  (request ??= fetch("/api/criteria")
    .then((response) => (response.ok ? response.json() : null))
    .catch(() => null));

const showDate = (value) =>
  new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

/** Where the criteria come from, and whether the funder's pages still match them. */
export default function CriteriaNote({ funder }) {
  const [status, setStatus] = useState(null);

  useEffect(() => {
    let isShown = true;
    getStatus().then((next) => isShown && setStatus(next));
    return () => {
      isShown = false;
    };
  }, []);

  const isAny = (state) => status?.sources.some((source) => source.status === state);
  const readOn = funder.sources.map((source) => source.readOn).sort()[0];

  return (
    <p className="report-small criteria-note">
      Based on what the {funder.name} has published:{" "}
      {funder.sources.map((source, i) => (
        <span key={source.id}>
          {i > 0 && " and "}
          <a href={source.url} target="_blank" rel="noreferrer">
            {source.title}
          </a>
        </span>
      ))}
      .{" "}
      {isAny("changed")
        ? "One of these pages has changed since we read it. Scores still use the earlier version until we have checked the new one, so read the page yourself too."
        : status && !isAny("unreachable")
          ? `Last checked on ${showDate(status.checkedAt)}: no changes.`
          : `Last read on ${showDate(readOn)}.`}{" "}
      IdeaCodex is independent and has no link with the funder. This is practice, and it cannot tell you
      whether you will be selected.
    </p>
  );
}

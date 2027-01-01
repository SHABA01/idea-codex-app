import { useEffect, useState } from "react";

let request; // one check for the whole visit
const getStatus = () =>
  (request ??= fetch("/api/criteria")
    .then((response) => (response.ok ? response.json() : null))
    .catch(() => null));

const showDate = (value) =>
  new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

function describe(result) {
  const checkedOn = result && showDate(result.checkedAt);
  switch (result?.status) {
    case "same":
      return `Last checked on ${checkedOn}: no changes.`;
    case "updated":
      return `The funder has changed its criteria. The change passed our checks, and scores use it. Last checked on ${checkedOn}.`;
    case "settling":
    case "drastic":
    case "unclear":
      return "The funder seems to have changed its page. Scores use the earlier criteria until the change is confirmed, so read the page yourself too.";
    default:
      return "";
  }
}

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
      {describe(status) || `Last read on ${showDate(readOn)}.`}{" "}
      IdeaCodex is independent and has no link with the funder. This is practice, and it cannot tell you
      whether you will be selected.
    </p>
  );
}

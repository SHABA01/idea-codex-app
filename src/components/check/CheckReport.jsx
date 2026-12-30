import { useState } from "react";

function toText({ overall, verdict, strength, criteria, weakPoints, questions }) {
  return [
    `Practice score: ${overall} out of 100`,
    verdict,
    strength && `Strongest part: ${strength}`,
    "SCORES",
    ...criteria.map((c) => `${c.label} (${c.weight}%): ${c.score}\n${c.reason}`),
    "WEAK POINTS",
    ...weakPoints.map(
      (w, i) =>
        `${i + 1}. ${w.title}\n${w.quote ? `You wrote: "${w.quote}"\n` : ""}${w.problem}\nTo fix it: ${w.fix}`
    ),
    "QUESTIONS A JUDGE COULD ASK",
    ...questions.map((q, i) => `${i + 1}. ${q.question}\n${q.why}`)
  ]
    .filter(Boolean)
    .join("\n\n");
}

export default function CheckReport({ report, previousScore }) {
  const [copyText, setCopyText] = useState("Copy report");
  const { overall, verdict, strength, criteria, weakPoints, questions } = report;
  const change = previousScore === null ? null : overall - previousScore;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(toText(report));
      setCopyText("Copied");
    } catch {
      setCopyText("Copying failed");
    }
    setTimeout(() => setCopyText("Copy report"), 2000);
  };

  return (
    <div className="report">
      <div className="report-top">
        <p className="report-score">
          <strong>{overall}</strong>
          <span>
            out of 100
            <br />
            practice score
          </span>
        </p>
        <button type="button" className="report-copy" onClick={copy}>
          {copyText}
        </button>
      </div>
      {change !== null && (
        <p className="check-help">
          Your last check scored {previousScore}
          {change === 0 ? "." : `, so this is ${Math.abs(change)} ${change > 0 ? "higher" : "lower"}.`} Small
          changes can happen even when the text is the same.
        </p>
      )}
      <p className="report-verdict">{verdict}</p>
      {strength && (
        <p>
          <strong>Strongest part:</strong> {strength}
        </p>
      )}

      <h2>Where the score comes from</h2>
      <ul className="report-criteria">
        {criteria.map((c) => (
          <li key={c.id}>
            <div className="criterion-top">
              <strong>{c.label}</strong>
              <span>
                {c.score} <small>· counts for {c.weight}%</small>
              </span>
            </div>
            <div className="criterion-bar" aria-hidden="true">
              <div style={{ width: `${c.score}%` }} />
            </div>
            <p>{c.reason}</p>
          </li>
        ))}
      </ul>

      <h2>Weak points, worst first</h2>
      <ol className="report-list">
        {weakPoints.map((w, i) => (
          <li key={i}>
            <strong>{w.title}</strong>
            {w.quote && <blockquote>{w.quote}</blockquote>}
            <p>{w.problem}</p>
            <p>
              <strong>To fix it:</strong> {w.fix}
            </p>
          </li>
        ))}
      </ol>

      <h2>Questions a judge could ask</h2>
      <p className="check-help">
        Answer each one out loud. If you get stuck, that gap is probably in your application too.
      </p>
      <ol className="report-list">
        {questions.map((q, i) => (
          <li key={i}>
            <strong>{q.question}</strong>
            <p>{q.why}</p>
          </li>
        ))}
      </ol>

      <p className="report-feedback">
        Improve your text above, then check it again. Please also tell the person who sent you this link
        whether it helped, and whether you would pay for it.
      </p>
    </div>
  );
}

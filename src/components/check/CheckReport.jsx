import { useState } from "react";
import CriteriaNote from "./CriteriaNote";
import { reportText } from "./reportText";
import "../../styles/CheckReport.css";

export default function CheckReport({ report, previousScore, funder }) {
  const [copyText, setCopyText] = useState("Copy report");
  const { overall, verdict, strength, criteria, checklist, weakPoints, questions, contradictions } = report;
  const answered = checklist?.groups.flatMap((group) => group.questions) ?? [];
  const change = previousScore == null ? null : overall - previousScore;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(reportText(report));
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
        <p className="report-small">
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

      {checklist && (
        <>
          <h2>{checklist.title}</h2>
          <p>
            Your application answers {answered.filter((q) => q.met).length} of {answered.length}. {checklist.note}
          </p>
          {checklist.groups.map((group) => (
            <div key={group.label}>
              <h3>
                {group.label} <small>· counts for {group.weight}%</small>
              </h3>
              <ul className="report-checklist">
                {group.questions.map((q) => (
                  <li key={q.id} className={q.met ? "met" : ""}>
                    <span>{q.met ? "Yes" : "Not yet"}</span>
                    <div>
                      <strong>{q.text}</strong>
                      <p>{q.reason}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </>
      )}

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

      {contradictions !== undefined && (
        <>
          <h2>Where your application and your forms disagree</h2>
          {contradictions === null && <p>The comparison did not work this time. Check again to retry it.</p>}
          {contradictions?.length === 0 && <p>No contradictions found. Read both yourself as well, because the AI can miss one.</p>}
          {contradictions?.length > 0 && (
            <ol className="report-list">
              {contradictions.map((c, i) => (
                <li key={i}>
                  <strong>{c.question}</strong>
                  <p>Your application:</p>
                  <blockquote>{c.applicationQuote}</blockquote>
                  <p>Your {c.form} form:</p>
                  <blockquote>{c.formQuote}</blockquote>
                </li>
              ))}
            </ol>
          )}
        </>
      )}

      <h2>Questions a judge could ask</h2>
      <p className="report-small">
        Answer one in the chat below, and the reviewer will press you on it. If you get stuck, that gap is
        probably in your application too.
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
        Improve your application, then check it again. Please also tell the person who sent you this link
        whether it helped, and whether you would pay for it.
      </p>
      <CriteriaNote funder={funder} />
    </div>
  );
}

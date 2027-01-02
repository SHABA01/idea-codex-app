import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { findMode } from "../../modes/modeConfig";
import toolRegistry from "../../components/studio/tools/ToolRegistry";
import { readCode } from "../../utils/api";
import { deleteUsage, loadUsage } from "../../utils/usage";
import { Columns, Rows } from "./Charts";
import "../../styles/Dashboard.css";

const RANGES = [
  { days: 7, label: "7 days" },
  { days: 30, label: "30 days" },
  { days: 90, label: "90 days" }
];
const BANDS = ["0 to 19", "20 to 39", "40 to 59", "60 to 79", "80 to 100"];
const EXPORTS = { markdown: "Markdown", pdf: "PDF", pitch: "a pitch deck" };
const JUDGE = "/studio?mode=grant-reviewer";

const modeName = (id) => findMode(id)?.label || id;
const toolName = (id) => toolRegistry.find((tool) => tool.id === id)?.name || id;
const plural = (count, one, many = `${one}s`) => `${count} ${count === 1 ? one : many}`;
const showDay = (value, options = { day: "numeric", month: "short" }) =>
  new Date(value).toLocaleDateString("en-GB", options);

/** One bar a day, or one a week over 90 days, so that bars stay wide enough to touch. */
function toColumns(daily, field, one, many) {
  const size = daily.length > 31 ? 7 : 1;
  const columns = [];
  for (let end = daily.length; end > 0; end -= size) {
    const days = daily.slice(Math.max(0, end - size), end);
    const value = days.reduce((sum, day) => sum + day[field], 0);
    const label = showDay(`${days[0].day}T00:00`);
    columns.unshift({
      key: days[0].day,
      label,
      value,
      title: `${size > 1 ? "Week from " : ""}${label}: ${plural(value, one, many)}`
    });
  }
  return columns;
}

function Panel({ title, note, isEmpty, empty, wide, children }) {
  return (
    <section className={`panel ${wide ? "wide" : ""}`}>
      <h2>{title}</h2>
      {isEmpty ? <div className="panel-empty">{empty}</div> : children}
      {!isEmpty && note && <p className="panel-note">{note}</p>}
    </section>
  );
}

function Figures({ items }) {
  return (
    <dl className="figures">
      {items.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value ?? "–"}</dd>
        </div>
      ))}
    </dl>
  );
}

function NextStep({ data }) {
  const weakest = data.criteria[0];
  const [text, label, to] = !data.totals.checks
    ? ["Check your first application to get a practice score and see its weak points.", "Check an application", JUDGE]
    : weakest.score < 100
      ? [`${weakest.label} was the weakest part of your last check, at ${weakest.score} out of 100. Work on it next.`, "Improve it", JUDGE]
      : ["Every part of your last check scored full marks. Test the idea itself next.", "Open the Studio", "/studio"];
  return (
    <section className="next-step">
      <p>{text}</p>
      <Link to={to}>{label}</Link>
    </section>
  );
}

const describe = ({ kind, item, score }) =>
  ({
    chat: `Talked with ${modeName(item)}`,
    check: `Checked an application and scored ${score}`,
    tool: `Used ${toolName(item)}`,
    export: `Exported as ${EXPORTS[item] || item}`
  })[kind];

const named = (items, name) => items.map(({ item, count }) => ({ key: item, label: name(item), value: count }));

function Mine({ data }) {
  const { totals } = data;
  return (
    <>
      <NextStep data={data} />
      <Figures
        items={[
          ["Best practice score", totals.bestScore],
          ["Applications checked", totals.checks],
          ["Messages to the AI", totals.chats],
          ["Tools used", totals.tools],
          ["Days active", totals.activeDays]
        ]}
      />
      <div className="panels">
        <Panel
          title="Your practice scores"
          wide
          isEmpty={!data.scores.length}
          empty="No scores yet. Each application you check adds a bar here."
          note="Out of 100, oldest to newest. The same text can score a few points higher or lower each time."
        >
          <Columns
            name="Practice scores"
            max={100}
            showValues
            items={data.scores.map(({ id, at, score }) => ({
              key: id,
              label: showDay(at),
              value: score,
              title: `${showDay(at, { day: "numeric", month: "long" })}: ${score} out of 100`
            }))}
          />
        </Panel>
        <Panel
          title="Your last check, weakest first"
          isEmpty={!data.criteria.length}
          empty="Your weak points show here after your first check."
        >
          <Rows name="Scores by part" max={100} items={data.criteria.map((c) => ({ key: c.id, label: c.label, value: c.score }))} />
        </Panel>
        <Activity data={data} field="actions" one="action" title="Your activity" />
        <Panel title="Recent" isEmpty={!data.recent.length} empty="What you do in the Studio is listed here.">
          <ul className="recent">
            {data.recent.map((event) => (
              <li key={event.id}>
                <span>{describe(event)}</span>
                <time dateTime={event.at}>{showDay(event.at)}</time>
              </li>
            ))}
          </ul>
        </Panel>
        <Usage data={data} />
      </div>
    </>
  );
}

function Activity({ data, field, one, many, title }) {
  const columns = toColumns(data.daily, field, one, many);
  return (
    <Panel
      title={title}
      wide
      isEmpty={columns.every((column) => !column.value)}
      empty="Nothing in this period yet."
      note={data.days > 31 ? "One bar is a week." : "One bar is a day."}
    >
      <Columns name={title} items={columns} />
    </Panel>
  );
}

function Usage({ data }) {
  return (
    <>
      <Panel title="Thinking modes used" isEmpty={!data.modes.length} empty={<Link to="/studio">Start a chat in the Studio</Link>}>
        <Rows name="Messages by mode" items={named(data.modes, modeName)} />
      </Panel>
      <Panel title="Tools used" isEmpty={!data.tools.length} empty="Open Tools in the Studio and insert a result to see it here.">
        <Rows name="Uses by tool" items={named(data.tools, toolName)} />
      </Panel>
    </>
  );
}

function Everyone({ data }) {
  const { totals } = data;
  return (
    <>
      <Figures
        items={[
          ["People", totals.people],
          ["Came back another day", totals.returning],
          ["Applications checked", totals.checks],
          ["Average score", totals.averageScore],
          ["Messages to the AI", totals.chats]
        ]}
      />
      <div className="panels">
        <Activity data={data} field="actions" one="action" title="Everything people did" />
        <Panel title="Weakest parts, on average" isEmpty={!data.criteria.length} empty="No applications checked yet.">
          <Rows name="Average score by part" max={100} items={data.criteria.map((c) => ({ key: c.id, label: c.label, value: c.score }))} />
        </Panel>
        {data.days <= 31 && <Activity data={data} field="people" one="person" many="people" title="People each day" />}
        <Panel title="Practice scores" isEmpty={!data.scores.length} empty="No applications checked yet." note="How many checks landed in each range.">
          <Rows
            name="Checks by score"
            items={BANDS.map((label, band) => ({
              key: label,
              label,
              value: data.scores.find((s) => s.band === band)?.count || 0
            }))}
          />
        </Panel>
        <Usage data={data} />
      </div>
    </>
  );
}

function History({ onDeleted }) {
  const [step, setStep] = useState("idle"); // idle | sure | failed
  const remove = () =>
    deleteUsage().then(
      () => {
        setStep("idle");
        onDeleted();
      },
      () => setStep("failed")
    );
  return (
    <footer className="dashboard-footer">
      <p>
        IdeaCodex counts the modes and tools you use and your practice scores, for this browser only. What you write
        is never saved here.
      </p>
      {step === "sure" ? (
        <span>
          Delete all of it?
          <button type="button" onClick={remove}>Yes, delete</button>
          <button type="button" onClick={() => setStep("idle")}>Keep it</button>
        </span>
      ) : (
        <button type="button" onClick={() => setStep("sure")}>Delete my history</button>
      )}
      {step === "failed" && <p role="alert">Your history could not be deleted. Please try again.</p>}
    </footer>
  );
}

export default function Dashboard() {
  const [days, setDays] = useState(30);
  const [who, setWho] = useState("me");
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [turn, setTurn] = useState(0); // goes up to load again

  useEffect(() => {
    const controller = new AbortController();
    loadUsage({ days, who, code: readCode(), signal: controller.signal }).then(
      (next) => {
        setData({ ...next, who });
        setError("");
      },
      (problem) => controller.signal.aborted || setError(problem.message)
    );
    return () => controller.abort();
  }, [days, who, turn]);

  const again = () => setTurn((n) => n + 1);

  return (
    <div className="dashboard-root">
      <header className="dashboard-head">
        <h1>{who === "me" ? "Your progress" : "Everyone"}</h1>
        <div className="dashboard-choices">
          {data?.isOwner && (
            <div role="group" aria-label="Whose numbers">
              <button type="button" aria-pressed={who === "me"} onClick={() => setWho("me")}>Me</button>
              <button type="button" aria-pressed={who === "everyone"} onClick={() => setWho("everyone")}>Everyone</button>
            </div>
          )}
          <div role="group" aria-label="Period">
            {RANGES.map((range) => (
              <button key={range.days} type="button" aria-pressed={days === range.days} onClick={() => setDays(range.days)}>
                {range.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {error ? (
        <div className="panel panel-empty" role="alert">
          <p>{error}</p>
          <button type="button" onClick={again}>Try again</button>
        </div>
      ) : !data ? (
        <p className="dashboard-loading" role="status">Loading your numbers…</p>
      ) : data.who === "everyone" ? (
        <Everyone data={data} />
      ) : (
        <>
          <Mine data={data} />
          <History onDeleted={again} />
        </>
      )}
    </div>
  );
}

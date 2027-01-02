/** Small charts in plain HTML: they follow the theme, and each value can be read as text. */

/** Upright bars, left to right. Each item: { key, label, value, title }. */
export function Columns({ items, max, name, showValues = false }) {
  const top = max ?? Math.max(...items.map((item) => item.value), 1);
  // With many bars only a few names fit under them
  const step = Math.ceil(items.length / 6);

  return (
    <ul className={`columns ${showValues ? "with-values" : ""}`} aria-label={name}>
      {items.map((item, i) => (
        <li key={item.key} tabIndex={0} aria-label={item.title} data-tip={item.title}>
          <span className="column-space" aria-hidden>
            {showValues && <b>{item.value}</b>}
            <span className="column" style={{ height: `${(item.value / top) * 100}%` }} />
          </span>
          <small aria-hidden>{i % step === 0 ? item.label : "\u00a0"}</small>
        </li>
      ))}
    </ul>
  );
}

/** Lying bars with a name and a value. Each item: { key, label, value }. */
export function Rows({ items, max, name }) {
  const top = max ?? Math.max(...items.map((item) => item.value), 1);
  return (
    <ul className="rows" aria-label={name}>
      {items.map((item) => (
        <li key={item.key}>
          <span>{item.label}</span>
          <b>{item.value}</b>
          <span className="row-track" aria-hidden>
            <span style={{ width: `${(item.value / top) * 100}%` }} />
          </span>
        </li>
      ))}
    </ul>
  );
}

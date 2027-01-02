import { useEffect, useId, useRef } from "react";
import "../../styles/FormFields.css";

/** A text box that grows with what is typed. */
function GrowingText({ value, ...props }) {
  const ref = useRef(null);
  useEffect(() => {
    ref.current.style.height = "auto";
    ref.current.style.height = `${ref.current.scrollHeight + 2}px`;
  }, [value]);
  return <textarea ref={ref} rows={1} value={value} {...props} />;
}

function Field({ field, value = "", onChange, toCheck }) {
  const id = useId();
  return (
    <div className={`form-field ${toCheck ? "to-check" : ""}`}>
      <label htmlFor={id}>{field.label}</label>
      {field.options ? (
        <select id={id} value={value} onChange={(e) => onChange(e.target.value)}>
          <option value="">Choose one</option>
          {field.options.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
      ) : (
        <GrowingText id={id} value={value} placeholder={field.hint} onChange={(e) => onChange(e.target.value)} />
      )}
      {toCheck && <small>From your chat. Check it.</small>}
    </div>
  );
}

function ListField({ field, value, onChange, toCheck }) {
  const items = value?.length ? value : [{}];
  return (
    <div className={`form-list ${toCheck ? "to-check" : ""}`}>
      {items.map((item, index) => (
        <fieldset key={index}>
          <legend>
            {field.one} {index + 1}
          </legend>
          {items.length > 1 && (
            <button
              type="button"
              className="form-remove"
              aria-label={`Remove ${field.one} ${index + 1}`}
              onClick={() => onChange(items.filter((_, i) => i !== index))}
            >
              Remove
            </button>
          )}
          {field.fields.map((f) => (
            <Field
              key={f.id}
              field={f}
              value={item[f.id]}
              onChange={(next) => onChange(items.map((it, i) => (i === index ? { ...it, [f.id]: next } : it)))}
            />
          ))}
        </fieldset>
      ))}
      {toCheck && <small>From your chat. Check it.</small>}
      <button type="button" className="form-add" onClick={() => onChange([...items, {}])}>
        + Add another {field.one}
      </button>
    </div>
  );
}

export default function FormFields({ form, data, toCheck = [], onChange }) {
  return (
    <div className="form-fields">
      <p className="form-hint">{form.hint}. Fill in what you know and leave the rest blank.</p>
      {form.sections.map((section) => (
        <section key={section.title}>
          <h4>{section.title}</h4>
          {section.fields.map((field) => {
            const Kind = field.fields ? ListField : Field;
            return (
              <Kind
                key={field.id}
                field={field}
                value={data[field.id]}
                toCheck={toCheck.includes(field.id)}
                onChange={(value) => onChange(field.id, value)}
              />
            );
          })}
        </section>
      ))}
    </div>
  );
}

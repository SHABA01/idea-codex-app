import { useState } from "react";
import "../styles/TesterCodeForm.css";

export default function TesterCodeForm({ onSave, error }) {
  const [value, setValue] = useState("");

  return (
    <form
      className="tester-code"
      onSubmit={(e) => {
        e.preventDefault();
        if (value.trim()) onSave(value.trim());
      }}
    >
      <label htmlFor="tester-code">Tester code</label>
      <div className="tester-code-row">
        <input
          id="tester-code"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Enter the code you were given"
          autoComplete="off"
          autoCapitalize="none"
        />
        <button type="submit">Use code</button>
      </div>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}

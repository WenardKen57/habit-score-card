import { useState } from "react";
import { errorText } from "../api/http.js";

const EXAMPLES = ["Drink coffee when I wake up", "Scroll before breakfast", "Check my phone in bed"];

export function EmptyHabits({ onAdd }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function addExample(name) {
    setBusy(true);
    setError("");
    try {
      await onAdd(name);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="empty">
      <p>Your list is empty. Add a habit you already do, or start from an example.</p>
      <div className="chips">
        {EXAMPLES.map((example) => (
          <button key={example} type="button" onClick={() => addExample(example)} disabled={busy}>
            {example}
          </button>
        ))}
      </div>
      {error ? <p role="alert">{error}</p> : null}
    </div>
  );
}

import { useState } from "react";
import { errorText } from "../api/http.js";

export function HabitForm({ onCreate }) {
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const next = name.trim();
    if (!next) {
      setError("Enter a habit.");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      await onCreate(next);
      setName("");
    } catch (err) {
      setError(errorText(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="habit-form" onSubmit={handleSubmit}>
      <label htmlFor="habit-name">Habit</label>
      <div className="row">
        <input
          id="habit-name"
          name="name"
          maxLength={100}
          placeholder="Drink coffee when I wake up"
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
        />
        <button type="submit" className="primary" disabled={submitting}>
          {submitting ? "Adding…" : "Add"}
        </button>
      </div>
      {error ? <p role="alert">{error}</p> : null}
    </form>
  );
}

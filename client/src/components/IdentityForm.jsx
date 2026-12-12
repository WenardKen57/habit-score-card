import { useState } from "react";
import { errorText } from "../api/http.js";

const EXAMPLES = [
  "a healthy, focused person",
  "a person who takes care of their health",
  "a good parent",
];

export function IdentityForm({ initialValue = "", showExamples = false, submitLabel, onSubmit, onCancel }) {
  const [identity, setIdentity] = useState(initialValue);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const next = identity.trim();
    if (!next) {
      setError("Write the identity you want to build.");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      await onSubmit(next);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="identity" aria-labelledby="identity-heading">
      <h2 id="identity-heading">Who do you want to become?</h2>
      <p>
        {showExamples
          ? "Every habit is a vote for that person. Write a short identity before you add habits."
          : "This is the standard you score every habit against."}
      </p>
      <form onSubmit={handleSubmit}>
        <label htmlFor="identity">Identity</label>
        <textarea
          id="identity"
          name="identity"
          maxLength={200}
          rows={3}
          value={identity}
          onChange={(event) => setIdentity(event.target.value)}
          required
        />
        <p className="hint">{identity.trim().length}/200</p>
        {showExamples ? (
          <div className="chips">
            <p className="hint">For example</p>
            {EXAMPLES.map((example) => (
              <button key={example} type="button" onClick={() => setIdentity(example)}>
                {example}
              </button>
            ))}
          </div>
        ) : null}
        {error ? <p role="alert">{error}</p> : null}
        <div className="row">
          <button type="submit" className="primary" disabled={submitting}>
            {submitting ? "Saving…" : submitLabel}
          </button>
          {onCancel ? (
            <button type="button" onClick={onCancel} disabled={submitting}>
              Cancel
            </button>
          ) : null}
        </div>
      </form>
    </section>
  );
}

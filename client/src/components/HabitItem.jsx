import { useEffect, useState } from "react";
import { errorText } from "../api/http.js";
import { ConfirmDialog } from "./ConfirmDialog.jsx";
import { ScorePicker, scoreLabel } from "./ScorePicker.jsx";

export function HabitItem({ habit, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(habit.name);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setName(habit.name);
  }, [habit.name]);

  async function saveName(event) {
    event.preventDefault();
    const next = name.trim();
    if (!next) {
      setError("Enter a habit.");
      return;
    }
    if (next === habit.name) {
      setEditing(false);
      setError("");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await onUpdate(habit.id, { name: next });
      setEditing(false);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  async function chooseScore(score) {
    if (score === habit.score || busy) return;
    setBusy(true);
    setError("");
    try {
      await onUpdate(habit.id, { score });
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    setBusy(true);
    setError("");
    try {
      await onDelete(habit.id);
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    }
  }

  const scoreClass = habit.score ? `score-${habit.score}` : "score-unscored";

  return (
    <article className="habit">
      <div className="row habit-heading">
        {editing ? (
          <form className="rename" onSubmit={saveName}>
            <label className="visually-hidden" htmlFor={`edit-${habit.id}`}>
              Habit name
            </label>
            <input
              id={`edit-${habit.id}`}
              maxLength={100}
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
            <button type="submit" className="primary" disabled={busy}>
              Save
            </button>
            <button
              type="button"
              onClick={() => {
                setName(habit.name);
                setEditing(false);
                setError("");
              }}
              disabled={busy}
            >
              Cancel
            </button>
          </form>
        ) : (
          <>
            <h3>{habit.name}</h3>
            <p className={`badge ${scoreClass}`} aria-live="polite">
              {scoreLabel(habit.score)}
            </p>
            <button type="button" onClick={() => setEditing(true)} disabled={busy}>
              Edit
            </button>
            <button type="button" onClick={() => setConfirming(true)} disabled={busy}>
              Remove
            </button>
          </>
        )}
      </div>
      <ScorePicker habitName={habit.name} score={habit.score} disabled={busy} onChange={chooseScore} />
      {error && !confirming ? <p role="alert">{error}</p> : null}
      {confirming ? (
        <ConfirmDialog
          title="Remove habit"
          body={`Remove "${habit.name}" from your list?`}
          confirmLabel="Remove habit"
          busy={busy}
          error={error}
          onCancel={() => {
            if (!busy) setConfirming(false);
          }}
          onConfirm={remove}
        />
      ) : null}
    </article>
  );
}

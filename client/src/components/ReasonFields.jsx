import { useEffect, useRef, useState } from "react";
import { errorText } from "../api/http.js";

export function reasonStatus(habit) {
  const good = Boolean(habit.goodReason?.trim());
  const bad = Boolean(habit.badReason?.trim());
  if (good && bad) return "A good reason and a bad reason are saved.";
  if (good) return "A good reason is saved.";
  if (bad) return "A bad reason is saved.";
  return "";
}

export function ReasonFields({ habit, disabled, focusField, onSave }) {
  const [goodReason, setGoodReason] = useState(habit.goodReason ?? "");
  const [badReason, setBadReason] = useState(habit.badReason ?? "");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const goodRef = useRef(null);
  const badRef = useRef(null);

  useEffect(() => {
    setGoodReason(habit.goodReason ?? "");
    setBadReason(habit.badReason ?? "");
  }, [habit.goodReason, habit.badReason]);

  useEffect(() => {
    if (focusField === "good") goodRef.current?.focus();
    if (focusField === "bad") badRef.current?.focus();
  }, [focusField]);

  const goodNudge = habit.score === "positive";
  const badNudge = habit.score === "negative";

  async function handleSubmit(event) {
    event.preventDefault();
    const nextGood = goodReason.trim();
    const nextBad = badReason.trim();
    if (nextGood === (habit.goodReason ?? "") && nextBad === (habit.badReason ?? "")) {
      return;
    }
    setSaving(true);
    setError("");
    try {
      await onSave({ goodReason: nextGood, badReason: nextBad });
    } catch (err) {
      setError(errorText(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form id={`reasons-${habit.id}`} className="reasons" onSubmit={handleSubmit}>
      <div className={goodNudge ? "reason nudged" : "reason"}>
        <label htmlFor={`good-${habit.id}`}>Why this habit is good for you</label>
        {goodNudge ? (
          <p id={`good-nudge-${habit.id}`} className="nudge">
            This score says the habit helps. A few words on what you gain makes that easier to remember. The other
            reason can stay blank.
          </p>
        ) : null}
        <textarea
          id={`good-${habit.id}`}
          ref={goodRef}
          rows={3}
          maxLength={2000}
          value={goodReason}
          aria-describedby={goodNudge ? `good-nudge-${habit.id}` : undefined}
          onChange={(event) => setGoodReason(event.target.value)}
        />
        <p className="hint">{goodReason.trim().length}/2000</p>
      </div>
      <div className={badNudge ? "reason nudged" : "reason"}>
        <label htmlFor={`bad-${habit.id}`}>Why this habit is bad for you</label>
        {badNudge ? (
          <p id={`bad-nudge-${habit.id}`} className="nudge">
            This score is information, not a failure. Noting the cost can make a change easier later. You can still
            write why it is good.
          </p>
        ) : null}
        <textarea
          id={`bad-${habit.id}`}
          ref={badRef}
          rows={3}
          maxLength={2000}
          value={badReason}
          aria-describedby={badNudge ? `bad-nudge-${habit.id}` : undefined}
          onChange={(event) => setBadReason(event.target.value)}
        />
        <p className="hint">{badReason.trim().length}/2000</p>
      </div>
      {error ? <p role="alert">{error}</p> : null}
      <button type="submit" className="primary" disabled={disabled || saving}>
        {saving ? "Saving…" : "Save reasons"}
      </button>
    </form>
  );
}

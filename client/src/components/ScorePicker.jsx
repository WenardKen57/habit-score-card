export const SCORE_OPTIONS = [
  { value: "positive", symbol: "+", label: "Positive" },
  { value: "negative", symbol: "−", label: "Negative" },
  { value: "neutral", symbol: "=", label: "Neutral" },
];

export function scoreLabel(score) {
  const match = SCORE_OPTIONS.find((option) => option.value === score);
  if (!match) return "Unscored";
  return `${match.symbol} ${match.label}`;
}

export function ScorePicker({ habitName, score, disabled, onChange }) {
  return (
    <fieldset className="score-picker" aria-describedby="scoring-rule">
      <legend className="visually-hidden">Score for {habitName}</legend>
      {SCORE_OPTIONS.map((option) => {
        const selected = score === option.value;
        return (
          <button
            key={option.value}
            type="button"
            className={selected ? `pressed score-${option.value}` : ""}
            aria-pressed={selected}
            disabled={disabled}
            onClick={() => onChange(option.value)}
          >
            {option.symbol} {option.label}
          </button>
        );
      })}
    </fieldset>
  );
}

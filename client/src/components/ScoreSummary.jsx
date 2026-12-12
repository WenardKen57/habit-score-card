const FILTERS = [
  { id: "all", label: "All" },
  { id: "positive", label: "+ Positive" },
  { id: "negative", label: "− Negative" },
  { id: "neutral", label: "= Neutral" },
  { id: "unscored", label: "Unscored" },
];

export function countScores(habits) {
  const counts = { positive: 0, negative: 0, neutral: 0, unscored: 0 };
  for (const habit of habits) {
    const key = habit.score ?? "unscored";
    counts[key] += 1;
  }
  return counts;
}

export function ScoreSummary({ habits, filter, onFilter }) {
  const counts = countScores(habits);

  return (
    <div className="summary" role="group" aria-label="Filter habits by score">
      {FILTERS.map((item) => {
        const count = item.id === "all" ? habits.length : counts[item.id];
        const selected = filter === item.id;
        const scoreClass = item.id === "all" ? "" : ` score-${item.id}`;
        return (
          <button
            key={item.id}
            type="button"
            aria-pressed={selected}
            className={selected ? `pressed${scoreClass}` : ""}
            onClick={() => onFilter(item.id)}
          >
            {item.label} {count}
          </button>
        );
      })}
    </div>
  );
}

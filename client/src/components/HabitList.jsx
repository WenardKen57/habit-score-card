import { HabitItem } from "./HabitItem.jsx";

export function HabitList({ habits, onUpdate, onDelete }) {
  if (habits.length === 0) return null;
  return (
    <section aria-labelledby="habit-list-heading">
      <h2 id="habit-list-heading" className="visually-hidden">
        Your habits
      </h2>
      {habits.map((habit) => (
        <HabitItem key={habit.id} habit={habit} onUpdate={onUpdate} onDelete={onDelete} />
      ))}
    </section>
  );
}

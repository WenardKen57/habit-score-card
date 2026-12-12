import { useEffect, useState } from "react";
import { errorText } from "../api/http.js";
import { createHabit, deleteHabit, listHabits, updateHabit, updateIdentity } from "../api/scoreCard.js";
import { HabitForm } from "../components/HabitForm.jsx";
import { HabitList } from "../components/HabitList.jsx";
import { IdentityForm } from "../components/IdentityForm.jsx";
import { IdentityHeader } from "../components/IdentityHeader.jsx";
import { RequireAuth, useAuth } from "../context/AuthContext.jsx";

export default function ScoreCardPage() {
  return (
    <RequireAuth>
      <ScoreCard />
    </RequireAuth>
  );
}

function ScoreCard() {
  const { user, setUser, logout } = useAuth();
  const [habits, setHabits] = useState([]);
  const [loadingHabits, setLoadingHabits] = useState(true);
  const [habitsError, setHabitsError] = useState("");
  const [pageError, setPageError] = useState("");
  const [editingIdentity, setEditingIdentity] = useState(false);

  const userId = user.id;
  const hasIdentity = user.identity.trim().length > 0;

  useEffect(() => {
    let cancelled = false;
    setHabits([]);
    setLoadingHabits(true);
    setHabitsError("");
    listHabits()
      .then((items) => {
        if (!cancelled) setHabits(items);
      })
      .catch((err) => {
        if (!cancelled) setHabitsError(errorText(err));
      })
      .finally(() => {
        if (!cancelled) setLoadingHabits(false);
      });
    return () => {
      cancelled = true;
    };
  }, [userId]);

  async function saveIdentity(identity) {
    const updated = await updateIdentity(identity);
    setUser(updated);
    setEditingIdentity(false);
  }

  async function addHabit(name) {
    const habit = await createHabit(name);
    setHabits((current) => [...current, habit]);
  }

  async function changeHabit(id, changes) {
    const habit = await updateHabit(id, changes);
    setHabits((current) => current.map((item) => (item.id === habit.id ? habit : item)));
  }

  async function removeHabit(id) {
    await deleteHabit(id);
    setHabits((current) => current.filter((item) => item.id !== id));
  }

  async function handleLogout() {
    setPageError("");
    try {
      await logout();
    } catch (err) {
      setPageError(errorText(err));
    }
  }

  const showHabits = hasIdentity || habits.length > 0;

  return (
    <main>
      <header className="app-header">
        <h1>Habit Score Card</h1>
        <div className="row">
          <p className="username">{user.username}</p>
          <button type="button" onClick={handleLogout}>
            Log out
          </button>
        </div>
      </header>
      {pageError ? <p role="alert">{pageError}</p> : null}
      {!hasIdentity || editingIdentity ? (
        <IdentityForm
          initialValue={user.identity}
          showExamples={!hasIdentity}
          submitLabel={hasIdentity ? "Save changes" : "Save identity"}
          onSubmit={saveIdentity}
          onCancel={hasIdentity ? () => setEditingIdentity(false) : undefined}
        />
      ) : (
        <IdentityHeader identity={user.identity} onEdit={() => setEditingIdentity(true)} />
      )}
      {showHabits ? (
        <section className="habits" aria-labelledby="habits-heading">
          <h2 id="habits-heading">Current habits</h2>
          {hasIdentity ? <HabitForm onCreate={addHabit} /> : null}
          <p id="scoring-rule">
            Positive (+) helps you become this person. Negative (−) works against that. Neutral (=) is neither.
          </p>
          {loadingHabits ? <p role="status">Loading your habits.</p> : null}
          {habitsError ? <p role="alert">{habitsError}</p> : null}
          {!loadingHabits && habits.length === 0 ? (
            <p>Your list is empty. Add a habit you already do.</p>
          ) : null}
          <HabitList habits={habits} onUpdate={changeHabit} onDelete={removeHabit} />
        </section>
      ) : null}
    </main>
  );
}

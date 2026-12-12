import { useEffect, useState } from "react";
import { api } from "./api/http.js";

export default function App() {
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    let cancelled = false;
    api("/api/health")
      .then((body) => {
        if (!cancelled) {
          setStatus(body?.ok ? "up" : "down");
        }
      })
      .catch(() => {
        if (!cancelled) {
          setStatus("down");
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const message = {
    loading: "Checking the API.",
    up: "API is up.",
    down: "API is not reachable. Start the server and refresh.",
  }[status];

  return (
    <main>
      <h1>Habit Score Card</h1>
      <p>Account auth is available on the API. The score card UI is next.</p>
      <p role="status">{message}</p>
    </main>
  );
}

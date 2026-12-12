import { useEffect, useRef } from "react";

export function ConfirmDialog({ title, body, confirmLabel, busy, error, onConfirm, onCancel }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog.open) dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onCancel();
      }}
    >
      <h2>{title}</h2>
      <p>{body}</p>
      {error ? <p role="alert">{error}</p> : null}
      <div className="row">
        <button type="button" onClick={onCancel} disabled={busy}>
          Cancel
        </button>
        <button type="button" className="primary" onClick={onConfirm} disabled={busy}>
          {busy ? "Removing…" : confirmLabel}
        </button>
      </div>
    </dialog>
  );
}

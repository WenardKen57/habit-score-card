export function IdentityHeader({ identity, onEdit }) {
  return (
    <section className="identity" aria-labelledby="identity-heading">
      <h2 id="identity-heading">Identity</h2>
      <p className="identity-statement">{identity}</p>
      <button type="button" onClick={onEdit}>
        Edit identity
      </button>
    </section>
  );
}

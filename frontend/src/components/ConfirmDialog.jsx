export default function ConfirmDialog({ title, message, confirmLabel = "Confirm", busy, onConfirm, onCancel }) {
  return (
    <div className="overlay" role="dialog" aria-modal="true">
      <div className="dialog card">
        <h3>{title}</h3>
        <p>{message}</p>
        <div className="form-actions">
          <button className="btn btn-danger" onClick={onConfirm} disabled={busy}>
            {busy ? "Working..." : confirmLabel}
          </button>
          <button className="btn btn-secondary" onClick={onCancel} disabled={busy}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

import { useState } from "react";

// The key is only typed by the admin at runtime; it is never bundled in the frontend code.
export default function AdminLogin({ isAdmin, onLogin, onLogout }) {
  const [key, setKey] = useState("");
  const [busy, setBusy] = useState(false);

  if (isAdmin) {
    return (
      <div className="admin-bar">
        <span className="badge">Admin mode</span>
        <button className="btn btn-small btn-secondary" onClick={onLogout}>
          Exit admin
        </button>
      </div>
    );
  }

  const submit = async (e) => {
    e.preventDefault();
    if (!key.trim()) return;
    setBusy(true);
    const ok = await onLogin(key.trim());
    setBusy(false);
    if (ok) setKey("");
  };

  return (
    <form className="admin-bar" onSubmit={submit}>
      <input
        className="input"
        type="password"
        placeholder="Admin access key"
        value={key}
        onChange={(e) => setKey(e.target.value)}
        aria-label="Admin access key"
      />
      <button className="btn btn-small" type="submit" disabled={busy}>
        {busy ? "Checking..." : "Enable admin"}
      </button>
    </form>
  );
}

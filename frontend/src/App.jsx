import { useCallback, useEffect, useState } from "react";
import { api } from "./api";
import Alert from "./components/Alert";
import Loader from "./components/Loader";
import SearchBar from "./components/SearchBar";
import StudentTable from "./components/StudentTable";
import StudentForm from "./components/StudentForm";
import ConfirmDialog from "./components/ConfirmDialog";
import AdminLogin from "./components/AdminLogin";

export default function App() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState(null); // { type, text }
  const [adminKey, setAdminKey] = useState(null); // kept in memory only
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const isAdmin = Boolean(adminKey);
  const notify = (type, text) => setMessage({ type, text });

  const loadStudents = useCallback(async (term) => {
    setLoading(true);
    try {
      setStudents(await api.list(term));
    } catch (err) {
      notify("error", err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  // Debounced search / initial load
  useEffect(() => {
    const t = setTimeout(() => loadStudents(search), 300);
    return () => clearTimeout(t);
  }, [search, loadStudents]);

  const handleAdminError = (err) => {
    if (err.status === 401 || err.status === 403) {
      setAdminKey(null);
      setEditing(null);
      notify("error", "Admin key rejected. Please re-enter your key.");
    } else {
      notify("error", err.message);
    }
  };

  const handleLogin = async (key) => {
    try {
      await api.verifyAdmin(key);
      setAdminKey(key);
      notify("success", "Admin access enabled.");
      return true;
    } catch (err) {
      notify("error", err.status === 403 ? "Invalid admin key." : err.message);
      return false;
    }
  };

  const handleLogout = () => {
    setAdminKey(null);
    setEditing(null);
    setDeleting(null);
    notify("info", "Admin access disabled.");
  };

  const handleAdd = async (data) => {
    setSubmitting(true);
    try {
      await api.create(data);
      notify("success", "Student added successfully.");
      await loadStudents(search);
      return true;
    } catch (err) {
      notify("error", err.message);
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdate = async (data) => {
    setSubmitting(true);
    try {
      await api.update(editing.id, data, adminKey);
      notify("success", "Student updated successfully.");
      setEditing(null);
      await loadStudents(search);
      return true;
    } catch (err) {
      handleAdminError(err);
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    setSubmitting(true);
    try {
      await api.remove(deleting.id, adminKey);
      notify("success", `Deleted ${deleting.name}.`);
      setDeleting(null);
      await loadStudents(search);
    } catch (err) {
      setDeleting(null);
      handleAdminError(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container">
      <header className="header">
        <h1>Student Management System</h1>
        <AdminLogin isAdmin={isAdmin} onLogin={handleLogin} onLogout={handleLogout} />
      </header>

      <Alert type={message?.type} message={message?.text} onClose={() => setMessage(null)} />

      <StudentForm
        key={editing ? `edit-${editing.id}` : "add"}
        student={editing}
        submitting={submitting}
        onSubmit={editing ? handleUpdate : handleAdd}
        onCancel={() => setEditing(null)}
      />

      <section className="card">
        <div className="list-head">
          <h2>Students ({students.length})</h2>
          <SearchBar value={search} onChange={setSearch} />
        </div>
        {loading ? (
          <Loader label="Loading students..." />
        ) : (
          <StudentTable
            students={students}
            isAdmin={isAdmin}
            onEdit={(s) => {
              setEditing(s);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            onDelete={setDeleting}
          />
        )}
      </section>

      {deleting && (
        <ConfirmDialog
          title="Delete student?"
          message={`Are you sure you want to delete ${deleting.name}? This cannot be undone.`}
          confirmLabel="Yes, delete"
          busy={submitting}
          onConfirm={confirmDelete}
          onCancel={() => setDeleting(null)}
        />
      )}
    </div>
  );
}

import { useEffect, useState } from "react";

const EMPTY = { name: "", email: "", department: "", year: "" };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(v) {
  const errors = {};
  if (v.name.trim().length < 2) errors.name = "Name is required (min 2 characters)";
  if (!v.email.trim()) errors.email = "Email is required";
  else if (!EMAIL_RE.test(v.email.trim())) errors.email = "Enter a valid email address";
  if (v.department.trim().length < 2) errors.department = "Department is required";
  const year = Number(v.year);
  if (!v.year) errors.year = "Year of study is required";
  else if (!Number.isInteger(year) || year < 1 || year > 6) errors.year = "Year must be between 1 and 6";
  return errors;
}

// Used for both Add (student = null) and Edit (student = existing record).
export default function StudentForm({ student, submitting, onSubmit, onCancel }) {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const isEdit = Boolean(student);

  useEffect(() => {
    setValues(
      student
        ? {
            name: student.name,
            email: student.email,
            department: student.department,
            year: String(student.year),
          }
        : EMPTY
    );
    setErrors({});
  }, [student]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    const ok = await onSubmit({
      name: values.name.trim(),
      email: values.email.trim(),
      department: values.department.trim(),
      year: Number(values.year),
    });
    if (ok && !isEdit) setValues(EMPTY);
  };

  const field = (name, label, props = {}) => (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      <input
        id={name}
        name={name}
        className={`input ${errors[name] ? "input-error" : ""}`}
        value={values[name]}
        onChange={handleChange}
        {...props}
      />
      {errors[name] && <small className="error-text">{errors[name]}</small>}
    </div>
  );

  return (
    <form className="card form" onSubmit={handleSubmit} noValidate>
      <h2>{isEdit ? `Edit Student #${student.id}` : "Add Student"}</h2>
      <div className="form-grid">
        {field("name", "Student Name", { type: "text" })}
        {field("email", "Email Address", { type: "email" })}
        {field("department", "Department", { type: "text" })}
        {field("year", "Year of Study", { type: "number", min: 1, max: 6 })}
      </div>
      <div className="form-actions">
        <button className="btn" type="submit" disabled={submitting}>
          {submitting ? "Saving..." : isEdit ? "Update Student" : "Add Student"}
        </button>
        {isEdit && (
          <button className="btn btn-secondary" type="button" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

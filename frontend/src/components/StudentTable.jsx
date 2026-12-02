export default function StudentTable({ students, isAdmin, onEdit, onDelete }) {
  if (students.length === 0) {
    return <p className="empty">No student records available.</p>;
  }

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Email</th>
            <th>Department</th>
            <th>Year</th>
            {isAdmin && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {students.map((s) => (
            <tr key={s.id}>
              <td data-label="ID">{s.id}</td>
              <td data-label="Name">{s.name}</td>
              <td data-label="Email">{s.email}</td>
              <td data-label="Department">{s.department}</td>
              <td data-label="Year">{s.year}</td>
              {isAdmin && (
                <td data-label="Actions" className="actions">
                  <button className="btn btn-small" onClick={() => onEdit(s)}>
                    Edit
                  </button>
                  <button className="btn btn-small btn-danger" onClick={() => onDelete(s)}>
                    Delete
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

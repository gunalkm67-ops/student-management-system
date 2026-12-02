export default function SearchBar({ value, onChange }) {
  return (
    <input
      className="input search"
      type="search"
      placeholder="Search students by name..."
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label="Search students by name"
    />
  );
}

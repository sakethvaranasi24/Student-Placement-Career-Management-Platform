export default function FilterDropdown({ value, onChange, options, placeholder = 'All', className = '' }) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} className={`input-field ${className}`}>
      <option value="">{placeholder}</option>
      {options.map((opt) => (
        <option key={opt} value={opt}>
          {opt}
        </option>
      ))}
    </select>
  );
}

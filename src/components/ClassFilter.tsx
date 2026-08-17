interface ClassFilterProps {
  value: string;
  classes: string[];
  onChange: (value: string) => void;
}

export default function ClassFilter({
  value,
  classes,
  onChange,
}: ClassFilterProps) {
  return (
    <select
      className="select"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      aria-label="Filter heroes by class"
    >
      <option value="All">All Classes</option>
      {classes.map((heroClass) => (
        <option key={heroClass} value={heroClass}>
          {heroClass}
        </option>
      ))}
    </select>
  );
}

interface SearchBarProps {
  query: string;
  onQueryChange: (value: string) => void;
}

export default function SearchBar({ query, onQueryChange }: SearchBarProps) {
  return (
    <input
      className="search"
      type="text"
      value={query}
      placeholder="Seek a hero by name…"
      onChange={(event) => onQueryChange(event.target.value)}
    />
  );
}

import type { Hero } from "../types";
import PartyMember from "./PartyMember";

interface PartyProps {
  heroes: Hero[];
  totalPower: number;
  maxSize: number;
  onRemove: (id: number) => void;
}

export default function Party({
  heroes,
  totalPower,
  maxSize,
  onRemove,
}: PartyProps) {
  return (
    <>
      <h2 className="panel-title">
        Your Party
        <span className="party-count">
          {heroes.length} / {maxSize}
        </span>
      </h2>

      {heroes.length === 0 ? (
        <p className="empty">🕯️ The party is empty. Recruit your first hero!</p>
      ) : (
        <ul className="party-list">
          {heroes.map((hero) => (
            <PartyMember key={hero.id} hero={hero} onRemove={onRemove} />
          ))}
        </ul>
      )}

      <footer className="party-total">
        <span>Total Power</span>
        <strong>{totalPower}</strong>
      </footer>
    </>
  );
}

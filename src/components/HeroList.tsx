import type { Hero } from "../types";
import HeroCard from "./HeroCard";

interface HeroListProps {
  heroes: Hero[];
  partyIds: number[];
  onAdd: (id: number) => void;
}

export default function HeroList({ heroes, partyIds, onAdd, partyFull }: HeroListProps & { partyFull: boolean }) {
  if (heroes.length === 0) {
    return <p className="empty">🔍 No hero answers that name — the hall falls silent.</p>;
  }

  return (
    <ul className="hero-list">
      {heroes.map((hero) => (
        <HeroCard
          key={hero.id}
          hero={hero}
          inParty={partyIds.includes(hero.id)}
          onAdd={onAdd}
          partyFull={partyFull}
        />
      ))}
    </ul>
  );
}

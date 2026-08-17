import type { Hero } from "../types";

interface HeroCardProps {
  hero: Hero;
  inParty: boolean;
  onAdd: (id: number) => void;
}

export default function HeroCard({ hero, inParty, onAdd, partyFull }: HeroCardProps & { partyFull: boolean }) {
  return (
    <li className="hero-card">
      <span className="hero-emoji" role="img" aria-label={hero.class}>
        {hero.emoji}
      </span>
      <div className="hero-info">
        <strong>{hero.name}</strong>
        <span className="hero-class">
          {hero.class} · Power {hero.power}
        </span>
      </div>
      <button
        className="btn btn--add"
        disabled={inParty || partyFull}
        onClick={() => onAdd(hero.id)}
      >
        {inParty ? "In Party" : "Recruit"}
      </button>
    </li>
  );
}

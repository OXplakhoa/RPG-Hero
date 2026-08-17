import { useState } from "react";
import type { Hero } from "../types";

interface HeroCardProps {
  hero: Hero;
  inParty: boolean;
  partyFull: boolean;
  onAdd: (id: number) => void;
}

export default function HeroCard({
  hero,
  inParty,
  partyFull,
  onAdd,
}: HeroCardProps) {
  // Local UI state: only this card ever needs to know if it is expanded.
  const [expanded, setExpanded] = useState(false);

  return (
    <li className={`hero-card ${expanded ? "hero-card--open" : ""}`}>
      <span className="hero-emoji" role="img" aria-label={hero.class}>
        {hero.emoji}
      </span>
      <div className="hero-info">
        <strong>{hero.name}</strong>
        <span className="hero-class">
          {hero.class} · Power {hero.power}
        </span>
      </div>
      <div className="hero-actions">
        <button
          className="btn btn--ghost"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
        >
          {expanded ? "▲" : "▼"}
        </button>
        <button
          className="btn btn--add"
          disabled={inParty || partyFull}
          onClick={() => onAdd(hero.id)}
        >
          {inParty ? "In Party" : partyFull ? "Full" : "Recruit"}
        </button>
      </div>

      {expanded && (
        <div className="hero-details">
          <p>{hero.description}</p>
          <p className="hero-ability">
            <span>Special Ability</span>
            <strong>{hero.specialAbility}</strong>
          </p>
        </div>
      )}
    </li>
  );
}

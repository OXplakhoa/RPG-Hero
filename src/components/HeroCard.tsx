import { useState } from "react";
import type { Hero } from "../types";
import EditHeroForm from "./EditHeroForm";

interface HeroCardProps {
  hero: Hero;
  inParty: boolean;
  partyFull: boolean;
  onAdd: (id: number) => void;
  onDelete: (id: number) => void;
  onUpdate: (hero: Hero) => void;
}

export default function HeroCard({
  hero,
  inParty,
  partyFull,
  onAdd,
  onDelete,
  onUpdate,
}: HeroCardProps) {
  // Local UI state: only this card ever needs to know if it is expanded/editing.
  const [expanded, setExpanded] = useState(false);
  const [editing, setEditing] = useState(false);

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
          className="btn btn--ghost"
          onClick={() => setEditing((prev) => !prev)}
          aria-expanded={editing}
        >
          {editing ? "Close" : "Edit"}
        </button>
        <button
          className="btn btn--add"
          disabled={inParty || partyFull}
          onClick={() => onAdd(hero.id)}
        >
          {inParty ? "In Party" : partyFull ? "Full" : "Recruit"}
        </button>
        <button
          className="btn btn--disband"
          onClick={() => onDelete(hero.id)}
          aria-label={`Banish ${hero.name}`}
        >
          ✕
        </button>
      </div>

      {editing && (
        <EditHeroForm
          hero={hero}
          onHeroUpdated={(updatedHero) => {
            onUpdate(updatedHero);
            setEditing(false);
          }}
          onCancel={() => setEditing(false)}
        />
      )}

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

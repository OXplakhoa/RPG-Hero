import type { Hero } from "../types";

interface PartyMemberProps {
  hero: Hero;
  onRemove: (id: number) => void;
}

export default function PartyMember({ hero, onRemove }: PartyMemberProps) {
  return (
    <li className="party-member">
      <span className="hero-emoji">{hero.emoji}</span>
      <div className="hero-info">
        <strong>{hero.name}</strong>
        <span className="hero-class">
          {hero.class} · Power {hero.power}
        </span>
      </div>
      <button
        className="btn btn--remove"
        onClick={() => onRemove(hero.id)}
        aria-label={`Remove ${hero.name} from party`}
      >
        ✕
      </button>
    </li>
  );
}

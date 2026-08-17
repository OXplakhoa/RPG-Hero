import type { Hero, Synergy } from "../types";
import { getRequirementMessage } from "../rules";
import PartyMember from "./PartyMember";

interface PartyProps {
  heroes: Hero[];
  basePower: number;
  synergy: Synergy;
  finalPower: number;
  rank: string;
  maxSize: number;
  onRemove: (id: number) => void;
  onRandomize: () => void;
  onDisband: () => void;
}

export default function Party({
  heroes,
  basePower,
  synergy,
  finalPower,
  rank,
  maxSize,
  onRemove,
  onRandomize,
  onDisband,
}: PartyProps) {
  const isEmpty = heroes.length === 0;

  return (
    <>
      <h2 className="panel-title">
        Your Party
        <span className="party-count">
          {heroes.length} / {maxSize}
        </span>
      </h2>

      {isEmpty ? (
        <p className="empty">🕯️ The party is empty. Recruit your first hero!</p>
      ) : (
        <ul className="party-list">
          {heroes.map((hero) => (
            <PartyMember key={hero.id} hero={hero} onRemove={onRemove} />
          ))}
        </ul>
      )}

      <p className="requirement">
        {getRequirementMessage(heroes.length, maxSize)}
      </p>

      <div className="breakdown">
        <div className="power-row">
          <span>Base Power</span>
          <span>{basePower}</span>
        </div>
        <div className="power-row">
          <span>{synergy.label ?? "No synergy"}</span>
          <span>{synergy.amount > 0 ? `+${synergy.amount}` : "—"}</span>
        </div>
        <div className="power-row power-row--final">
          <span>Final Power</span>
          <span>{finalPower}</span>
        </div>
      </div>

      <div className="rank">
        <span className="rank-label">Party Rank</span>
        <span className="rank-badge">{rank}</span>
      </div>

      <div className="party-actions">
        <button className="btn btn--add" onClick={onRandomize}>
          🎲 Random Party
        </button>
        <button className="btn btn--disband" onClick={onDisband} disabled={isEmpty}>
          Disband Party
        </button>
      </div>
    </>
  );
}

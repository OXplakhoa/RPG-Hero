import type { Hero, Synergy } from "./types";

/**
 * Pure business rules — no React, no state. Easy to reason about and test.
 */

export function computeSynergy(partyHeroes: Hero[], fullSize: number): Synergy {
  if (partyHeroes.length < 2) {
    return { amount: 0, label: null };
  }

  const uniqueClasses = new Set(partyHeroes.map((hero) => hero.class)).size;

  // Diverse bonus is checked first and only applies to a full party
  // where every member has a different class.
  if (partyHeroes.length === fullSize && uniqueClasses === partyHeroes.length) {
    return { amount: 20, label: "Diverse Party Bonus" };
  }

  // Pair bonus: at least two members share a class (works for partial parties).
  if (uniqueClasses < partyHeroes.length) {
    return { amount: 10, label: "Class Synergy Bonus" };
  }

  return { amount: 0, label: null };
}

export function getPartyRank(finalPower: number): string {
  if (finalPower >= 200) return "Mythic";
  if (finalPower >= 160) return "Legendary";
  if (finalPower >= 120) return "Elite";
  if (finalPower >= 80) return "Adventurer";
  return "Novice";
}

export function getRequirementMessage(
  memberCount: number,
  maxSize: number
): string {
  const remaining = maxSize - memberCount;
  if (remaining <= 0) return "Your party is ready for battle!";
  if (memberCount === 0) {
    return `Recruit ${maxSize} heroes to begin your adventure.`;
  }
  return remaining === 1
    ? "Recruit 1 more hero."
    : `Recruit ${remaining} more heroes.`;
}

export function pickRandomPartyIds(heroes: Hero[], count: number): number[] {
  // Fisher–Yates shuffle on a COPY — the original HEROES array is untouched.
  const pool = [...heroes];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count).map((hero) => hero.id);
}

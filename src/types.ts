export interface Hero {
  id: number;
  name: string;
  class: string;
  power: number;
  emoji: string;
  description: string;
  specialAbility: string;
}

export type SortOption =
  | "default"
  | "power-desc"
  | "power-asc"
  | "name-asc"
  | "name-desc";

export interface Synergy {
  amount: number;
  label: string | null;
}

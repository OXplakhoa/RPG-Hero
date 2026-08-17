import { useState } from "react";
import type { Hero, SortOption } from "./types";
import { HEROES } from "./data";
import { computeSynergy, getPartyRank, pickRandomPartyIds } from "./rules";
import SearchBar from "./components/SearchBar";
import ClassFilter from "./components/ClassFilter";
import SortSelect from "./components/SortSelect";
import HeroList from "./components/HeroList";
import Party from "./components/Party";

const MAX_PARTY_SIZE = 3;

// Returns a NEW array for every sort — never mutates its input.
function sortHeroes(heroes: Hero[], sortOption: SortOption): Hero[] {
  switch (sortOption) {
    case "power-desc":
      return [...heroes].sort((a, b) => b.power - a.power);
    case "power-asc":
      return [...heroes].sort((a, b) => a.power - b.power);
    case "name-asc":
      return [...heroes].sort((a, b) => a.name.localeCompare(b.name));
    case "name-desc":
      return [...heroes].sort((a, b) => b.name.localeCompare(a.name));
    default:
      return heroes;
  }
}

export default function App() {
  // ── Real state: the four independent inputs ──────────────────────────
  const [query, setQuery] = useState("");
  const [selectedClass, setSelectedClass] = useState("All");
  const [sortOption, setSortOption] = useState<SortOption>("default");
  const [partyIds, setPartyIds] = useState<number[]>([]);

  // ── Derived data: recomputed on every render, never stored ───────────
  const heroClasses = [...new Set(HEROES.map((hero) => hero.class))];

  const normalizedQuery = query.trim().toLowerCase();
  const filteredHeroes = HEROES.filter(
    (hero) =>
      (selectedClass === "All" || hero.class === selectedClass) &&
      hero.name.toLowerCase().includes(normalizedQuery)
  );
  const sortedHeroes = sortHeroes(filteredHeroes, sortOption);

  const partyHeroes = partyIds
    .map((id) => HEROES.find((hero) => hero.id === id)!)
    .filter(Boolean);
  const partyFull = partyIds.length >= MAX_PARTY_SIZE;

  const basePower = partyHeroes.reduce((sum, hero) => sum + hero.power, 0);
  const synergy = computeSynergy(partyHeroes, MAX_PARTY_SIZE);
  const finalPower = basePower + synergy.amount;
  const partyRank = getPartyRank(finalPower);

  // ── Event handlers: the only functions allowed to change state ───────
  function addToParty(id: number) {
    setPartyIds((prev) => {
      if (prev.includes(id) || prev.length >= MAX_PARTY_SIZE) return prev;
      return [...prev, id];
    });
  }

  function removeFromParty(id: number) {
    setPartyIds((prev) => prev.filter((heroId) => heroId !== id));
  }

  function randomizeParty() {
    // Not a functional update: the new party doesn't depend on the old one.
    setPartyIds(pickRandomPartyIds(HEROES, MAX_PARTY_SIZE));
  }

  function disbandParty() {
    setPartyIds([]);
  }

  return (
    <div className="app">
      <header className="banner">
        <span className="banner-rune">✦</span>
        <h1>RPG Party Builder</h1>
        <span className="banner-rune">✦</span>
        <span className="banner-sub">❦</span>
      </header>

      <main className="layout">
        <section className="panel">
          <h2 className="panel-title">The Guild Roster</h2>

          <div className="filters">
            <SearchBar query={query} onQueryChange={setQuery} />
            <div className="filters-row">
              <ClassFilter
                value={selectedClass}
                classes={heroClasses}
                onChange={setSelectedClass}
              />
              <SortSelect value={sortOption} onChange={setSortOption} />
            </div>
          </div>

          <HeroList
            heroes={sortedHeroes}
            partyIds={partyIds}
            partyFull={partyFull}
            onAdd={addToParty}
          />
        </section>

        <section className="panel panel--party">
          <Party
            heroes={partyHeroes}
            basePower={basePower}
            synergy={synergy}
            finalPower={finalPower}
            rank={partyRank}
            maxSize={MAX_PARTY_SIZE}
            onRemove={removeFromParty}
            onRandomize={randomizeParty}
            onDisband={disbandParty}
          />
        </section>
      </main>
    </div>
  );
}

import { useState } from "react";
import type { Hero } from "./types";
import { HEROES } from "./data";
import SearchBar from "./components/SearchBar";
import ClassFilter from "./components/ClassFilter";
import HeroList from "./components/HeroList";
import Party from "./components/Party";

const MAX_PARTY_SIZE = 3;

export default function App() {
  // Real state: the independent inputs.
  const [query, setQuery] = useState("");
  const [selectedClass, setSelectedClass] = useState("All");
  const [partyIds, setPartyIds] = useState<number[]>([]);

  // Derived data: recomputed on every render, never stored.
  const heroClasses = [...new Set(HEROES.map((hero) => hero.class))];

  const normalizedQuery = query.trim().toLowerCase();
  const filteredHeroes: Hero[] = HEROES.filter(
    (hero) =>
      (selectedClass === "All" || hero.class === selectedClass) &&
      hero.name.toLowerCase().includes(normalizedQuery)
  );

  const partyHeroes: Hero[] = partyIds
    .map((id) => HEROES.find((hero) => hero.id === id)!)
    .filter(Boolean);
  const partyFull = partyIds.length >= MAX_PARTY_SIZE;
  const totalPower: number = partyHeroes.reduce(
    (sum, hero) => sum + hero.power,
    0
  );

  function addToParty(id: number) {
    setPartyIds((prev) => {
      if (prev.includes(id) || prev.length >= MAX_PARTY_SIZE) return prev;
      return [...prev, id];
    });
  }

  function removeFromParty(id: number) {
    setPartyIds((prev) => prev.filter((heroId) => heroId !== id));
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
            </div>
          </div>

          <HeroList
            heroes={filteredHeroes}
            partyIds={partyIds}
            partyFull={partyFull}
            onAdd={addToParty}
          />
        </section>

        <section className="panel panel--party">
          <Party
            heroes={partyHeroes}
            totalPower={totalPower}
            maxSize={MAX_PARTY_SIZE}
            onRemove={removeFromParty}
          />
        </section>
      </main>
    </div>
  );
}

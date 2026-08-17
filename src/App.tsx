import { useState } from "react";
import type { Hero } from "./types";
import { HEROES } from "./data";
import SearchBar from "./components/SearchBar";
import HeroList from "./components/HeroList";
import Party from "./components/Party";

const MAX_PARTY_SIZE = 3;

export default function App() {
  // The only two pieces of state: the search text and the party (hero ids).
  // Everything else (filtered list, party heroes, total power) is derived.
  const [query, setQuery] = useState("");
  const [partyIds, setPartyIds] = useState<number[]>([]);

  const partyFull = partyIds.length >= MAX_PARTY_SIZE;

  const filteredHeroes: Hero[] = HEROES.filter((hero) =>
    hero.name.toLowerCase().includes(query.trim().toLowerCase())
  );

  const partyHeroes: Hero[] = partyIds
    .map((id) => HEROES.find((hero) => hero.id === id)!)
    .filter(Boolean);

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
      </header>

      <main className="layout">
        <section className="panel">
          <h2 className="panel-title">The Guild Roster</h2>
          <SearchBar query={query} onQueryChange={setQuery} />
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

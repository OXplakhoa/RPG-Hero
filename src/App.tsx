import { useEffect, useState } from "react";
import type { Hero, SortOption } from "./types";
import { computeSynergy, getPartyRank, pickRandomPartyIds } from "./rules";
import SearchBar from "./components/SearchBar";
import ClassFilter from "./components/ClassFilter";
import SortSelect from "./components/SortSelect";
import AddHeroForm from "./components/AddHeroForm";
import HeroList from "./components/HeroList";
import Party from "./components/Party";

const MAX_PARTY_SIZE = 3;
const API_URL = "http://localhost:8080/api/heroes";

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

  // ── Server state: fetched once from the Spring Boot API on mount ─────
  const [heroes, setHeroes] = useState<Hero[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    let latestRequestId = 0;
    let activeController: AbortController | null = null;
    let connectedReceived = false;
    let initialRequestSettled = false;
    let initialRequestSucceeded = false;

    async function loadHeroes(isInitial = false): Promise<void> {
      const requestId = ++latestRequestId;
      activeController?.abort();

      const controller = new AbortController();
      activeController = controller;

      try {
        const response = await fetch(API_URL, { signal: controller.signal });
        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`);
        }
        const data: Hero[] = await response.json();

        // Only the newest request may update state.
        if (requestId !== latestRequestId || controller.signal.aborted) return;
        setHeroes(data);
        setError(null);
        if (isInitial) initialRequestSucceeded = true;
      } catch (err) {
        if (controller.signal.aborted || requestId !== latestRequestId) return;
        setError(err instanceof Error ? err.message : "Failed to load heroes.");
      } finally {
        if (isInitial) {
          initialRequestSettled = true;
          // If connected arrived while the initial request was pending and
          // that request failed, recover now that the backend is connected.
          if (connectedReceived && !initialRequestSucceeded) {
            void loadHeroes();
          }
        }
        if (requestId === latestRequestId && !controller.signal.aborted) {
          setLoading(false);
        }
        if (activeController === controller) activeController = null;
      }
    }

    function handleConnected() {
      // The first connected event belongs to this initial page load. Avoid
      // refetching if the initial GET already succeeded (or is still running).
      if (!connectedReceived) {
        connectedReceived = true;
        if (initialRequestSettled && !initialRequestSucceeded) {
          void loadHeroes();
        }
        return;
      }

      // A later connected event means EventSource recovered after a restart.
      void loadHeroes();
    }

    void loadHeroes(true);

    const events = new EventSource(`${API_URL}/stream`);
    events.addEventListener("connected", handleConnected);
    events.addEventListener("heroes-changed", () => {
      void loadHeroes();
    });

    return () => {
      latestRequestId += 1;
      activeController?.abort();
      events.close();
    };
  }, []);

  // ── Derived data: recomputed on every render, never stored ───────────
  const heroClasses = [...new Set(heroes.map((hero) => hero.class))];

  const normalizedQuery = query.trim().toLowerCase();
  const filteredHeroes = heroes.filter(
    (hero) =>
      (selectedClass === "All" || hero.class === selectedClass) &&
      hero.name.toLowerCase().includes(normalizedQuery)
  );
  const sortedHeroes = sortHeroes(filteredHeroes, sortOption);

  const partyHeroes = partyIds
    .map((id) => heroes.find((hero) => hero.id === id)!)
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
    setPartyIds(pickRandomPartyIds(heroes, MAX_PARTY_SIZE));
  }

  function disbandParty() {
    setPartyIds([]);
  }

  function handleHeroCreated(createdHero: Hero) {
    // SSE may have refetched this hero before the POST response arrived.
    setHeroes((prev) =>
      prev.some((hero) => hero.id === createdHero.id)
        ? prev
        : [...prev, createdHero]
    );
  }

  function handleHeroUpdated(updatedHero: Hero) {
    setHeroes((prev) =>
      prev.map((hero) => (hero.id === updatedHero.id ? updatedHero : hero))
    );
  }

  async function handleDeleteHero(heroId: number) {
    setDeleteError(null);
    try {
      const response = await fetch(`${API_URL}/${heroId}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        throw new Error(
          response.status === 404
            ? "That hero no longer exists."
            : `Request failed with status ${response.status}`
        );
      }
      // Server confirmed: update local state immutably. No refetch.
      // (204 = empty body — do NOT call response.json() here.)
      setHeroes((prev) => prev.filter((hero) => hero.id !== heroId));
      // A deleted hero must not stay in the party — keep both states consistent.
      setPartyIds((prev) => prev.filter((id) => id !== heroId));
    } catch (err) {
      setDeleteError(
        err instanceof Error ? err.message : "Failed to delete hero."
      );
    }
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

          <AddHeroForm onHeroCreated={handleHeroCreated} />

          {deleteError && <p className="form-error">⚠️ {deleteError}</p>}

          {loading ? (
            <p className="loading">⏳ Summoning the guild roster…</p>
          ) : error ? (
            <p className="error">
              ⚠️ {error}
              <br />
              Is the guild server running?
            </p>
          ) : heroes.length === 0 ? (
            <p className="empty">🕯️ The guild has no heroes registered yet.</p>
          ) : (
            <>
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
                onDelete={handleDeleteHero}
                onUpdate={handleHeroUpdated}
              />
            </>
          )}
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

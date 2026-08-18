import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import type { Hero } from "../types";

const API_URL = "http://localhost:8080/api/heroes";

interface AddHeroFormProps {
  onHeroCreated: (hero: Hero) => void;
}

interface HeroFormState {
  name: string;
  heroClass: string;
  power: string; // inputs yield strings; converted to a number before POSTing
  emoji: string;
  description: string;
  specialAbility: string;
}

const EMPTY_FORM: HeroFormState = {
  name: "",
  heroClass: "",
  power: "",
  emoji: "",
  description: "",
  specialAbility: "",
};

export default function AddHeroForm({ onHeroCreated }: AddHeroFormProps) {
  // ── Local state: only this form ever needs these ─────────────────────
  const [form, setForm] = useState<HeroFormState>(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // One handler for every input: immutable single-field update.
  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  // The POST lives in an event handler — it is triggered by the user
  // submitting, not by rendering, so it must NOT be in a useEffect.
  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const name = form.name.trim();
    const heroClass = form.heroClass.trim();
    const emoji = form.emoji.trim();
    const description = form.description.trim();
    const specialAbility = form.specialAbility.trim();
    const power = Number(form.power);

    // Validate BEFORE sending anything.
    if (!name || !heroClass || !emoji || !description || !specialAbility) {
      setError("All fields are required.");
      return;
    }
    if (!Number.isFinite(power) || power < 1) {
      setError("Power must be a number of at least 1.");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          class: heroClass, // JSON key matches the Hero type
          power,
          emoji,
          description,
          specialAbility,
        }),
      });
      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }
      const createdHero: Hero = await response.json();
      onHeroCreated(createdHero); // parent appends it — no refetch needed
      setForm(EMPTY_FORM);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create hero.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="add-hero" onSubmit={handleSubmit}>
      <h3 className="add-hero-title">✒️ Enlist a New Hero</h3>
      <div className="add-hero-grid">
        <input
          className="field"
          name="name"
          placeholder="Name"
          value={form.name}
          onChange={handleChange}
        />
        <input
          className="field"
          name="heroClass"
          placeholder="Class (e.g. Warlock)"
          value={form.heroClass}
          onChange={handleChange}
        />
        <input
          className="field"
          name="power"
          type="number"
          min="1"
          placeholder="Power"
          value={form.power}
          onChange={handleChange}
        />
        <input
          className="field"
          name="emoji"
          placeholder="Emoji (e.g. 🧙)"
          value={form.emoji}
          onChange={handleChange}
        />
        <input
          className="field field--wide"
          name="description"
          placeholder="Description"
          value={form.description}
          onChange={handleChange}
        />
        <input
          className="field field--wide"
          name="specialAbility"
          placeholder="Special ability"
          value={form.specialAbility}
          onChange={handleChange}
        />
      </div>
      {error && <p className="form-error">⚠️ {error}</p>}
      <button className="btn btn--add" type="submit" disabled={submitting}>
        {submitting ? "Enlisting…" : "Enlist Hero"}
      </button>
    </form>
  );
}

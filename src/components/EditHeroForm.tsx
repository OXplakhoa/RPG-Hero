import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import type { Hero } from "../types";

const API_URL = "http://localhost:8080/api/heroes";

interface EditHeroFormProps {
  hero: Hero;
  onHeroUpdated: (hero: Hero) => void;
  onCancel: () => void;
}

interface HeroFormState {
  name: string;
  heroClass: string;
  power: string;
  emoji: string;
  description: string;
  specialAbility: string;
}

function getFormState(hero: Hero): HeroFormState {
  return {
    name: hero.name,
    heroClass: hero.class,
    power: String(hero.power),
    emoji: hero.emoji,
    description: hero.description,
    specialAbility: hero.specialAbility,
  };
}

export default function EditHeroForm({
  hero,
  onHeroUpdated,
  onCancel,
}: EditHeroFormProps) {
  const [form, setForm] = useState<HeroFormState>(() => getFormState(hero));
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const name = form.name.trim();
    const heroClass = form.heroClass.trim();
    const emoji = form.emoji.trim();
    const description = form.description.trim();
    const specialAbility = form.specialAbility.trim();
    const power = Number(form.power);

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
      const response = await fetch(`${API_URL}/${hero.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          class: heroClass,
          power,
          emoji,
          description,
          specialAbility,
        }),
      });

      if (!response.ok) {
        throw new Error(
          response.status === 404
            ? "That hero no longer exists."
            : `Request failed with status ${response.status}`
        );
      }

      const updatedHero: Hero = await response.json();
      onHeroUpdated(updatedHero);
      onCancel();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update hero.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="edit-hero" onSubmit={handleSubmit}>
      <div className="edit-hero-grid">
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
          placeholder="Class"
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
          placeholder="Emoji"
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
      <div className="edit-hero-actions">
        <button className="btn btn--add" type="submit" disabled={submitting}>
          {submitting ? "Saving…" : "Save Changes"}
        </button>
        <button
          className="btn btn--disband"
          type="button"
          onClick={onCancel}
          disabled={submitting}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

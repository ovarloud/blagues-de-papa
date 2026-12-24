import { describe, expect, it } from 'vitest';
import { CATEGORIES, JOKES, type JokeCategoryId } from '../jokes';

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '');
}

describe('Catalogue de blagues', () => {
  it('contient au moins 150 blagues', () => {
    expect(JOKES.length).toBeGreaterThanOrEqual(150);
  });

  it('a des identifiants uniques', () => {
    const ids = new Set(JOKES.map((j) => j.id));
    expect(ids.size).toBe(JOKES.length);
  });

  it('contient uniquement des amorces et chutes courtes et non vides', () => {
    for (const joke of JOKES) {
      expect(joke.setup.trim().length, `${joke.id} setup`).toBeGreaterThan(5);
      expect(joke.punchline.trim().length, `${joke.id} punchline`).toBeGreaterThan(2);
      expect(
        joke.setup.length + joke.punchline.length,
        `${joke.id} total length`
      ).toBeLessThanOrEqual(240);
    }
  });

  it("n'a aucun doublon sur l'amorce normalisée", () => {
    const seen = new Map<string, string>();
    for (const joke of JOKES) {
      const key = normalizeText(joke.setup);
      expect(seen.has(key), `Doublon détecté entre ${seen.get(key)} et ${joke.id}`).toBe(false);
      seen.set(key, joke.id);
    }
  });

  it('répartit au moins 20 blagues dans chacune des 5 catégories', () => {
    const counts = new Map<JokeCategoryId, number>();
    for (const cat of CATEGORIES) {
      counts.set(cat.id, 0);
    }
    for (const joke of JOKES) {
      counts.set(joke.category, (counts.get(joke.category) ?? 0) + 1);
    }
    for (const cat of CATEGORIES) {
      expect(counts.get(cat.id) ?? 0, `Catégorie ${cat.id}`).toBeGreaterThanOrEqual(20);
    }
  });

  it("respecte strictement la séparation spicy === (category === 'entre-amis')", () => {
    for (const joke of JOKES) {
      expect(joke.spicy, joke.id).toBe(joke.category === 'entre-amis');
    }
  });
});

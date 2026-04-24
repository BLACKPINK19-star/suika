/**
 * fruits.js — Zentrale Frucht-Konfiguration
 *
 * Hier sind alle 11 Früchte des Suika-Spiels definiert.
 * Jede Frucht hat:
 *   name   – Anzeigename
 *   radius – Kollisionsradius in Pixeln
 *   color  – Füllfarbe (Hex)
 *   emoji  – Darstellung auf dem Canvas
 *   score  – Punkte, die beim Zusammenführen vergeben werden
 *            (entspricht der Dreieckszahl: n*(n+1)/2)
 *
 * Die ersten 5 Früchte (Index 0–4) können vom Spieler fallen gelassen werden.
 * Früchte ab Index 5 entstehen nur durch Zusammenführen.
 *
 * ⚙️  ENTWICKLER-HINWEIS:
 *   Radien, Farben und Emojis können hier direkt geändert werden.
 *   Mehr Details: DEVELOPER.md → Abschnitt "Früchte anpassen"
 */

export const FRUITS = [
  // Index 0
  { name: 'Kirsche',       radius: 17,  color: '#e8213a', emoji: '🍒', score: 1  },
  // Index 1
  { name: 'Erdbeere',      radius: 23,  color: '#f03e4b', emoji: '🍓', score: 3  },
  // Index 2
  { name: 'Traube',        radius: 29,  color: '#8b5cf6', emoji: '🍇', score: 6  },
  // Index 3
  { name: 'Orange',       radius: 35,  color: '#fb923c', emoji: '🍊', score: 10 },
  // Index 4
  { name: 'Kaki',          radius: 42,  color: '#f97316', emoji: '🍑', score: 15 },
  // Index 5 — nur durch Merge erreichbar
  { name: 'Apfel',         radius: 50,  color: '#dc2626', emoji: '🍎', score: 21 },
  // Index 6
  { name: 'Birne',         radius: 59,  color: '#a3e635', emoji: '🍐', score: 28 },
  // Index 7
  { name: 'Pfirsich',      radius: 69,  color: '#fda4af', emoji: '🍑', score: 36 },
  // Index 8
  { name: 'Ananas',        radius: 80,  color: '#facc15', emoji: '🍍', score: 45 },
  // Index 9
  { name: 'Melone',        radius: 92,  color: '#4ade80', emoji: '🍈', score: 55 },
  // Index 10 — Wassermelone: zwei Wassermelonen verschwinden, kein Nachfolger
  { name: 'Wassermelone',  radius: 107, color: '#16a34a', emoji: '🍉', score: 66 },
];

/**
 * Maximaler Index der Früchte, die der Spieler fallen lassen kann.
 * Nur Früchte 0 bis MAX_DROP_INDEX (inklusive) erscheinen als Drop.
 */
export const MAX_DROP_INDEX = 4;

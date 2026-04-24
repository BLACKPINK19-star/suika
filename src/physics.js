/**
 * physics.js — Matter.js Physik-Engine
 *
 * Diese Datei konfiguriert die gesamte Physik-Simulation:
 *   - Engine & World Setup
 *   - Statische Wände (links, rechts, unten)
 *   - Erstellen von Frucht-Körpern (Bodies.circle)
 *   - Kollisionserkennung und Merge-Logik
 *
 * ⚙️  ENTWICKLER-HINWEIS:
 *   Schwerkraft       → GRAVITY (Zeile ~30)
 *   Wanddicke         → WALL_THICKNESS (Zeile ~31)
 *   Reibung/Bouncing  → FRUIT_OPTIONS (Zeile ~35)
 *   Container-Größe   → CANVAS_W / CANVAS_H (Zeile ~27–28), identisch in renderer.js
 */

import Matter from 'matter-js';
import { FRUITS } from './fruits.js';

const { Engine, Render: _Render, Runner, Bodies, World, Events, Body } = Matter;

// ─── Konstanten ──────────────────────────────────────────────────────────────

/** Breite des Spielbereichs in Pixeln (muss mit renderer.js übereinstimmen) */
export const CANVAS_W = 400;

/** Höhe des Spielbereichs in Pixeln (muss mit renderer.js übereinstimmen) */
export const CANVAS_H = 600;

/** Stärke der Schwerkraft. Höhere Werte = Früchte fallen schneller */
const GRAVITY = 1.5;

/** Wanddicke in Pixeln (unsichtbar, rein physikalisch) */
const WALL_THICKNESS = 40;

/** Physikalische Eigenschaften jeder Frucht */
const FRUIT_OPTIONS = {
  restitution: 0.2,  // Rückprall-Faktor (0 = kein Abprallen, 1 = perfekt elastisch)
  friction:    0.5,  // Reibung an Oberflächen
  density:     0.002, // Masse pro Pixel² (beeinflusst Schwung bei Kollisionen)
};

// ─── Engine-Setup ─────────────────────────────────────────────────────────────

const engine = Engine.create({
  gravity: { x: 0, y: GRAVITY },
});

const runner = Runner.create();
Runner.run(runner, engine);

// ─── Wände erstellen ─────────────────────────────────────────────────────────

/**
 * Erstellt die statischen Begrenzungswände des Behälters.
 * Die Wände sind physikalisch vorhanden, werden aber im Renderer
 * als Spielfeld-Rechteck gezeichnet.
 */
function createWalls() {
  const hw = WALL_THICKNESS / 2;

  const wallOptions = { isStatic: true, friction: 0.3, restitution: 0.1 };

  // untere Wand
  const bottom = Bodies.rectangle(CANVAS_W / 2, CANVAS_H + hw, CANVAS_W, WALL_THICKNESS, wallOptions);
  // linke Wand
  const left   = Bodies.rectangle(-hw, CANVAS_H / 2, WALL_THICKNESS, CANVAS_H * 2, wallOptions);
  // rechte Wand
  const right  = Bodies.rectangle(CANVAS_W + hw, CANVAS_H / 2, WALL_THICKNESS, CANVAS_H * 2, wallOptions);

  World.add(engine.world, [bottom, left, right]);
}

createWalls();

// ─── Merge-Verwaltung ─────────────────────────────────────────────────────────

/**
 * Set von Body-ID-Paaren, für die in diesem Frame bereits ein Merge
 * angesetzt ist. Verhindert doppelte Merges in einem Tick.
 */
const pendingMerges = new Set();

/**
 * Callback-Funktion, die game.js registriert, um über einen abgeschlossenen
 * Merge informiert zu werden (für Punkte-Update).
 * Signatur: (newFruitIndex: number | null, x: number, y: number) => void
 */
let onMergeCallback = null;

export function setOnMerge(fn) {
  onMergeCallback = fn;
}

// ─── Kollisions-Events ────────────────────────────────────────────────────────

Events.on(engine, 'collisionStart', (event) => {
  for (const pair of event.pairs) {
    const { bodyA, bodyB } = pair;

    // Nur Früchte (mit fruitIndex) zusammenführen
    if (bodyA.fruitIndex === undefined || bodyB.fruitIndex === undefined) continue;
    // Nur gleiche Früchte zusammenführen
    if (bodyA.fruitIndex !== bodyB.fruitIndex) continue;

    // Jede Body-ID-Kombination nur einmal verarbeiten
    const key = [bodyA.id, bodyB.id].sort().join('-');
    if (pendingMerges.has(key)) continue;
    pendingMerges.add(key);

    const fruitIndex = bodyA.fruitIndex;

    // Position des neuen Körpers: Mittelpunkt der beiden Kollisionspartner
    const mx = (bodyA.position.x + bodyB.position.x) / 2;
    const my = (bodyA.position.y + bodyB.position.y) / 2;

    // Merge auf den nächsten Frame verschieben, damit Matter.js
    // den aktuellen Kollisionsschritt abschließen kann.
    setTimeout(() => {
      pendingMerges.delete(key);

      // Beide Körper aus der Welt entfernen
      World.remove(engine.world, bodyA);
      World.remove(engine.world, bodyB);

      if (fruitIndex < FRUITS.length - 1) {
        // Nächste Frucht erstellen
        const newBody = createFruitBody(fruitIndex + 1, mx, my);
        World.add(engine.world, newBody);
      }
      // Wassermelone (letzter Index): beide verschwinden, kein Nachfolger

      if (onMergeCallback) {
        onMergeCallback(
          fruitIndex < FRUITS.length - 1 ? fruitIndex + 1 : null,
          mx,
          my,
          fruitIndex, // Punkte-Berechnung basiert auf dem Quell-Index
        );
      }
    }, 0);
  }
});

// ─── Frucht-Körper ────────────────────────────────────────────────────────────

/**
 * Erstellt einen neuen physikalischen Kreis-Körper für eine Frucht.
 * Der Body trägt eine eigene Property `fruitIndex`, anhand derer
 * Renderer und Kollisionslogik die richtige Frucht identifizieren.
 *
 * @param {number} fruitIndex  - Index in FRUITS[]
 * @param {number} x           - X-Position (Mittelpunkt)
 * @param {number} y           - Y-Position (Mittelpunkt)
 * @returns {Matter.Body}
 */
export function createFruitBody(fruitIndex, x, y) {
  const fruit = FRUITS[fruitIndex];
  const body = Bodies.circle(x, y, fruit.radius, {
    ...FRUIT_OPTIONS,
    label: `fruit-${fruitIndex}`,
  });
  body.fruitIndex = fruitIndex;
  return body;
}

/**
 * Fügt einen Körper zur Physik-Welt hinzu.
 * @param {Matter.Body} body
 */
export function addBody(body) {
  World.add(engine.world, body);
}

/**
 * Gibt alle aktuell in der Welt vorhandenen Frucht-Körper zurück.
 * @returns {Matter.Body[]}
 */
export function getFruitBodies() {
  return engine.world.bodies.filter((b) => b.fruitIndex !== undefined);
}

/**
 * Gibt alle Körper in der Welt zurück (für optionales Debugging).
 * @returns {Matter.Body[]}
 */
export function getAllBodies() {
  return engine.world.bodies;
}

/**
 * Setzt die Physik-Welt komplett zurück (alle Früchte entfernen,
 * Wände neu anlegen). Wird bei "Nochmal spielen" aufgerufen.
 */
export function resetWorld() {
  // Alle nicht-statischen Bodies entfernen
  const toRemove = engine.world.bodies.filter((b) => !b.isStatic);
  World.remove(engine.world, toRemove);
}

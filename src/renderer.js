/**
 * renderer.js — Canvas-Zeichenroutinen
 *
 * Verantwortlich für die gesamte visuelle Ausgabe:
 *   - Spielfeld (Hintergrund, Wände)
 *   - Gefahrenlinie
 *   - Früchte (Kreis + zentriertes Emoji)
 *   - Ghost-Vorschau der aktuellen Frucht (folgt Maus)
 *   - Nächste-Frucht-Vorschau (Sidebar)
 *   - Frucht-Legende (Sidebar)
 *
 * ⚙️  ENTWICKLER-HINWEIS:
 *   Canvas-Größe    → CANVAS_W / CANVAS_H (muss mit physics.js übereinstimmen)
 *   Gefahrenlinie   → DANGER_Y (Zeile ~35); identisch mit game.js DANGER_Y
 *   Wandfarbe       → WALL_COLOR (Zeile ~38)
 *   Hintergrundfarbe → BG_COLOR (Zeile ~37)
 */

import { FRUITS } from './fruits.js';
import { CANVAS_W, CANVAS_H } from './physics.js';

// ─── Konstanten ──────────────────────────────────────────────────────────────

/**
 * Y-Position der Gefahrenlinie in Pixeln (von oben).
 * Muss mit DANGER_Y in game.js übereinstimmen.
 */
export const DANGER_Y = 110;

/** Hintergrundfarbe des Spielfelds */
const BG_COLOR = '#0d1b2a';

/** Wandfarbe (linke/rechte/untere Spielfeldkante) */
const WALL_COLOR = '#1e3a5f';

/** Wandbreite in Pixeln (nur visuell) */
const WALL_VIS = 6;

// ─── Canvas-Setup ────────────────────────────────────────────────────────────

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

canvas.width  = CANVAS_W;
canvas.height = CANVAS_H;

// ─── Hilfsfunktionen ─────────────────────────────────────────────────────────

/**
 * Berechnet die passende Emoji-Schriftgröße für einen gegebenen Radius.
 * @param {number} radius
 * @returns {string} CSS-Font-String
 */
function emojiFontSize(radius) {
  return `${Math.max(10, Math.round(radius * 1.1))}px serif`;
}

// ─── Zeichenfunktionen ────────────────────────────────────────────────────────

/**
 * Zeichnet den statischen Spielfeldrahmen (Hintergrund + Wände).
 */
function drawBackground() {
  ctx.fillStyle = BG_COLOR;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Linke Wand
  ctx.fillStyle = WALL_COLOR;
  ctx.fillRect(0, 0, WALL_VIS, CANVAS_H);

  // Rechte Wand
  ctx.fillRect(CANVAS_W - WALL_VIS, 0, WALL_VIS, CANVAS_H);

  // Untere Wand
  ctx.fillRect(0, CANVAS_H - WALL_VIS, CANVAS_W, WALL_VIS);
}

/**
 * Zeichnet die rote Gefahrenlinie.
 * @param {boolean} flashing - true wenn die Linie blinken soll (Warnung)
 * @param {number}  tick     - Frame-Zähler für Blink-Animation
 */
function drawDangerLine(flashing, tick) {
  ctx.save();

  if (flashing) {
    // Abwechselnd hell-rot und dunkel-rot für Blinken
    ctx.strokeStyle = tick % 20 < 10 ? '#ff2244' : '#881122';
    ctx.lineWidth = 3;
  } else {
    ctx.strokeStyle = 'rgba(255, 50, 70, 0.5)';
    ctx.lineWidth = 2;
  }

  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.moveTo(WALL_VIS, DANGER_Y);
  ctx.lineTo(CANVAS_W - WALL_VIS, DANGER_Y);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

/**
 * Zeichnet alle Früchte aus der Physik-Engine.
 * @param {Matter.Body[]} bodies - Alle Frucht-Körper der Engine
 */
function drawFruits(bodies) {
  for (const body of bodies) {
    const fruit = FRUITS[body.fruitIndex];
    if (!fruit) continue;

    const { x, y } = body.position;
    const r = fruit.radius;

    // Kreis füllen
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = fruit.color;
    ctx.fill();

    // Heller Rand
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Emoji zentriert
    ctx.font = emojiFontSize(r);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(fruit.emoji, x, y);
  }
}

/**
 * Zeichnet die halbtransparente Ghost-Vorschau der aktuell zu droppenden Frucht.
 * @param {number} fruitIndex - Aktueller Fruchttyp
 * @param {number} mouseX     - X-Position der Maus / des Touch-Points
 */
function drawGhost(fruitIndex, mouseX) {
  const fruit = FRUITS[fruitIndex];
  if (!fruit) return;

  // X auf Spielfeldgrenzen begrenzen
  const r = fruit.radius;
  const x = Math.max(WALL_VIS + r, Math.min(CANVAS_W - WALL_VIS - r, mouseX));
  const y = DANGER_Y - r - 4;

  // Gestrichelte Linie vom Dropper nach unten
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(x, y + r);
  ctx.lineTo(x, CANVAS_H);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Ghost-Kreis
  ctx.globalAlpha = 0.5;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fruit.color;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.4)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Emoji
  ctx.font = emojiFontSize(r);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(fruit.emoji, x, y);
  ctx.globalAlpha = 1;
}

// ─── Öffentliche API ─────────────────────────────────────────────────────────

/**
 * Hauptzeichenroutine — wird jeden Frame von game.js aufgerufen.
 *
 * @param {{
 *   bodies:       Matter.Body[],
 *   currentFruit: number,
 *   mouseX:       number,
 *   isDropping:   boolean,
 *   dangerFlash:  boolean,
 *   tick:         number,
 * }} state
 */
export function render(state) {
  drawBackground();
  drawDangerLine(state.dangerFlash, state.tick);
  drawFruits(state.bodies);

  if (!state.isDropping && !state.gameOver) {
    drawGhost(state.currentFruit, state.mouseX);
  }
}

/**
 * Zeichnet die Nächste-Frucht-Vorschau in den Sidebar-Canvas.
 * @param {number} fruitIndex
 */
export function renderNextPreview(fruitIndex) {
  const previewCanvas = document.getElementById('next-canvas');
  const pc = previewCanvas.getContext('2d');
  const w = previewCanvas.width;
  const h = previewCanvas.height;

  pc.clearRect(0, 0, w, h);

  const fruit = FRUITS[fruitIndex];
  if (!fruit) return;

  const cx = w / 2;
  const cy = h / 2;
  const r = Math.min(fruit.radius, w / 2 - 4);

  pc.beginPath();
  pc.arc(cx, cy, r, 0, Math.PI * 2);
  pc.fillStyle = fruit.color;
  pc.fill();
  pc.strokeStyle = 'rgba(255,255,255,0.3)';
  pc.lineWidth = 2;
  pc.stroke();

  pc.font = emojiFontSize(r);
  pc.textAlign = 'center';
  pc.textBaseline = 'middle';
  pc.fillText(fruit.emoji, cx, cy);
}

/**
 * Befüllt die Frucht-Legende in der Sidebar einmalig beim Start.
 */
export function buildFruitLegend() {
  const container = document.getElementById('fruit-legend');
  container.innerHTML = '';

  for (const fruit of FRUITS) {
    const item = document.createElement('div');
    item.className = 'legend-item';

    const dot = document.createElement('div');
    dot.className = 'legend-dot';
    dot.style.background = fruit.color;

    const label = document.createElement('span');
    label.textContent = `${fruit.emoji} ${fruit.name}`;
    label.style.fontSize = '11px';

    item.appendChild(dot);
    item.appendChild(label);
    container.appendChild(item);
  }
}

/**
 * Gibt das Canvas-Element zurück (wird in main.js für Event-Listener benötigt).
 * @returns {HTMLCanvasElement}
 */
export function getCanvas() {
  return canvas;
}

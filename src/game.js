/**
 * game.js — Spielzustand und Haupt-Spielschleife
 *
 * Koordiniert:
 *   - Score-Verwaltung
 *   - Auswahl der nächsten Frucht (zufällig aus den ersten MAX_DROP_INDEX+1)
 *   - Drop-Mechanik (Frucht fallen lassen)
 *   - Game-Over-Erkennung (Früchte > 3 Sekunden über Gefahrenlinie)
 *   - Neustart-Logik
 *
 * ⚙️  ENTWICKLER-HINWEIS:
 *   Gefahrenlinie-Y      → DANGER_Y (muss mit renderer.js übereinstimmen)
 *   Game-Over-Gnadenfrist → GAMEOVER_GRACE_MS (in Millisekunden)
 *   Wartezeit nach Drop  → DROP_COOLDOWN_MS (verhindert sofortigen Re-Drop)
 */

import { FRUITS, MAX_DROP_INDEX } from './fruits.js';
import {
  createFruitBody,
  addBody,
  getFruitBodies,
  resetWorld,
  setOnMerge,
  CANVAS_W,
} from './physics.js';
import {
  render,
  renderNextPreview,
  buildFruitLegend,
  DANGER_Y,
} from './renderer.js';

// ─── Konstanten ──────────────────────────────────────────────────────────────

/**
 * Wie lange (in ms) eine Frucht über der Gefahrenlinie bleiben darf,
 * bevor das Spiel endet.
 */
const GAMEOVER_GRACE_MS = 3000;

/**
 * Wartezeit (in ms) nach dem Fallen-Lassen, bis der Spieler die nächste
 * Frucht droppen darf. Verhindert versehentliches Doppel-Drop.
 */
const DROP_COOLDOWN_MS = 600;

// ─── Spielzustand ────────────────────────────────────────────────────────────

let letztePunktzahl = 0;     // wird nach initGame() aus der Liste befüllt
let score = 0;
let highscore = 0;          // wird nach initGame() aus der Liste befüllt
let currentFruitIndex = 0;
let nextFruitIndex    = 0;
let mouseX            = 200;    // Aktuelle X-Position des Mauszeigers
let isDropping        = false;  // true = Frucht ist gerade unterwegs
let gameOver          = false;
let dangerFlash       = false;  // true = Gefahrenlinie blinkt
let tick              = 0;      // Frame-Zähler für Animationen

/** Map: bodyId → Timestamp, seit dem die Frucht über der Linie ist */
const aboveDangerSince = new Map();

// ─── Hilfsfunktionen ─────────────────────────────────────────────────────────

/** Gibt einen zufälligen Index im Drop-Pool zurück (0 … MAX_DROP_INDEX). */
function randomDropIndex() {
  return Math.floor(Math.random() * (MAX_DROP_INDEX + 1));
}

/** Aktualisiert die Score-Anzeige im DOM. */
function updateScoreDisplay() {
  document.getElementById('score').textContent = score;
  document.getElementById('last-score').textContent = letztePunktzahl;
}

/** Füllt die Bestenliste (#highscore-list) mit den gespeicherten Top-5-Werten. */
function renderScoreboard() {
  const list = loadScoreboard();
  while (list.length < 5) list.push(0); // Immer 5 Einträge anzeigen

  const ol = document.getElementById('highscore-list');
  ol.innerHTML = list
    .map((s, i) => `<li class="sb-entry${i === 0 ? ' sb-first' : ''}">${s}</li>`)
    .join('');
}


// ─── Merge-Callback ──────────────────────────────────────────────────────────

setOnMerge((newFruitIndex, _x, _y, sourceIndex) => {
  // Punkte für den Quell-Frucht-Index vergeben
  score += FRUITS[sourceIndex].score;
  updateScoreDisplay();
});

// ─── Drop-Mechanik ────────────────────────────────────────────────────────────

/**
 * Lässt die aktuelle Frucht an der aktuellen Mausposition fallen.
 * Wird von main.js bei Klick / Touch aufgerufen.
 */
export function dropFruit() {
  if (isDropping || gameOver) return;

  const fruit = FRUITS[currentFruitIndex];
  const r = fruit.radius;

  // X auf Spielfeldgrenzen begrenzen
  const spawnX = Math.max(6 + r, Math.min(CANVAS_W - 6 - r, mouseX));
  const spawnY = DANGER_Y - r - 4;

  const body = createFruitBody(currentFruitIndex, spawnX, spawnY);
  addBody(body);

  isDropping = true;
  setTimeout(() => {
    // Nächste Frucht vorbereiten
    currentFruitIndex = nextFruitIndex;
    nextFruitIndex    = randomDropIndex();
    renderNextPreview(nextFruitIndex);
    isDropping = false;
  }, DROP_COOLDOWN_MS);
}

// ─── Game-Over-Erkennung ─────────────────────────────────────────────────────

/**
 * Prüft jeden Frame, ob eine Frucht zu lange über der Gefahrenlinie ist.
 * @param {Matter.Body[]} bodies
 * @param {number} now - Performance.now() Timestamp
 * @returns {boolean} true = Spiel ist vorbei
 */
function checkGameOver(bodies, now) {
  // Alle aktuellen Body-IDs sammeln
  const currentIds = new Set(bodies.map((b) => b.id));

  // Veraltete Einträge aus der Map entfernen
  for (const id of aboveDangerSince.keys()) {
    if (!currentIds.has(id)) aboveDangerSince.delete(id);
  }

  let anyAbove = false;

  for (const body of bodies) {
    // Gibt die Oberkante des Kreises an (body.position.y = Mittelpunkt)
    const top = body.position.y - FRUITS[body.fruitIndex].radius;

    if (top < DANGER_Y) {
      anyAbove = true;
      if (!aboveDangerSince.has(body.id)) {
        aboveDangerSince.set(body.id, now);
      } else if (now - aboveDangerSince.get(body.id) > GAMEOVER_GRACE_MS) {
        return true; // Game Over!
      }
    } else {
      aboveDangerSince.delete(body.id);
    }
  }

  dangerFlash = anyAbove;
  return false;
}

// ─── Game-Over-Screen ────────────────────────────────────────────────────────

function showGameOver() {
  const board = loadScoreboard();
  board.push(score);
  board.sort((a, b) => b - a);
  const top5 = board.slice(0, 5);
  saveScoreboard(top5);
  highscore = top5[0];
  letztePunktzahl = score;
  updateScoreDisplay();
  renderScoreboard();
  document.getElementById('final-score').textContent = score;
  document.getElementById('gameover-overlay').classList.remove('hidden');
}

// ─── Neustart ────────────────────────────────────────────────────────────────

function restart() {
  // Zustand zurücksetzen
  score             = 0;
  isDropping        = false;
  gameOver          = false;
  dangerFlash       = false;
  tick              = 0;
  aboveDangerSince.clear();

  currentFruitIndex = randomDropIndex();
  nextFruitIndex    = randomDropIndex();

  updateScoreDisplay();
  renderNextPreview(nextFruitIndex);

  resetWorld();

  document.getElementById('gameover-overlay').classList.add('hidden');
}

// ─── Haupt-Spielschleife ─────────────────────────────────────────────────────

function loop() {
  tick++;
  const bodies = getFruitBodies();
  const now    = performance.now();

  if (!gameOver) {
    if (checkGameOver(bodies, now)) {
      gameOver = true;
      showGameOver();
    }
  }

  render({
    bodies,
    currentFruit: currentFruitIndex,
    mouseX,
    isDropping,
    dangerFlash,
    gameOver,
    tick,
  });

  requestAnimationFrame(loop);
}

// ─── Maus-Position setzen ────────────────────────────────────────────────────

/**
 * Aktualisiert die X-Position des Mauszeigers / Touch-Punkts.
 * @param {number} x - Pixel-X relativ zum Canvas
 */
export function setMouseX(x) {
  mouseX = x;
}

// ─── Initialisierung ─────────────────────────────────────────────────────────

/**
 * Startet das Spiel. Wird einmalig von main.js aufgerufen.
 */
export function initGame() {
  buildFruitLegend();

  const board = loadScoreboard();
  highscore = board.length > 0 ? board[0] : 0;
  renderScoreboard();

  currentFruitIndex = randomDropIndex();
  nextFruitIndex    = randomDropIndex();
  renderNextPreview(nextFruitIndex);
  updateScoreDisplay();

  document.getElementById('restart-btn').addEventListener('click', restart);

  requestAnimationFrame(loop);
}

function loadScoreboard() {
  try {
    const saved = localStorage.getItem('suikaScoreboard');
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

function saveScoreboard(list) {
  localStorage.setItem('suikaScoreboard', JSON.stringify(list));
}
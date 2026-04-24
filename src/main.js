/**
 * main.js — Einstiegspunkt der Anwendung
 *
 * - Initialisiert das Spiel
 * - Registriert Maus- und Touch-Eingaben
 * - Delegiert alle Tastatureingaben (optional)
 */

import { initGame, dropFruit, setMouseX } from './game.js';
import { getCanvas } from './renderer.js';

// Spiel starten
initGame();

const canvas = getCanvas();

// ─── Maus-Steuerung ───────────────────────────────────────────────────────────

canvas.addEventListener('mousemove', (e) => {
  const rect = canvas.getBoundingClientRect();
  setMouseX(e.clientX - rect.left);
});

canvas.addEventListener('click', () => {
  dropFruit();
});

// ─── Touch-Steuerung (Mobilgeräte) ────────────────────────────────────────────

canvas.addEventListener('touchmove', (e) => {
  e.preventDefault();
  const rect  = canvas.getBoundingClientRect();
  const touch = e.touches[0];
  setMouseX(touch.clientX - rect.left);
}, { passive: false });

canvas.addEventListener('touchend', (e) => {
  e.preventDefault();
  dropFruit();
}, { passive: false });

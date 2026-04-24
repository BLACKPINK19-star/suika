# 🛠️ DEVELOPER.md — Entwicklerhandbuch

Dieses Dokument erklärt, an welchen Stellen im Code man als Entwickler was ändern kann oder sollte.

---

## Inhaltsverzeichnis

1. [Früchte anpassen](#1-früchte-anpassen)
2. [Spielfeld-Größe](#2-spielfeld-größe)
3. [Physik-Parameter](#3-physik-parameter)
4. [Gefahrenlinie](#4-gefahrenlinie)
5. [Drop-Pool (welche Früchte fallen können)](#5-drop-pool-welche-früchte-fallen-können)
6. [Game-Over-Timing](#6-game-over-timing)
7. [Cooldown zwischen zwei Würfen](#7-cooldown-zwischen-zwei-würfen)
8. [Farben und Styling](#8-farben-und-styling)
9. [Touch / Mobile-Steuerung](#9-touch--mobile-steuerung)

---

## 1. Früchte anpassen

**Datei:** `src/fruits.js`

Das Array `FRUITS` enthält alle 11 Früchte in der Verschmelzungs-Reihenfolge (Index 0 = kleinste Frucht).

```js
export const FRUITS = [
  { name: 'Kirsche', radius: 17, color: '#e8213a', emoji: '🍒', score: 1 },
  // ...
];
```

| Eigenschaft | Beschreibung | Beispiel |
|-------------|-------------|---------|
| `name`      | Anzeigename in der Legende | `'Kirsche'` |
| `radius`    | Kollisionsradius **in Pixeln** – bestimmt die physikalische Größe | `17` |
| `color`     | Füllfarbe des Kreises (Hex) | `'#e8213a'` |
| `emoji`     | Auf dem Canvas dargestelltes Emoji | `'🍒'` |
| `score`     | Punkte bei diesem Merge | `1` |

**Wichtig:** Die Reihenfolge im Array entscheidet, welche Frucht aus welcher Verschmelzung entsteht. Frucht an Index `n` + Frucht an Index `n` → Frucht an Index `n+1`.

Die **Wassermelone** (letzter Index) ist ein Sonderfall: Bei einer Verschmelzung verschwinden beide Früchte, ohne eine neue zu erzeugen.

---

## 2. Spielfeld-Größe

**Dateien:** `src/physics.js` **und** `src/renderer.js` — beide Werte müssen übereinstimmen.

In `src/physics.js`:

```js
/** Breite des Spielbereichs in Pixeln */
export const CANVAS_W = 400;

/** Höhe des Spielbereichs in Pixeln */
export const CANVAS_H = 600;
```

`renderer.js` importiert diese Konstanten direkt, daher reicht ein einziger Ort zum Ändern.

---

## 3. Physik-Parameter

**Datei:** `src/physics.js`

```js
/** Stärke der Schwerkraft. Höhere Werte = Früchte fallen schneller */
const GRAVITY = 1.5;

/** Physikalische Eigenschaften jeder Frucht */
const FRUIT_OPTIONS = {
  restitution: 0.2,   // Rückprall-Faktor (0 = kein Abprallen, 1 = perfekt elastisch)
  friction:    0.5,   // Reibung an Oberflächen
  density:     0.002, // Masse pro Pixel² (beeinflusst Schwung bei Kollisionen)
};
```

| Konstante | Bedeutung | Empfohlener Bereich |
|-----------|-----------|---------------------|
| `GRAVITY` | Fallbeschleunigung | `0.8` (leicht) – `3.0` (schwer) |
| `restitution` | Abprallen | `0.0` – `0.5` |
| `friction` | Reibung | `0.1` – `1.0` |
| `density` | Frucht-Schwere | `0.001` – `0.005` |

---

## 4. Gefahrenlinie

Die Gefahrenlinie wird an **zwei Stellen** referenziert — beide müssen den gleichen Wert haben:

| Datei | Konstante | Standardwert |
|-------|-----------|-------------|
| `src/renderer.js` | `export const DANGER_Y = 110;` | `110` |
| `src/game.js` | wird aus `renderer.js` importiert (`DANGER_Y`) | — |

Die Linie markiert, wie weit oben Früchte sein dürfen, bevor das Spiel endet. Kleinere Werte (näher am oberen Rand) = schwieriger; größere Werte = leichter.

---

## 5. Drop-Pool (welche Früchte fallen können)

**Datei:** `src/fruits.js`

```js
/**
 * Maximaler Index der Früchte, die der Spieler fallen lassen kann.
 * Nur Früchte 0 bis MAX_DROP_INDEX (inklusive) erscheinen als Drop.
 */
export const MAX_DROP_INDEX = 4;
```

Standardmäßig können nur die 5 kleinsten Früchte (Index 0–4) fallen gelassen werden. Um z. B. auch die 6. Frucht (Apfel) als Drop zu ermöglichen: `MAX_DROP_INDEX = 5`.

---

## 6. Game-Over-Timing

**Datei:** `src/game.js`

```js
/**
 * Wie lange (in ms) eine Frucht über der Gefahrenlinie bleiben darf,
 * bevor das Spiel endet.
 */
const GAMEOVER_GRACE_MS = 3000;
```

`3000` = 3 Sekunden Schonfrist. Für ein härteres Spiel: kleinerer Wert (z. B. `1500`). Für ein einfacheres Spiel: größerer Wert (z. B. `5000`).

---

## 7. Cooldown zwischen zwei Würfen

**Datei:** `src/game.js`

```js
/**
 * Wartezeit (in ms) nach dem Fallen-Lassen, bis der Spieler die nächste
 * Frucht droppen darf.
 */
const DROP_COOLDOWN_MS = 600;
```

Verhindert, dass der Spieler zu schnell hintereinander wirft und das Feld überfüllt. Kleinerer Wert = schnelleres Spieltempo.

---

## 8. Farben und Styling

**Datei:** `src/style.css`

Das komplette visuelle Theme (Hintergründe, Akzentfarbe, Schriften) ist dort dokumentiert. Wichtigste CSS-Variablen sind als Kommentare markiert:

- `#1a1a2e` — Seitenhintergrund
- `#16213e` — Karten-Hintergrund (Sidebar-Boxen, Game-Over-Box)
- `#0f3460` — Rand-Farbe
- `#e94560` — Akzentfarbe (Score, Game-Over-Rand, Restart-Button)

**Canvas-Hintergrund und Wandfarbe** befinden sich in `src/renderer.js`:

```js
const BG_COLOR   = '#0d1b2a';  // Spielfeld-Hintergrund
const WALL_COLOR = '#1e3a5f';  // Visuelle Wandfarbe
```

---

## 9. Touch / Mobile-Steuerung

**Datei:** `src/main.js`

Die Touch-Events (`touchmove`, `touchend`) sind am Canvas registriert. Falls die Steuerung auf Mobilgeräten angepasst werden soll (z. B. Verzögerung vor dem Drop), ist das der richtige Ausgangspunkt.

---

## Datei-Übersicht (Zuständigkeiten)

| Datei | Zuständigkeit |
|-------|--------------|
| `index.html` | HTML-Struktur, Canvas-Element, UI-Elemente |
| `src/fruits.js` | **Spielbalancing** — Früchte, Radien, Farben, Punkte |
| `src/physics.js` | **Physik** — Schwerkraft, Reibung, Kollision, Merge-Logik |
| `src/renderer.js` | **Darstellung** — Canvas-Zeichnung, Animationen, Vorschauen |
| `src/game.js` | **Spiellogik** — Spielschleife, Score, Game-Over, Timing |
| `src/main.js` | **Eingabe** — Maus, Touch, Spielstart |
| `src/style.css` | **Styling** — Layout, Farben, UI-Komponenten |

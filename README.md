# 🍉 Suika Game

Ein Browser-Spiel im Stil von **Suika (Wassermelonen-Spiel)** – entwickelt mit [Vite](https://vitejs.dev/) und [Matter.js](https://brm.io/matter-js/).

Wirft Früchte in einen Behälter. Gleiche Früchte verschmelzen zu einer größeren Frucht – und erzeugen Punkte!

---

## Voraussetzungen

| Werkzeug | Mindestversion |
|----------|---------------|
| [Node.js](https://nodejs.org/) | **18.x** oder neuer |
| npm | wird mit Node.js mitgeliefert |

Prüfen, ob Node.js installiert ist:

```bash
node --version
```

---

## Installation

1. Terminal öffnen und in den Projektordner navigieren:

```bash
cd "Suika"
```

2. Abhängigkeiten installieren (einmalig):

```bash
npm install
```

---

## Starten (Entwicklungsmodus)

```bash
npm run dev
```

Vite startet einen lokalen Entwicklungsserver. Im Terminal erscheint eine Ausgabe wie:

```
  VITE v5.x.x  ready in 300 ms

  ➜  Local:   http://localhost:5173/
```

**Browser öffnen und zu der angezeigten URL navigieren:**

```
http://localhost:5173
```

Das Spiel läuft sofort – Änderungen am Code werden live im Browser aktualisiert (Hot Module Replacement).

---

## Spielanleitung

| Aktion | Steuerung |
|--------|-----------|
| Frucht positionieren | Maus bewegen / Finger wischen |
| Frucht fallen lassen | Klick / Tippen |

- Gleiche Früchte verschmelzen beim Berühren → neue, größere Frucht entsteht
- Das Spiel endet, wenn Früchte zu lange über der **roten Gefahrenlinie** bleiben
- Ziel: möglichst viele Punkte sammeln – durch Ketten-Verschmelzungen

---

## Weitere Befehle

| Befehl | Beschreibung |
|--------|-------------|
| `npm run build` | Erstellt eine optimierte Produktions-Version im Ordner `dist/` |
| `npm run preview` | Startet einen lokalen Server für den `dist/`-Build (nach `npm run build`) |

---

## Projektstruktur

```
Suika/
├── index.html          ← HTML-Gerüst (Canvas, Overlays, UI)
├── package.json        ← Abhängigkeiten und npm-Skripte
├── vite.config.js      ← Vite-Konfiguration
├── README.md           ← Diese Datei
├── DEVELOPER.md        ← Entwicklerhandbuch (wo was anpassen)
└── src/
    ├── main.js         ← Einstiegspunkt, Eingabe-Events
    ├── game.js         ← Spielzustand, Spielschleife, Drop-Logik
    ├── physics.js      ← Matter.js Engine, Kollisionen, Merge-Logik
    ├── renderer.js     ← Canvas-Zeichenroutinen
    ├── fruits.js       ← Frucht-Definitionen (Größe, Farbe, Emoji, Punkte)
    └── style.css       ← Layout und Styling
```

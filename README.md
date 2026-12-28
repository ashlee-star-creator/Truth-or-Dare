# Zwischen uns

Eine mobile Wahrheit-oder-Pflicht-App für Erwachsene. Alle Aufgaben sind freiwillig; persönliche Grenzen und gegenseitiges Einverständnis stehen immer an erster Stelle.

## Starten

Im Projektverzeichnis einen lokalen Webserver starten, zum Beispiel:

```sh
python3 -m http.server 8000
```

Anschließend `http://localhost:8000` im Browser öffnen. Die App benötigt keine Installation oder externen Bibliotheken. Einstellungen, eigene Aufgaben, Favoriten und Verlauf werden lokal im Browser gespeichert.

## Aufgaben erweitern

Die vorgegebenen Aufgaben stehen in `game.js`. Jeder Eintrag besitzt eine eindeutige `id`, `title`, `description`, `category`, ein `level` von 1 bis 4 und einen `type` (`wahrheit`, `pflicht` oder `action`). Eigene Aufgaben können auch direkt in der App hinzugefügt und entfernt werden.

## Tests

Mit installiertem Node.js die Spiellogik testen:

```sh
npm test
```

# 🎰 Arctic Casino

Ein Casino-Spiel für den Browser. Man kommt zum Eingang, geht rein und kann in der Lobby ein Spiel auswählen.

**Nur Spielgeld – kein echtes Geld.**

## Spiele

| Spiel | Kurz erklärt |
|---|---|
| 🎰 Slots | 3 gleiche Symbole = Gewinn (bis 100x) |
| 🃏 Blackjack | Näher an 21 als der Dealer, Blackjack zahlt 3:2 |
| 🎡 Roulette | Europäisch (0–36), Zahlen, Farben, Dutzende |
| 🚀 Crash | Rechtzeitig aussteigen, bevor die Rakete abstürzt |
| 💣 Mines | Diamanten finden, Bomben ausweichen |

## Guthaben

- Man startet mit **1000 Coins**.
- Das Guthaben wird im Browser gespeichert (`localStorage`) und gilt für alle Spiele.
- Bei 0 Coins kann man oben rechts wieder 1000 Coins holen.

## Starten

Kein Build nötig. Einfach `index.html` im Browser öffnen.

## Online stellen (GitHub Pages)

1. Im Repo auf **Settings → Pages** gehen.
2. Bei *Source* **Deploy from a branch** wählen.
3. Branch `main` und Ordner `/ (root)` auswählen → **Save**.
4. Nach ca. 1 Minute läuft das Spiel unter `https://<benutzername>.github.io/<repo-name>/`.

## Aufbau

```
index.html        Eingang + Lobby
slots.html        Spielautomat
blackjack.html    Blackjack
roulette.html     Roulette
crash.html        Crash
mines.html        Mines
css/style.css     Design für alle Seiten
js/wallet.js      Guthaben, Kopfzeile, Hilfsfunktionen
js/<spiel>.js     Logik pro Spiel
```

# Ratssaal-Planer Burg Mylau

Maßstäblicher Grundriss des Ratssaals der Burg Mylau von oben. Tische, Stühle,
Bänke und der Flügel lassen sich mit Maus oder Finger verschieben, drehen,
vervielfältigen und in den Maßen ändern.

## Benutzen

`index.html` im Browser öffnen. Es gibt keinen Build-Schritt und keine
Abhängigkeiten außer zwei Schriften von Google Fonts; ohne Netz werden
Systemschriften verwendet.

- Möbel ziehen zum Verschieben, der runde Griff dreht.
- Doppeltipp auf einen Tisch wählt seine Stühle mit aus.
- „Stühle anstellen“ stellt Stühle automatisch um einen Tisch.
- „Messen“ misst Abstände; Ecken und Kanten werden gefangen.
- Pfeiltasten verschieben die Auswahl um 5 cm (mit Umschalt 50 cm), `R` dreht um 15°.

## 3D-Ansicht

Der Knopf „3D“ zeigt den Saal mit den Möbeln aus dem Plan als aufgeschnittenes
Modell, dazu das Treppenhaus und die Küche. Mit einem Finger drehen, mit zwei
Fingern zoomen und schieben. Der Link mit `#3d` am Ende öffnet gleich die
3D-Ansicht. Die Ansicht steckt in `drei.js` und lädt three.js erst beim ersten
Öffnen.

Gemessen sind der Saal und die beiden Geländer im Treppenhaus (2,17 m und
4,50 m). Der Rest des Treppenhauses und die Küche sind nach Fotos geschätzt.

## Wo Aufstellungen gespeichert werden

Git enthält nur den Programmcode, keine gespeicherten Aufstellungen.

- Als Datei oder über eine eigene Webadresse geöffnet: im `localStorage` des
  jeweiligen Browsers, also getrennt je Gerät und Browser.
- Als Artefakt in Claude geöffnet: in der Datenbank des Artefakts, gemeinsam
  für alle, die das Artefakt öffnen dürfen.

Ein Speicher je Person mit Anmeldung ist nicht eingebaut.

## Woher die Maße stammen

Wände, Türen, Fenster und Säulen folgen dem handgezeichneten Grundriss mit
Lasermaßen: 11,15 m, 11,59 m, 12,85 m und 11,23 m Wandlänge, Säulen 32 × 32 cm,
Tafel 5,63 × 1,54 m. Die Lage der übrigen Möbel ist aus der Skizze und aus Fotos abgelesen.
Die Vorlagen für neue Möbel haben übliche Maße, keine gemessenen.

Die Maße stehen am Anfang des Skripts in `index.html` im Abschnitt
„Aufmaß des Saals“.

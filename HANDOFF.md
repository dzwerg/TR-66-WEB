# Übergabe · TR-66 WEB

## Quellen und Klangentscheidungen

- [TR-66, Foto und Beschreibung](https://www.vintagesynth.com/roland/tr-66).
  Die Aufnahme zeigt Holzgehäuse, große Tempowahl, kleine Metallknöpfe und
  farbige Wahltasten. Die Webversion gruppiert die Tasten in vier Reihen und
  trennt Klangwahl, Steps und Transport. Die historischen Festprogramme wurden
  nicht transkribiert. Zwei Bongos ergänzen die elf beschriebenen Analogstimmen.
- [CR-78 Service Notes](https://www.synfo.nl/servicemanuals/Roland/ROLAND_CR-78_SERVICE_NOTES.pdf),
  S. 2 und 13. Die programmierbare Steuerung ist von der analogen Klangerzeugung
  getrennt. Das VG-11A-Blatt zeigt eigene BD-, LB- und HB-Stufen, eine
  Rauschquelle und weitere Wege wie GU und TB. Güiro und Tamburin bleiben hier
  außen vor. Ein authentifizierter TR-66-Schaltplan lag nicht vor.
  Der Vergleich auf Bauteilebene bleibt offen. Frequenzen, Filter und
  Hüllkurven sind eigene Schätzungen ohne Abgleich mit einem Originalgerät.
- [poketrack](https://github.com/konsumer/poketrack/tree/main/plugins/trommelsynthesizer/src)
  trennt CLAP-Adapter und Engine mit typisierten Klangparametern wie
  Oszillatormoden, Rauschanteilen und Abklingzeiten. Die CR-78 war als
  zlib-Basis denkbar. [FM-1](https://github.com/konsumer/fomajam/blob/main/src/drums.c)
  nutzt für den Audiopfad Ganzzahlen, zwei Stimmen pro Spur und getrennte
  Modell- und Samplewege. Beide Implementierungen wurden nur untersucht.
- Der eigene Kern kombiniert zwei Sinusmoden, kurzen Tonhöhenabfall und
  gefiltertes Rauschen. Die Kick fällt auf 57 Hz, die Snare mischt zwei
  Resonanzen mit Rauschen. Maracas schwingen langsamer ein als die Hi-Hat.
  Eine Ausgangskennlinie begrenzt Spitzen weich. Jede Stimme wird bei erneutem
  Anschlag neu angeregt. Alle elf können gleichzeitig ausklingen.

## Portierung

engine.mjs benötigt weder DOM noch Web Audio. Kit(rate), hit(index,velocity)
und sample(levels) bilden die Grenze für native Umsetzungen auf MPC, MOVE,
OP-1 und iOS. Pro Stimme ist der Zustand fest vorgegeben. Die 16 Bits jeder
Spur laufen vom niederwertigsten Bit aufwärts. Für native Hosts den Kern in
die unterstützte Sprache übertragen und Blockausgabe, MIDI sowie Dateizugriff
im jeweiligen Adapter implementieren. SDK-Verfügbarkeit und Hardware bleiben
ungeprüft. processor.mjs zählt Samples mit Bruchteilübertrag. MIDI nach außen
läuft über den Hauptthread und kann bei hoher UI-Last schwanken.

## Reproduktion und Grenzen

- `node test.mjs` rendert jede Stimme drei Sekunden einzeln und alle 64
  Muster je einen Takt bei 44,1 und 48 kHz. Getestet wurden endliche Pegel,
  Ausklingen, Polyphonie, Swing, 96 Clock-Impulse pro Takt und externe Clock.
  In der Cloud benötigten 128 Sekunden Pattern-Audio rund 3,9 bzw. 3,8 Sekunden
  Rechenzeit unter Node 24. Spitzen bei voll geöffneten Pegeln rund 0,898
  bzw. 0,896. Das ist ein Offline-Benchmark. Live-Aussetzer sind damit
  insbesondere auf Mobilgeräten nicht ausgeschlossen.
- `python browser_test.py` bei laufendem lokalen Server, mit Playwright
  und Chromium im Suchpfad. Erfolgreich bei 1280, 820 und 390 Pixel Breite.
  Geprüft wurden Transport, Fill, WAV mit Nutzsignal, JSON-Rundlauf,
  lokales Speichern und Laden, zwei emulierte Touchpunkte, MIDI-Learn,
  Notenausgabe und Clock mit simulierten Ports. Keine physischen MIDI- oder
  Touchgeräte, kein Safari-Test. [Desktop](screenshots/1280.png),
  [Tablet](screenshots/820.png), [Mobil](screenshots/390.png).
- GitHub Pages nutzt gh-pages im Stammverzeichnis. Nach Änderungen den
  geprüften main-Stand per Fast-Forward nach gh-pages übertragen. Buildstatus
  und öffentliche Wiedergabe prüfen. Die Live-Seite startete und stoppte in
  Chrome. Die automatisierte Live-Suite scheiterte am Zertifikatsvertrauen
  ihres separaten Chromium-Prozesses. Die vollständige Suite lief lokal.

## Release 1.1.0

- sound.mjs beschreibt die 38 Regler. Die IDs im Presetfeld `sound` verwenden
  den stabilen Spurindex 0–10 bzw. 11 für Master und den Parameternamen.
  Fehlende Werte werden sowohl beim lokalen Laden als auch beim Dateiimport
  ergänzt. Werte außerhalb des Bereichs werden zurückgewiesen. MIDI-CCs liegen
  separat unter `tr66cc`. Die 32 Factory-Patterns sind unverändert.
- Kit.configure berechnet Frequenzen und Hüllkurven bei Änderungen.
  Kit.sample gibt links zurück und legt rechts in Kit.right ab. Lineares
  Panorama dämpft jeweils den gegenüberliegenden Kanal. Der Master trennt
  tiefe und hohe Anteile mit einem Einpol bei 900 Hz, erhöht bei Overdrive
  den Eingang der tanh-Kennlinie und regelt danach die Lautstärke.
  Das Worklet zeichnet die beiden Ausgänge abwechselnd als L/R in PCM16 auf.
- Für `node test.mjs` ist die Git-Historie bis dec3328 erforderlich. Der
  Vergleich rendert pro Stimme und Samplerate drei Sekunden. Beide Kanäle
  stimmen bei neutraler Einstellung exakt mit der alten Mono-Ausgabe überein.
  Jede nicht neutrale Reglergrenze erzeugt eine messbare Signaländerung.
- Die lokale Chromium-Suite prüft zusätzlich Klangreglerwechsel, Doppelklick,
  Touch-Drag, Stereo-WAV mit verschiedenen Kanälen, gespeicherte Klangwerte,
  Altimport und gelernte CCs. Der Desktop-Durchlauf prüft alle 38 Ziele
  bei CC 0 und 127 als Werten. Die Touchpunkte und MIDI-Ports sind simuliert.
  Bei schmalen Fenstern liegen Instrument und Master untereinander.

## Release 1.2.0

- random.mjs erzeugt ein Grundgerüst aus Kick, Snare und Hi-Hat und
  ergänzt je nach Dichte eine bis drei weitere Stimmen. Der Klangwurf
  begrenzt Tune auf ±4 Halbtöne, Decay auf 72–145 %, Tone auf 28–72 %,
  Snap auf 32–72 % und Metal auf 35–68 %. Die vorhandene
  Ausgangsbegrenzung schützt weiterhin vor digitalem Clipping.
- Die beiden Undo-Speicher in app.mjs halten nur die zuletzt betroffene
  Bank bzw. die 24 Klangwerte. Eine neue Rhythmuswahl verwirft den
  Steps-Speicher, Preset-Laden und Import verwerfen beide.
- export-worker.mjs verarbeitet eine Kopie des Zustands. render.mjs
  verwendet die bestehende Engine bei 44100 Hz. One-Shots erhalten einen
  einzelnen Trigger und 20 ms Nachlauf hinter der Hüllkurvenschwelle.
  Loop und Stems verwenden 96 Pulse pro Takt und runden die Länge auf
  den nächsten Stereo-Frame. Ein Takt Vorlauf und 128 Frames Überblendung
  am Ende verbinden die Taktgrenzen. Leere Spuren bleiben als stille
  WAVs enthalten. Die Master-Sättigung wirkt bei Stems auf jede Spur
  einzeln. Ihre Summe kann daher vom Summenexport abweichen.
- archive.mjs schreibt ZIP ohne Kompression mit CRC-32 und kurzen
  ASCII-Namen. Keine externen Pakete oder Audioquellen.
- node test.mjs prüft zusätzlich 500 Würfe, die Grenzen der Klangänderung,
  lange Ausklänge und Taktlängen. python browser_test.py vergleicht die
  exportierten Zustände vor und nach beiden Undo-Aktionen und liest die
  Downloads mit zipfile und wave. Geräteimporte wurden nicht physisch getestet.

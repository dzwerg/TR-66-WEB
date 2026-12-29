# TR-66 WEB · Arbeitsplan
1. Unabhängige DSP-Stimmen und Rhythmusdaten entwickeln, offline messen.
2. AudioWorklet, Bedienfeld, Sequencer, MIDI und Aufnahme verbinden.
3. Browser und Touch-Eingaben prüfen, Ergebnisse dokumentieren.
4. Über GitHub Pages bereitstellen und öffentliche Anwendung prüfen.

## Stand

Die Webversion läuft auf GitHub Pages. Ergebnisse und offene Prüfungen
stehen in [HANDOFF.md](HANDOFF.md). Ausstehend sind der TR-66-Schaltplanabgleich,
Tests auf physischen Touch- und MIDI-Geräten sowie Langzeitmessungen unter Last.

## 1.1.0 · Klangbearbeitung

1. Originalstimmen aus dec3328 mit neutralem Stereo-Rendering vergleichen.
2. Pro Pad Klang und Panorama, auf der Summe Lautstärke, Tone und Overdrive
   ergänzen. Stereo-PCM aus dem Ausgangssignal aufnehmen.
3. Drehregler, MIDI-CC-Lernen und Presetmigration über gemeinsame
   Parameterdefinitionen verbinden.
4. DSP und Browser testen, Screenshots prüfen und den geprüften Stand auf
   main und gh-pages veröffentlichen.

## 1.2.0 · WP4 und WP5

- Zwei unabhängige Würfel und je einen Rücknahmeschritt integrieren.
- Aktuellen Stand im Worker als Kit, Takt oder Einzelspuren rendern.
- Klangisolation, Dichte, Taktlängen, Ausklang und ZIP-Inhalt prüfen.
- Screenshots, Browser-Regression und öffentliche Version kontrollieren.

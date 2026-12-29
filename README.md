# TR-66 WEB · 1.2.0

**DATENZWERGS EDELSCHROTT** · [Drum-Machine öffnen](https://dzwerg.github.io/TR-66-WEB/)

Kostenlose, unabhängige Interpretation der Rhythmusmaschine von 1973.
Elf synthetische Stimmen, 32 eigene Rhythmen mit jeweils zwei Variationen.
Kein Konto, keine Samples. Die Klänge entstehen in Echtzeit im Browser.

## Spielen

1. Rhythmustaste wählen und **Start** drücken. Drehregler vertikal ziehen
   oder per Pfeiltasten bedienen. Tempo reicht von 50 bis 200 BPM.
2. **Variation** wechselt A/B. **Fill** ersetzt die verbleibenden Schritte
   im letzten Viertel des Taktes durch einen Trommelwirbel.
   Swing verzögert jede zweite Sechzehntel, Accent hebt die Viertel relativ hervor.
3. Pad antippen, um es zu hören und seine Spur auszuwählen. Mit den 16 Tasten
   einzelne Schläge umschalten. Der Regler unter jedem Pad bestimmt den Pegel.
   **Leeres Pattern** leert A und B. Vor einem Rhythmuswechsel Änderungen speichern.
4. **Speichern** legt das Preset lokal im Browser ab. Derselbe Name überschreibt
   den früheren Eintrag. **Export** und **Import** übertragen beide Variationen,
   Tempo, Swing, Accent, Pegel und alle Klangwerte als JSON.
5. **● WAV** beginnt die Aufnahme der internen Summe. Erneut drücken für den
   Download als Stereo-PCM mit 16 Bit. Start und Stop steuern den Sequencer separat.
   Der Speicherbedarf wächst mit der Dauer.

## Würfeln

**RANDOM STEPS** ersetzt die elf Spuren der aktiven Variation. Der Würfel
kombiniert Grundschläge, Gegenakzente und kurze Percussion-Phrasen in drei
zufällig gewählten Dichten. Die andere Variation bleibt erhalten.

**RANDOM SOUND** verändert die 24 Klangregler der elf Instrumente. Pegel,
Panorama, Master und Rhythmus bleiben erhalten. Beide Würfel funktionieren
während der Wiedergabe. **UNDO** neben dem jeweiligen Würfel stellt den
Zustand vor dessen letztem Wurf wieder her, einschließlich der Werte, die
danach in derselben Gruppe bearbeitet wurden. Ergebnisse wie gewohnt mit
**Speichern** sichern oder als JSON exportieren.

## WAV-Dateien für Sampler

| Taste | Download |
| --- | --- |
| EXPORT KIT | ZIP mit elf einzelnen Schlägen und vollständigen Ausklängen |
| EXPORT LOOP | Eine WAV-Datei mit einem Takt der aktiven Variation |
| EXPORT STEMS | ZIP mit elf synchronen Einzelspuren desselben Takts |

Alle drei Exporte verwenden Stereo-PCM mit 44,1 kHz und 16 Bit. Es gelten
die Einstellungen beim Klick einschließlich Pegel, Panorama und Master.
Bei Pegel null bleibt die betreffende Datei stumm. LOOP und STEMS verwenden
das angezeigte Tempo auch bei externer Clock. Swing und Accent sind enthalten.
Für spontane Fills, Live-Spiel und mehrere Takte weiterhin **● WAV** verwenden.

Für MPC, MPC Sample, Ableton Move und OP-1 Field die Archive zuerst entpacken
und die WAV-Dateien einzeln importieren. Die Nummern entsprechen der
Pad-Reihenfolge. Geräteabhängige Grenzen für Samplelänge und Import beachten.
Es entstehen keine gerätespezifischen Projektdateien.

## Klang einstellen

Ein Pad wählen. Die linke Reglergruppe zeigt den Instrumentennamen und
die passenden Parameter. Die Master-Gruppe wirkt auf beide Ausgangskanäle.
Zum Ändern senkrecht ziehen oder die Pfeiltasten verwenden. Doppelklick
oder zweimal kurz antippen stellt den jeweiligen Standardwert wieder her.

| Regler | Wirkung |
| --- | --- |
| Tune | Stimmung in Halbtönen (st), von −12 bis +12 |
| Decay | Abklingzeit relativ zum Original, 25 bis 300 % |
| Kick Tone | Stärke des zweiten Schwingungsanteils |
| Snare Snap | Rauschanteil der Snare |
| Metal | Metallischer Tonanteil von Hi-Hat und Cymbal |
| Maracas Tone | Färbung des Rauschens |
| Pan | Links, Mitte oder rechts je Instrument |
| Master Volume | Ausgangspegel, 100 % entspricht dem bisherigen Pegel |
| Master Tone | Gewichtung von Tiefen und Höhen um 900 Hz |
| Master Overdrive | Sättigung der Stereosumme |

Bei mittigem Panorama und neutralen Einstellungen sind beide Kanäle identisch.
Die 32 Rhythmustasten wechseln nur das Muster und erhalten den eingestellten
Klang. Eigene Presets speichern den kompletten Klang. Beim Laden älterer
Presets werden fehlende Werte auf die ursprünglichen Einstellungen gesetzt.

## MIDI

Für Klangregler **Learn** aktivieren, den Regler berühren und einen MIDI-Controller
bewegen. Die Zuordnung gilt für die CC-Nummer und den MIDI-Kanal des Controllers
und bleibt im Browser gespeichert. Sie steuert auch ein gerade ausgeblendetes
Instrument. Erneutes Lernen ersetzt die frühere Zuordnung.


In einem Browser mit Web MIDI über HTTPS oder localhost **MIDI** drücken,
Zugriff erlauben und Ports auswählen. **Learn** drücken, ein Pad und anschließend
eine MIDI-Taste spielen. Die Eingangszuordnung bleibt lokal gespeichert.
Eingang auf allen Kanälen, Ausgang auf Kanal 10. Standardnoten in Pad-Reihenfolge
sind 36, 38, 42, 64, 61, 60, 75, 70, 56, 37, 49.

Interne Clock sendet Start, 24 Impulse je Viertel und Stop an den gewählten
Ausgang. Extern folgt der Sequencer Start, Continue, Stop und Clock am Eingang.
Ohne externe Impulse bleibt er dann stehen. MIDI-Schleifen vermeiden.

## Entwicklung

Im Projektordner `python3 -m http.server 8111 --bind 127.0.0.1` ausführen und
http://localhost:8111 öffnen. Kein Build nötig. Aktueller Browser mit AudioWorklet
erforderlich. Web MIDI ist optional und je nach Browser eingeschränkt.

[Plan](PLAN.md) · [Technik und Tests](HANDOFF.md) · [MIT](LICENSE) ·
[Quellen und Codex-Hinweis](THIRD_PARTY_LICENSES.md)

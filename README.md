# TR-66 WEB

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
   Tempo, Swing, Accent und Pegel als JSON.
5. **● WAV** beginnt die Aufnahme der internen Summe. Erneut drücken für den
   Download als Mono-PCM mit 16 Bit. Start und Stop steuern den Sequencer separat.
   Der Speicherbedarf wächst mit der Dauer.

## MIDI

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

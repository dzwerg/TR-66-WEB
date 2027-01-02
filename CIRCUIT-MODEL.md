# TR-66 WEB · VG-5

Grundlage sind die [Roland TR-66 Service Notes](https://analogpolyphonic.com/public/files/roland-tr-66-service-notes.pdf).
Die Seitenzahlen beziehen sich auf die PDF-Datei einschließlich Deckblatt. Das Modell
rechnet mit reduzierten Schaltungszuständen. Es ist keine vollständige SPICE-Netzliste.
Alle im Folgenden als Modell, Näherung, Fit oder Annahme beschriebenen Größen
sind Rechenparameter und keine ergänzten Werte der Roland-Stückliste.

## Signalweg und Messpunkt

PDF 3–4 nennen zehn Instrumente und zeigen die Anschlüsse der VG-5, den
50-kΩ-Balance- und den 10-kΩ-Lautstärkeregler. PDF 5–10 behandeln Takt,
Schaltmatrix, Impulsverteilung und Bedienplatinen. Die vorhandenen Web-Events
ersetzen diese Logik. PDF 13–17 zeigen die Rhythmustabellen. Der Web-Sequencer
und seine eigenen Programme bleiben erhalten. Die Zeitbasis von PDF 18
(37,5–300 ms, Prüfung an Q6) wird daher nicht als zweiter Taktgeber nachgebaut.
Schaltungsreferenz ist PDF 11, Fig. 10, abgeglichen mit den Bestückungsplänen
auf PDF 12 und dem Teileverzeichnis PDF 25–27.

Roland misst laut PDF 19–20 am Anschluss 3 des Hauptpotis mit dem Impuls
von Anschluss 5 der Rhythmusplatine, typischer Abstand 0,6 s. Für reproduzierbare
Einzelmessungen startet measure.mjs jeweils mit entladenen Zuständen und
einem Trigger der Stärke 1. Virtuelle Volt sind auf den unbelasteten Ausgang
bei neutralem Master bezogen. Die Umrechnung y/(0,95 × 0,15) ist ein
Pegelabgleich, keine Messung an einem physischen Gerät. Externe Last, Netzbrumm,
Exemplarstreuung und Temperaturdrift sind nicht einbezogen.

## Phasenschieber

|Stimme|Stufen|Trigger|Rückkopplung und Leiter|Abgleich laut PDF 20–22|
|---|---|---|---|---|
|BD|Q307/308|R344 180 kΩ, C334 4,7 nF, D306|C335 100 nF, C336–338 je 68 nF, R345–347 je 15 kΩ, R348 10 kΩ|VR307 500 Ω auf 90 ms, Frequenz über C336–338 und R345/346|
|HC|Q305/306|R333 330 kΩ, C327 4,7 nF, D305|C328 39 nF, C329/330 33 nF, C331 22 nF, R334–337 10/4,7/15/10 kΩ|VR305 10 kΩ, VR306 500 Ω, Pegel laut Text R341/342|
|LB|Q303/304|R320 330 kΩ, C320 4,7 nF, D304|C321/322 22 nF, C323/324 10 nF, R321–324 10/4,7/15/10 kΩ|VR303 10 kΩ, VR304 500 Ω, R330/331 8,2/3,9 kΩ|
|HB|Q301/302|R307 330 kΩ, C313 4,7 nF, D303|C314–317 je 10 nF, R308–311 10/4,7/15/10 kΩ|VR301 10 kΩ, VR302 500 Ω, R317/318 6,8/5,6 kΩ|

Fig. 10 nennt für Q301–306 2SC900F und für Q307/308 2SC828R.
Die Einmessung bestimmt die dominanten Pole statt unbekannte Stromverstärkungen
und Trimmerstellungen zu behaupten. Die RC-Leiter wird auf drei Knoten
reduziert. Annahmen sind die Mittelstellung des Frequenztrimmers als
Ausgangspunkt und ein Abschluss von 15 kΩ parallel 10 kΩ. Die
Koppelkondensatoren C314/321/328/335 und die Verstärkerbelastung gehen
in den Abgleich ein, nicht als eigene Zustände.

Für die drei Serienkapazitäten gilt x=R1(C1+C2), y=R2(C2+C3), z=R3 C3.
Die ersten Koeffizienten von det(I+sRC) sind a=x+y+z und
b=xy+xz+yz−R1 R2 C2²−R2 R3 C3². Mit d=1/T, W=(2πf)²+d²
bestimmt der Code den positiven Zeitmaßstab k und den reellen Pol aus
a k=t+2d/W und b k²=(1+2dt)/W. Das komplexe Polpaar wird exakt
über Δt als Rotation um 2πf Δt mit Radius exp(−d Δt) fortgeschrieben.
Der dritte Zustand folgt dem ersten mit exp(−Δt/t). Der Ausgang ist
die Differenz. Nichtlineare Rückkopplung reduziert den Radius proportional
zum Quadrat der Wechselspannung. Der Faktor 0,002 und die Begrenzung oberhalb
der normierten Energie 2 sind Modellannahmen zur Kompression und Stabilität.

D301–312 sind laut Plan 1S1555 oder 1S2473. Die Triggerdioden werden
ideal einseitig leitend angenähert. Ein Impuls lädt auf max(Restladung,
Anschlagstärke), die Ladung fällt mit exp(−Δt/RC). Der Ladungsverlust
regt den zweiten Zustand an. Der Faktor √(1+(2πf RC)²) kompensiert den
Triggerfilter bei Resonanz. Die Zustände laufen über erneute Trigger weiter.
Durchlassspannung, Sperrerholung und die genaue Breite des Schalterimpulses
sind nicht separat identifiziert.

## LC-Kreise

* Claves verwenden D301, R301 2,2 MΩ, R302 15 kΩ, C301/302/304
  je 4,7 nF, C303 2,2 nF, C305 250 pF und L301 0,7 H.
* Rimshot und Cowbell verwenden D302, R303 2,2 MΩ, R304 6,8 kΩ,
  C306 4,7 nF, C307/308 6,8 nF, C309 12 nF, C310 33 nF,
  C311 470 pF, R306 82 kΩ und L302 0,7 H. Laut PDF 22 schaltet
  Masse an CB SHUNT die zusätzliche Kapazität zu.

Modell mit Spannung u und skaliertem Spulenstrom v, ω=1/√(LC).
Zum Hauptkondensator kommt die Reihenkapazität C302/C303 bzw. C307/C308.
Die dimensionslosen Lastfaktoren 1,05710, 1,07275 und 1,08528 für C, RS
und CB folgen aus (f_unbelastet/f_Soll)². Die Verluste folgen aus dem
gemessenen Sollabklingen. Beim Umschalten bleibt der Strom erhalten,
eine neu zugeschaltete Kapazität wird als entladen angenommen. Bei
exakt gleichzeitigen Web-Events bleiben beide Spuren spielbar, was die
Hardware nicht vorsieht. Die Auskopplung über C305/C311 ist im Pegelfit enthalten.

## Rauschzweige

Q316 (2SC828R NZ), R383 1 MΩ, C359 470 pF, R382 39 kΩ, Q315 und
VR308 10 kΩ bilden die gemeinsame Quelle. Näherung für das Durchbruchrauschen
ist ein reproduzierbarer weißer Zahlenstrom mit dem Hochpass R382/C359.
Die Verstärkung entspricht einem festen VR308-Abgleich. Ein gemeinsamer
Resonator L303 45 mH und C346 8,2 nF ergibt rund 8,29 kHz. Die
Belastung wird über R366 47 kΩ parallel R367 470 kΩ angenähert.
Der Resonator wird kontinuierlich mit demselben Rauschen gespeist.

* HH und Maracas entsprechen dem Eintrag HI-HAT (MARACAS) auf PDF 3.
  Q310, D309, R364 10 kΩ, C345 10 nF und R365 2,2 MΩ bestimmen
  die Lade- und Entladezeiten. Beide Web-Kanäle verwenden denselben Klang
  mit eigenem Ladungszustand für getrennte Pan-, Decay- und Stem-Werte.
* CY nutzt Q309, zwei Diodenpfade, C342 150 nF, C343 10 nF und
  R360/361 je 470 kΩ. Die beiden Entladezeiten betragen 70,5 und 4,7 ms.
  Annahme gleicher Anfangsgewichte nach der Zeichnung auf PDF 23.
  HH und CY teilen die spektrale Färbung von Q311, ihre Gate-Ströme
  werden linear überlagert.
* SD nutzt Q312, D310, C351 22 nF, R371 2,2 MΩ, C352 10 nF,
  R372/373 100/470 kΩ und den Tiefpass R374 3,3 kΩ mit C353 6,8 nF
  an Q313. PDF 23–24 beschreibt einen leisen LB-Anteil. Q314 und
  C355–357 (6,8/10/10 nF) werden durch einen eigenen schwachen
  LB-Modus mit Faktor 0,2 angenähert. Das erhält getrennte Exporte.

Die Gate-Kennlinie ist eine linearisierte Leitgrenze max(0,(U−Umin)/(1−Umin))
bei Einheitsanschlag. Umin=exp(−T/RC) folgt aus der vorgegebenen Dauer.
Das ist ein reduziertes Modell des Arbeitspunkts, ohne vollständige
Knotenlösung der Basisströme. Rauschanteile 0,35 und 3 sowie die
Ausgangstrimmungen in trims sind dimensionslose Pegelfits.

## Summe und Bedienung

Die Versorgung wird als konstant angenommen. Fig. 10 zeigt 19–24 V vor
Q319, die 13-V-Referenz ZD301 und lokale 12/11-V-Schienen.
Die Summe verwendet zwei gleiche Pfade für die Web-Stereofunktion.
Q317 und Q318 werden als invertierende 11-V-Emitterstufen gerechnet.
R384/385/386 sind 1/560/33 kΩ, C361 100 pF, R387/388/389/390
15 kΩ/820 kΩ/3,3 kΩ/220 Ω, C360/362/363 je 1 µF.
C361 mit R385, C362 mit R387 und C363 mit dem Poti bilden die
reduzierten Frequenzgänge. Die Eingangsbelastung von C360 und der
Balance-Regler sind im Abgleich zusammengefasst.

Annahme halbe Betriebsspannung am Kollektor, hohe Stromverstärkung,
26 mV thermische Spannung (gerechnet 25,85 mV). Für relative Stromänderung
j, Rückkopplungsverhältnis h=Rs/Rf und E=Iq Re gilt
ΔVin=[E(1+h)+5,5h]j+VT(1+h)ln(1+j). Die Umkehrfunktion wird bis
zur Kollektor-Emitter-Grenze durch Bisektion tabelliert. Eine Tabelle
enthält Kennlinienwerte, keine Audiosamples. Vorstufenskalierung 1/8,
Ausgangsfaktor 0,15 und digitale Reserve 0,95 sind Modellentscheidungen.
Keine Messdaten für individuelle Transistoren, Clipping oder Lastwechsel liegen vor.

Tune skaliert die Leiterzeit invers bzw. C mit 2^(−Halbtöne/6).
Decay skaliert Verlustzeit bzw. Entladewiderstand. Kick Tone verändert die
Rückkopplung, Snap die SD-Aufteilung, Metal den resonanten Anteil,
Maracas Tone den Tiefenanteil. Pan, Master Tone (900 Hz), Overdrive und
Volume behalten ihre Web-Funktion. Die neutralen Werte entsprechen den
angegebenen Abgleichzielen. Die Web-Regler haben keine vollständigen
mechanischen Gegenstücke.

## Prüfung und Grenzen

Die statische Anwendung benötigt keinen Bundler. AudioWorklet und Export
verwenden Kit.sample mit zweifacher interner Rate und FIR [1,2,1]/4
vor Dezimation. Restaliasing bei starker Übersteuerung ist möglich.
Der Samplepfad erzeugt keine JS-Objekte. MessagePort kopiert die
wiederverwendeten Ereignisse und PCM-Blöcke browserintern.
Der 44,1-kHz-Export enthält eine Auslaufreserve für die Koppelkondensatoren.

Mit node measure.mjs reproduzierbare Ergebnisse bei 48 kHz, neutral,
erste Anregung. Die letzte Spalte zeigt die Zeit zum höchsten Betrag.

|Kanal|Hz Soll / Modell|ms Soll / Modell|V Soll / Modell|Peak ms|
|---|---:|---:|---:|---:|
|BD|62,5 / 62,50|90 / 89,59|2,1 / 2,12|18,73|
|SD|Rauschen + LB|80 / 80,81|2 / 2,11|7,42|
|HH und M|Rauschen|40 / 40,08|1,5 / 1,48|2,81|
|HC|208 / 207,79|160 / 156,21|1,9 / 1,91|4,02|
|LB|400 / 400,67|40 / 39,55|1 / 1,00|2,23|
|HB|600 / 601,50|40 / 39,50|1 / 1,00|0,58|
|C|2350 / 2352,94|18 / 18|1,5 / 1,48|0,17|
|CB|830 / 830,45|35 / 35|2 / 2,01|0,98|
|RS|1480 / 1481,48|5 / 5|4 / 3,94|0,58|
|CY|Rauschen|450 / 449,96|2 / 1,78|1,60|

PDF 19 nennt für BD 100 ms im Mittel, PDF 20 verlangt 90 ms.
Für CY stehen 400 ms in der Tabelle und 450 ms in der Zeichnung.
Das Modell folgt jeweils der Einzelanweisung. CY erreicht im Fenster
45–55 ms bei 48 kHz 0,54 V gegenüber 0,5 V. Die HH-Zeit zum Maximum
variiert mit dem Rauschen gegenüber rund 1 ms in der Zeichnung.
Annahme für tonale Decays ist die 1/e-Zeit des Zustandsbetrags,
für Rauschen das Erreichen der Leitgrenze. Frequenzen stammen aus
Nulldurchgängen des Resonators. H2/H1 und H3/H1 im Test sind
Projektionen des Ausgangs über 500 ms einschließlich Anschlag.
Das Manual liefert keine vollständigen Referenzspektren. Eine
Übereinstimmung der Obertöne oder des Höreindrucks mit einem
realen Gerät ist daher nicht nachgewiesen.

node test.mjs prüft zusätzlich Programme, Regler, Timing, Exporte und
Kompatibilität. python browser_test.py prüft die statische App an
localhost:8111 in Chromium. Touch-Viewports ersetzen keine Tests auf
echten iPhones, iPads und Android-Geräten.

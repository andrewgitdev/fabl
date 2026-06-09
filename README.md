# TestSanitär – Website

Statische Website für **TestSanitär**, einen (fiktiven) Sanitär-Notdienst in der Region Basel.
Komplette Neuumsetzung des ursprünglichen React-Prototyps als schlanke, statische
Multi-Page-Website – **ohne Build-Tools, ohne Frameworks**.

## Ansehen

Einfach `index.html` im Browser öffnen – oder lokal einen kleinen Server starten:

```bash
python3 -m http.server 8000
# → http://localhost:8000
```

Die Seite eignet sich direkt für GitHub Pages oder jedes andere statische Hosting.

## Seiten

| Datei              | Inhalt                                                        |
| ------------------ | ------------------------------------------------------------- |
| `index.html`       | Startseite: Hero mit Dispatch-Karte, Leistungen, Statistiken, Ablauf, Bewertungen, CTAs |
| `leistungen.html`  | Sechs Leistungsbereiche im Detail (mit Anker-Links)            |
| `preise.html`      | Drei Preispakete + FAQ                                         |
| `offerte.html`     | **Offerten-Rechner**: mehrstufiger Assistent mit CHF-Richtpreis-Schätzung |
| `referenzen.html`  | Bewertungs-Übersicht, Kundenstimmen, Partnermarken             |
| `ueber-uns.html`   | Geschichte, Meilensteine (Timeline), Werte, Team               |
| `kontakt.html`     | Kontaktformular mit Validierung, Infokarten, stilisierte Karte |
| `impressum.html` / `datenschutz.html` | Rechtliche Platzhalterseiten               |

## Technik

- **`assets/css/style.css`** – komplettes Design-System (CSS Custom Properties,
  Petrol/Aqua-Palette mit Signalrot für den Notdienst, Archivo + Inter als Schriften).
- **`assets/js/main.js`** – Icon-Injektion (Lucide-Stil als Inline-SVG),
  mobile Navigation, Scroll-Reveal, Zähler-Animation, Sticky-Anruf-Button,
  Formular-Validierung.
- **`assets/js/calculator.js`** – Offerten-Rechner: Konfiguration und Preislogik
  (Richtwerte als Spanne, zentral anpassbar) plus Schritt-für-Schritt-UI in Vanilla JS.
- Keine Cookies, kein Tracking; einzige externe Abhängigkeit sind Google Fonts
  (mit System-Font-Fallback).

## Inhalte anpassen

- **Telefon / Adresse / E-Mail**: stehen direkt im HTML (Header, Footer, CTAs)
  sowie in `assets/js/calculator.js` (`SITE`-Objekt) und `assets/js/main.js`
  (Erfolgs-Ansicht des Kontaktformulars).
- **Preise des Rechners**: alle Richtwerte und Faktoren am Anfang von
  `assets/js/calculator.js`.
- **Farben / Typografie**: Design-Tokens am Anfang von `assets/css/style.css`.

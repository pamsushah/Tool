# Calgary Home Energy Decision Tool

A frontend-only tool to help Calgary homeowners compare heating, cooling, and solar options for their residential property.

## Setup

1. **Running locally**:
   - The tool must be served over HTTP (not opened as `file://`) so the CSV can load
   - Use any static server, e.g.:
     - `npx serve .`
     - `python -m http.server 8000`
     - VS Code Live Server extension
   - Open `http://localhost:3000` (or the port your server uses)

3. **Solar data**:
   - Place `SolarData.csv` in the same folder as `index.html`
   - The tool loads it on startup; first load may take a few seconds
   - Address autocomplete is built from addresses in the CSV (no external API)
   - Map uses Leaflet + OpenStreetMap; location pin uses Nominatim geocoding

## Files

- `index.html` – Main page
- `app.js` – Logic, calculations, address lookup
- `styles.css` – Styles
- `config.js` – Utility rates, carbon factors
- `equipment-data.js` – Curated heat pumps, solar panels, heat strips
- `preprocess-solar.js` – Optional: run `node preprocess-solar.js` to create `solar-data.json` from `SolarData.csv` (faster loading if you have Node.js)

## Disclaimer

This tool provides estimates only. Consult licensed HVAC contractors, solar installers, and energy advisors before making decisions.

# 🌊 FloodReady Yeronga

A website that shows live water levels near **Yeronga, Brisbane** and warns residents when flooding starts.

## Files

| File | What it does |
|---|---|
| `index.html` | What's on the page (structure) |
| `style.css` | How it looks (design) |
| `script.js` | How it works (live water levels, flood checks) |
| `areas.js` | Flood risk by area, and alerts only for at-risk areas |

Keep all four in the same folder.

## How to run it

- **On your computer:** put the three files in one folder and double-click `index.html`.
- **Online:** turn on GitHub Pages (Settings → Pages → Branch: main → Save) and open the link.

## Features (version 1)

- Live water levels at 5 gauges near Yeronga, refreshed every 10 minutes
- Each gauge is checked against its official flood levels: Normal, Minor, Moderate or Major
- An alert pops up when any gauge reaches Minor flooding or higher
- Live rain radar map of the Yeronga area
- A "Check on BOM" link on every gauge, for checking accuracy
- **Flood risk by area:** residents choose their area from a list, or tap "Use my current location" (device GPS). The site looks up the official flood likelihood there (Council's Flood Awareness Map) and only alerts at-risk areas:

| Council likelihood | Priority | Alert from |
|---|---|---|
| High | Priority 1 – Flood prone | Minor flooding |
| Medium | Priority 2 – At risk | Moderate flooding |
| Low / Very Low | Priority 3 – Low risk | Major flooding only |
| None | Safe | No alerts |
| Lookup failed | Alerts on (safety first) | Minor flooding |

**Next version:** email alerts to registered users. The placeholder is `sendEmailAlert()` in `script.js`.

## The 5 locations

| Location | Areas covered | BOM station | Minor / Moderate / Major (m) |
|---|---|---|---|
| Brisbane River at St Lucia | Yeronga, Fairfield, St Lucia | 540683 | Not published yet |
| Oxley Creek mouth | Graceville, Tennyson, Corinda | 540274 | 2.5 / 3.5 / 5.5 |
| Oxley Creek at Corinda High | Corinda, Sherwood | 540071 | 3.5 / 4.5 / 6.1 |
| Rocky Waterholes, Muriel Ave | Moorooka, Rocklea, Salisbury | 540433 | 4.2 / 6.3 / 7.8 |
| Norman Creek, Ekibin Park South | Annerley, Greenslopes, Tarragindi | 540822 | 9.6 / 10.2 / 10.6 |

Brisbane River at St Lucia is the gauge Brisbane City Council uses for its Yeronga flood alert area.

## Data sources

All free and public, with no sign-up or API key:

- **Live readings:** Brisbane City Council Open Data, "Telemetry sensors — Rainfall and Stream heights" (CC BY 4.0). These gauges are part of the Bureau of Meteorology's flood warning network.
- **Sensor list:** Brisbane City Council Open Data, "Telemetry sensors — metadata". The app uses it to match each BOM station number to Council's sensor ID.
- **Flood levels:** Bureau of Meteorology, *Service Level Specification for Flood Forecasting and Warning Services – Queensland*.
- **Flood risk:** Brisbane City Council Flood Awareness Map, "Flood Risk Overall" layer.
- **Map:** Windy.com (live radar). Each area links to Google Maps and Council's Flood Awareness Map for checking.

## How to test accuracy

The same gauge readings go to both Council and BOM, so they should match.

1. Open the website and note a gauge's reading and time.
2. Click **Check on BOM ↗** on that gauge.
3. Find the same time in BOM's table ("Data as Table") and compare the two numbers.
4. Record the results in a test log: date, gauge, our reading, BOM's reading, difference.

A small difference can happen if the two readings were taken a few minutes apart.

## Known limitations

- St Lucia has no published flood levels, so it shows its reading but doesn't trigger alerts.
- Alerts only work while the page is open. Email alerts need a server (next version).
- If a sensor ID can't be found automatically, type it into `sensorId` in `script.js`.

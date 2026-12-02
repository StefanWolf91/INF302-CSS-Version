# FloodReady Yeronga – Elderly Evacuation Assistance

This folder contains a standalone HTML/CSS/JavaScript page that you can test and then integrate into the existing FloodReady Yeronga repository.

## Files
- `elderly-evacuation.html` – page content
- `elderly-evacuation.css` – responsive styling
- `elderly-evacuation.js` – mobility-based instruction display and checklist reset

## Test locally
1. Put all three files in the same folder.
2. Open `elderly-evacuation.html` in a browser, or use VS Code Live Server.
3. Select a mobility option and click **Show my instructions**.
4. Test the emergency links and checklist.

## Integrate into the team website
1. Keep your team's existing `main` branch unchanged.
2. Work on your `elderly-evacuation` branch.
3. Copy the relevant section from the body of `elderly-evacuation.html` into your existing page.
4. Copy the CSS rules into your existing stylesheet (or link this CSS file).
5. Copy the JavaScript into your existing script (or link this JS file).
6. Check for duplicate IDs and existing CSS naming conflicts before merging.
7. Test the full website, then commit and push your branch.

If your existing project uses different filenames or already has a navigation system, adapt the links to match it rather than replacing your existing files.

## Important limitations
- The page does not provide live BOM alerts.
- It does not confirm which evacuation centres are open.
- It does not calculate safe evacuation routes.
- The Council Emergency Dashboard and official emergency-service directions must be checked during an event.
- Community venues must not be presented as evacuation centres unless officially activated.

## Official links
- Brisbane City Council Emergency Dashboard: https://www.brisbane.qld.gov.au/community-support-and-safety/natural-disasters-and-emergencies/emergency-dashboard
- Brisbane Flood Awareness Map: https://fam.brisbane.qld.gov.au/
- Bureau of Meteorology: https://www.bom.gov.au/
- Queensland Government evacuation centres: https://www.qld.gov.au/emergency/dealing-disasters/evac-centres
- Get Ready Queensland: https://www.getready.qld.gov.au/

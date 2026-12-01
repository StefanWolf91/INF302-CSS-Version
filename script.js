// =============================================================
// FloodReady Yeronga – script.js
// This file controls how the website WORKS.
//   index.html = what's on the page
//   style.css  = how it looks
//   script.js  = how it works (this file)
// =============================================================


// =============================================================
// PART 1: SETTINGS
// =============================================================

// Brisbane City Council open data (free, public, no key needed).
// Live readings from every Council gauge, newest first. Updated every 10 minutes.
// limit=100 = 100 rows per request (about 8 hours). Some gauges report less often,
// so updateDashboard() loads older pages until every location has a reading.
const LIVE_DATA_URL =
  "https://data.brisbane.qld.gov.au/api/explore/v2.1/catalog/datasets/" +
  "telemetry-sensors-rainfall-and-stream-heights/records?order_by=measured%20desc&limit=100";

// Council's list of all its gauges (names, IDs, BOM station numbers).
const SENSOR_LIST_URL =
  "https://data.brisbane.qld.gov.au/api/explore/v2.1/catalog/datasets/" +
  "telemetry-sensors-rainfall-and-stream-heights-metadata/records?limit=100";

// How often to refresh, in minutes.
const REFRESH_MINUTES = 10;

// The 5 locations we watch.
//   bomStation = the gauge's Bureau of Meteorology number (used to find the
//                sensor and to check our readings against BOM's website)
//   sensorId   = Council's sensor code. Leave "" and the app finds it
//                automatically from Council's sensor list.
//   minor / moderate / major = official flood levels in metres (from BOM's
//                Queensland flood warning service document). null = not published yet.
const LOCATIONS = [
  { name: "Brisbane River at St Lucia",  area: "Yeronga, Fairfield, St Lucia",     bomStation: "540683", sensorId: "e1856",
    minor: null, moderate: null, major: null },
  { name: "Oxley Creek mouth",           area: "Graceville, Tennyson, Corinda",    bomStation: "540274", sensorId: "e1588",
    minor: 2.5,  moderate: 3.5,  major: 5.5 },
  { name: "Oxley Creek at Corinda High", area: "Corinda, Sherwood",                bomStation: "540071", sensorId: "e2023",
    minor: 3.5,  moderate: 4.5,  major: 6.1 },
  { name: "Rocky Waterholes, Muriel Ave", area: "Moorooka, Rocklea, Salisbury",    bomStation: "540433", sensorId: "e1849",
    minor: 4.2,  moderate: 6.3,  major: 7.8 },
  { name: "Norman Creek, Ekibin Park South", area: "Annerley, Greenslopes, Tarragindi", bomStation: "540822", sensorId: "e1892",
    minor: 9.6,  moderate: 10.2, major: 10.6 }
];


// =============================================================
// PART 2: FIND EACH LOCATION'S SENSOR ID (runs once)
// Council's sensor list records each gauge's BOM station number.
// For each location, we search the list for its BOM number and
// take the sensor code (like "E1588") from that record.
// =============================================================
async function findSensorIds() {
  // 1. Download the whole sensor list (the API gives 100 records at a time)
  let sensorList = [];
  for (let offset = 0; offset < 500; offset += 100) {
    const response = await fetch(SENSOR_LIST_URL + "&offset=" + offset);
    const data = await response.json();
    sensorList = sensorList.concat(data.results);
    if (data.results.length < 100) break;   // that was the last page
  }

  // 2. For each location without an ID, look for its BOM station number
  for (const location of LOCATIONS) {
    if (location.sensorId !== "") continue;   // already known

    for (const sensor of sensorList) {
      const text = JSON.stringify(sensor).toLowerCase();

      // Same BOM number, and a water level sensor (not a rain gauge)?
      // (/\brain/ finds words starting with "rain", like "rainfall", but not "Brisbane")
      if (text.includes(location.bomStation) && !/\brain/.test(text)) {
        // Find the value that looks like a sensor code: "E" + numbers
        for (const value of Object.values(sensor)) {
          if (typeof value === "string" && /^e\d+$/i.test(value)) {
            location.sensorId = value.toLowerCase();   // e.g. "E1588" → "e1588"
          }
        }
      }
    }
  }
}


// =============================================================
// PART 3: HELPER FUNCTIONS
// =============================================================

// Newest real reading for one sensor. The newest rows are sometimes "-"
// (sensor hasn't reported yet), so we look down the list for a real number.
function getLatestReading(rows, sensorId) {
  for (const row of rows) {
    // .toLowerCase() so "E1856" and "e1856" both work (Council's data uses lowercase)
    const value = row[sensorId.toLowerCase()];
    if (value !== undefined && value !== null && value !== "-") {
      return { level: Number(value), time: row.measured };
    }
  }
  return null;
}

// Compare a water level with the official flood levels.
function getFloodClass(level, location) {
  if (location.minor === null)    return "unknown";   // no official levels yet
  if (level >= location.major)    return "major";
  if (level >= location.moderate) return "moderate";
  if (level >= location.minor)    return "minor";
  return "normal";
}

// What residents see for each flood class.
const CLASS_LABELS = {
  normal:   "Normal",
  minor:    "Minor flooding",
  moderate: "Moderate flooding",
  major:    "Major flooding",
  unknown:  "Levels to confirm"
};

// Which class is worse (used for the overall status at the top).
const CLASS_ORDER = ["unknown", "normal", "minor", "moderate", "major"];

// Turns "2026-12-01T03:05:00+00:00" into Brisbane time, e.g. "1:05 pm, 1 Dec".
// If the reading is more than 2 hours old, it adds a warning so residents know.
function toBrisbaneTime(isoTime) {
  const text = new Date(isoTime).toLocaleString("en-AU",
    { timeZone: "Australia/Brisbane", hour: "numeric", minute: "2-digit", day: "numeric", month: "short" });
  const hoursOld = (Date.now() - new Date(isoTime).getTime()) / (1000 * 60 * 60);
  if (hoursOld > 2) {
    return text + " ⚠️ older reading";
  }
  return text;
}

// EMAIL ALERTS – planned for the next version.
// Later this will send an email to registered users.
function sendEmailAlert(placesInFlood) {
  console.log("Email alert would be sent for:", placesInFlood);
}


// =============================================================
// PART 4: MAIN FUNCTION – update the whole dashboard
// =============================================================
async function updateDashboard() {
  // 1. GET THE LIVE DATA (one request covers all 5 locations)
  // Some gauges report less often, so we keep loading older pages
  // (100 rows each, about 8 hours) until EVERY location has a reading.
  // We stop after 9 pages (about 3 days – all the data Council keeps).
  let rows = [];
  try {
    for (let page = 0; page < 9; page++) {
      const response = await fetch(LIVE_DATA_URL + "&offset=" + (page * 100));
      if (!response.ok) {
        throw new Error("the data server replied with status " + response.status);
      }
      const data = await response.json();
      if (!Array.isArray(data.results)) {
        throw new Error("the data came back in an unexpected format");
      }
      rows = rows.concat(data.results);

      // Does every location have a reading now? If yes, stop loading.
      const allFound = LOCATIONS.every(location => getLatestReading(rows, location.sensorId) !== null);
      if (allFound || data.results.length < 100) break;
    }
  } catch (error) {
    // Show WHY it failed on the page, instead of staying on "Loading…"
    document.getElementById("overall").textContent =
      "⚠️ Could not get live water levels (" + error.message + "). Trying again in 10 minutes.";
    console.log("Live data error:", error);
    return;
  }

  let cardsHTML = "";
  let worstClass = "unknown";
  const placesInFlood = [];

  // 2. BUILD ONE CARD PER LOCATION
  for (const location of LOCATIONS) {
    const reading = getLatestReading(rows, location.sensorId);
    const bomLink = "https://www.bom.gov.au/fwo/IDQ65389/IDQ65389." + location.bomStation + ".plt.shtml";

    // No reading found for this location
    if (reading === null) {
      cardsHTML +=
        '<div class="location">' +
          '<div class="location-top"><h3>' + location.name + '</h3><span class="badge unknown">No data</span></div>' +
          '<p class="area">' + location.area + '</p>' +
          '<p class="note">No reading right now (sensor ID: ' + (location.sensorId || "not found") + ').</p>' +
          '<a class="bom-link" href="' + bomLink + '" target="_blank">Check on BOM ↗</a>' +
        '</div>';
      continue;
    }

    // 3. WORK OUT THE FLOOD CLASS
    const floodClass = getFloodClass(reading.level, location);
    if (CLASS_ORDER.indexOf(floodClass) > CLASS_ORDER.indexOf(worstClass)) {
      worstClass = floodClass;
    }
    if (floodClass === "minor" || floodClass === "moderate" || floodClass === "major") {
      placesInFlood.push(location.name + ": " + reading.level + " m (" + CLASS_LABELS[floodClass] + ")");
    }

    // Bar: how close to MAJOR flooding (full bar = major)
    let percent = 0;
    if (location.major !== null) {
      percent = Math.max(0, Math.min((reading.level / location.major) * 100, 100));
    }

    const levelsText = location.minor === null
      ? "Official flood levels not published yet"
      : "Minor " + location.minor + " · Moderate " + location.moderate + " · Major " + location.major + " m";

    // 4. THE CARD
    cardsHTML +=
      '<div class="location ' + floodClass + '-card">' +
        '<div class="location-top"><h3>' + location.name + '</h3>' +
          '<span class="badge ' + floodClass + '">' + CLASS_LABELS[floodClass] + '</span></div>' +
        '<p class="area">' + location.area + '</p>' +
        '<p class="level">' + reading.level.toFixed(2) + ' <span>m</span></p>' +
        '<div class="bar"><div class="bar-fill ' + floodClass + '" style="width:' + percent + '%"></div></div>' +
        '<p class="note">' + levelsText + '</p>' +
        '<p class="note">Reading at ' + toBrisbaneTime(reading.time) + ' · Sensor ' + location.sensorId.toUpperCase() +
          ' · BOM ' + location.bomStation + '</p>' +
        '<a class="bom-link" href="' + bomLink + '" target="_blank">Check on BOM ↗</a>' +
      '</div>';
  }

  // 5. SHOW THE CARDS
  document.getElementById("locations").innerHTML = cardsHTML;
  document.getElementById("updated").textContent =
    new Date().toLocaleTimeString("en-AU", { timeZone: "Australia/Brisbane", hour: "numeric", minute: "2-digit" });

  // 6. OVERALL STATUS
  const overall = document.getElementById("overall");
  overall.className = "overall " + worstClass;

  if (placesInFlood.length > 0) {
    overall.textContent = "🚨 Flooding near Yeronga – " + CLASS_LABELS[worstClass];
  } else {
    overall.textContent = "✅ All clear – water levels near Yeronga are normal";
  }

  // 7. ALERTS – only for at-risk areas (the rules are in areas.js)
  updateAreaAlerts(worstClass, placesInFlood);
}


// =============================================================
// PART 5: START
// =============================================================
async function start() {
  // Only look up sensor IDs if any are still empty ("").
  // All 5 are filled in now, so this step is skipped – the page loads faster.
  const missingIds = LOCATIONS.some(location => location.sensorId === "");
  if (missingIds) {
    try {
      await findSensorIds();    // match locations to Council sensors
    } catch (error) {
      console.log("Could not load the sensor list:", error);
    }
  }
  updateDashboard();                                         // now…
  setInterval(updateDashboard, REFRESH_MINUTES * 60 * 1000); // …and every 10 minutes
}

start();
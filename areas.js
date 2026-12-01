// =============================================================
// FloodReady Yeronga – areas.js
// FEATURE: flood risk levels for areas of Yeronga.
// Alerts only go to areas that are at risk at the current flood level.
//
// Where the risk levels come from:
//   Brisbane City Council's Flood Awareness Map (free, public open data).
//   For any point on the map it tells us the official flood likelihood:
//   High, Medium, Low, Very Low – or nothing (outside the mapped flood areas).
// =============================================================


// =============================================================
// PART 1: SETTINGS
// =============================================================

// Council's Flood Awareness Map – "Flood Risk Overall" layer
const FLOOD_MAP_URL =
  "https://services2.arcgis.com/dEKgZETqwmDAh1rP/ArcGIS/rest/services/" +
  "Flood_Awareness_Flood_Risk_Overall/FeatureServer/0/query";

// 👉 RISK LEVELS – what each Council likelihood means in our app.
//   priority  = the label residents see
//   alertFrom = the gauge flood level that triggers an alert for this area:
//               "minor", "moderate", "major" or "never"
const RISK_LEVELS = {
  "High":     { priority: "Priority 1 – Flood prone",   alertFrom: "minor" },
  "Medium":   { priority: "Priority 2 – At risk",       alertFrom: "moderate" },
  "Low":      { priority: "Priority 3 – Low risk",      alertFrom: "major" },
  "Very Low": { priority: "Priority 3 – Low risk",      alertFrom: "major" },
  "None":     { priority: "Safe – outside flood areas", alertFrom: "never" },
  // If the risk lookup fails, we alert anyway – safety first
  "Unknown":  { priority: "Couldn't check – alerts on", alertFrom: "minor" }
};

// 👉 AREAS OF YERONGA – example points shown on the map.
// The risk for each point is looked up LIVE from Council's map.
// To add or move an area: right-click the spot in Google Maps, click the numbers
// at the top of the menu to copy them, and paste them here as lat, lon.
const YERONGA_AREAS = [
  { name: "Yeronga – north-west, towards the river", lat: -27.5120, lon: 153.0110 },
  { name: "Yeronga – suburb centre",                 lat: -27.5150, lon: 153.0170 },
  { name: "Yeronga – east, towards Ipswich Rd",      lat: -27.5180, lon: 153.0260 },
  { name: "Yeronga – south, towards Moorooka",       lat: -27.5250, lon: 153.0190 }
];

// How serious each flood class is, as a number (bigger = worse)
const CLASS_RANK = { unknown: 0, normal: 0, minor: 1, moderate: 2, major: 3, never: 99 };


// =============================================================
// PART 2: LOOK UP THE OFFICIAL FLOOD RISK FOR ONE POINT
// =============================================================
async function getFloodRisk(lat, lon) {
  // Ask Council's map: "which flood areas contain this point?"
  const url = FLOOD_MAP_URL +
    "?geometry=" + lon + "," + lat +              // the point (longitude first!)
    "&geometryType=esriGeometryPoint&inSR=4326" + // it's a normal GPS point
    "&spatialRel=esriSpatialRelIntersects" +      // areas that contain it
    "&outFields=FLOOD_RISK&returnGeometry=false&f=json";

  try {
    const response = await fetch(url);
    const data = await response.json();

    // No areas found = the point is outside all mapped flood areas
    if (!data.features || data.features.length === 0) return "None";

    // A point can sit in more than one area – keep the HIGHEST risk
    const order = ["None", "Very Low", "Low", "Medium", "High"];
    let highest = "None";
    for (const feature of data.features) {
      const risk = cleanRiskName(feature.attributes.FLOOD_RISK);
      if (order.indexOf(risk) > order.indexOf(highest)) highest = risk;
    }
    return highest;
  } catch (error) {
    console.log("Flood risk lookup failed:", error);
    return "Unknown";
  }
}

// Turns Council's text (e.g. "Very Low (0.05% Annual Chance)") into one of our names
function cleanRiskName(text) {
  const t = String(text).toLowerCase();
  if (t.startsWith("very low")) return "Very Low";   // check "very low" before "low"
  if (t.startsWith("low"))      return "Low";
  if (t.startsWith("medium"))   return "Medium";
  if (t.startsWith("high"))     return "High";
  return "None";
}

// Should this risk level get an alert at the current flood class?
function isAtRisk(risk, floodClass) {
  const alertFrom = RISK_LEVELS[risk].alertFrom;
  return CLASS_RANK[floodClass] >= CLASS_RANK[alertFrom];
}




// =============================================================
// PART 3: LINKS TO CHECK A LOCATION
// (links open in a new tab, so nothing gets blocked)
// =============================================================

// Council's official Flood Awareness Map – residents can check their exact address
const COUNCIL_FLOOD_MAP_LINK =
  "https://www.brisbane.qld.gov.au/planning-and-building/planning-guidelines-and-tools/flood-awareness-map";

// A Google Maps link that shows exactly where a point is
function mapLink(lat, lon) {
  return "https://www.google.com/maps?q=" + lat + "," + lon;
}


// =============================================================
// PART 4: THE AREAS TABLE + DROPDOWN
// =============================================================
let currentFloodClass = "unknown";   // updated by script.js every 10 minutes

async function loadAreas() {
  // Fill the dropdown with the areas
  const dropdown = document.getElementById("areaSelect");
  YERONGA_AREAS.forEach(function (area, index) {
    const option = document.createElement("option");
    option.value = index;
    option.textContent = area.name;
    dropdown.appendChild(option);
  });

  // Look up the official risk for each area (live, from Council's map)
  for (const area of YERONGA_AREAS) {
    area.risk = await getFloodRisk(area.lat, area.lon);
  }
  showAreasTable();
}

function riskBadge(risk) {
  return "<span class='risk-badge risk-" + risk.replace(" ", "-") + "'>" + risk + "</span>";
}

function showAreasTable() {
  let rowsHTML = "";
  for (const area of YERONGA_AREAS) {
    if (!area.risk) continue;   // still loading
    const alertNow = isAtRisk(area.risk, currentFloodClass);
    rowsHTML +=
      "<tr>" +
        "<td>" + area.name + "<br><a class='small-link' href='" + mapLink(area.lat, area.lon) +
          "' target='_blank'>View on Google Maps ↗</a></td>" +
        "<td>" + riskBadge(area.risk) + "</td>" +
        "<td>" + RISK_LEVELS[area.risk].priority + "</td>" +
        "<td>" + (alertNow ? "🚨 Yes" : "No") + "</td>" +
      "</tr>";
  }
  document.getElementById("areasTable").innerHTML = rowsHTML;
}


// =============================================================
// PART 5: "MY LOCATION" – choose from the dropdown, or use GPS
// =============================================================
let myArea = null;          // { name, lat, lon, risk }
let lastAlertedClass = "";

// Load a location saved from a previous visit (if any)
try {
  myArea = JSON.parse(localStorage.getItem("floodready-my-area"));
} catch (error) {
  myArea = null;
}

// Looks up the risk for a location and saves it as "my area"
async function setMyArea(name, lat, lon) {
  document.getElementById("myArea").textContent = "Checking Council's flood map for this location…";
  const risk = await getFloodRisk(lat, lon);

  myArea = { name: name, lat: lat, lon: lon, risk: risk };
  try {
    localStorage.setItem("floodready-my-area", JSON.stringify(myArea));   // remember it
  } catch (error) { /* saving isn't essential */ }

  lastAlertedClass = "";   // new location, so allow a fresh alert
  showMyArea();
}

// Option 1: the resident picks an area from the dropdown
function chooseArea() {
  const index = document.getElementById("areaSelect").value;
  if (index === "") return;
  const area = YERONGA_AREAS[index];
  setMyArea(area.name, area.lat, area.lon);
}

// Option 2: the resident uses their device's GPS
function useMyLocation() {
  if (!navigator.geolocation) {
    document.getElementById("myArea").textContent = "Sorry, your browser can't share your location.";
    return;
  }
  document.getElementById("myArea").textContent = "Finding your location… (allow location access if asked)";

  navigator.geolocation.getCurrentPosition(
    function (position) {   // success
      const lat = Number(position.coords.latitude.toFixed(4));
      const lon = Number(position.coords.longitude.toFixed(4));
      setMyArea("My current location", lat, lon);
    },
    function () {           // failed or not allowed
      document.getElementById("myArea").textContent =
        "Couldn't get your location. Please choose your area from the list instead.";
    }
  );
}

function showMyArea() {
  const box = document.getElementById("myArea");

  if (myArea === null) {
    box.className = "my-area";
    box.textContent = "Choose your area or use your location to check its flood risk and turn on alerts.";
    return;
  }

  const alertNow = isAtRisk(myArea.risk, currentFloodClass);
  box.className = "my-area " + (alertNow ? "my-area-danger" : "");
  box.innerHTML =
    "<strong>📍 " + myArea.name + "</strong> (" + myArea.lat + ", " + myArea.lon + ")<br>" +
    "Flood likelihood: " + riskBadge(myArea.risk) + " · " + RISK_LEVELS[myArea.risk].priority + "<br>" +
    (alertNow ? "🚨 <strong>Your area is at risk right now.</strong>"
              : "✅ Your area is not at risk at the current water levels.") + "<br>" +
    "<a class='small-link' href='" + mapLink(myArea.lat, myArea.lon) + "' target='_blank'>View on Google Maps ↗</a> · " +
    "<a class='small-link' href='" + COUNCIL_FLOOD_MAP_LINK + "' target='_blank'>Check your address on Council's Flood Awareness Map ↗</a>";
}


// =============================================================
// PART 6: ALERTS – called by script.js after every update
// =============================================================
function updateAreaAlerts(floodClass, placesInFlood) {
  currentFloodClass = floodClass;
  showAreasTable();
  showMyArea();

  // No location chosen = no alerts
  if (myArea === null) return;

  // Alert only if THIS area is at risk at THIS flood level,
  // and only once per flood level (not every 10 minutes)
  if (isAtRisk(myArea.risk, floodClass) && floodClass !== lastAlertedClass) {
    alert("FloodReady Yeronga ALERT\n\n" +
          "Your area (" + RISK_LEVELS[myArea.risk].priority + ") is at risk.\n\n" +
          placesInFlood.join("\n") +
          "\n\nStay away from flood water and follow official advice.");
    sendEmailAlert(placesInFlood);   // does nothing yet – next version
    lastAlertedClass = floodClass;
  }
}


// =============================================================
// START
// =============================================================
showMyArea();
loadAreas();

// =============================================================
// FloodReady Yeronga – account-status.js
// Connects the main page to the login page and Supabase.
//
//   Logged OUT: header shows "Log in" and "Sign up for alerts".
//   Logged IN:  header shows "Hi, <name> · My account · Log out",
//               the sign-up card shows their alert settings, and their
//               registered address is checked for flood risk automatically.
//
// It uses the same Supabase connection as login.html (supabase-config.js),
// so logging in on the login page is remembered here too.
// =============================================================


// =============================================================
// PART 1: ACCESSIBILITY BUTTONS (same as the login page)
// =============================================================
const larger = document.getElementById("larger");
const contrast = document.getElementById("contrast");

larger.addEventListener("click", function () {
  const on = larger.getAttribute("aria-pressed") !== "true";
  larger.setAttribute("aria-pressed", String(on));
  document.documentElement.style.fontSize = on ? "22px" : "18px";
});

contrast.addEventListener("click", function () {
  const on = document.body.classList.toggle("contrast");
  contrast.setAttribute("aria-pressed", String(on));
});


// =============================================================
// PART 2: SMALL HELPER – make a link
// =============================================================
function makeLink(text, href, className) {
  const a = document.createElement("a");
  a.textContent = text;
  a.href = href;
  if (className) a.className = className;
  return a;
}


// =============================================================
// PART 3: CHECK WHETHER THE RESIDENT IS LOGGED IN
// =============================================================
async function showAccountStatus() {
  // If Supabase didn't load (e.g. no internet), keep the normal Log in / Sign up links
  if (typeof sb === "undefined") return;

  const { data } = await sb.auth.getSession();
  const session = data.session;
  if (!session) return;   // logged out – nothing to change

  // Their details from the profiles table (the same table the account page uses)
  let profile = null;
  try {
    const result = await sb.from("profiles")
      .select("full_name, address, latitude, longitude, email_alerts")
      .eq("id", session.user.id)
      .single();
    profile = result.data;
  } catch (error) {
    console.log("Could not load profile:", error);
  }

  // ---- 1. Header: "Hi, Janet · My account · Log out" ----
  const name = (profile && profile.full_name) ? profile.full_name.split(" ")[0] : session.user.email;
  const nav = document.getElementById("accountLinks");
  nav.replaceChildren();

  const hello = document.createElement("span");
  hello.className = "hello";
  hello.textContent = "Hi, " + name;

  const logout = document.createElement("button");
  logout.type = "button";
  logout.className = "nav-button";
  logout.textContent = "Log out";
  logout.addEventListener("click", async function () {
    logout.disabled = true;
    logout.textContent = "Logging out…";
    await sb.auth.signOut();
    // Forget the area we filled in from their address
    try {
      const saved = JSON.parse(localStorage.getItem("floodready-my-area"));
      if (saved && saved.name === "Your registered address") localStorage.removeItem("floodready-my-area");
    } catch (error) { /* nothing saved */ }
    location.reload();
  });

  nav.append(hello, makeLink("My account", "account.html"), logout);

  // ---- 2. Sign-up card becomes "Your flood alerts" ----
  const alertsOn = !profile || profile.email_alerts !== false;
  document.getElementById("signupTitle").textContent = alertsOn
    ? "📧 Your flood alerts are on"
    : "📧 Your email alerts are off";
  document.getElementById("signupText").textContent =
    (profile && profile.address ? "Alerts for " + profile.address + ". " : "") +
    (alertsOn
      ? "We'll email you if water levels put your area at risk."
      : "Turn them on in your account so we can warn you if your area is at risk.");
  const button = document.getElementById("signupButton");
  button.textContent = "Manage my account";
  button.href = "account.html";

  // ---- 3. Check their registered address automatically ----
  // Only if they haven't already chosen an area on this device (areas.js)
  const lat = profile ? Number(profile.latitude) : NaN;
  const lon = profile ? Number(profile.longitude) : NaN;
  if (profile && profile.latitude !== null && Number.isFinite(lat) && Number.isFinite(lon) && myArea === null) {
    setMyArea("Your registered address", lat, lon);
  }
}

showAccountStatus();

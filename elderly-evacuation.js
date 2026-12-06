// FloodReady Yeronga – personalised evacuation guidance
// This page provides general advice only. It does not fetch live warnings,
// confirm an evacuation centre is open, or calculate a safe route.

const mobilitySelect = document.getElementById("mobility");
const showPlanButton = document.getElementById("show-plan");
const result = document.getElementById("evacuation-result");

const plans = {
  independent: {
    title: "If you can walk independently",
    steps: [
      "Monitor official Brisbane City Council and Bureau of Meteorology warnings.",
      "Pack medication, identification, your phone, charger and essential supplies.",
      "Contact your nominated support person and arrange transport early if needed.",
      "Follow official evacuation advice and use only a route confirmed as safe.",
      "Tell someone when you have arrived at your safe destination."
    ]
  },
  walkingAid: {
    title: "If you use a walking stick or walking frame",
    steps: [
      "Keep your walking aid beside you and take it when you evacuate.",
      "Contact family, a neighbour or your support worker as soon as a warning is issued.",
      "Arrange transport that can accommodate you and your walking aid.",
      "Ask for help with uneven ground, steps or long walking distances.",
      "Leave early and never attempt to cross floodwater."
    ]
  },
  wheelchair: {
    title: "If you use a wheelchair",
    steps: [
      "Arrange wheelchair-accessible transport before roads become affected.",
      "Tell your transport contact whether your wheelchair is manual or powered and what assistance you need.",
      "Take your wheelchair, cushion, charger and spare batteries where applicable.",
      "Check that your confirmed destination has accessible entry, toilets and suitable facilities.",
      "Do not use a lift if power or its safety is uncertain, and never attempt stairs or floodwater without an appropriate plan."
    ]
  },
  transfer: {
    title: "If you need help walking or transferring",
    steps: [
      "Contact your carer, family member or support worker as soon as warnings are issued.",
      "Arrange suitable assisted transport and explain what help you need to transfer safely.",
      "Do not attempt to lift or transfer someone without appropriate assistance and equipment.",
      "Keep medication, identification and essential care equipment ready.",
      "If you cannot evacuate safely or are in immediate danger, call 000 and explain your location and support needs."
    ]
  },
  vision: {
    title: "If you have low vision or a visual impairment",
    steps: [
      "Arrange a trusted person to provide clear verbal guidance and accompany you if possible.",
      "Keep your cane, glasses, magnifier or other usual aids in an easy-to-reach place.",
      "Ask someone to explain the evacuation route and any changes in writing or verbally in a format you can use.",
      "Keep your phone charged and emergency contacts easy to access.",
      "Do not travel alone through unfamiliar or flooded areas."
    ]
  },
  hearing: {
    title: "If you are Deaf or hard of hearing",
    steps: [
      "Keep your mobile phone charged and enable emergency alerts and vibration notifications.",
      "Arrange a trusted contact who can share warnings and instructions by text.",
      "Tell your support person or emergency responders how best to communicate with you.",
      "Keep hearing aids, spare batteries and communication devices with your emergency kit.",
      "Do not rely only on sirens or spoken announcements."
    ]
  },
  memory: {
    title: "If you have memory, cognitive or communication support needs",
    steps: [
      "Prepare a short written evacuation plan using simple steps and keep it somewhere visible.",
      "Nominate a trusted person to contact you and help you understand official warnings.",
      "Keep your identification, medication list and emergency contacts together.",
      "Ask your support person to stay with you and explain each step calmly.",
      "If you use communication aids, take them with you."
    ]
  }
};

function showEvacuationPlan() {
  const selectedPlan = plans[mobilitySelect.value];
  if (!selectedPlan) return;

  const heading = document.createElement("h3");
  heading.textContent = selectedPlan.title;

  const list = document.createElement("ol");
  selectedPlan.steps.forEach((step) => {
    const item = document.createElement("li");
    item.textContent = step;
    list.appendChild(item);
  });

  const warning = document.createElement("p");
  warning.className = "safety-reminder";
  warning.textContent =
    "Safety reminder: Follow official evacuation directions. Never enter floodwater. Call 000 for immediate danger or rescue; call SES on 132 500 for non-life-threatening flood or storm assistance.";

  result.replaceChildren(heading, list, warning);
}

showPlanButton.addEventListener("click", showEvacuationPlan);
mobilitySelect.addEventListener("change", showEvacuationPlan);

// Display instructions for the default selection when the page first loads.
showEvacuationPlan();

document.getElementById("reset-checklist").addEventListener("click", () => {
  document.querySelectorAll("#checklist input[type='checkbox']").forEach((box) => {
    box.checked = false;
  });
});

// FloodReady Yeronga – elderly evacuation assistance
// This is a client-side guidance feature. It does not fetch live flood warnings
// or determine whether a route or evacuation centre is safe/open.

const mobilitySelect = document.getElementById("mobility");
const showPlanButton = document.getElementById("show-plan");
const result = document.getElementById("evacuation-result");

const plans = {
  independent: {
    title: "If you can walk independently",
    steps: [
      "Monitor official BOM and Brisbane City Council warnings.",
      "Pack medication, identification, phone and essential supplies.",
      "Contact your nominated support person and arrange transport early.",
      "Follow official evacuation advice and use a route confirmed as safe."
    ]
  },
  walker: {
    title: "If you use a walking stick or walker",
    steps: [
      "Keep your walking aid beside you and take it when you leave.",
      "Contact family, a neighbour or support worker as soon as a warning is issued.",
      "Arrange a vehicle that can safely accommodate you and your walking aid.",
      "Leave early; do not attempt to cross floodwater."
    ]
  },
  wheelchair: {
    title: "If you use a wheelchair",
    steps: [
      "Arrange wheelchair-accessible transport before roads become affected.",
      "Confirm that your destination and any evacuation centre are accessible.",
      "Take essential medication, mobility equipment, charger and support details.",
      "Ask your support person to stay with you where possible and follow official directions."
    ]
  },
  assistance: {
    title: "If you need help walking or transferring",
    steps: [
      "Contact your family member, carer or support worker immediately.",
      "Arrange assisted transport and explain the help you need to transfer safely.",
      "Keep medication, identification and essential equipment ready.",
      "Leave early with your support person and follow official evacuation instructions."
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
  warning.textContent = "If you are in immediate danger, call 000. For non-life-threatening flood or storm assistance, call Queensland SES on 132 500. Never enter floodwater.";

  result.replaceChildren(heading, list, warning);
}

showPlanButton.addEventListener("click", showEvacuationPlan);

document.getElementById("reset-checklist").addEventListener("click", () => {
  document.querySelectorAll("#checklist input[type='checkbox']").forEach((box) => {
    box.checked = false;
  });
});

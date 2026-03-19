const form = document.getElementById("priorityForm");
const sampleBtn = document.getElementById("sampleBtn");
const copyWalletBtn = document.getElementById("copyWallet");
const walletAddress = document.getElementById("walletAddress").textContent.trim();

const outputs = {
  priorities: document.getElementById("priorities"),
  parked: document.getElementById("parked"),
  warning: document.getElementById("warning"),
  update: document.getElementById("update"),
};

const sampleData = {
  offer: "Fractional growth operations",
  goal: "Get the campaign relaunch out before Monday",
  requests: [
    "Fix landing page CTA copy",
    "Refresh paid social creative",
    "Rewrite onboarding email sequence",
    "Clean up reporting dashboard labels",
    "Document the internal handoff process",
  ].join("\n"),
  constraint: "Only one strategist and 10 execution hours remain",
  consequence: "Launch quality drops and low-value tasks eat the deadline",
};

function toItems(raw) {
  return raw
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);
}

function rankItems(items) {
  const enriched = items.map((item, index) => ({
    item,
    score: item.length + (items.length - index) * 2,
  }));

  enriched.sort((a, b) => b.score - a.score);
  return enriched.map((entry) => entry.item);
}

function buildOutputs(values) {
  const items = rankItems(toItems(values.requests));
  const top = items.slice(0, 3);
  const parked = items.slice(3);

  outputs.priorities.textContent =
    top.length > 0
      ? top.map((item, index) => `${index + 1}. ${item}`).join("\n")
      : "1. No requests entered yet.";

  outputs.parked.textContent =
    parked.length > 0
      ? parked.map((item) => `- ${item}`).join("\n")
      : "- Nothing needs to be parked yet.";

  outputs.warning.textContent = [
    `Current goal: ${values.goal || "No goal entered yet."}`,
    `Constraint: ${values.constraint || "No constraint entered yet."}`,
    `If we keep everything active, ${values.consequence || "delivery quality will degrade."}`,
    `Recommendation: protect the top priorities first and defer the parked work until capacity opens.`,
  ].join("\n");

  outputs.update.textContent = [
    `Team, for ${values.offer || "this engagement"}, I am prioritizing the work that most directly supports ${values.goal || "the current goal"}.`,
    `This means the active stack is: ${top.join(", ") || "no active items yet"}.`,
    `I am parking: ${parked.join(", ") || "nothing parked yet"}.`,
    `Given ${values.constraint || "current bandwidth limits"}, this is the cleanest path to avoid ${values.consequence || "avoidable delays"}.`,
  ].join("\n\n");
}

function readForm() {
  const data = new FormData(form);
  return {
    offer: String(data.get("offer") || "").trim(),
    goal: String(data.get("goal") || "").trim(),
    requests: String(data.get("requests") || "").trim(),
    constraint: String(data.get("constraint") || "").trim(),
    consequence: String(data.get("consequence") || "").trim(),
  };
}

async function copyText(value, button) {
  try {
    await navigator.clipboard.writeText(value);
    const original = button.textContent;
    button.textContent = "Copied";
    window.setTimeout(() => {
      button.textContent = original;
    }, 1200);
  } catch {
    button.textContent = "Copy failed";
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  buildOutputs(readForm());
});

sampleBtn.addEventListener("click", () => {
  Object.entries(sampleData).forEach(([key, value]) => {
    const field = document.getElementById(key);
    if (field) {
      field.value = value;
    }
  });
  buildOutputs(sampleData);
});

copyWalletBtn.addEventListener("click", () => {
  copyText(walletAddress, copyWalletBtn);
});

document.querySelectorAll("[data-copy]").forEach((button) => {
  button.addEventListener("click", () => {
    const key = button.getAttribute("data-copy");
    const block = outputs[key];
    if (block) {
      copyText(block.textContent, button);
    }
  });
});

buildOutputs({
  offer: "Client delivery sprint",
  goal: "Land the highest-leverage work first",
  requests: sampleData.requests,
  constraint: "Finite time and too many active asks",
  consequence: "the whole queue slows down and none of it feels decisive",
});

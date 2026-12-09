import { $, api, esc, errorBox, rawBlock, previewFileInputs, setSample } from "./common.js";
import { livenessScores } from "/lib/parse.js";

const SAMPLES = [
  { label: "Nevada driver license (front)", file: "doc-nv-license-front.jpg" },
  { label: "Nevada driver license (back)", file: "doc-nv-license-back.jpg" },
  { label: "US passport card (front)", file: "doc-passport-card-front.jpg" },
  { label: "US passport card (back)", file: "doc-passport-card-back.jpg" },
  { label: "US passport", file: "doc-passport.jpg" },
];

previewFileInputs();

const form = $("#liveness-form");
const input = form.querySelector('input[name="image"]');
$("#samples").innerHTML = SAMPLES.map((s, i) => `<button type="button" data-i="${i}">${esc(s.label)}</button>`).join("");
$("#samples").addEventListener("click", (e) => {
  const s = SAMPLES[e.target.dataset.i];
  if (s) setSample(input, `/samples/${s.file}`);
});

const warnings = (list) => (list?.length ? `<div class="warn">${list.map((w) => esc(w)).join("<br>")}</div>` : "");

function render(d, file) {
  const ok = d.decision === "genuine";
  const rows = livenessScores(d)
    .map(
      (s) => `<tr><td>${esc(s.label)}</td><td>${
        s.score === null
          ? '<span class="pill gray">not checked</span>'
          : `<b>${s.score.toFixed(2)}</b> ${s.flagged ? '<span class="pill bad">flagged</span>' : ""}
             <div class="bar ${s.flagged ? "bad" : ""}"><i style="width:${s.score * 100}%"></i></div>`
      }</td></tr>`,
    )
    .join("");
  return `<div class="pages"><img src="${URL.createObjectURL(file)}" alt=""></div>
    <div class="summary ${ok ? "" : "bad"}"><b class="big">${ok ? "Genuine document" : "Suspected attack"}</b>
      <br>Threshold ${esc(d.policy?.threshold)}. A higher score means that attack is less likely.</div>
    <table class="kv">${rows}</table>${warnings(d.warnings)}`;
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const out = $("#liveness-out");
  const btn = $(".btn", form);
  const file = input.files[0];
  const fd = new FormData();
  fd.append("image", file);
  btn.disabled = true;
  out.innerHTML = '<p class="hint">Checking...</p>';
  try {
    const r = await api("/documents/liveness", { body: fd });
    out.innerHTML = r.ok ? render(r.data, file) + rawBlock(r) : errorBox(r) + rawBlock(r);
  } finally {
    btn.disabled = false;
  }
});

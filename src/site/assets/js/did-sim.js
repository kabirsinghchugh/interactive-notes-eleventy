// did-sim.js — ES module
const CHART_CDN = "https://cdn.jsdelivr.net/npm/chart.js";

async function loadChartJs() {
  if (window.Chart) return window.Chart;
  await import(CHART_CDN);
  return window.Chart;
}

function createStatEl(label, id, role="status") {
  const wrap = document.createElement("div");
  wrap.className = "mb-2";
  const p = document.createElement("p");
  p.className = "text-sm text-slate-500";
  p.textContent = label;
  const v = document.createElement("div");
  v.id = id;
  v.setAttribute("role", role);
  v.setAttribute("aria-live", "polite");
  v.className = "text-2xl font-bold";
  wrap.appendChild(p);
  wrap.appendChild(v);
  return wrap;
}

export default (function mount() {
  // Find mount point
  const root = document.getElementById("did-sim-root");
  if (!root) return;

  const props = JSON.parse(root.getAttribute("data-props") || "{}");
  // Create DOM structure — controls and canvas
  const container = document.createElement("div");
  container.className = "grid grid-cols-1 lg:grid-cols-2 gap-4";

  // Left: controls + stats
  const left = document.createElement("div");
  left.className = "space-y-4";

  // sliders factory
  function sliderField(id, label, value) {
    const field = document.createElement("div");
    const lab = document.createElement("label");
    lab.setAttribute("for", id);
    lab.textContent = `${label}: `;
    const valSpan = document.createElement("span");
    valSpan.id = `${id}-val`;
    valSpan.className = "font-semibold ml-2";
    valSpan.textContent = value;
    lab.appendChild(valSpan);
    const input = document.createElement("input");
    input.type = "range";
    input.id = id;
    input.min = 0;
    input.max = 100;
    input.value = value;
    input.className = "w-full";
    input.setAttribute("aria-labelledby", id);
    field.appendChild(lab);
    field.appendChild(input);
    return { field, input, valSpan };
  }

  const s1 = sliderField("treat-before", "Treatment (Before)", props.treatBefore || 70);
  const s2 = sliderField("treat-after", "Treatment (After)", props.treatAfter || 80);
  const s3 = sliderField("control-before", "Control (Before)", props.controlBefore || 65);
  const s4 = sliderField("control-after", "Control (After)", props.controlAfter || 68);

  left.appendChild(s1.field);
  left.appendChild(s2.field);
  left.appendChild(s3.field);
  left.appendChild(s4.field);

  // Stats area
  const stats = document.createElement("div");
  stats.className = "space-y-2 mt-4";
  stats.appendChild(createStatEl("Change in Treatment Group (ΔTreat)", "delta-treat"));
  stats.appendChild(createStatEl("Change in Control Group (ΔControl)", "delta-control"));
  stats.appendChild(createStatEl("Estimated Treatment Effect (DiD)", "did-effect"));
  left.appendChild(stats);

  // Right: chart
  const right = document.createElement("div");
  const canvas = document.createElement("canvas");
  canvas.id = "didChart";
  canvas.style.maxHeight = "360px";
  right.appendChild(canvas);

  container.appendChild(left);
  container.appendChild(right);
  root.appendChild(container);

  // Chart initialisation
  (async function initChart() {
    await loadChartJs();
    const ctx = document.getElementById("didChart").getContext("2d");
    const chartConfig = {
      type: 'line',
      data: {
        labels: ['Before', 'After'],
        datasets: [
          { label: 'Treatment', data: [], borderColor: '#0ea5e9', borderWidth: 3, tension: 0.1 },
          { label: 'Control', data: [], borderColor: '#f43f5e', borderWidth: 3, tension: 0.1 },
          { label: 'Counterfactual', data: [], borderColor: '#0ea5e9', borderDash: [6,4], borderWidth: 2, tension: 0.1 }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: 'top' } },
        scales: { y: { beginAtZero: true, suggestedMax: 100 } },
        animation: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? false : undefined
      }
    };
    const chart = new Chart(ctx, chartConfig);

    function update() {
      const tb = +s1.input.value;
      const ta = +s2.input.value;
      const cb = +s3.input.value;
      const ca = +s4.input.value;

      s1.valSpan.textContent = tb;
      s2.valSpan.textContent = ta;
      s3.valSpan.textContent = cb;
      s4.valSpan.textContent = ca;

      const deltaTreat = Math.round(ta - tb);
      const deltaControl = Math.round(ca - cb);
      const didEffect = Math.round(deltaTreat - deltaControl);
      const counterfactualAfter = tb + (ca - cb);

      document.getElementById("delta-treat").textContent = deltaTreat;
      document.getElementById("delta-control").textContent = deltaControl;
      document.getElementById("did-effect").textContent = didEffect;

      chart.data.datasets[0].data = [tb, ta];
      chart.data.datasets[1].data = [cb, ca];
      chart.data.datasets[2].data = [tb, counterfactualAfter];
      chart.update();
    }

    [s1.input, s2.input, s3.input, s4.input].forEach(inp => inp.addEventListener('input', update));
    update();
  })();
})();

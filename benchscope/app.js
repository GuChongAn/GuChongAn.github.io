(() => {
  "use strict";

  const data = window.BENCHSCOPE_DATA;
  if (!data) {
    document.body.innerHTML = "<p style='padding:2rem'>BenchScope data could not be loaded.</p>";
    return;
  }

  const byId = new Map(data.benchmarks.map((benchmark) => [benchmark.id, benchmark]));
  const defaultBenchmarkId = "swebench_verified";

  const elements = {
    benchmarkSelect: document.querySelector("#benchmark-select"),
    benchmarkBars: document.querySelector("#benchmark-bars"),
    benchmarkProfileName: document.querySelector("#benchmark-profile-name"),
    benchmarkDomain: document.querySelector("#benchmark-domain"),
    statItems: document.querySelector("#stat-items"),
    statSystems: document.querySelector("#stat-systems"),
    statObservations: document.querySelector("#stat-observations"),
    statFactors: document.querySelector("#stat-factors"),
    statDensity: document.querySelector("#stat-density"),
    statSuccess: document.querySelector("#stat-success"),
    benchmarkComparison: document.querySelector("#benchmark-comparison"),
    systemBenchmarkSelect: document.querySelector("#system-benchmark-select"),
    systemSearch: document.querySelector("#system-search"),
    systemHeatmap: document.querySelector("#system-heatmap"),
    heatmapTitle: document.querySelector("#heatmap-title"),
    systemASelect: document.querySelector("#system-a-select"),
    systemBSelect: document.querySelector("#system-b-select"),
    pairSummary: document.querySelector("#pair-summary"),
    systemComparisonChart: document.querySelector("#system-comparison-chart"),
    factorBenchmarkSelect: document.querySelector("#factor-benchmark-select"),
    factorSearch: document.querySelector("#factor-search"),
    factorCount: document.querySelector("#factor-count"),
    factorList: document.querySelector("#factor-list"),

  };

  const formatInteger = new Intl.NumberFormat("en-US");
  const formatPercent = (value, digits = 1) => `${(value * 100).toFixed(digits)}%`;
  const formatSigned = (value) => `${value >= 0 ? "+" : ""}${value.toFixed(3)}`;

  function escapeHtml(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function populateBenchmarkSelect(select, selectedId = defaultBenchmarkId) {
    select.innerHTML = data.benchmarks
      .map(
        (benchmark) =>
          `<option value="${escapeHtml(benchmark.id)}"${benchmark.id === selectedId ? " selected" : ""}>${escapeHtml(benchmark.label)}</option>`,
      )
      .join("");
  }

  function renderBenchmarkProfile(benchmarkId) {
    const benchmark = byId.get(benchmarkId);
    elements.benchmarkProfileName.textContent = benchmark.label;
    elements.benchmarkDomain.textContent = benchmark.domain;
    elements.statItems.textContent = formatInteger.format(benchmark.tasks);
    elements.statSystems.textContent = formatInteger.format(benchmark.systems);
    elements.statObservations.textContent = formatInteger.format(benchmark.observations);
    elements.statFactors.textContent = formatInteger.format(benchmark.factors.length);
    elements.statDensity.textContent = formatPercent(benchmark.density, 0);
    elements.statSuccess.textContent = formatPercent(benchmark.success, 1);

    const g = benchmark.grounding;
    document.querySelector("#evidence").textContent =
      `Stable factors cover ${formatPercent(benchmark.stability.coverage, 1)} of items. ` +
      `Held-out log loss changes by ${g.deltaLogLoss.toFixed(6)} against the ability–difficulty baseline. ` +
      (g.significant ? "The 95% bootstrap interval excludes zero." : "The 95% bootstrap interval includes zero.");

    const fixedScaleMaximum = 0.6;
    elements.benchmarkBars.innerHTML = benchmark.categories
      .map((category, index) => {
        const width = Math.min(100, (category.mass / fixedScaleMaximum) * 100);
        return `
          <div class="bar-row">
            <span class="bar-label" title="${escapeHtml(category.name)}">${escapeHtml(category.name)}</span>
            <span class="bar-track"><i class="bar-fill" style="width:${width.toFixed(2)}%;animation-delay:${index * 25}ms"></i></span>
            <span class="bar-value">${formatPercent(category.mass)}</span>
          </div>`;
      })
      .join("");
  }

  function renderBenchmarkComparison() {
    const left = byId.get(data.comparison.left);
    const right = byId.get(data.comparison.right);
    const massFor = (benchmark, categoryName) =>
      benchmark.categories.find((category) => category.name === categoryName)?.mass ?? 0;
    const fixedScaleMaximum = 0.35;

    elements.benchmarkComparison.innerHTML = data.comparison.categories
      .map((categoryName) => {
        const leftValue = massFor(left, categoryName);
        const rightValue = massFor(right, categoryName);
        return `
          <div class="comparison-row">
            <span class="comparison-row-label">${escapeHtml(categoryName)}</span>
            ${comparisonBar(leftValue, fixedScaleMaximum, "a", left.label)}
            ${comparisonBar(rightValue, fixedScaleMaximum, "b", right.label)}
          </div>`;
      })
      .join("");
  }

  function comparisonBar(value, maximum, series, label) {
    const width = Math.min(100, (value / maximum) * 100);
    return `
      <span class="comparison-bar comparison-bar-${series}" title="${escapeHtml(label)}: ${formatPercent(value)}">
        <i style="width:${width.toFixed(2)}%"></i>
        ${width > 15 ? `<span>${formatPercent(value)}</span>` : ""}
      </span>`;
  }

  function percentile(values, quantile) {
    if (!values.length) return 1;
    const sorted = [...values].sort((a, b) => a - b);
    const index = Math.min(sorted.length - 1, Math.floor(sorted.length * quantile));
    return sorted[index] || 1;
  }

  function mixColor(from, to, amount) {
    const mixed = from.map((channel, index) => Math.round(channel + (to[index] - channel) * amount));
    return `rgb(${mixed.join(",")})`;
  }

  function heatColor(value, scale) {
    const neutral = [246, 245, 239];
    const positive = [8, 127, 106];
    const negative = [219, 109, 61];
    const amount = Math.min(1, Math.abs(value) / scale);
    return mixColor(neutral, value >= 0 ? positive : negative, amount);
  }

  function renderSystemHeatmap(benchmarkId, query = "") {
    const benchmark = byId.get(benchmarkId);
    const normalizedQuery = query.trim().toLowerCase();
    const systems = benchmark.systemsData.filter((system) =>
      system.name.toLowerCase().includes(normalizedQuery),
    );
    elements.heatmapTitle.textContent = `${benchmark.label} · ${systems.length} systems · ${benchmark.factors.length} factors`;

    if (!systems.length) {
      elements.systemHeatmap.innerHTML = `<p class="empty-state">No systems match “${escapeHtml(query)}”.</p>`;
      return;
    }

    const absoluteValues = benchmark.systemsData.flatMap((system) => system.values.map(Math.abs));
    const scale = percentile(absoluteValues, 0.95);
    const columns = `280px repeat(${benchmark.factors.length}, 34px)`;
    const header = [
      `<div class="heatmap-corner" aria-hidden="true"></div>`,
      ...benchmark.factors.map(
        (factor) =>
          `<div class="heatmap-factor" title="F${factor.id}: ${escapeHtml(factor.name)}">F${factor.id}</div>`,
      ),
    ];

    const rows = systems.flatMap((system) => [
      `<div class="heatmap-system" title="${escapeHtml(system.name)}">${escapeHtml(system.name)}<span>${formatPercent(system.score)}</span></div>`,
      ...system.values.map((value, factorIndex) => {
        const factor = benchmark.factors[factorIndex];
        const title = `${system.name} · F${factor.id} ${factor.name} · δ ${formatSigned(value)}`;
        return `<div class="heatmap-cell" tabindex="0" role="img" aria-label="${escapeHtml(title)}" title="${escapeHtml(title)}" style="background:${heatColor(value, scale)}"></div>`;
      }),
    ]);

    elements.systemHeatmap.innerHTML = `<div class="heatmap-grid" style="grid-template-columns:${columns}">${[...header, ...rows].join("")}</div>`;
  }

  function fillSystemSelectors(benchmarkId) {
    const benchmark = byId.get(benchmarkId);
    const optionMarkup = benchmark.systemsData
      .map(
        (system) =>
          `<option value="${escapeHtml(system.name)}">${escapeHtml(system.name)} · ${formatPercent(system.score)}</option>`,
      )
      .join("");
    elements.systemASelect.innerHTML = optionMarkup;
    elements.systemBSelect.innerHTML = optionMarkup;

    const [defaultA, defaultB] = benchmark.defaultPair ?? [
      benchmark.systemsData[0]?.name,
      benchmark.systemsData[1]?.name,
    ];
    if (benchmark.systemsData.some((system) => system.name === defaultA)) {
      elements.systemASelect.value = defaultA;
    }
    if (benchmark.systemsData.some((system) => system.name === defaultB)) {
      elements.systemBSelect.value = defaultB;
    }
    if (elements.systemASelect.value === elements.systemBSelect.value && benchmark.systemsData.length > 1) {
      elements.systemBSelect.value = benchmark.systemsData[1].name;
    }
    renderSystemComparison(benchmarkId);
  }

  function barGeometry(value, scale) {
    const width = Math.min(50, (Math.abs(value) / scale) * 50);
    return value >= 0
      ? `left:50%;width:${width.toFixed(2)}%`
      : `left:${(50 - width).toFixed(2)}%;width:${width.toFixed(2)}%`;
  }

  function renderSystemComparison(benchmarkId) {
    const benchmark = byId.get(benchmarkId);
    const systemA = benchmark.systemsData.find((system) => system.name === elements.systemASelect.value);
    const systemB = benchmark.systemsData.find((system) => system.name === elements.systemBSelect.value);
    if (!systemA || !systemB) return;

    const differences = benchmark.factors.map((factor, factorIndex) => ({
      factor,
      a: systemA.values[factorIndex],
      b: systemB.values[factorIndex],
      difference: Math.abs(systemA.values[factorIndex] - systemB.values[factorIndex]),
    }));
    differences.sort((left, right) => right.difference - left.difference);
    const profileDistance = Math.sqrt(
      systemA.values.reduce((sum, value, index) => sum + (value - systemB.values[index]) ** 2, 0),
    );
    const scale = Math.max(...systemA.values.map(Math.abs), ...systemB.values.map(Math.abs), 0.001);

    elements.pairSummary.innerHTML = `
      <div><span>System A · observed score</span><strong title="${escapeHtml(systemA.name)}">${escapeHtml(systemA.name)}</strong><b>${formatPercent(systemA.score)}</b></div>
      <div><span>System B · observed score</span><strong title="${escapeHtml(systemB.name)}">${escapeHtml(systemB.name)}</strong><b>${formatPercent(systemB.score)}</b></div>
      <div><span>Profile distance</span><strong>Euclidean δ</strong><b>${profileDistance.toFixed(3)}</b></div>`;

    elements.systemComparisonChart.innerHTML = differences
      .map(
        ({ factor, a, b }) => `
          <div class="diverging-row">
            <span class="diverging-label" title="F${factor.id}: ${escapeHtml(factor.name)}">F${factor.id} · ${escapeHtml(factor.name)}</span>
            <span class="diverging-track" role="img" aria-label="${escapeHtml(factor.name)}: System A ${formatSigned(a)}, System B ${formatSigned(b)}">
              <i class="value-a" style="${barGeometry(a, scale)}"></i>
              <i class="value-b" style="${barGeometry(b, scale)}"></i>
            </span>
            <span class="diverging-values"><i class="a">${formatSigned(a)}</i><i class="b">${formatSigned(b)}</i></span>
          </div>`,
      )
      .join("");
  }

  function cleanDescription(factor) {
    const prefix = `${factor.name}: `;
    return factor.description.startsWith(prefix) ? factor.description.slice(prefix.length) : factor.description;
  }

  function renderFactors(benchmarkId, query = "") {
    const benchmark = byId.get(benchmarkId);
    const normalizedQuery = query.trim().toLowerCase();
    const factors = benchmark.factors.filter((factor) =>
      [factor.name, factor.description, factor.category].some((value) =>
        value.toLowerCase().includes(normalizedQuery),
      ),
    );

    elements.factorCount.textContent = `${factors.length} of ${benchmark.factors.length} factors`;
    if (!factors.length) {
      elements.factorList.innerHTML = `<p class="empty-state">No factors match “${escapeHtml(query)}”.</p>`;
      return;
    }

    elements.factorList.innerHTML = factors
      .map(
        (factor) => `
          <article class="factor-card">
            <span class="factor-id">F${factor.id}</span>
            <h3>${escapeHtml(factor.name)}</h3>
            <p>${escapeHtml(cleanDescription(factor))}</p>
            <div class="factor-meta">
              <strong>${escapeHtml(factor.category)}</strong>
              <span>${formatPercent(factor.mass)} demand mass · ${formatInteger.format(factor.itemCount)} active items</span>
            </div>
          </article>`,
      )
      .join("");
  }

  function bindEvents() {
    elements.benchmarkSelect.addEventListener("change", (event) => {
      renderBenchmarkProfile(event.target.value);
    });

    elements.systemBenchmarkSelect.addEventListener("change", (event) => {
      elements.systemSearch.value = "";
      renderSystemHeatmap(event.target.value);
      fillSystemSelectors(event.target.value);
    });

    elements.systemSearch.addEventListener("input", (event) => {
      renderSystemHeatmap(elements.systemBenchmarkSelect.value, event.target.value);
    });

    elements.systemASelect.addEventListener("change", () => {
      renderSystemComparison(elements.systemBenchmarkSelect.value);
    });
    elements.systemBSelect.addEventListener("change", () => {
      renderSystemComparison(elements.systemBenchmarkSelect.value);
    });

    elements.factorBenchmarkSelect.addEventListener("change", (event) => {
      elements.factorSearch.value = "";
      renderFactors(event.target.value);
    });
    elements.factorSearch.addEventListener("input", (event) => {
      renderFactors(elements.factorBenchmarkSelect.value, event.target.value);
    });


  }

  function init() {
    populateBenchmarkSelect(elements.benchmarkSelect);
    populateBenchmarkSelect(elements.systemBenchmarkSelect);
    populateBenchmarkSelect(elements.factorBenchmarkSelect);
    renderBenchmarkProfile(defaultBenchmarkId);
    renderBenchmarkComparison();
    renderSystemHeatmap(defaultBenchmarkId);
    fillSystemSelectors(defaultBenchmarkId);
    renderFactors(defaultBenchmarkId);
    bindEvents();
  }

  init();
})();

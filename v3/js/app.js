/**
 * APPLICATION CONTROLLER
 * ======================
 * Connects scenario data + model engine + company assumptions → UI rendering.
 * Strictly a view layer. No business logic here — that lives in model.js.
 */

// ===== STATE =====
let currentScenario = 'base';
let currentCase = 'mid';
let decompChart = null;
window._customScenario = createCustomScenario();

// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', () => {
  bindScenarioButtons();
  bindCaseButtons();
  bindNavTabs();
  render();
});

// ===== EVENT BINDING =====
function bindScenarioButtons() {
  document.querySelectorAll('.scenario-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.scenario-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentScenario = btn.dataset.scenario;
      render();
    });
  });
}

function bindCaseButtons() {
  document.querySelectorAll('.case-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.case-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentCase = btn.dataset.case;
      render();
    });
  });
}

function bindNavTabs() {
  document.querySelectorAll('.nav-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById('panel-' + tab.dataset.panel).classList.add('active');
      // Re-render charts when switching to their panel
      if (tab.dataset.panel === 'equity') setTimeout(renderDecompChart, 50);
      if (tab.dataset.panel === 'comparison') renderComparisonTable();
    });
  });
}

// ===== MAIN RENDER =====
function render() {
  const scenario = currentScenario === 'custom' ? window._customScenario : SCENARIOS[currentScenario];
  const results = MODEL.calculate(scenario, COMPANIES, currentCase);

  renderScenarioDesc(scenario);
  renderEventTags(scenario);
  renderMacroMetrics(scenario);
  renderHBMMetrics(scenario);
  renderConvMetrics(scenario);
  renderTransmissionChains(scenario, results);
  renderCompanyPanels(results);
  renderExposureTable();
  renderEquityPanels(results);
  renderMonitoringDashboard();
  renderTakeaways(scenario, results);
  renderComparisonTable();

  // Chart if visible
  if (document.getElementById('panel-equity').classList.contains('active')) {
    setTimeout(renderDecompChart, 50);
  }
}

// ===== HELPERS =====
function fmt(v, unit) {
  if (unit === 'prob') return (v * 100).toFixed(0) + '%';
  if (unit === '%') return (v > 0 ? '+' : '') + v.toFixed(1) + '%';
  if (unit === 'ppt') return (v > 0 ? '+' : '') + v.toFixed(1) + 'ppt';
  return v.toString();
}

function fmtPct(v) { return (v > 0 ? '+' : '') + v.toFixed(1) + '%'; }

function valClass(v) {
  if (v > 1) return 'val-pos';
  if (v < -1) return 'val-neg';
  return 'val-neutral';
}

function badgeClass(v) {
  if (v > 2) return 'badge-green';
  if (v < -5) return 'badge-red';
  if (v < -1) return 'badge-amber';
  return 'badge-neutral';
}

function rangeStr(obj) {
  const u = obj.unit === 'prob' ? '' : (obj.unit === 'score_0_10' ? '' : obj.unit);
  if (obj.unit === 'prob') return `${(obj.low*100).toFixed(0)}–${(obj.high*100).toFixed(0)}%`;
  const sign = (v) => v > 0 ? '+' : '';
  return `${sign(obj.low)}${obj.low}${u} 至 ${sign(obj.high)}${obj.high}${u}`;
}

// ===== SCENARIO DESCRIPTION =====
function renderScenarioDesc(s) {
  const el = document.getElementById('scenario-desc');
  el.innerHTML = `
    <div class="scenario-title" style="color:${s.color}">${s.name}</div>
    <div class="scenario-sub">${s.subtitle}</div>
    ${s.description}
    <div style="margin-top:6px;font-size:11px;color:var(--text-muted);">
      显示情景范围内的<strong>${currentCase === 'low' ? '低' : currentCase === 'mid' ? '中' : '高'}</strong>值估计。
    </div>
  `;
}

// ===== EVENT TAGS =====
function renderEventTags(s) {
  const labels = {
    conflictScope: { localized: ['局部冲突', 'badge-green'], regional: ['区域冲突', 'badge-amber'], broad: ['全面升级', 'badge-red'] },
    hormuzDisruption: { none: ['霍尔木兹：通畅', 'badge-green'], partial: ['霍尔木兹：部分中断', 'badge-amber'], severe: ['霍尔木兹：严重中断', 'badge-red'] },
    exportControls: { stable: ['出口管制：稳定', 'badge-green'], tighter: ['出口管制：收紧', 'badge-amber'], severe: ['出口管制：严厉', 'badge-red'] },
    aiCapex: { intact: ['AI资本开支：完好', 'badge-green'], delayed: ['AI资本开支：延迟', 'badge-amber'], reduced: ['AI资本开支：削减', 'badge-red'] },
    hbmMarket: { scarce: ['HBM：供不应求', 'badge-green'], normalizing: ['HBM：趋于正常化', 'badge-amber'], surplus: ['HBM：供过于求', 'badge-red'] },
  };
  const el = document.getElementById('event-tags');
  el.innerHTML = '<div class="event-tags">' +
    Object.entries(s.events).map(([k, v]) => {
      const [label, cls] = labels[k]?.[v] || [v, 'badge-neutral'];
      return `<span class="badge ${cls} event-tag">${label}</span>`;
    }).join('') + '</div>';
}

// ===== MACRO METRICS =====
function renderMacroMetrics(s) {
  const v = (obj) => obj[currentCase];
  const el = document.getElementById('macro-metrics');
  const m = s.macro;
  el.innerHTML = [
    metricCard('布伦特原油', fmtPct(v(m.oilPriceChange)), `范围：${rangeStr(m.oilPriceChange)}`, valClass(-v(m.oilPriceChange))),
    metricCard('韩元贬值', fmtPct(v(m.krwDepreciation)), `范围：${rangeStr(m.krwDepreciation)}`, valClass(-v(m.krwDepreciation))),
    metricCard('衰退概率', fmt(v(m.recessionProb), 'prob'), `范围：${rangeStr(m.recessionProb)}`, v(m.recessionProb) > 0.4 ? 'val-neg' : v(m.recessionProb) > 0.2 ? 'val-warn' : 'val-neutral'),
    metricCard('晶圆厂能源成本', '+' + v(m.energyCostPressure).toFixed(1) + '%', `范围：${rangeStr(m.energyCostPressure)}`, valClass(-v(m.energyCostPressure))),
  ].join('');
}

// ===== HBM METRICS =====
function renderHBMMetrics(s) {
  const v = (obj) => obj[currentCase];
  const el = document.getElementById('hbm-metrics');
  const h = s.hbm;
  el.innerHTML = [
    metricCard('HBM需求（出货量）', fmtPct(v(h.demandResilience)), `范围：${rangeStr(h.demandResilience)}`, valClass(v(h.demandResilience))),
    metricCard('HBM ASP', fmtPct(v(h.aspPressure)), `范围：${rangeStr(h.aspPressure)}`, valClass(v(h.aspPressure))),
    metricCard('CoWoS瓶颈', v(h.cowosBottleneck) + '/10', `范围：${h.cowosBottleneck.low}–${h.cowosBottleneck.high}`, valClass(-v(h.cowosBottleneck))),
    metricCard('出口管制影响', fmtPct(v(h.exportControlImpact)), `范围：${rangeStr(h.exportControlImpact)}`, valClass(v(h.exportControlImpact))),
  ].join('');
}

// ===== CONVENTIONAL METRICS =====
function renderConvMetrics(s) {
  const v = (obj) => obj[currentCase];
  const el = document.getElementById('conv-metrics');
  const c = s.conventional;
  el.innerHTML = [
    metricCard('DRAM定价', fmtPct(v(c.dramPricing)), `范围：${rangeStr(c.dramPricing)}`, valClass(v(c.dramPricing))),
    metricCard('NAND定价', fmtPct(v(c.nandPricing)), `范围：${rangeStr(c.nandPricing)}`, valClass(v(c.nandPricing))),
    metricCard('消费电子', fmtPct(v(c.consumerElectronics)), `范围：${rangeStr(c.consumerElectronics)}`, valClass(v(c.consumerElectronics))),
  ].join('');
}

function metricCard(label, value, detail, colorClass) {
  return `<div class="metric"><div class="label">${label}</div><div class="value ${colorClass || ''}">${value}</div><div class="detail">${detail}</div></div>`;
}

// ===== TRANSMISSION CHAINS =====
function renderTransmissionChains(s, results) {
  const el = document.getElementById('transmission-chains');
  const v = (obj) => obj[currentCase];
  const m = s.macro;
  const h = s.hbm;
  const c = s.conventional;

  const chains = [
    { label: '油价/能源 → 晶圆厂成本', nodes: [
      { text: `布伦特 ${fmtPct(v(m.oilPriceChange))}`, color: nodeColor(-v(m.oilPriceChange)) },
      { text: `能源成本 ${fmtPct(v(m.energyCostPressure))}`, color: nodeColor(-v(m.energyCostPressure)) },
      { text: '毛利率压力', color: '#eee' },
    ]},
    { label: '霍尔木兹 → 稀有气体', nodes: [
      { text: `氖气/氪气 ${fmtPct(v(m.rareGasStress))}`, color: nodeColor(-v(m.rareGasStress) / 10) },
      { text: '光刻成本 ↑', color: '#eee' },
      { text: '利润率压缩', color: '#eee' },
    ]},
    { label: '衰退 → 需求', nodes: [
      { text: `衰退概率 ${fmt(v(m.recessionProb), 'prob')}`, color: nodeColor(-v(m.recessionProb) * 20) },
      { text: `消费电子需求 ${fmtPct(v(c.consumerElectronics))}`, color: nodeColor(v(c.consumerElectronics)) },
      { text: `DRAM ${fmtPct(v(c.dramPricing))}`, color: nodeColor(v(c.dramPricing)) },
    ]},
    { label: '出口管制 → HBM', nodes: [
      { text: `管制：${s.events.exportControls}`, color: nodeColor(v(h.exportControlImpact)) },
      { text: `营收影响 ${fmtPct(v(h.exportControlImpact))}`, color: nodeColor(v(h.exportControlImpact)) },
      { text: 'SK海力士 > 三星', color: '#eee' },
    ]},
    { label: 'AI资本开支 → HBM需求', nodes: [
      { text: `资本开支：${s.events.aiCapex}`, color: nodeColor(v(h.demandResilience)) },
      { text: `HBM出货量 ${fmtPct(v(h.demandResilience))}`, color: nodeColor(v(h.demandResilience)) },
      { text: `HBM ASP ${fmtPct(v(h.aspPressure))}`, color: nodeColor(v(h.aspPressure)) },
    ]},
    { label: 'HBM市场 → 稀缺性', nodes: [
      { text: `市场：${s.events.hbmMarket}`, color: s.events.hbmMarket === 'scarce' ? '#d4edda' : s.events.hbmMarket === 'surplus' ? '#f5b0b0' : '#fad4a0' },
      { text: `ASP压力 ${fmtPct(v(h.aspPressure))}`, color: nodeColor(v(h.aspPressure)) },
      { text: '估值倍数含义', color: '#eee' },
    ]},
  ];

  el.innerHTML = chains.map(ch => `
    <div class="chain-row">
      <span class="chain-label">${ch.label}</span>
      ${ch.nodes.map((n, i) => `
        ${i > 0 ? '<span class="chain-arrow">→</span>' : ''}
        <span class="chain-node" style="background:${n.color}">${n.text}</span>
      `).join('')}
    </div>
  `).join('');
}

function nodeColor(v) {
  if (v > 3) return '#d4edda';
  if (v > 0) return '#eee';
  if (v > -5) return '#fad4a0';
  return '#f5b0b0';
}

// ===== COMPANY PANELS =====
function renderCompanyPanels(results) {
  const el = document.getElementById('company-panels');
  el.innerHTML = Object.entries(COMPANIES).map(([id, company]) => {
    const r = results[id];
    return `
      <div class="company-panel">
        <div class="company-name" style="color:${company.color}">${company.name}</div>
        <div class="company-sub">${company.ticker} · 营收结构：HBM ${company.revenueMix.hbm.value}% · 传统DRAM ${company.revenueMix.conventionalDRAM.value}% · NAND ${company.revenueMix.nand.value}%</div>

        <div class="card-header" style="margin-top:8px;">营收结构</div>
        ${revenueMixBar(company)}

        <div class="card-header" style="margin-top:12px;">营收影响分解</div>
        <div class="data-row"><span class="key">DRAM定价效应</span><span class="val ${valClass(r.revenue.dramImpact)}">${fmtPct(r.revenue.dramImpact)}</span></div>
        <div class="data-row"><span class="key">NAND定价效应</span><span class="val ${valClass(r.revenue.nandImpact)}">${fmtPct(r.revenue.nandImpact)}</span></div>
        <div class="data-row"><span class="key">消费电子需求</span><span class="val ${valClass(r.revenue.ceImpact)}">${fmtPct(r.revenue.ceImpact)}</span></div>
        <div class="data-row"><span class="key">HBM出货量</span><span class="val ${valClass(r.revenue.hbmVolume)}">${fmtPct(r.revenue.hbmVolume)}</span></div>
        <div class="data-row"><span class="key">HBM ASP</span><span class="val ${valClass(r.revenue.hbmAsp)}">${fmtPct(r.revenue.hbmAsp)}</span></div>
        <div class="data-row"><span class="key">出口管制影响</span><span class="val ${valClass(r.revenue.exportControl)}">${fmtPct(r.revenue.exportControl)}</span></div>
        <div class="data-row" style="font-weight:700;border-top:1px solid var(--border);"><span class="key" style="color:var(--text-primary)">营收修正合计</span><span class="val ${valClass(r.revenue.total)}" style="font-size:14px">${fmtPct(r.revenue.total)}</span></div>

        <div class="card-header" style="margin-top:12px;">敞口风险因素</div>
        ${Object.entries(company.exposure).map(([k, exp]) => `
          <div class="data-row">
            <span class="key">${exp.label}</span>
            <span class="val">
              ${exp.value}${exp.unit === '%' ? '%' : exp.unit === 'score_0_10' ? '/10' : ''}
              <span class="badge badge-${exp.risk === 'high' ? 'red' : exp.risk === 'medium' ? 'amber' : 'green'}" style="font-size:9px;margin-left:4px;">${exp.risk === 'high' ? '高' : exp.risk === 'medium' ? '中' : '低'}</span>
            </span>
          </div>
        `).join('')}
      </div>
    `;
  }).join('');
}

function revenueMixBar(company) {
  const colors = { hbm: '#378add', conventionalDRAM: '#6baed6', nand: '#9ecae1', semiconductor: '#74c476', display: '#a1d99b', mobileDevices: '#c7e9c0', other: '#d9d9d9' };
  const segments = Object.entries(company.revenueMix).map(([k, v]) =>
    `<div class="seg" style="width:${v.value}%;background:${colors[k] || '#d9d9d9'}" title="${v.label}: ${v.value}%">${v.value >= 8 ? v.value + '%' : ''}</div>`
  ).join('');
  const legend = Object.entries(company.revenueMix).map(([k, v]) =>
    `<span style="font-size:10px;color:var(--text-muted);margin-right:10px;"><span style="display:inline-block;width:8px;height:8px;border-radius:2px;background:${colors[k] || '#d9d9d9'};margin-right:3px;vertical-align:middle;"></span>${v.label} ${v.value}%</span>`
  ).join('');
  return `<div class="decomp-bar">${segments}</div><div style="margin-top:4px;">${legend}</div>`;
}

// ===== EXPOSURE TABLE =====
function renderExposureTable() {
  const el = document.getElementById('exposure-tbody');
  const hx = COMPANIES.skhynix.exposure;
  const ss = COMPANIES.samsung.exposure;
  const keys = Object.keys(hx);
  el.innerHTML = keys.map(k => {
    const h = hx[k], s = ss[k];
    const fmtVal = (exp) => `${exp.value}${exp.unit === '%' ? '%' : exp.unit === 'score_0_10' ? '/10' : ''}`;
    return `<tr>
      <td>${h.label}</td>
      <td><strong>${fmtVal(h)}</strong> <span class="badge badge-${h.risk === 'high' ? 'red' : h.risk === 'medium' ? 'amber' : 'green'}" style="font-size:9px;">${h.risk === 'high' ? '高' : h.risk === 'medium' ? '中' : '低'}</span></td>
      <td><strong>${fmtVal(s)}</strong> <span class="badge badge-${s.risk === 'high' ? 'red' : s.risk === 'medium' ? 'amber' : 'green'}" style="font-size:9px;">${s.risk === 'high' ? '高' : s.risk === 'medium' ? '中' : '低'}</span></td>
      <td style="font-size:11px;color:var(--text-muted);">${h.note.split('.')[0]}.</td>
    </tr>`;
  }).join('');
}

// ===== EQUITY PANELS =====
function renderEquityPanels(results) {
  const el = document.getElementById('equity-panels');
  el.innerHTML = Object.entries(COMPANIES).map(([id, company]) => {
    const r = results[id];
    return `
      <div class="company-panel">
        <div class="company-name" style="color:${company.color}">${company.name}</div>
        <div class="company-sub">盈利 vs. 估值倍数分解</div>

        <div class="card-header" style="margin-top:8px;">A. 盈利修正</div>
        <div class="data-row"><span class="key">营收修正</span><span class="val ${valClass(r.revenue.total)}">${fmtPct(r.revenue.total)}</span></div>
        <div class="data-row"><span class="key">— 其中：HBM</span><span class="val ${valClass(r.revenue.hbmTotal)}" style="font-size:11px">${fmtPct(r.revenue.hbmTotal)}</span></div>
        <div class="data-row"><span class="key">— 其中：传统存储</span><span class="val ${valClass(r.revenue.dramImpact + r.revenue.nandImpact)}" style="font-size:11px">${fmtPct(r.revenue.dramImpact + r.revenue.nandImpact)}</span></div>
        <div class="data-row"><span class="key">利润率影响（能源+经营杠杆）</span><span class="val ${valClass(r.margin.total)}">${fmtPct(r.margin.total)}</span></div>
        <div class="data-row"><span class="key">存储利润权重</span><span class="val val-neutral">${(r.eps.memoryWeight * 100).toFixed(0)}%</span></div>
        <div class="data-row" style="font-weight:700;border-top:1px solid var(--border);"><span class="key" style="color:var(--text-primary)">EPS修正</span><span class="val ${valClass(r.eps.revision)}" style="font-size:15px">${fmtPct(r.eps.revision)}</span></div>

        <div class="card-header" style="margin-top:16px;">B. 估值倍数修正</div>
        <div class="data-row"><span class="key">地缘政治风险溢价</span><span class="val ${valClass(r.multiple.geopolitical)}">${fmtPct(r.multiple.geopolitical)}</span></div>
        <div class="data-row"><span class="key" style="font-size:10px;color:var(--text-faint);padding-left:12px;">${r.multiple._drivers.geopolitical}</span></div>
        <div class="data-row"><span class="key">HBM叙事</span><span class="val ${valClass(r.multiple.hbmNarrative)}">${fmtPct(r.multiple.hbmNarrative)}</span></div>
        <div class="data-row"><span class="key" style="font-size:10px;color:var(--text-faint);padding-left:12px;">${r.multiple._drivers.hbmNarrative}</span></div>
        <div class="data-row"><span class="key">拥挤度/仓位</span><span class="val ${valClass(r.multiple.crowding)}">${fmtPct(r.multiple.crowding)}</span></div>
        <div class="data-row"><span class="key">行业周期</span><span class="val ${valClass(r.multiple.sectorCycle)}">${fmtPct(r.multiple.sectorCycle)}</span></div>
        <div class="data-row" style="font-weight:700;border-top:1px solid var(--border);"><span class="key" style="color:var(--text-primary)">估值倍数修正</span><span class="val ${valClass(r.multiple.total)}" style="font-size:15px">${fmtPct(r.multiple.total)}</span></div>

        <div class="card-header" style="margin-top:16px;">C. 权益总影响</div>
        <div class="data-row"><span class="key">来自盈利</span><span class="val ${valClass(r.equity.fromEarnings)}">${fmtPct(r.equity.fromEarnings)}</span></div>
        <div class="data-row"><span class="key">来自估值倍数</span><span class="val ${valClass(r.equity.fromMultiple)}">${fmtPct(r.equity.fromMultiple)}</span></div>
        <div class="data-row" style="font-weight:700;border-top:2px solid var(--accent);padding-top:8px;">
          <span class="key" style="color:var(--text-primary);font-size:14px">权益总影响</span>
          <span class="val ${valClass(r.equity.total)}" style="font-size:20px">${fmtPct(r.equity.total)}</span>
        </div>

        <div class="note-box" style="margin-top:10px;">
          ${interpretEquity(r, company.name)}
        </div>
      </div>
    `;
  }).join('');
}

function interpretEquity(r, name) {
  const parts = [];
  const earningsAbs = Math.abs(r.equity.fromEarnings);
  const multipleAbs = Math.abs(r.equity.fromMultiple);

  if (earningsAbs > multipleAbs * 2) {
    parts.push(`<strong>${name}</strong>的影响主要由<strong>基本面盈利修正</strong>驱动（${fmtPct(r.equity.fromEarnings)}），而非估值倍数重估。`);
  } else if (multipleAbs > earningsAbs * 2) {
    parts.push(`<strong>${name}</strong>的影响主要由<strong>估值倍数变动</strong>驱动（${fmtPct(r.equity.fromMultiple)}），而非盈利基本面。`);
  } else {
    parts.push(`<strong>${name}</strong>同时受盈利修正（${fmtPct(r.equity.fromEarnings)}）和估值倍数重估（${fmtPct(r.equity.fromMultiple)}）双重影响。`);
  }

  if (r.multiple.hbmNarrative < -3) {
    parts.push(' HBM叙事受损是估值倍数压缩的重要驱动因素。');
  }
  if (r.multiple.crowding < -1) {
    parts.push(' 仓位拥挤增加了平仓风险。');
  }
  return parts.join('');
}

// ===== DECOMPOSITION CHART =====
function renderDecompChart() {
  const scenario = currentScenario === 'custom' ? window._customScenario : SCENARIOS[currentScenario];
  const results = MODEL.calculate(scenario, COMPANIES, currentCase);

  if (decompChart) { decompChart.destroy(); decompChart = null; }

  const labels = ['SK海力士', '三星'];
  const earningsData = [results.skhynix.equity.fromEarnings, results.samsung.equity.fromEarnings];
  const multipleData = [results.skhynix.equity.fromMultiple, results.samsung.equity.fromMultiple];
  const totalData = [results.skhynix.equity.total, results.samsung.equity.total];

  decompChart = new Chart(document.getElementById('decomp-chart'), {
    type: 'bar',
    data: {
      labels,
      datasets: [
        { label: '盈利修正', data: earningsData, backgroundColor: 'rgba(55,138,221,0.7)', borderRadius: 3, barPercentage: 0.6 },
        { label: '估值倍数修正', data: multipleData, backgroundColor: 'rgba(226,75,74,0.7)', borderRadius: 3, barPercentage: 0.6 },
        { label: '权益总影响', data: totalData, backgroundColor: 'rgba(99,153,34,0.7)', borderRadius: 3, barPercentage: 0.6 },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: 'top', labels: { font: { size: 11 }, usePointStyle: true, pointStyle: 'rectRounded' } },
      },
      scales: {
        x: { grid: { display: false }, ticks: { font: { size: 12 } } },
        y: { grid: { color: 'rgba(0,0,0,0.06)' }, ticks: { callback: v => (v > 0 ? '+' : '') + v.toFixed(0) + '%', font: { size: 11 } } },
      },
    },
  });
}

// ===== SCENARIO COMPARISON TABLE =====
function renderComparisonTable() {
  const scenarioIds = ['base', 'risk', 'severe', 'rebound'];
  const allResults = compareScenarios(scenarioIds, 'mid');

  // Header
  const headerEl = document.getElementById('comp-header');
  headerEl.innerHTML = '<th>指标</th>' + scenarioIds.map(id => `<th style="color:${SCENARIOS[id].color}">${SCENARIOS[id].name}</th>`).join('');

  // Rows
  const rows = [
    { label: 'SK海力士 — 营收修正', key: (r) => fmtPct(r.skhynix.revenue.total), cls: (r) => valClass(r.skhynix.revenue.total) },
    { label: 'SK海力士 — HBM营收影响', key: (r) => fmtPct(r.skhynix.revenue.hbmTotal), cls: (r) => valClass(r.skhynix.revenue.hbmTotal) },
    { label: 'SK海力士 — EPS修正', key: (r) => fmtPct(r.skhynix.eps.revision), cls: (r) => valClass(r.skhynix.eps.revision) },
    { label: 'SK海力士 — 估值倍数修正', key: (r) => fmtPct(r.skhynix.multiple.total), cls: (r) => valClass(r.skhynix.multiple.total) },
    { label: 'SK海力士 — 权益合计', key: (r) => fmtPct(r.skhynix.equity.total), cls: (r) => valClass(r.skhynix.equity.total), bold: true },
    { label: '', key: () => '', cls: () => '' },
    { label: '三星 — 营收修正', key: (r) => fmtPct(r.samsung.revenue.total), cls: (r) => valClass(r.samsung.revenue.total) },
    { label: '三星 — HBM营收影响', key: (r) => fmtPct(r.samsung.revenue.hbmTotal), cls: (r) => valClass(r.samsung.revenue.hbmTotal) },
    { label: '三星 — EPS修正', key: (r) => fmtPct(r.samsung.eps.revision), cls: (r) => valClass(r.samsung.eps.revision) },
    { label: '三星 — 估值倍数修正', key: (r) => fmtPct(r.samsung.multiple.total), cls: (r) => valClass(r.samsung.multiple.total) },
    { label: '三星 — 权益合计', key: (r) => fmtPct(r.samsung.equity.total), cls: (r) => valClass(r.samsung.equity.total), bold: true },
    { label: '', key: () => '', cls: () => '' },
    { label: '相对表现：海力士 vs 三星', key: (r) => fmtPct(r.skhynix.equity.total - r.samsung.equity.total), cls: (r) => valClass(r.skhynix.equity.total - r.samsung.equity.total), bold: true },
  ];

  const tbodyEl = document.getElementById('comp-tbody');
  tbodyEl.innerHTML = rows.map(row => {
    if (!row.label) return '<tr><td colspan="5" style="height:8px;border:none;"></td></tr>';
    return `<tr${row.bold ? ' style="font-weight:700"' : ''}>
      <td>${row.label}</td>
      ${scenarioIds.map(id => `<td class="${row.cls(allResults[id])}">${row.key(allResults[id])}</td>`).join('')}
    </tr>`;
  }).join('');

  // Asymmetry analysis
  renderAsymmetryAnalysis(allResults, scenarioIds);
}

function renderAsymmetryAnalysis(allResults, scenarioIds) {
  const el = document.getElementById('asymmetry-analysis');

  const hynixRange = Math.abs(allResults.severe.skhynix.equity.total - allResults.rebound.skhynix.equity.total);
  const samsungRange = Math.abs(allResults.severe.samsung.equity.total - allResults.rebound.samsung.equity.total);

  const takeaways = [];

  // Which company has wider range?
  if (hynixRange > samsungRange * 1.3) {
    takeaways.push({
      title: 'SK海力士结果分布更宽',
      body: `SK海力士权益波动范围为${hynixRange.toFixed(0)}个百分点（极端悲观至逆向反弹），三星为${samsungRange.toFixed(0)}个百分点。SK海力士是地缘政治结果中更高Beta的标的。`,
    });
  }

  // Where is the asymmetry?
  const hynixUpside = allResults.rebound.skhynix.equity.total;
  const hynixDownside = allResults.severe.skhynix.equity.total;
  const hynixSkew = hynixUpside / Math.abs(hynixDownside);

  if (hynixSkew < 0.5) {
    takeaways.push({
      title: 'SK海力士偏度为负',
      body: `上行空间（${fmtPct(hynixUpside)}）小于下行风险（${fmtPct(hynixDownside)}）。除非对极端悲观情景赋予极低概率，否则风险调整后收益不利。`,
    });
  } else if (hynixSkew > 1.5) {
    takeaways.push({
      title: 'SK海力士偏度为正',
      body: `上行空间（${fmtPct(hynixUpside)}）大于下行风险（${fmtPct(hynixDownside)}）。若极端悲观情景概率较低，风险收益比有利于SK海力士。`,
    });
  }

  // HBM narrative vs macro
  const severeHbmNarr = allResults.severe.skhynix.multiple.hbmNarrative;
  const severeGeo = allResults.severe.skhynix.multiple.geopolitical;
  if (Math.abs(severeHbmNarr) > Math.abs(severeGeo)) {
    takeaways.push({
      title: '极端悲观情景下：HBM叙事损害 > 地缘政治风险溢价',
      body: `HBM叙事对估值倍数的打击（${fmtPct(severeHbmNarr)}）超过地缘政治风险溢价（${fmtPct(severeGeo)}）。更大的风险不是战争本身，而是HBM稀缺性论点的瓦解。`,
    });
  }

  // Samsung as hedge
  const relSpread = allResults.severe.samsung.equity.total - allResults.severe.skhynix.equity.total;
  if (relSpread > 5) {
    takeaways.push({
      title: '极端悲观情景下三星跑赢SK海力士',
      body: `三星在极端悲观情景下的相对超额表现为${fmtPct(relSpread)}。三星的多元化和较低HBM集中度提供了天然对冲。`,
    });
  }

  el.innerHTML = takeaways.length > 0
    ? takeaways.map(t => `<div class="takeaway"><div class="takeaway-title">${t.title}</div><div class="takeaway-body">${t.body}</div></div>`).join('')
    : '<div class="note-box">各情景间差异不足以产生不对称性洞察。</div>';
}

// ===== MONITORING DASHBOARD =====
function renderMonitoringDashboard() {
  const el = document.getElementById('monitoring-content');
  el.innerHTML = MONITORING_INDICATORS.map(cat => {
    const rows = cat.items.map(item => {
      const status = getMonitorStatus(item);
      return `
        <div class="monitor-row">
          <div class="monitor-name">${item.name}</div>
          <div class="monitor-value">${item.currentValue}${typeof item.currentValue === 'number' ? ' ' + item.unit : ''}</div>
          <div class="monitor-note">${item.note.substring(0, 80)}${item.note.length > 80 ? '…' : ''}</div>
          <div><span class="monitor-status badge-${status.color}">${status.label}</span></div>
        </div>
      `;
    }).join('');
    return `<div class="monitor-category">${cat.category}</div>${rows}`;
  }).join('');
}

function getMonitorStatus(item) {
  const v = item.currentValue;
  const t = item.thresholds;
  if (!t) return { label: '—', color: 'neutral' };

  if (Array.isArray(t.green)) {
    // Numeric thresholds
    if (typeof v === 'number') {
      if (t.red && t.red[0] !== null && v >= t.red[0]) return { label: '警报', color: 'red' };
      if (t.red && t.red[1] !== null && v <= t.red[1]) return { label: '警报', color: 'red' };
      if (t.amber && t.amber[0] !== null && t.amber[1] !== null && v >= t.amber[0] && v <= t.amber[1]) return { label: '关注', color: 'amber' };
      return { label: '正常', color: 'green' };
    }
    // String thresholds
    if (t.red && t.red.includes(v)) return { label: '警报', color: 'red' };
    if (t.amber && t.amber.includes(v)) return { label: '关注', color: 'amber' };
    if (t.green && t.green.includes(v)) return { label: '正常', color: 'green' };
  }
  return { label: '—', color: 'neutral' };
}

// ===== TAKEAWAYS =====
function renderTakeaways(scenario, results) {
  document.getElementById('takeaway-scenario-label').textContent = scenario.name;
  document.getElementById('takeaway-scenario-label').className = 'badge badge-neutral';

  const el = document.getElementById('takeaways-content');
  const hx = results.skhynix;
  const ss = results.samsung;

  const items = [];

  // 1. Key transmission mechanism
  const hxHbmPct = Math.abs(hx.revenue.hbmTotal) / (Math.abs(hx.revenue.total) || 1) * 100;
  const mainDriver = hxHbmPct > 50 ? 'HBM特定因素' : '宏观/传统存储';
  items.push({
    title: '关键传导机制',
    body: `在${scenario.name}下，SK海力士营收影响主要由<strong>${mainDriver}</strong>驱动（HBM占营收修正总额的${hxHbmPct.toFixed(0)}%）。${hxHbmPct > 50 ? '出口管制和AI资本开支走势是关键摇摆因素。' : '宏观整体疲软和DRAM定价是主要传导渠道。'}`,
  });

  // 2. Macro vs HBM narrative
  const earningsVsMultiple = Math.abs(hx.equity.fromEarnings) > Math.abs(hx.equity.fromMultiple) ? 'earnings' : 'multiple';
  items.push({
    title: '更重要的是宏观冲击还是HBM叙事？',
    body: `对SK海力士而言，权益影响更多由<strong>${earningsVsMultiple === 'earnings' ? '盈利修正' : '估值倍数修正'}</strong>驱动。盈利修正：${fmtPct(hx.equity.fromEarnings)}，估值倍数修正：${fmtPct(hx.equity.fromMultiple)}。${earningsVsMultiple === 'multiple' ? 'HBM叙事/风险溢价的作用大于基本面恶化。' : '基本面疲弱是主要驱动，而非情绪。'}`,
  });

  // 3. Vulnerability comparison
  const moreVulnerable = hx.equity.total < ss.equity.total ? 'SK海力士' : '三星';
  const spread = Math.abs(hx.equity.total - ss.equity.total);
  items.push({
    title: '哪家公司更脆弱？',
    body: `<strong>${moreVulnerable}</strong>在${scenario.name}下敞口更大（差距：${spread.toFixed(1)}个百分点）。SK海力士总影响：${fmtPct(hx.equity.total)}，三星：${fmtPct(ss.equity.total)}。${moreVulnerable === 'SK海力士' ? '更高的HBM集中度和Nvidia依赖放大了下行风险。' : '三星消费电子敞口超过了其多元化带来的缓冲。'}`,
  });

  // 4. Key indicators to watch
  items.push({
    title: '重点监测指标',
    body: `优先关注指标：(1) 超大规模云厂商AI资本开支指引——最直接的HBM需求信号；(2) Nvidia季度评论——占SK海力士HBM营收>70%；(3) DRAM合约价格——传统存储周期信号；(4) 韩国CDS/韩元——地缘政治风险溢价代理指标；(5) 美国出口管制公告——HBM供应链尾部风险。`,
  });

  el.innerHTML = items.map(t => `<div class="takeaway"><div class="takeaway-title">${t.title}</div><div class="takeaway-body">${t.body}</div></div>`).join('');
}

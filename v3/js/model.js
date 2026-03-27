/**
 * MODEL ENGINE
 * ============
 * Translates scenario assumptions + company exposures into fundamental
 * and equity outcomes.
 *
 * KEY DESIGN CHOICES:
 * 1. Earnings revision and multiple revision are calculated SEPARATELY
 * 2. No composite scores — each transmission path is traceable
 * 3. All coefficients are explicit and labeled
 * 4. Ranges (low/mid/high) are preserved through the calculation
 * 5. No random noise — outputs are deterministic given inputs
 *
 * KNOWN LIMITATIONS:
 * - Coefficients are analyst judgment, not econometric estimates
 * - Cross-effects (e.g., oil price affecting KRW) are simplified
 * - Time dynamics are not modeled (this is a steady-state scenario tool)
 * - Non-linearity is limited to a few threshold effects
 */

const MODEL = {
  /**
   * Calculate company-level fundamental impact from a scenario.
   * Returns structured results for both companies.
   */
  calculate(scenario, companies, caseKey = 'mid') {
    const results = {};
    for (const [compId, company] of Object.entries(companies)) {
      results[compId] = this.calcCompany(scenario, company, compId, caseKey);
    }
    results._scenario = scenario;
    results._caseKey = caseKey;
    return results;
  },

  calcCompany(scenario, company, compId, caseKey) {
    const s = scenario;
    const c = company;
    const v = (obj) => obj[caseKey]; // extract low/mid/high
    const memWeight = MEMORY_PROFIT_WEIGHT[compId];

    // ===== LAYER 2: FUNDAMENTAL TRANSMISSION =====

    // 2a. Revenue impact from conventional memory
    const dramMix = (c.revenueMix.conventionalDRAM?.value || 0) / 100;
    const nandMix = (c.revenueMix.nand?.value || 0) / 100;
    const hbmMix = (c.revenueMix.hbm?.value || 0) / 100;
    const ceMix = (c.exposure.consumerElectronicsExposure?.value || 0) / 100;

    // DRAM revenue impact = DRAM pricing change * DRAM revenue share
    const dramRevenueImpact = v(s.conventional.dramPricing) * dramMix;

    // NAND revenue impact = NAND pricing change * NAND revenue share
    const nandRevenueImpact = v(s.conventional.nandPricing) * nandMix;

    // Consumer electronics demand impact on total revenue
    const ceRevenueImpact = v(s.conventional.consumerElectronics) * ceMix;

    // 2b. HBM-specific revenue impact
    // HBM volume change * HBM revenue share
    const hbmVolumeImpact = v(s.hbm.demandResilience) * hbmMix;
    // HBM ASP change * HBM revenue share
    const hbmAspImpact = v(s.hbm.aspPressure) * hbmMix;
    // Export control impact (already expressed as % of total revenue, just scale by relevance)
    const exportCtrlImpact = v(s.hbm.exportControlImpact) * (c.exposure.chinaHBMExposure.value / 100);

    // Total HBM revenue impact
    const hbmRevenueImpact = hbmVolumeImpact + hbmAspImpact + exportCtrlImpact;

    // 2c. Total revenue revision
    const totalRevenueRevision = dramRevenueImpact + nandRevenueImpact + ceRevenueImpact + hbmRevenueImpact;

    // 2d. Gross margin impact
    // Energy cost directly hits gross margin, weighted by cost sensitivity
    const energyMarginImpact = -v(s.macro.energyCostPressure) * (c.exposure.costSensitivity.value / 10) * 0.3;
    // Rare gas / neon cost hits gross margin (smaller effect, but can spike)
    const rareGasMarginImpact = -v(s.macro.rareGasStress) * 0.01 * (c.exposure.costSensitivity.value / 10);
    // Revenue decline also pressures margin through operating leverage
    const leverageMarginImpact = totalRevenueRevision * 0.3; // rough operating leverage

    const totalMarginImpact = energyMarginImpact + rareGasMarginImpact + leverageMarginImpact;

    // 2e. EPS revision
    // Revenue change + margin change, weighted by memory's contribution to total profit
    const epsRevision = (totalRevenueRevision + totalMarginImpact) * memWeight;

    // ===== LAYER 4: EQUITY OUTCOME =====

    // 4a. Multiple revision (separate from earnings)
    // Multiple is driven by narrative, positioning, and risk premium — NOT earnings directly
    const multipleRevision = this.calcMultipleRevision(scenario, company, compId, caseKey);

    // 4b. Total equity impact = EPS revision + multiple revision
    // This is the key decomposition: why is the stock moving?
    const equityImpact = epsRevision + multipleRevision.total;

    return {
      // Revenue decomposition
      revenue: {
        dramImpact: round(dramRevenueImpact),
        nandImpact: round(nandRevenueImpact),
        ceImpact: round(ceRevenueImpact),
        hbmVolume: round(hbmVolumeImpact),
        hbmAsp: round(hbmAspImpact),
        exportControl: round(exportCtrlImpact),
        hbmTotal: round(hbmRevenueImpact),
        total: round(totalRevenueRevision),
      },
      // Margin decomposition
      margin: {
        energyCost: round(energyMarginImpact),
        rareGas: round(rareGasMarginImpact),
        operatingLeverage: round(leverageMarginImpact),
        total: round(totalMarginImpact),
      },
      // EPS revision
      eps: {
        revision: round(epsRevision),
        memoryWeight: memWeight,
      },
      // Multiple revision (separate!)
      multiple: multipleRevision,
      // Total equity
      equity: {
        fromEarnings: round(epsRevision),
        fromMultiple: round(multipleRevision.total),
        total: round(equityImpact),
      },
    };
  },

  /**
   * Calculate valuation multiple revision.
   * This is INTENTIONALLY separated from earnings.
   *
   * Multiple changes are driven by:
   * 1. Korea/geopolitical risk premium
   * 2. HBM narrative strength (scarcity premium)
   * 3. Market positioning / crowding
   * 4. Sector re-rating
   *
   * These are subjective — the model makes this explicit.
   */
  calcMultipleRevision(scenario, company, compId, caseKey) {
    const s = scenario;
    const c = company;
    const v = (obj) => obj[caseKey];

    // 1. Geopolitical risk premium on Korean equities
    // Higher conflict scope + Hormuz disruption = higher Korea discount
    const geoScores = { localized: 0, regional: -3, broad: -8 };
    const hormuzScores = { none: 0, partial: -2, severe: -5 };
    const geoPremium = (geoScores[s.events.conflictScope] || 0) +
                       (hormuzScores[s.events.hormuzDisruption] || 0);
    // Scale by geographic concentration
    const geoMultipleImpact = geoPremium * (c.exposure.geographicRisk.value / 10);

    // 2. HBM narrative premium / damage
    // If HBM demand is strong + scarce, SK Hynix gets premium multiple
    // If HBM weakens, the narrative breaks and multiple compresses disproportionately
    const hbmDemand = v(s.hbm.demandResilience);
    const hbmAsp = v(s.hbm.aspPressure);
    const hbmMix = (c.revenueMix.hbm?.value || 0) / 100;

    // HBM narrative score: positive = narrative intact, negative = narrative damaged
    const hbmNarrativeScore = (hbmDemand + hbmAsp) / 2;
    // Multiple impact scales with how much the market prices the HBM story into the stock
    const hbmMultipleImpact = hbmNarrativeScore * hbmMix * 0.8;

    // 3. Crowding / positioning risk
    // SK Hynix is a heavily owned AI/HBM play; if narrative breaks, unwind is larger
    const crowdingRisk = compId === 'skhynix' ? -2 : -0.5;
    // Only applies when HBM narrative is damaged
    const crowdingImpact = hbmNarrativeScore < -3 ? crowdingRisk : 0;

    // 4. Sector re-rating (memory cycle perception)
    const dramPrice = v(s.conventional.dramPricing);
    const sectorRerating = dramPrice * 0.15; // DRAM price is a rough proxy for cycle sentiment

    const total = geoMultipleImpact + hbmMultipleImpact + crowdingImpact + sectorRerating;

    return {
      geopolitical: round(geoMultipleImpact),
      hbmNarrative: round(hbmMultipleImpact),
      crowding: round(crowdingImpact),
      sectorCycle: round(sectorRerating),
      total: round(total),
      // Explanatory labels
      _drivers: {
        geopolitical: `韩国风险溢价（冲突：${s.events.conflictScope}，霍尔木兹：${s.events.hormuzDisruption}）`,
        hbmNarrative: `HBM稀缺性叙事${hbmNarrativeScore > 2 ? '完好' : hbmNarrativeScore > -3 ? '趋弱' : '崩塌'}`,
        crowding: crowdingImpact !== 0 ? '拥挤AI交易的持仓平仓风险' : '不显著',
        sectorCycle: `存储周期情绪（DRAM定价：${dramPrice > 0 ? '+' : ''}${dramPrice}%）`,
      },
    };
  },
};

function round(v, d = 1) {
  const m = Math.pow(10, d);
  return Math.round(v * m) / m;
}

/**
 * SCENARIO COMPARISON
 * Generate side-by-side results for multiple scenarios
 */
function compareScenarios(scenarioIds, caseKey = 'mid') {
  const results = {};
  for (const id of scenarioIds) {
    const scenario = id === 'custom' ? window._customScenario : SCENARIOS[id];
    if (scenario) {
      results[id] = MODEL.calculate(scenario, COMPANIES, caseKey);
    }
  }
  return results;
}

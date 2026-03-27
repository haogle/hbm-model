/**
 * SCENARIO DEFINITIONS
 * ====================
 * Each scenario is a named set of assumptions about geopolitical events
 * and their first-order consequences. These are NOT model outputs —
 * they are user-selected inputs that drive the model.
 *
 * Philosophy: scenarios should represent coherent "stories" about how
 * the world might evolve, not arbitrary slider positions.
 */

const SCENARIOS = {
  base: {
    id: 'base',
    name: '基准情景',
    subtitle: '紧张局势可控，无重大升级',
    description: '冲突仍停留在口头层面或局限于代理行动。霍尔木兹海峡无中断。出口管制维持现有水平。AI资本开支周期完好。HBM仍处于供给受限状态。',
    color: '#4a7c59',
    events: {
      conflictScope: 'localized',       // localized | regional | broad
      hormuzDisruption: 'none',          // none | partial | severe
      exportControls: 'stable',          // stable | tighter | severe
      aiCapex: 'intact',                 // intact | delayed | reduced
      hbmMarket: 'scarce',              // scarce | normalizing | surplus
    },
    // Intermediate macro variables (directional, with ranges)
    macro: {
      oilPriceChange: { low: 0, mid: 5, high: 15, unit: '%', label: '布伦特原油变动' },
      krwDepreciation: { low: 0, mid: 2, high: 5, unit: '%', label: '韩元贬值' },
      recessionProb: { low: 0.10, mid: 0.15, high: 0.20, unit: 'prob', label: '全球衰退概率' },
      energyCostPressure: { low: 0, mid: 1, high: 3, unit: '%', label: '晶圆厂能源成本上升' },
      rareGasStress: { low: 0, mid: 5, high: 10, unit: '%', label: '氖气/氪气价格上涨' },
      supplyChainFriction: { low: 0, mid: 1, high: 2, unit: 'score_0_10', label: '供应链摩擦 (0-10)' },
    },
    // HBM-specific transmission
    hbm: {
      demandResilience: { low: 0, mid: 3, high: 5, unit: '%', label: 'HBM需求变动（出货量）' },
      aspPressure: { low: -2, mid: 0, high: 2, unit: '%', label: 'HBM ASP变动' },
      cowosBottleneck: { low: 0, mid: 0, high: 1, unit: 'score_0_10', label: 'CoWoS瓶颈严重程度 (0-10)' },
      exportControlImpact: { low: 0, mid: 0, high: -2, unit: '%', label: '出口管制营收影响' },
    },
    // Conventional memory
    conventional: {
      dramPricing: { low: -3, mid: 0, high: 3, unit: '%', label: 'DRAM合约价格变动' },
      nandPricing: { low: -5, mid: -2, high: 2, unit: '%', label: 'NAND合约价格变动' },
      consumerElectronics: { low: -3, mid: -1, high: 1, unit: '%', label: '消费电子需求' },
    },
  },

  risk: {
    id: 'risk',
    name: '风险情景',
    subtitle: '区域升级，部分中断',
    description: '冲突区域性扩大。霍尔木兹海峡部分中断（保险成本飙升，部分航线改道）。HBM相关技术出口管制收紧。超大规模云厂商资本开支指引趋弱。HBM稀缺溢价收窄。',
    color: '#b8860b',
    events: {
      conflictScope: 'regional',
      hormuzDisruption: 'partial',
      exportControls: 'tighter',
      aiCapex: 'delayed',
      hbmMarket: 'normalizing',
    },
    macro: {
      oilPriceChange: { low: 15, mid: 30, high: 50, unit: '%', label: '布伦特原油变动' },
      krwDepreciation: { low: 5, mid: 8, high: 12, unit: '%', label: '韩元贬值' },
      recessionProb: { low: 0.25, mid: 0.35, high: 0.50, unit: 'prob', label: '全球衰退概率' },
      energyCostPressure: { low: 3, mid: 6, high: 10, unit: '%', label: '晶圆厂能源成本上升' },
      rareGasStress: { low: 30, mid: 80, high: 150, unit: '%', label: '氖气/氪气价格上涨' },
      supplyChainFriction: { low: 3, mid: 5, high: 7, unit: 'score_0_10', label: '供应链摩擦 (0-10)' },
    },
    hbm: {
      demandResilience: { low: -5, mid: 0, high: 3, unit: '%', label: 'HBM需求变动（出货量）' },
      aspPressure: { low: -8, mid: -3, high: 0, unit: '%', label: 'HBM ASP变动' },
      cowosBottleneck: { low: 2, mid: 4, high: 6, unit: 'score_0_10', label: 'CoWoS瓶颈严重程度 (0-10)' },
      exportControlImpact: { low: -5, mid: -10, high: -15, unit: '%', label: '出口管制营收影响' },
    },
    conventional: {
      dramPricing: { low: -15, mid: -10, high: -5, unit: '%', label: 'DRAM合约价格变动' },
      nandPricing: { low: -20, mid: -12, high: -5, unit: '%', label: 'NAND合约价格变动' },
      consumerElectronics: { low: -12, mid: -8, high: -3, unit: '%', label: '消费电子需求' },
    },
  },

  severe: {
    id: 'severe',
    name: '极端悲观情景',
    subtitle: '全面升级，霍尔木兹关闭，HBM叙事崩塌',
    description: '全面区域冲突。霍尔木兹海峡严重中断。针对HBM供应链的激进出口管制。超大规模云厂商大幅削减AI资本开支。HBM丧失稀缺溢价。衰退概率>50%。',
    color: '#a32d2d',
    events: {
      conflictScope: 'broad',
      hormuzDisruption: 'severe',
      exportControls: 'severe',
      aiCapex: 'reduced',
      hbmMarket: 'surplus',
    },
    macro: {
      oilPriceChange: { low: 50, mid: 80, high: 120, unit: '%', label: '布伦特原油变动' },
      krwDepreciation: { low: 12, mid: 18, high: 25, unit: '%', label: '韩元贬值' },
      recessionProb: { low: 0.50, mid: 0.65, high: 0.80, unit: 'prob', label: '全球衰退概率' },
      energyCostPressure: { low: 10, mid: 18, high: 30, unit: '%', label: '晶圆厂能源成本上升' },
      rareGasStress: { low: 150, mid: 300, high: 500, unit: '%', label: '氖气/氪气价格上涨' },
      supplyChainFriction: { low: 6, mid: 8, high: 10, unit: 'score_0_10', label: '供应链摩擦 (0-10)' },
    },
    hbm: {
      demandResilience: { low: -20, mid: -12, high: -5, unit: '%', label: 'HBM需求变动（出货量）' },
      aspPressure: { low: -20, mid: -12, high: -5, unit: '%', label: 'HBM ASP变动' },
      cowosBottleneck: { low: 5, mid: 7, high: 9, unit: 'score_0_10', label: 'CoWoS瓶颈严重程度 (0-10)' },
      exportControlImpact: { low: -15, mid: -25, high: -35, unit: '%', label: '出口管制营收影响' },
    },
    conventional: {
      dramPricing: { low: -30, mid: -22, high: -15, unit: '%', label: 'DRAM合约价格变动' },
      nandPricing: { low: -35, mid: -25, high: -15, unit: '%', label: 'NAND合约价格变动' },
      consumerElectronics: { low: -25, mid: -18, high: -10, unit: '%', label: '消费电子需求' },
    },
  },

  rebound: {
    id: 'rebound',
    name: '逆向反弹情景',
    subtitle: '局势缓和 + AI周期加速',
    description: '冲突迅速缓和。超大规模云厂商提前布局AI资本开支，HBM需求加速。存储周期见底。韩元回升。出口管制未进一步收紧。市场重新定价HBM稀缺性。',
    color: '#2d6b1a',
    events: {
      conflictScope: 'localized',
      hormuzDisruption: 'none',
      exportControls: 'stable',
      aiCapex: 'intact',
      hbmMarket: 'scarce',
    },
    macro: {
      oilPriceChange: { low: -5, mid: 0, high: 5, unit: '%', label: '布伦特原油变动' },
      krwDepreciation: { low: -3, mid: -1, high: 1, unit: '%', label: '韩元贬值' },
      recessionProb: { low: 0.05, mid: 0.10, high: 0.15, unit: 'prob', label: '全球衰退概率' },
      energyCostPressure: { low: -1, mid: 0, high: 1, unit: '%', label: '晶圆厂能源成本上升' },
      rareGasStress: { low: -5, mid: 0, high: 5, unit: '%', label: '氖气/氪气价格上涨' },
      supplyChainFriction: { low: 0, mid: 1, high: 2, unit: 'score_0_10', label: '供应链摩擦 (0-10)' },
    },
    hbm: {
      demandResilience: { low: 5, mid: 10, high: 18, unit: '%', label: 'HBM需求变动（出货量）' },
      aspPressure: { low: 2, mid: 8, high: 15, unit: '%', label: 'HBM ASP变动' },
      cowosBottleneck: { low: 0, mid: 1, high: 3, unit: 'score_0_10', label: 'CoWoS瓶颈严重程度 (0-10)' },
      exportControlImpact: { low: 0, mid: 0, high: -2, unit: '%', label: '出口管制营收影响' },
    },
    conventional: {
      dramPricing: { low: 3, mid: 8, high: 15, unit: '%', label: 'DRAM合约价格变动' },
      nandPricing: { low: 2, mid: 5, high: 12, unit: '%', label: 'NAND合约价格变动' },
      consumerElectronics: { low: 0, mid: 3, high: 8, unit: '%', label: '消费电子需求' },
    },
  },
};

/**
 * Custom scenario template — user can modify all values.
 * Initialized as a copy of the risk case.
 */
function createCustomScenario() {
  const custom = JSON.parse(JSON.stringify(SCENARIOS.risk));
  custom.id = 'custom';
  custom.name = '自定义情景';
  custom.subtitle = '用户自定义假设';
  custom.description = '所有参数可编辑。以风险情景为默认值，根据您的观点进行调整。';
  custom.color = '#555';
  return custom;
}

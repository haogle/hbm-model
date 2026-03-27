/**
 * COMPANY EXPOSURE ASSUMPTIONS
 * ============================
 * These are the structural characteristics of each company that determine
 * how macro/HBM shocks transmit to fundamentals.
 *
 * All values are explicitly stated, auditable, and editable.
 * Sources: sell-side consensus, company disclosures, industry estimates.
 * As of: Q1 2025 estimates (placeholder — update with actual data).
 *
 * IMPORTANT: These are assumptions, not facts. The model makes this visible.
 */

const COMPANIES = {
  skhynix: {
    id: 'skhynix',
    name: 'SK海力士',
    ticker: '000660.KS',
    color: '#378add',

    // Revenue mix (should sum to ~100%)
    revenueMix: {
      hbm: { value: 40, label: 'HBM', note: 'HBM3E/HBM4 — 主要通过Nvidia' },
      conventionalDRAM: { value: 40, label: '传统DRAM', note: 'DDR5, LPDDR5 — PC、移动、服务器' },
      nand: { value: 18, label: 'NAND', note: '企业级SSD、消费级NAND（经Solidigm传承）' },
      other: { value: 2, label: '其他', note: '代工服务等' },
    },

    // Structural exposure factors
    exposure: {
      nvidiaConcentration: {
        value: 70, unit: '%',
        label: 'Nvidia占HBM营收比重',
        note: '估计HBM营收>70%来自Nvidia。单一客户风险高。',
        risk: 'high',
      },
      chinaHBMExposure: {
        value: 15, unit: '%',
        label: '中国相关HBM营收',
        note: '通过Nvidia转出口风险和无锡封装的直接+间接中国敞口。',
        risk: 'high',
      },
      consumerElectronicsExposure: {
        value: 25, unit: '%',
        label: '消费电子营收',
        note: '移动端LPDDR、PC端DDR5。周期性敞口。',
        risk: 'medium',
      },
      geographicRisk: {
        value: 7, unit: 'score_0_10',
        label: '韩国地理集中度',
        note: '大部分晶圆厂位于韩国。无锡封装厂面临出口管制压力。',
        risk: 'high',
      },
      businessDiversification: {
        value: 2, unit: 'score_0_10',
        label: '业务多元化',
        note: '纯存储厂商。无逻辑芯片、显示或代工缓冲。HBM是唯一增长主线。',
        risk: 'high',
      },
      costSensitivity: {
        value: 6, unit: 'score_0_10',
        label: '能源/原材料成本敏感度',
        note: '晶圆厂能耗强度高。EUV光刻依赖氖气。',
        risk: 'medium',
      },
    },

    // Baseline financials (for EPS revision calculation)
    // Source: consensus estimates, placeholder
    baseline: {
      revenue: 65.0,  // USD bn (annualized, approximate)
      grossMargin: 52, // %
      operatingMargin: 38, // %
      eps: 190000,    // KRW, consensus FY estimate
      currentPE: 8.5,  // forward P/E
      note: '2025年初一致预期。用作修正计算的起始点。',
    },
  },

  samsung: {
    id: 'samsung',
    name: '三星电子',
    ticker: '005930.KS',
    color: '#639922',

    revenueMix: {
      hbm: { value: 8, label: 'HBM', note: 'HBM3E认证进度落后，在HBM4上追赶中。' },
      conventionalDRAM: { value: 28, label: '传统DRAM', note: '按出货量计最大DRAM厂商。' },
      nand: { value: 20, label: 'NAND', note: '企业级 + 消费级NAND。' },
      semiconductor: { value: 14, label: '代工 + 逻辑芯片', note: '代工服务、Exynos、图像传感器。' },
      display: { value: 14, label: '显示 (SDC)', note: '移动端及电视OLED面板。' },
      mobileDevices: { value: 12, label: '移动设备 (MX)', note: 'Galaxy智能手机、平板电脑。' },
      other: { value: 4, label: '其他', note: 'Harman、家电等。' },
    },

    exposure: {
      nvidiaConcentration: {
        value: 25, unit: '%',
        label: 'Nvidia占HBM营收比重',
        note: '因HBM3E认证较晚，低于SK海力士。客户基础更分散。',
        risk: 'medium',
      },
      chinaHBMExposure: {
        value: 10, unit: '%',
        label: '中国相关HBM营收',
        note: 'HBM规模较小，降低了中国出口管制敞口。',
        risk: 'medium',
      },
      consumerElectronicsExposure: {
        value: 35, unit: '%',
        label: '消费电子营收',
        note: '移动设备（MX）、显示面板、消费级NAND。周期性敞口显著。',
        risk: 'medium',
      },
      geographicRisk: {
        value: 5, unit: 'score_0_10',
        label: '地理多元化',
        note: '晶圆厂分布于韩国、美国（奥斯汀）、越南（组装）。比SK海力士更分散。',
        risk: 'medium',
      },
      businessDiversification: {
        value: 8, unit: 'score_0_10',
        label: '业务多元化',
        note: '存储 + 代工 + 显示 + 移动设备。多重缓冲抵御HBM特定冲击。',
        risk: 'low',
      },
      costSensitivity: {
        value: 5, unit: 'score_0_10',
        label: '能源/原材料成本敏感度',
        note: '多元化供应链部分缓解。越南组装降低韩国集中度。',
        risk: 'medium',
      },
    },

    baseline: {
      revenue: 240.0, // USD bn (full Samsung Electronics)
      grossMargin: 38, // % (blended across divisions)
      operatingMargin: 18, // %
      eps: 5500,    // KRW, consensus FY estimate
      currentPE: 12.0,
      note: '2025年初一致预期。三星为综合集团——存储约占营业利润的55%。',
    },
  },
};

/**
 * MEMORY SEGMENT PROFIT CONTRIBUTION
 * Used to weight how much memory-specific shocks affect total company earnings.
 */
const MEMORY_PROFIT_WEIGHT = {
  skhynix: 0.95,  // ~95% of OP from memory
  samsung: 0.55,  // ~55% of OP from memory (rest: foundry, display, MX)
};

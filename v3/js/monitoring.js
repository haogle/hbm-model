/**
 * MONITORING DASHBOARD DATA
 * =========================
 * Observable real-world indicators that map to model assumptions.
 *
 * These are structured so an analyst can manually update values
 * and see how the model's scenario assumptions compare to reality.
 *
 * In a production version, these would connect to data feeds.
 * For now, they serve as a structured checklist of what to watch.
 */

const MONITORING_INDICATORS = [
  {
    category: '能源与大宗商品',
    items: [
      {
        id: 'brent',
        name: '布伦特原油',
        unit: '美元/桶',
        currentValue: 72,
        lastUpdated: '2025-03-15',
        source: 'Bloomberg',
        modelLink: 'macro.oilPriceChange',
        thresholds: { green: [60, 85], amber: [85, 100], red: [100, null] },
        note: '韩国晶圆厂主要能源成本驱动因素。霍尔木兹中断将推升30-80%。',
      },
      {
        id: 'lng_asia',
        name: '亚洲LNG现货 (JKM)',
        unit: '美元/百万英热',
        currentValue: 12.5,
        lastUpdated: '2025-03-15',
        source: 'Platts',
        modelLink: 'macro.energyCostPressure',
        thresholds: { green: [8, 15], amber: [15, 25], red: [25, null] },
        note: '韩国约15%的LNG进口来自中东。直接驱动晶圆厂电力成本。',
      },
      {
        id: 'neon',
        name: '氖气价格指数',
        unit: '指数 (100=正常)',
        currentValue: 105,
        lastUpdated: '2025-03-01',
        source: '行业估计',
        modelLink: 'macro.rareGasStress',
        thresholds: { green: [80, 130], amber: [130, 250], red: [250, null] },
        note: 'EUV光刻关键材料。乌克兰冲突期间飙涨10倍。中东局势恶化将再次飙升。',
      },
    ],
  },
  {
    category: '汇率与风险溢价',
    items: [
      {
        id: 'usdkrw',
        name: '美元/韩元',
        unit: '韩元',
        currentValue: 1350,
        lastUpdated: '2025-03-15',
        source: 'Bloomberg',
        modelLink: 'macro.krwDepreciation',
        thresholds: { green: [1250, 1380], amber: [1380, 1450], red: [1450, null] },
        note: '避险/油价冲击下韩元走弱。以韩元计部分对冲盈利，但信号资本外流。',
      },
      {
        id: 'korea_cds',
        name: '韩国5年期CDS',
        unit: 'bps',
        currentValue: 28,
        lastUpdated: '2025-03-15',
        source: 'Bloomberg',
        modelLink: 'macro（风险溢价代理指标）',
        thresholds: { green: [15, 40], amber: [40, 80], red: [80, null] },
        note: '韩国主权风险溢价代理指标。地缘升级时飙升。',
      },
    ],
  },
  {
    category: 'AI / HBM 需求',
    items: [
      {
        id: 'hyperscaler_capex',
        name: '超大规模云厂商AI资本开支指引',
        unit: '方向',
        currentValue: '增长',
        lastUpdated: '2025-Q1财报',
        source: '公司公告',
        modelLink: 'hbm.demandResilience',
        thresholds: { green: ['增长'], amber: ['持平', '信号不一'], red: ['下降', '削减'] },
        note: 'HBM需求最重要的前瞻指标。关注MSFT、GOOG、META、AMZN季度指引。',
      },
      {
        id: 'nvidia_guidance',
        name: 'Nvidia数据中心营收指引',
        unit: '方向',
        currentValue: '强劲',
        lastUpdated: '2025-Q1',
        source: 'Nvidia财报',
        modelLink: 'hbm.demandResilience + company.nvidiaConcentration',
        thresholds: { green: ['强劲', '超预期上调'], amber: ['符合预期', '稳定'], red: ['不及预期', '下调指引'] },
        note: 'Nvidia占SK海力士HBM营收>70%。其指引是最直接的信号。',
      },
      {
        id: 'hbm_pricing',
        name: 'HBM3E合约定价',
        unit: '方向',
        currentValue: '稳中有升',
        lastUpdated: '2025-Q1',
        source: '产业链调研',
        modelLink: 'hbm.aspPressure',
        thresholds: { green: ['上涨', '稳中有升'], amber: ['持平', '趋软'], red: ['下跌', '大幅砍价'] },
        note: 'HBM相对传统DRAM的ASP溢价是盈利核心驱动。关注正常化信号。',
      },
      {
        id: 'cowos_capacity',
        name: 'TSMC CoWoS产能扩张',
        unit: '方向',
        currentValue: '扩张中',
        lastUpdated: '2025-Q1',
        source: 'TSMC财报、产业链',
        modelLink: 'hbm.cowosBottleneck',
        thresholds: { green: ['扩张中', '按计划推进'], amber: ['延迟', '受限'], red: ['严重瓶颈'] },
        note: 'HBM与CoWoS先进封装紧密耦合。产能瓶颈可限制HBM部署。',
      },
    ],
  },
  {
    category: '存储市场',
    items: [
      {
        id: 'dram_contract',
        name: 'DRAM合约价格 (DDR5 8Gb)',
        unit: '美元/颗',
        currentValue: 2.45,
        lastUpdated: '2025-03',
        source: 'DRAMeXchange',
        modelLink: 'conventional.dramPricing',
        thresholds: { green: [2.2, null], amber: [1.8, 2.2], red: [null, 1.8] },
        note: '传统DRAM定价驱动SK海力士约40%营收及三星半导体约28%营收。',
      },
      {
        id: 'nand_contract',
        name: 'NAND合约价格 (TLC 512Gb)',
        unit: '美元/颗',
        currentValue: 4.80,
        lastUpdated: '2025-03',
        source: 'DRAMeXchange',
        modelLink: 'conventional.nandPricing',
        thresholds: { green: [4.5, null], amber: [3.5, 4.5], red: [null, 3.5] },
        note: 'NAND消费端敞口更大。衰退对NAND冲击大于DRAM。',
      },
    ],
  },
  {
    category: '地缘政治',
    items: [
      {
        id: 'export_controls',
        name: '美国出口管制状态',
        unit: '状态',
        currentValue: '稳定',
        lastUpdated: '2025-03',
        source: 'BIS、新闻',
        modelLink: 'events.exportControls + hbm.exportControlImpact',
        thresholds: { green: ['稳定', '无变化'], amber: ['审查中', '收紧信号'], red: ['新增限制', '针对HBM'] },
        note: '针对HBM的出口管制将直接冲击SK海力士无锡运营及对华出货。',
      },
      {
        id: 'hormuz_status',
        name: '霍尔木兹海峡状态',
        unit: '状态',
        currentValue: '通畅',
        lastUpdated: '2025-03',
        source: '海事情报',
        modelLink: 'events.hormuzDisruption',
        thresholds: { green: ['通畅', '正常'], amber: ['风险升高', '保险飙升'], red: ['部分关闭', '封锁'] },
        note: '全球约20%石油、约25%LNG经霍尔木兹海峡运输。关闭将造成即时宏观冲击。',
      },
      {
        id: 'sell_side_revisions',
        name: '卖方EPS修正（SK海力士）',
        unit: '方向',
        currentValue: '稳定',
        lastUpdated: '2025-03',
        source: 'Bloomberg一致预期',
        modelLink: '模型输出验证',
        thresholds: { green: ['上调', '稳定'], amber: ['分化', '趋平'], red: ['下调', '大幅下调'] },
        note: '将模型EPS修正输出与卖方实际一致预期变动进行对比。',
      },
    ],
  },
];

# Geopolitical Conflict × HBM: Scenario Analysis Tool (v3)

## What This Is

An institutional-grade scenario analysis tool that maps geopolitical conflict scenarios (US-Iran focus) to equity outcomes for SK Hynix and Samsung Electronics, with emphasis on HBM (High Bandwidth Memory) exposure.

**This is NOT a prediction tool.** It is a structured framework for asking "what if" questions and understanding transmission mechanisms.

## How to Run

```bash
# Option A: Open directly
open v3/index.html

# Option B: Local server (avoids CORS issues if you add data fetching later)
cd v3 && python3 -m http.server 8080
# Then visit http://localhost:8080
```

No build step. No dependencies beyond Chart.js (loaded via CDN).

---

## What Changed from v2

### Conceptual Fixes

| Problem in v2 | Fix in v3 |
|---|---|
| Single composite score (`sv = i + h*3 + hx*2 + hc*20`) compressed all risks into one number | Replaced with **explicit scenario branches** — each scenario is a coherent set of event assumptions |
| Mixed earnings impact with stock price impact in a single formula | **Separated earnings revision from valuation multiple revision** — the model shows WHY a stock moves |
| Double-counted recession through demand, capex, and HBM channels simultaneously | Each transmission chain is **independently weighted** and summed once at the company level |
| Arbitrary nonlinear penalties (e.g., `hbmFail ? -14 : 0`) | Multiple revision drivers are **individually explained** (geopolitical premium, HBM narrative, crowding, cycle) |
| Random noise in price paths (`Math.random()`) pretending to be quantitative | **No random elements.** All outputs are deterministic given inputs |
| Coefficients buried in rendering code | All assumptions in **separate, documented config files** |
| No way to see what drives the result | Full **decomposition** at every layer: revenue sources, margin drivers, multiple components |

### Structural Improvements

- **4-layer architecture**: Events → Transmission → Company Exposure → Equity Outcome
- **Scenario comparison mode**: Side-by-side table across all scenarios
- **Monitoring dashboard**: Real-world indicators mapped to model assumptions
- **Asymmetry analysis**: Automated identification of skew and relative value
- **Investment implications**: Scenario-specific takeaways with explicit reasoning

---

## Model Philosophy

1. **Scenario-driven, not score-driven.** You choose a coherent scenario, not slider positions.
2. **Explicit about assumptions.** Every number is visible, labeled, and editable.
3. **Reproducible.** Same inputs → same outputs. No randomness.
4. **Modular.** Scenarios, companies, model logic, and UI are separate files.
5. **Auditable.** You can trace any output back to specific assumptions.
6. **Honest about subjectivity.** The model labels what is input, intermediate, output, and inference.

---

## Architecture

```
v3/
├── index.html          # Main application shell
├── css/
│   └── style.css       # All styling (institutional research aesthetic)
├── js/
│   ├── scenarios.js    # Scenario definitions (event trees + macro ranges)
│   ├── companies.js    # Company exposure assumptions (revenue mix, risk factors)
│   ├── model.js        # Model engine (transmission + equity calculation)
│   ├── monitoring.js   # Observable indicator definitions
│   └── app.js          # UI controller (rendering, no business logic)
└── README.md           # This file
```

### Data Flow

```
scenarios.js (USER INPUT)
    ↓
model.js: Layer 2 — Fundamental Transmission
    ├── macro variables → revenue impact
    ├── HBM drivers → HBM revenue impact
    ├── conventional memory → DRAM/NAND impact
    └── cost drivers → margin impact
    ↓
companies.js (STRUCTURAL ASSUMPTIONS)
    ├── revenue mix weights
    ├── exposure factors
    └── memory profit contribution
    ↓
model.js: Layer 4 — Equity Outcome
    ├── A. EPS revision (from fundamentals)
    └── B. Multiple revision (from narrative/risk/positioning)
    ↓
app.js → UI rendering
```

---

## Scenario Structure

Each scenario defines:

1. **Events** — discrete states (localized/regional/broad, none/partial/severe, etc.)
2. **Macro ranges** — low/mid/high estimates for oil, KRW, recession, energy, rare gas
3. **HBM ranges** — demand, ASP, CoWoS, export controls
4. **Conventional memory ranges** — DRAM pricing, NAND pricing, consumer electronics

The user selects a scenario AND a case (low/mid/high) within that scenario.

---

## Key Model Logic

### Revenue Revision
```
Total = (DRAM pricing × DRAM mix) + (NAND pricing × NAND mix)
      + (CE demand × CE exposure) + (HBM volume × HBM mix)
      + (HBM ASP × HBM mix) + (Export ctrl × China exposure)
```

### Margin Impact
```
Total = -(Energy cost × cost sensitivity × 0.3)
      - (Rare gas stress × 0.01 × cost sensitivity)
      + (Revenue revision × 0.3)  [operating leverage]
```

### EPS Revision
```
EPS = (Revenue revision + Margin impact) × Memory profit weight
```

### Multiple Revision (SEPARATE from earnings)
```
Total = Geopolitical premium (conflict scope + Hormuz × geo concentration)
      + HBM narrative (demand/ASP avg × HBM mix × 0.8)
      + Crowding risk (if HBM narrative < -3, apply unwind penalty)
      + Sector cycle (DRAM pricing × 0.15)
```

### Total Equity Impact
```
Equity = EPS Revision + Multiple Revision
```

This decomposition is the core improvement over v2: you can see whether a stock drops because fundamentals weaken, because the narrative breaks, or both.

---

## What Is Still Subjective

| Element | Nature | Notes |
|---|---|---|
| Scenario ranges (low/mid/high) | Analyst judgment | Based on historical analogies and industry knowledge |
| Transmission coefficients (0.3, 0.8, etc.) | Calibration estimates | Not econometrically derived |
| Revenue mix percentages | Consensus approximations | Samsung's conglomerate structure makes this imprecise |
| Multiple revision factors | Qualitative judgment | Narrative/positioning effects are inherently subjective |
| Crowding penalty (-2 for SK Hynix) | Analyst estimate | Based on positioning surveys and flow data |
| Memory profit weight (95% SKH, 55% Samsung) | Approximate | Varies with cycle |

---

## Known Limitations

1. **No time dynamics** — steady-state analysis only; does not model speed of transmission
2. **Simplified cross-effects** — oil→KRW→capex→demand feedback loops are linearized
3. **No second-order effects** — e.g., if Samsung gains HBM share because SK Hynix is disrupted
4. **Samsung conglomerate problem** — segment-level analysis is approximate
5. **No probability weighting** — scenarios are not weighted by likelihood
6. **No liquidity/flow modeling** — crowding is a simple penalty, not a dynamic model
7. **Static company assumptions** — revenue mix and exposure factors are fixed per run
8. **Monitoring data is manual** — no live data feeds connected

---

## Next Improvements

1. Add probability-weighted expected outcomes across scenarios
2. Connect monitoring dashboard to live data (Bloomberg API, etc.)
3. Add custom scenario editor (allow editing all intermediate values)
4. Add historical backtesting against 2022 Ukraine analog
5. Add sensitivity tables (tornado charts) for key assumptions
6. Add time-series dynamics (shock → recovery path modeling)
7. Add consensus comparison (model EPS revision vs sell-side consensus)

<div align="center">

# Retail Stock Planner

**A browser-based inventory planning toolkit for stock reorders, ABC analysis, and slow-moving SKU review.**

![License](https://img.shields.io/badge/License-Apache--2.0-34d399?style=for-the-badge)
![Runtime](https://img.shields.io/badge/Runtime-Browser-111827?style=for-the-badge)
![Data](https://img.shields.io/badge/Data-Synthetic-0f766e?style=for-the-badge)

</div>

---

## Overview

Retail Stock Planner combines three inventory-planning exercises:

- **Stock Reorder Planner** — estimate when replenishment is needed and the quantity to purchase.
- **ABC Inventory Analyzer** — group SKUs by annual consumption value to support inventory prioritisation.
- **Slow-Moving Stock Review** — screen SKUs by days of cover and estimated stock value, highlighting no-demand and slow-moving items.

## Run locally

No installation, build step, account, or external connection is required.

```bash
git clone https://github.com/shajeersheikh/retail-stock-planner.git
cd retail-stock-planner
```

Open `index.html` in a modern browser, choose a tool, edit the synthetic example, and run the analysis.

## Slow-moving stock input

Paste one SKU per line using four comma-separated fields:

```text
SKU, quantity on hand, average daily demand, unit cost (PKR)
RICE-5KG,40,2,1400
OIL-1L,18,1.5,490
SEASONAL,25,0,220
```

Set a days-of-cover threshold to flag items for review. A SKU with zero average daily demand is marked **No recent demand**. Days of cover are a screening estimate, not a substitute for a true inventory-age report based on receipt or batch dates.

## Suggested workflow

1. Review the assumptions and units used by the sample.
2. Enter representative product and demand values.
3. Run the calculation.
4. Check the result against actual lead times, supplier constraints, stock policy, and business context.

## Concepts

**Reorder planning** commonly considers demand during lead time and a buffer or safety-stock policy. The appropriate calculation depends on the inputs and replenishment policy used by the business.

**ABC analysis** ranks items using annual consumption value, helping teams focus review effort on items with greater value impact. Classification thresholds should be selected to suit the inventory profile rather than treated as universal rules.

## Scope and limitations

- Uses simplified planning rules and synthetic data.
- Does not connect to a live ERP, warehouse, supplier, or point-of-sale system.
- Does not automatically create purchase orders.
- Outputs are decision-support estimates; validate units, lead times, demand, and policy before operational use.

## Related work

Part of the [Operations Lab](https://github.com/shajeersheikh/operations-lab) project family.

## Feedback

Open an issue with synthetic inputs, the expected result, and the observed result.

## License

Released under the [Apache License 2.0](LICENSE).

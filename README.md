<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/nicholasjh-work/benefits-utilization-analytics/main/assets/nh-logo-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/nicholasjh-work/benefits-utilization-analytics/main/assets/nh-logo-light.svg">
  <img alt="NH Logo" src="https://raw.githubusercontent.com/nicholasjh-work/benefits-utilization-analytics/main/assets/nh-logo-dark.svg" width="100">
</picture>

<div align="center">

# Benefits Utilization Analytics

**Member enrollment funnel, benefits utilization tracking, and cross-functional KPI reporting for employer-sponsored health benefits programs**

[![dbt](https://img.shields.io/badge/dbt-FF694B?style=for-the-badge&logo=dbt&logoColor=white)](https://getdbt.com)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://postgresql.org)
[![React](https://img.shields.io/badge/React-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![Recharts](https://img.shields.io/badge/Recharts-22B5BF?style=for-the-badge&logo=react&logoColor=white)](https://recharts.org)
[![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://python.org)

---

![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?style=flat&logo=postgresql&logoColor=white)
![dbt](https://img.shields.io/badge/dbt-1.7-FF694B?style=flat&logo=dbt&logoColor=white)
![Python](https://img.shields.io/badge/Python-3.11-3776AB?style=flat&logo=python&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green?style=flat)

</div>

---

### Overview

Analytics platform for employer-sponsored benefits programs that tracks member enrollment funnels, benefits utilization by plan type, cross-functional reporting views (Finance, Product, Customer Success), and documented KPI governance. Models the full member journey from employer enrollment through benefit activation and ongoing utilization.

Built to demonstrate BI leadership in benefits/healthcare analytics: data governance with documented metric definitions, scalable reporting frameworks, self-service analytics enablement, and cross-functional stakeholder alignment.

---

### Architecture

```
Seeds (synthetic employer + member data)
  └── dbt Staging Models
        └── Intermediate (enrollment funnel, utilization scoring, financial metrics)
              └── Marts
                    ├── Finance View (PMPM cost, utilization rate, employer ROI)
                    ├── Product View (feature adoption, engagement, NPS by benefit)
                    ├── CS View (employer health score, renewal risk, CSAT)
                    └── Executive KPIs (portfolio-level metrics)
                          └── React Dashboard
```

---

### Key Components

**dbt Data Models (16 models, 38 tests)**
- Staging: employers, members, benefits catalog, utilization events, enrollment records
- Intermediate: enrollment funnel metrics, utilization scoring, member engagement index
- Marts: finance view (PMPM, claims cost), product view (feature adoption), CS view (employer health), executive KPIs

**Data Governance**
- Documented KPI definitions with formulas, grain, source logic, and exclusions
- Metric ownership matrix (Finance owns cost metrics, Product owns engagement, CS owns satisfaction)
- Data quality tests at every layer with freshness monitoring

**React Dashboard**
- Enrollment funnel visualization with conversion rates
- Utilization heatmap by benefit category and plan type
- Cross-functional toggle (Finance / Product / CS views)
- Employer portfolio health scorecard

---

### Data Model

| Model | Grain | Description |
|---|---|---|
| `stg_employers` | employer_id | Employer clients with plan type, size, industry |
| `stg_members` | member_id | Individual members with demographics and enrollment status |
| `stg_benefits_catalog` | benefit_id | Available benefits by plan tier |
| `stg_enrollment_events` | event_id | Enrollment funnel events (invite, register, activate, use) |
| `stg_utilization_events` | event_id | Benefit usage: consultations, Rx, claims, resources |
| `int_enrollment_funnel` | employer_id, month | Funnel conversion rates by employer and period |
| `int_utilization_scoring` | member_id, month | Per-member utilization index and engagement score |
| `int_financial_metrics` | employer_id, month | PMPM cost, claims, utilization-adjusted cost |
| `mart_finance_view` | employer_id, month | Cost metrics, ROI, budget variance |
| `mart_product_view` | benefit_id, month | Feature adoption, engagement, satisfaction |
| `mart_cs_view` | employer_id | Employer health score, renewal probability, CSAT |
| `mart_executive_kpis` | month | Portfolio-level KPIs |

---

### KPI Governance

| KPI | Formula | Owner | Grain |
|---|---|---|---|
| Enrollment Rate | enrolled_members / eligible_members | CS | employer, month |
| Activation Rate | activated_members / enrolled_members | Product | employer, month |
| Utilization Rate | members_with_1plus_use / activated_members | Product | employer, month |
| PMPM Cost | total_claims_cost / enrolled_member_months | Finance | employer, month |
| Employer Health Score | weighted(enrollment, utilization, CSAT, renewal_intent) | CS | employer |
| Benefit Adoption | members_using_benefit / eligible_members | Product | benefit, month |
| Net Retention Rate | (start_members + new - churned) / start_members | Finance | portfolio, month |

Full definitions with exclusions, edge cases, and source lineage in `docs/kpi_definitions.md`.

---

### Setup

```bash
# Clone
git clone https://github.com/nicholasjh-work/benefits-utilization-analytics.git
cd benefits-utilization-analytics

# Database
createdb benefits_analytics
psql benefits_analytics < scripts/init_schema.sql

# dbt
cd dbt_project
pip install dbt-postgres
dbt seed
dbt run
dbt test

# Dashboard
cd ../dashboard
npm install
npm run dev
```

---

### Live Demo

[benefits-analytics.nicholashidalgo.com](https://benefits-analytics.nicholashidalgo.com)

---

<div align="center">

**Hidalgo Systems Labs**

![Built with dbt](https://img.shields.io/badge/Built_with-dbt-FF694B?style=flat&logo=dbt&logoColor=white)
![Powered by React](https://img.shields.io/badge/Powered_by-React-61DAFB?style=flat&logo=react&logoColor=black)

</div>

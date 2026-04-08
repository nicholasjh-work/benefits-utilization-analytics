# KPI Definitions and Governance

This document defines all KPIs used in the Benefits Utilization Analytics platform. Each metric includes its formula, grain, source logic, exclusions, and ownership.

---

## Enrollment Metrics

### Enrollment Rate
- **Formula:** `enrolled_members / eligible_members * 100`
- **Grain:** employer_id, month
- **Source:** `stg_members` (status != 'eligible'), `stg_employers` (employee_count)
- **Exclusions:** Members with status = 'disenrolled' before the reporting month are excluded from numerator
- **Owner:** Customer Success
- **Notes:** "Eligible" is defined as the employer's total employee count. Not all eligible employees appear as member records until invited.

### Activation Rate
- **Formula:** `activated_members / enrolled_members * 100`
- **Grain:** employer_id, month
- **Source:** `stg_enrollment_events` (funnel_stage = 'activated'), `stg_members`
- **Exclusions:** Members who disenrolled before activation are excluded
- **Owner:** Product
- **Notes:** Activation = member has completed profile and accessed the platform at least once

### Utilization Rate
- **Formula:** `members_with_1plus_use / activated_members * 100`
- **Grain:** employer_id, month
- **Source:** `stg_utilization_events`, `stg_members` (is_activated = true)
- **Exclusions:** Resource access events with zero cost are included (education content counts)
- **Owner:** Product
- **Notes:** One or more utilization events of any type qualifies. Free education resources count toward utilization.

---

## Financial Metrics

### PMPM Cost (Per Member Per Month)
- **Formula:** `total_claims_cost / enrolled_member_months`
- **Grain:** employer_id, month
- **Source:** `stg_utilization_events` (cost_amount), `int_financial_metrics`
- **Exclusions:** Zero-cost events (education) excluded from numerator. Disenrolled members excluded from denominator in the month of disenrollment.
- **Owner:** Finance
- **Notes:** This is a cost metric, not a revenue metric. PMPM represents the average cost the platform incurs per enrolled member per month.

### Budget Burn Rate
- **Formula:** `monthly_claims_cost / (annual_contract_value / 12) * 100`
- **Grain:** employer_id, month
- **Source:** `int_financial_metrics`, `stg_employers`
- **Exclusions:** None
- **Owner:** Finance
- **Notes:** Values above 100% indicate the employer is costing more than the contract covers. Tracked monthly but evaluated on trailing 6-month average.

### Contract Margin
- **Formula:** `(annual_contract_value - projected_annual_cost) / annual_contract_value * 100`
- **Grain:** employer_id
- **Source:** `mart_finance_view`
- **Exclusions:** Employers with less than 3 months of data are excluded from margin calculations
- **Owner:** Finance
- **Notes:** Projected annual cost is based on trailing 6-month PMPM average annualized. Positive margin = profitable employer.

---

## Customer Success Metrics

### Employer Health Score
- **Formula:** Composite weighted score (0-100)
  - Activation rate: 25 points (activation_pct * 25)
  - Active user rate: 25 points (active_user_pct * 25)
  - Satisfaction: 25 points (avg_csat / 5 * 25)
  - Retention: 25 points (25 - disenrollment_pct)
- **Grain:** employer_id
- **Source:** `mart_cs_view`
- **Exclusions:** Employers with fewer than 10 total members are flagged as low-confidence
- **Owner:** Customer Success
- **Notes:** Score is a snapshot, not trended. For trend analysis use the underlying component metrics.

### Renewal Risk
- **Formula:** Rule-based classification
  - HIGH: activation_rate < 30% OR avg_csat < 3.0
  - MEDIUM: disenrollment_rate > 15% OR activation_rate < 50%
  - LOW: all others
- **Grain:** employer_id
- **Source:** `mart_cs_view`
- **Owner:** Customer Success
- **Notes:** This is a heuristic. A predictive model is planned for v2.

### CSAT / Promoter Rate
- **Formula:** `satisfaction_scores_4_or_5 / total_rated_events * 100`
- **Grain:** employer_id
- **Source:** `stg_utilization_events` (satisfaction_score)
- **Exclusions:** Events with null satisfaction score are excluded from both numerator and denominator
- **Owner:** Customer Success

---

## Product Metrics

### Benefit Adoption Rate
- **Formula:** `members_using_benefit / total_active_members * 100`
- **Grain:** benefit_id, month
- **Source:** `mart_product_view`
- **Exclusions:** Free education resources are included. Members must have at least one utilization event to be in the "active" denominator.
- **Owner:** Product

### Events Per User
- **Formula:** `total_events / unique_members`
- **Grain:** benefit_id, month
- **Source:** `mart_product_view`
- **Owner:** Product
- **Notes:** Measures depth of engagement within a specific benefit category.

### Cost Per Event
- **Formula:** `total_cost / total_events`
- **Grain:** benefit_id, month
- **Source:** `mart_product_view`
- **Exclusions:** Zero-cost events included in denominator but not numerator
- **Owner:** Finance + Product (shared)

---

## Portfolio Metrics

### Net Retention Rate
- **Formula:** `(start_members + new_enrollments - disenrollments) / start_members * 100`
- **Grain:** portfolio, month
- **Source:** `mart_executive_kpis`
- **Owner:** Finance
- **Notes:** Measured at portfolio level across all employers. Values above 100% indicate net growth.

### Cumulative Activation Rate
- **Formula:** `cumulative_activated / cumulative_enrolled * 100`
- **Grain:** portfolio, month
- **Source:** `mart_executive_kpis`
- **Owner:** Product

---

## Data Quality Rules

| Rule | Check | Severity |
|---|---|---|
| Member has employer | Every member_id has a valid employer_id | Critical |
| Benefit exists | Every utilization event references a valid benefit_id | Critical |
| Cost non-negative | cost_amount >= 0 for all utilization events | Critical |
| Satisfaction range | satisfaction_score between 1 and 5 | Warning |
| Enrollment before use | enrollment_date <= first utilization event date | Warning |
| No future dates | All event dates <= current_date | Critical |

---

## Metric Ownership Matrix

| Domain | Owner | Metrics |
|---|---|---|
| Cost and margin | Finance | PMPM, budget burn rate, contract margin, net retention |
| Engagement and adoption | Product | Activation rate, utilization rate, benefit adoption, events per user |
| Satisfaction and health | Customer Success | CSAT, employer health score, renewal risk, enrollment rate |
| Shared | Finance + Product | Cost per event |

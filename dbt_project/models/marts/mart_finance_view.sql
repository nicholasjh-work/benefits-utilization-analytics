with latest as (
    select
        *,
        row_number() over (partition by employer_id order by report_month desc) as rn
    from {{ ref('int_financial_metrics') }}
),

trailing as (
    select
        employer_id,
        avg(pmpm_cost) as avg_pmpm_6m,
        sum(total_claims_cost) as total_cost_6m,
        avg(utilization_rate_pct) as avg_util_rate_6m
    from {{ ref('int_financial_metrics') }}
    where report_month >= (current_date - interval '6 months')::date
    group by 1
)

select
    l.employer_id,
    e.employer_name,
    e.plan_tier,
    e.industry,
    e.employee_count,
    e.annual_contract_value,
    e.region,

    -- Current month
    l.report_month,
    l.enrolled_members,
    l.total_claims_cost as current_month_cost,
    l.pmpm_cost as current_pmpm,
    l.utilization_rate_pct as current_util_rate,
    l.budget_burn_rate_pct,

    -- Trailing 6 month
    t.avg_pmpm_6m,
    t.total_cost_6m,
    t.avg_util_rate_6m,

    -- Annualized projection
    round(t.avg_pmpm_6m * l.enrolled_members * 12, 0) as projected_annual_cost,

    -- ROI indicator
    case
        when e.annual_contract_value > 0
        then round((e.annual_contract_value - (t.avg_pmpm_6m * l.enrolled_members * 12))::numeric / e.annual_contract_value * 100, 1)
        else 0
    end as contract_margin_pct

from latest l
join {{ ref('stg_employers') }} e on l.employer_id = e.employer_id
left join trailing t on l.employer_id = t.employer_id
where l.rn = 1

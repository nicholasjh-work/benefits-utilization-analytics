with employer_member_months as (
    select
        m.employer_id,
        date_trunc('month', d.month_date)::date as report_month,
        count(distinct m.member_id) as enrolled_members
    from {{ ref('stg_members') }} m
    cross join (
        select generate_series(
            '2023-01-01'::date,
            '2025-03-01'::date,
            '1 month'::interval
        )::date as month_date
    ) d
    where m.enrollment_date <= d.month_date
      and m.status != 'disenrolled'
    group by 1, 2
),

monthly_costs as (
    select
        employer_id,
        event_month,
        sum(cost_amount) as total_claims_cost,
        count(*) as total_claim_events,
        count(distinct member_id) as members_with_claims,
        avg(cost_amount) filter (where cost_amount > 0) as avg_claim_amount
    from {{ ref('stg_utilization_events') }}
    group by 1, 2
),

employers as (
    select * from {{ ref('stg_employers') }}
)

select
    emm.employer_id,
    emm.report_month,
    e.plan_tier,
    e.industry,
    e.annual_contract_value,

    emm.enrolled_members,
    coalesce(mc.total_claims_cost, 0) as total_claims_cost,
    coalesce(mc.total_claim_events, 0) as total_claim_events,
    coalesce(mc.members_with_claims, 0) as members_with_claims,
    coalesce(mc.avg_claim_amount, 0) as avg_claim_amount,

    -- PMPM cost
    case
        when emm.enrolled_members > 0
        then round(coalesce(mc.total_claims_cost, 0)::numeric / emm.enrolled_members, 2)
        else 0
    end as pmpm_cost,

    -- Utilization rate (members with at least one claim / enrolled)
    case
        when emm.enrolled_members > 0
        then round(coalesce(mc.members_with_claims, 0)::numeric / emm.enrolled_members * 100, 1)
        else 0
    end as utilization_rate_pct,

    -- Budget burn rate (monthly cost vs annual contract / 12)
    case
        when e.annual_contract_value > 0
        then round(coalesce(mc.total_claims_cost, 0)::numeric / (e.annual_contract_value / 12) * 100, 1)
        else 0
    end as budget_burn_rate_pct

from employer_member_months emm
join employers e on emm.employer_id = e.employer_id
left join monthly_costs mc on emm.employer_id = mc.employer_id and emm.report_month = mc.event_month

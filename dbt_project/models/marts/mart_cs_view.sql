with enrollment_metrics as (
    select
        employer_id,
        sum(activated) as total_activated,
        sum(invited) as total_invited,
        sum(first_use) as total_first_use,
        avg(overall_activation_rate_pct) as avg_activation_rate,
        avg(overall_utilization_rate_pct) as avg_utilization_rate
    from {{ ref('int_enrollment_funnel') }}
    group by 1
),

satisfaction as (
    select
        employer_id,
        avg(satisfaction_score) filter (where satisfaction_score is not null) as avg_csat,
        count(*) filter (where satisfaction_score >= 4) as promoters,
        count(*) filter (where satisfaction_score is not null) as total_rated,
        count(distinct member_id) as members_with_activity
    from {{ ref('stg_utilization_events') }}
    group by 1
),

financial as (
    select
        employer_id,
        avg(pmpm_cost) as avg_pmpm,
        avg(utilization_rate_pct) as avg_util,
        avg(budget_burn_rate_pct) as avg_burn_rate
    from {{ ref('int_financial_metrics') }}
    where report_month >= (current_date - interval '6 months')::date
    group by 1
),

member_health as (
    select
        employer_id,
        count(*) as total_members,
        count(*) filter (where is_activated) as activated_members,
        count(*) filter (where is_active_user) as active_users,
        count(*) filter (where is_disenrolled) as disenrolled_members
    from {{ ref('stg_members') }}
    group by 1
)

select
    e.employer_id,
    e.employer_name,
    e.plan_tier,
    e.industry,
    e.employee_count,
    e.region,
    e.contract_start_date,
    e.annual_contract_value,

    -- Member metrics
    mh.total_members,
    mh.activated_members,
    mh.active_users,
    mh.disenrolled_members,
    round(mh.activated_members::numeric / nullif(mh.total_members, 0) * 100, 1) as activation_rate_pct,
    round(mh.active_users::numeric / nullif(mh.activated_members, 0) * 100, 1) as active_user_rate_pct,

    -- Satisfaction
    round(coalesce(s.avg_csat, 0)::numeric, 1) as avg_csat,
    case
        when s.total_rated > 0
        then round(s.promoters::numeric / s.total_rated * 100, 1)
        else 0
    end as promoter_rate_pct,

    -- Financial health
    round(coalesce(f.avg_pmpm, 0)::numeric, 2) as avg_pmpm_6m,
    round(coalesce(f.avg_util, 0)::numeric, 1) as avg_utilization_6m,
    round(coalesce(f.avg_burn_rate, 0)::numeric, 1) as avg_budget_burn_6m,

    -- Composite health score (0-100)
    least(100, greatest(0, round((
        -- Activation (25 pts)
        least(25, coalesce(round(mh.activated_members::numeric / nullif(mh.total_members, 0) * 25, 0), 0)) +
        -- Active usage (25 pts)
        least(25, coalesce(round(mh.active_users::numeric / nullif(mh.activated_members, 0) * 25, 0), 0)) +
        -- Satisfaction (25 pts)
        least(25, coalesce(round(s.avg_csat / 5 * 25, 0), 0)) +
        -- Low churn (25 pts)
        greatest(0, 25 - coalesce(round(mh.disenrolled_members::numeric / nullif(mh.total_members, 0) * 100, 0), 0))
    )::numeric, 0))) as employer_health_score,

    -- Renewal risk
    case
        when mh.activated_members::numeric / nullif(mh.total_members, 0) < 0.3 then 'high'
        when coalesce(s.avg_csat, 0) < 3.0 then 'high'
        when mh.disenrolled_members::numeric / nullif(mh.total_members, 0) > 0.15 then 'medium'
        when mh.activated_members::numeric / nullif(mh.total_members, 0) < 0.5 then 'medium'
        else 'low'
    end as renewal_risk

from {{ ref('stg_employers') }} e
left join member_health mh on e.employer_id = mh.employer_id
left join enrollment_metrics em on e.employer_id = em.employer_id
left join satisfaction s on e.employer_id = s.employer_id
left join financial f on e.employer_id = f.employer_id

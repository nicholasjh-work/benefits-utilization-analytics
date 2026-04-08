with monthly_members as (
    select
        date_trunc('month', enrollment_date)::date as report_month,
        count(*) as new_enrollments,
        count(*) filter (where is_activated) as new_activations,
        count(*) filter (where is_disenrolled) as disenrollments
    from {{ ref('stg_members') }}
    group by 1
),

monthly_utilization as (
    select
        event_month as report_month,
        count(*) as total_util_events,
        count(distinct member_id) as active_members,
        count(distinct employer_id) as active_employers,
        sum(cost_amount) as total_cost,
        avg(satisfaction_score) filter (where satisfaction_score is not null) as avg_satisfaction
    from {{ ref('stg_utilization_events') }}
    group by 1
),

cumulative_members as (
    select
        report_month,
        sum(new_enrollments) over (order by report_month) as cumulative_enrolled,
        sum(new_activations) over (order by report_month) as cumulative_activated
    from monthly_members
),

monthly_financial as (
    select
        report_month,
        sum(enrolled_members) as total_enrolled_members,
        sum(total_claims_cost) as portfolio_claims_cost,
        avg(pmpm_cost) as avg_pmpm,
        avg(utilization_rate_pct) as avg_util_rate
    from {{ ref('int_financial_metrics') }}
    group by 1
)

select
    coalesce(mm.report_month, mu.report_month) as report_month,

    -- Growth
    coalesce(mm.new_enrollments, 0) as new_enrollments,
    coalesce(mm.new_activations, 0) as new_activations,
    coalesce(mm.disenrollments, 0) as disenrollments,
    cm.cumulative_enrolled,
    cm.cumulative_activated,

    -- Utilization
    coalesce(mu.total_util_events, 0) as total_utilization_events,
    coalesce(mu.active_members, 0) as monthly_active_members,
    coalesce(mu.active_employers, 0) as monthly_active_employers,
    mu.avg_satisfaction,

    -- Financial
    coalesce(mf.portfolio_claims_cost, 0) as portfolio_claims_cost,
    coalesce(mf.avg_pmpm, 0) as portfolio_avg_pmpm,
    coalesce(mf.avg_util_rate, 0) as portfolio_util_rate,
    coalesce(mf.total_enrolled_members, 0) as total_enrolled_member_months,

    -- Rates
    case
        when cm.cumulative_enrolled > 0
        then round(cm.cumulative_activated::numeric / cm.cumulative_enrolled * 100, 1)
        else 0
    end as cumulative_activation_rate_pct

from monthly_members mm
full outer join monthly_utilization mu on mm.report_month = mu.report_month
left join cumulative_members cm on mm.report_month = cm.report_month
left join monthly_financial mf on mm.report_month = mf.report_month
order by report_month

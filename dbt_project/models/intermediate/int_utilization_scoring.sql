with monthly_util as (
    select
        u.member_id,
        u.employer_id,
        u.event_month,
        count(*) as total_events,
        count(distinct u.benefit_id) as distinct_benefits_used,
        count(distinct u.event_type) as distinct_event_types,
        sum(u.cost_amount) as total_cost,
        avg(u.satisfaction_score) filter (where u.satisfaction_score is not null) as avg_satisfaction,
        count(*) filter (where u.event_type = 'consultation') as consultations,
        count(*) filter (where u.event_type = 'claim') as claims,
        count(*) filter (where u.event_type = 'resource_access') as resource_accesses
    from {{ ref('stg_utilization_events') }} u
    group by 1, 2, 3
),

member_context as (
    select
        member_id,
        employer_id,
        enrollment_date,
        status,
        is_activated,
        is_active_user
    from {{ ref('stg_members') }}
)

select
    mu.member_id,
    mu.employer_id,
    mu.event_month,
    mc.status as member_status,
    mc.enrollment_date,

    mu.total_events,
    mu.distinct_benefits_used,
    mu.distinct_event_types,
    mu.total_cost,
    mu.avg_satisfaction,
    mu.consultations,
    mu.claims,
    mu.resource_accesses,

    -- Engagement index: 0-100
    least(100, (
        least(30, mu.total_events * 5) +
        least(30, mu.distinct_benefits_used * 10) +
        least(20, mu.consultations * 10) +
        least(20, mu.claims * 7)
    )) as engagement_index,

    -- Tenure
    extract(month from age(mu.event_month, mc.enrollment_date))
        + extract(year from age(mu.event_month, mc.enrollment_date)) * 12
    as months_since_enrollment

from monthly_util mu
join member_context mc on mu.member_id = mc.member_id

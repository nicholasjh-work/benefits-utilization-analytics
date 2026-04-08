with funnel_counts as (
    select
        e.employer_id,
        e.event_month,
        count(distinct e.member_id) filter (where e.funnel_stage = 'invited') as invited,
        count(distinct e.member_id) filter (where e.funnel_stage = 'registered') as registered,
        count(distinct e.member_id) filter (where e.funnel_stage = 'profile_complete') as profile_complete,
        count(distinct e.member_id) filter (where e.funnel_stage = 'activated') as activated,
        count(distinct e.member_id) filter (where e.funnel_stage = 'first_use') as first_use
    from {{ ref('stg_enrollment_events') }} e
    group by 1, 2
),

employer_context as (
    select
        employer_id,
        employee_count,
        plan_tier,
        industry
    from {{ ref('stg_employers') }}
)

select
    f.employer_id,
    f.event_month,
    ec.employee_count as eligible_pool,
    ec.plan_tier,
    ec.industry,

    f.invited,
    f.registered,
    f.profile_complete,
    f.activated,
    f.first_use,

    -- Conversion rates
    round(f.registered::numeric / nullif(f.invited, 0) * 100, 1) as invite_to_register_pct,
    round(f.profile_complete::numeric / nullif(f.registered, 0) * 100, 1) as register_to_profile_pct,
    round(f.activated::numeric / nullif(f.profile_complete, 0) * 100, 1) as profile_to_activate_pct,
    round(f.first_use::numeric / nullif(f.activated, 0) * 100, 1) as activate_to_use_pct,

    -- End-to-end
    round(f.activated::numeric / nullif(f.invited, 0) * 100, 1) as overall_activation_rate_pct,
    round(f.first_use::numeric / nullif(f.invited, 0) * 100, 1) as overall_utilization_rate_pct

from funnel_counts f
join employer_context ec on f.employer_id = ec.employer_id

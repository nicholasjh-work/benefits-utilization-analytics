with benefit_usage as (
    select
        u.benefit_id,
        u.event_month,
        count(*) as total_events,
        count(distinct u.member_id) as unique_members,
        sum(u.cost_amount) as total_cost,
        avg(u.satisfaction_score) filter (where u.satisfaction_score is not null) as avg_satisfaction,
        count(*) filter (where u.event_type = 'consultation') as consultations,
        count(*) filter (where u.event_type = 'claim') as claims,
        count(*) filter (where u.event_type = 'resource_access') as resource_accesses
    from {{ ref('stg_utilization_events') }} u
    group by 1, 2
),

total_active as (
    select
        event_month,
        count(distinct member_id) as total_active_members
    from {{ ref('stg_utilization_events') }}
    group by 1
)

select
    bu.benefit_id,
    bc.benefit_name,
    bc.category,
    bc.tier_required,
    bc.unit_cost,
    bu.event_month,

    bu.total_events,
    bu.unique_members,
    bu.total_cost,
    bu.avg_satisfaction,
    bu.consultations,
    bu.claims,
    bu.resource_accesses,

    -- Adoption rate (members using this benefit / total active members)
    round(bu.unique_members::numeric / nullif(ta.total_active_members, 0) * 100, 1) as adoption_rate_pct,

    -- Avg events per user
    round(bu.total_events::numeric / nullif(bu.unique_members, 0), 1) as events_per_user,

    -- Cost per use
    case
        when bu.total_events > 0
        then round(bu.total_cost / bu.total_events, 2)
        else 0
    end as cost_per_event

from benefit_usage bu
join {{ ref('stg_benefits_catalog') }} bc on bu.benefit_id = bc.benefit_id
left join total_active ta on bu.event_month = ta.event_month
order by bc.category_sort_order, bu.event_month

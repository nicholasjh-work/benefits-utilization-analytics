select
    event_id,
    member_id,
    employer_id,
    cast(event_date as date) as event_date,
    date_trunc('month', cast(event_date as date))::date as event_month,
    funnel_stage,
    channel,
    case funnel_stage
        when 'invited' then 1
        when 'registered' then 2
        when 'profile_complete' then 3
        when 'activated' then 4
        when 'first_use' then 5
    end as stage_order
from {{ ref('enrollment_events') }}

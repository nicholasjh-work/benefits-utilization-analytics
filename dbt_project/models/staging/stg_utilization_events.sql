select
    event_id,
    member_id,
    employer_id,
    benefit_id,
    cast(event_date as date) as event_date,
    date_trunc('month', cast(event_date as date))::date as event_month,
    event_type,
    cost_amount,
    satisfaction_score
from {{ ref('utilization_events') }}

select
    member_id,
    employer_id,
    cast(enrollment_date as date) as enrollment_date,
    date_trunc('month', cast(enrollment_date as date))::date as enrollment_month,
    status,
    age_band,
    gender,
    state,
    case
        when status in ('activated', 'active_user') then true
        else false
    end as is_activated,
    case
        when status = 'active_user' then true
        else false
    end as is_active_user,
    case
        when status = 'disenrolled' then true
        else false
    end as is_disenrolled
from {{ ref('members') }}

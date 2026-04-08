select
    benefit_id,
    benefit_name,
    category,
    tier_required,
    unit_cost,
    case
        when category = 'fertility' then 1
        when category = 'family_building' then 2
        when category = 'pregnancy' then 3
        when category = 'menopause' then 4
        when category = 'wellness' then 5
        when category = 'education' then 6
        else 7
    end as category_sort_order
from {{ ref('benefits_catalog') }}

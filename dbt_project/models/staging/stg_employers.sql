select
    employer_id,
    employer_name,
    industry,
    employee_count,
    plan_tier,
    cast(contract_start_date as date) as contract_start_date,
    annual_contract_value,
    region,
    round(annual_contract_value::numeric / nullif(employee_count, 0) / 12, 2) as pmpm_contract_rate
from {{ ref('employers') }}

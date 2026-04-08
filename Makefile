.PHONY: setup db dbt dashboard clean

setup: db dbt

db:
	createdb benefits_analytics || true
	psql benefits_analytics < scripts/init_schema.sql

dbt:
	cd dbt_project && dbt seed && dbt run && dbt test

dashboard:
	cd dashboard && npm install && npm run dev

clean:
	dropdb benefits_analytics || true
	cd dbt_project && dbt clean

# Database image: official PostgreSQL plus our schema and demo data
FROM postgres:16-alpine

# Every .sql file in this folder runs once, when the data folder is empty
COPY init.sql /docker-entrypoint-initdb.d/01-init.sql

EXPOSE 5432

# Trino SQL Examples

This folder contains Jupyter notebooks demonstrating SQL queries using Trino to access VASTDB.

## What is Trino?

Trino is a distributed SQL query engine that allows you to query data from multiple sources using standard SQL syntax. In this demo, Trino is configured to connect to VASTDB, allowing you to run SQL queries directly against your VAST storage.

## Connection Pattern

All notebooks use this connection pattern:

```python
%load_ext sql
%sql trino://jovyan@trino:8080/vast
```

## Table Naming Convention

VASTDB tables use a special naming convention with the pipe separator:

```sql
SELECT * FROM "bucket-name|schema-name".table_name
```

## Available Notebooks

- **07-query-trino.ipynb** - Introduction to querying VASTDB with Trino SQL

## Common Query Patterns

### Count Files
```sql
SELECT element_type, COUNT(*)
FROM "bucket|schema".table
WHERE element_type = 'FILE'
GROUP BY element_type
```

### Find Largest Files
```sql
SELECT CONCAT(parent_path, name) AS full_path, size
FROM "bucket|schema".table
WHERE element_type = 'FILE'
ORDER BY size DESC
LIMIT 10
```

### Filter by Tags
```sql
SELECT *
FROM "bucket|schema".table
WHERE user_tags_count > 0
  AND CONTAINS(MAP_KEYS(user_tags), 'TagName')
  AND user_tags['TagName'] = 'value'
```

## Learn More

- [Trino Documentation](https://trino.io/docs/current/)
- [VASTDB SQL Reference](https://support.vastdata.com/)

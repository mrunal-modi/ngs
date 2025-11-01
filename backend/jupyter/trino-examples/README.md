# Trino SQL Query Examples

This directory contains Jupyter notebooks demonstrating how to query VAST storage using Trino SQL.

## Quick Fix for SQL Magic Display Error

If you see a `KeyError: 'DEFAULT'` error when running SQL queries, add this after `%load_ext sql`:

```python
# Load SQL magic
%load_ext sql

# Fix display issue - use autopandas mode
%config SqlMagic.autopandas = True
```

This makes SQL queries return pandas DataFrames instead of using prettytable for display.

## Available Notebooks

1. **00-fix-sql-magic.ipynb** - Explains and fixes the SQL magic display issue
2. **07-query-trino.ipynb** - Basic Trino queries and examples
3. **08-catalog-analysis.ipynb** - Catalog analysis queries
4. **09-s3-tags-analysis.ipynb** - S3 object tagging queries

## Connection String

All notebooks connect to Trino using:
```python
%sql trino://jovyan@trino:8080/vast
```

## Trino Query Syntax

VAST tables use pipe or slash separators:
```sql
-- With pipe separator
SELECT * FROM "bucket-name|schema-name".table_name

-- With slash separator
SELECT * FROM "bucket-name/schema-name".table_name
```

## Common Queries

### Show catalogs
```sql
SHOW CATALOGS
```

### Show schemas
```sql
SHOW SCHEMAS
```

### Show tables
```sql
SHOW TABLES FROM your_schema
```

### Count files
```sql
SELECT element_type, COUNT(*) as count, SUM(size) as total_size
FROM "your-bucket|your-schema".your_table
GROUP BY element_type
```

## Performance Notes

- VASTDB queries are extremely fast (metadata is pre-indexed)
- No need to scan all S3 objects
- Use WHERE clauses to filter and improve performance
- Trino parallelizes queries across multiple workers

## Resources

- [VAST Trino Documentation](https://support.vastdata.com/s/article/000006473)
- [Trino SQL Functions](https://trino.io/docs/current/functions.html)
- [VASTDB Catalog Guide](https://support.vastdata.com/s/article/kb-a0039)

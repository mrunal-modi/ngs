# Trino-VASTDB Example Notebooks

These notebooks demonstrate querying VAST storage metadata using Trino and VASTDB with **SQL pushdown queries**.

## How It Works: Data Flow & Pushdown Queries

```
┌──────────────┐
│  Jupyter     │  1. You write SQL queries
│  Notebook    │     SELECT * FROM catalog WHERE size > 1GB
└──────┬───────┘
       │ SQL query
       ↓
┌──────────────┐
│  Trino       │  2. Trino receives query
│  Engine      │     - Parses SQL
│  :8080       │     - Optimizes query plan
└──────┬───────┘     - Pushes predicates down to VASTDB
       │ Optimized query with predicates
       ↓
┌──────────────┐
│  VASTDB      │  3. VASTDB executes query directly
│  Connector   │     - Query runs IN the storage cluster
└──────┬───────┘     - Only matching rows are returned
       │ Filtered results (not full dataset!)
       ↓
┌──────────────┐
│  VAST Data   │  4. VAST cluster processes query
│  Platform    │     - Metadata stored in distributed tables
└──────────────┘     - Query executed across cluster nodes
                     - Results aggregated and returned
```

### Key Benefits: Pushdown Queries

**Without Pushdown** (traditional approach):
```
VAST → Return ALL files (millions) → Trino filters → Jupyter displays 10 rows
❌ Transfers gigabytes of data
❌ Slow query execution
❌ High network overhead
```

**With VASTDB Pushdown** (what these notebooks use):
```
VAST → Apply filters IN storage → Return only 10 matching rows → Jupyter displays
✅ Transfers only kilobytes
✅ Fast query execution (seconds not minutes)
✅ Zero network overhead
```

## Prerequisites

- Trino container running with VASTDB catalog configured
- SQL Magic is auto-configured on Jupyter startup (using `jupysql`)
- Connection string: `trino://jovyan@vast-trino:8080/vast`

## Notebooks

### 01-vastdb-trino-catalog.ipynb
Query file and directory metadata from VAST catalogs using SQL:
- File and directory counts
- Largest files analysis (ORDER BY pushed down)
- Directory space usage (GROUP BY pushed down)
- Files by directory prefix (WHERE pushed down)
- Files by modification time (date filters pushed down)

**Example Pushdown Query**:
```sql
-- This WHERE clause is executed IN VAST storage, not in Trino!
SELECT parent_path, name, size
FROM "bucket/schema".table
WHERE size > 1073741824  -- Filter runs in VAST
  AND element_type = 'FILE'
ORDER BY size DESC       -- Sort runs in VAST
LIMIT 10
```

### 02-vastdb-trino-catalog-tags.ipynb
Query S3 object tags stored in VAST catalogs using SQL:
- Find files by tag keys/values (tag filters pushed down)
- Tag-based analytics (aggregations pushed down)
- Multi-tag filtering (complex predicates pushed down)
- Tag distribution analysis (GROUP BY pushed down)

**Example Tag Pushdown Query**:
```sql
-- Tag filtering happens in VAST, not in Trino!
SELECT parent_path, name, user_tags
FROM "bucket/schema".table
WHERE user_tags_count > 0
  AND contains(map_keys(user_tags), 'DataClassification')
  AND user_tags['DataClassification'] = 'hot'  -- Pushed to VAST
LIMIT 10
```

## Why This Is Fast

Traditional object storage queries require:
1. List all objects (slow S3 LIST operations)
2. Download all metadata
3. Filter in application layer

**VASTDB queries execute directly in storage**:
1. Query runs across distributed VAST cluster
2. Metadata indexed and queryable like a database
3. Only matching results returned (no full scans!)

**Example**: Finding 10 hot files from 10 million objects
- Traditional S3: List 10M objects (~5 minutes), filter client-side
- VASTDB Pushdown: Query metadata index (~2 seconds), return 10 rows

## Usage

Simply open a notebook and run the cells. SQL Magic is automatically configured - no manual setup required!

## Connection Details

The notebooks connect to Trino using:
```python
%sql trino://jovyan@vast-trino:8080/vast
```

All queries run against the VASTDB catalog configured in your Trino instance.

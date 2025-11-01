# VAST Analytics Reference Implementation - Quick Start Guide

## What You Need to Know

The `vast-analytics` repository at `/Users/mrunal.modi/GitHub/vast-analytics/` is a **minimal, production-ready analytics stack** demonstrating:

1. **Two data access patterns**:
   - Python SDK (VastDB) - programmatic Ibis queries
   - SQL via Trino - distributed analytics

2. **Three-layer credential management**:
   - Docker environment variables (Trino)
   - ConfigParser config files (Python SDK)
   - Environment variable overrides (.env)

3. **Highly tuned Trino configuration**:
   - 32GB JVM heap with G1GC optimization
   - 60-minute timeouts for long analytics
   - Custom schema separator (`|`) for namespacing
   - 32 parallel splits per query

---

## Key Files at a Glance

| File | Purpose | Location |
|------|---------|----------|
| `config.properties` | Trino core (memory, timeouts, concurrency) | `trino/` |
| `jvm.config` | JVM tuning (heap, GC, AES) | `trino/` |
| `vast.properties` | VAST connector config (parallelization) | `trino/catalog/` |
| `.env` | Docker environment variables | root |
| `_credentials.conf` | Python SDK credentials (ConfigParser) | `notebooks/` |
| `docker-compose.yml` | Services & networking | root |
| `Dockerfile` | Jupyter + Python dependencies | root |
| `vastdb-python-catalog.ipynb` | SDK pattern example | `notebooks/` |
| `vastdb-trino-catalog.ipynb` | SQL pattern example | `notebooks/` |
| `generate_demo_s3_tags.py` | Data generation with S3 tagging | root |

---

## Critical Configuration Values

### Trino Memory (config.properties)
```properties
query.max-memory=24GB                    # Per-query limit
query.max-total-memory=30GB              # Concurrent limit
memory.heap-headroom-per-node=4GB        # Reserve for safety
```

### Trino Parallelization (vast.properties)
```properties
num_of_splits=32                         # 32 parallel data streams
num_of_subsplits=8                       # 8 sub-tasks per stream
```

### Trino Task Concurrency (config.properties)
```properties
task.concurrency=64                      # Parallel task execution
task.max-worker-threads=300              # Thread pool size
```

### Query Timeouts (vast.properties)
```properties
vast.http-client.request-timeout=60m     # For analytics queries
vast.http-client.idle-timeout=60m        # Connection timeout
```

### JVM Heap (jvm.config)
```
-Xmx32G                                  # Maximum heap
-Xms16G                                  # Initial heap
-XX:G1HeapRegionSize=32M                 # G1GC region size
-XX:+UseAESCTRIntrinsics                 # Hardware AES
```

---

## Credential Management Pattern

### Layer 1: Docker Environment (docker-compose.yml)
```yaml
environment:
  - VASTDB_ENDPOINT=http://172.200.204.100:80
  - VASTDB_DATA_ENDPOINTS=http://172.200.204.100:80
  - VASTDB_ACCESS_KEY=0TQEBZXURB7V5O1DZCR5
  - VASTDB_SECRET_KEY=JpAViusIeu5m7AnsjX1XrgQ2RfLDcuYwdITBiETL
```

### Layer 2: Config File (notebooks/_credentials.conf)
```ini
[S3A_credentials]
S3A_ACCESS_KEY=0TQEBZXURB7V5O1DZCR5
S3A_SECRET_KEY=JpAViusIeu5m7AnsjX1XrgQ2RfLDcuYwdITBiETL
S3A_ENDPOINT=http://172.200.204.100:80
S3A_TIMEOUT=50000
```

### Layer 3: .env Override
```bash
MGMT_IP=10.143.2.76                      # Server bind IP
VASTDB_ENDPOINT=http://172.200.204.100:80
VASTDB_ACCESS_KEY=0TQEBZXURB7V5O1DZCR5
VASTDB_SECRET_KEY=JpAViusIeu5m7AnsjX1XrgQ2RfLDcuYwdITBiETL
```

**Key Pattern:** MGMT_IP (where Jupyter runs) != VASTDB_ENDPOINT (where data is)

---

## Access Pattern Examples

### Python SDK (Ibis-based)
```python
from configparser import ConfigParser
import vastdb

config = ConfigParser()
config.read('_credentials.conf')

session = vastdb.connect(
    endpoint=config['S3A_credentials']['S3A_ENDPOINT'],
    access=config['S3A_credentials']['S3A_ACCESS_KEY'],
    secret=config['S3A_credentials']['S3A_SECRET_KEY']
)

# Query with predicates
from ibis import _
with session.transaction() as tx:
    table = tx.catalog().select(
        columns=['size', 'atime', 'mtime'],
        predicate=(_.element_type == 'FILE') & (_.size > 1000000)
    ).read_all()
    df = table.to_pandas()
```

### SQL via Trino
```python
%load_ext sql
%sql trino://jovyan@trino-vastdb:8080/vast

%%sql
SELECT parent_path, name, size, atime
FROM "bucket|schema".table
WHERE element_type = 'FILE'
  AND user_tags['DataClassification'] = 'hot'
LIMIT 100
```

---

## Docker Compose Key Design

### Services
- **jupyter-vastdb**: Jupyter Lab on port 8888 (bound to MGMT_IP)
- **trino-vastdb**: Trino coordinator on port 8080

### Networking
- Custom bridge network: `trino-network`
- Services communicate by hostname: `trino-vastdb`

### Volumes
- Trino: `./trino:/etc/trino` (read-only config)
- Jupyter: `./notebooks:/home/jovyan/work` (read-write workspace)

### Dependencies
- Jupyter depends on Trino (starts second)
- Both on same network for direct communication

---

## Data Generation

### S3 Object Tagging Pattern
```bash
python generate_demo_s3_tags.py bucket-name \
  --endpoint-url http://172.200.204.100 \
  --num-files 1000
```

**Tags generated:**
- DataClassification: hot/warm/cold
- Department: engineering, marketing, finance, operations, hr
- Project: project-alpha, beta, gamma, delta, legacy
- Environment: production, staging, development, testing
- RetentionPolicy, Confidential, Backup, ArchiveCandidate

### Query Example
```sql
SELECT 
    user_tags['Department'] as dept,
    COUNT(*) as files,
    SUM(size) as bytes
FROM "bucket|schema".table
WHERE contains(map_keys(user_tags), 'Department')
GROUP BY user_tags['Department']
```

---

## Integration with vast-demo-stack

### High Priority (Do First)

1. **Copy Trino configuration**:
   - `trino/config.properties` → backend config
   - `trino/jvm.config` → JVM tuning
   - `trino/catalog/vast.properties` → connector

2. **Add Python dependencies**:
   - `vastdb` (SDK)
   - `trino` (SQL client)
   - `sqlalchemy-trino` (ORM)
   - `jupysql` (magic SQL)

3. **Update docker-compose.yml**:
   - Add Trino service
   - Add custom network
   - Set MGMT_IP port binding for Jupyter

### Medium Priority (Enhance)

4. **Implement credential loading**:
   - Use ConfigParser pattern
   - Separate SDK vs Trino credentials
   - Support environment variable overrides

5. **Add data classification**:
   - Implement S3 object tagging
   - Create file age analytics queries
   - Add tag-based filtering endpoints

### Nice to Have (Polish)

6. **Jupyter integration**:
   - Add SQL magic support
   - Create analysis notebooks
   - Implement notebook templates

---

## Common Pitfalls to Avoid

1. **Memory Configuration**
   - Don't forget `memory.heap-headroom-per-node=4GB`
   - It prevents OOM that max-memory allows

2. **Schema Separator**
   - Without `enable_custom_schema_separator=true`
   - Can't use `bucket|schema.table` syntax

3. **Timeout Configuration**
   - Default 2-minute timeout is too short for analytics
   - Always set `vast.http-client.*-timeout=60m`

4. **Credential Separation**
   - Don't mix Trino (env vars) and SDK (config file) credentials
   - Different layers, different purposes

5. **Port Binding**
   - Jupyter: Use `${MGMT_IP}:8888:8888` (specific interface)
   - Trino: Use `8080:8080` (all interfaces, internal only)

---

## Performance Tuning Quick Reference

### For Large Datasets (> 1TB)
- Increase `num_of_splits` to 64
- Increase `task.concurrency` to 128
- Increase heap to 48GB

### For Complex Analytics
- Increase `memory.heap-headroom-per-node` to 8GB
- Increase `query.max-total-memory` to 40GB
- Enable query profiling

### For Fast Queries
- Reduce `query.client.timeout` to 10s
- Enable query result caching (Enterprise)
- Use smaller splits (16 instead of 32)

---

## Documentation Location

Two comprehensive guides are available:

1. **vast_analytics_analysis.md** (19KB)
   - Architecture overview
   - Service descriptions
   - Credential patterns
   - Comparison with vast-demo-stack

2. **vast_analytics_detailed_reference.md** (17KB)
   - File location map
   - Configuration deep dives
   - Query examples
   - Performance tuning
   - Migration checklist

Both are in `/Users/mrunal.modi/GitHub/vast-demo-stack/`

---

## Next Steps

1. Read the comprehensive guides (above)
2. Study the actual configuration files in vast-analytics
3. Understand the Jupyter notebooks (SDK vs SQL patterns)
4. Plan integration with vast-demo-stack
5. Test configurations in dev environment first

---

## Quick Reference: File Locations

All files in `/Users/mrunal.modi/GitHub/vast-analytics/`:

```
├── trino/
│   ├── config.properties          (Trino core)
│   ├── jvm.config                 (JVM tuning)
│   ├── node.properties            (Node identity)
│   └── catalog/vast.properties    (VAST connector)
├── notebooks/
│   ├── _credentials.conf          (SDK creds)
│   ├── vastdb-python-catalog.ipynb
│   ├── vastdb-trino-catalog.ipynb
│   └── vastdb-trino-catalog-tags.ipynb
├── .env                           (Production settings)
├── .env.sample                    (Template)
├── docker-compose.yml             (Services)
├── Dockerfile                     (Jupyter image)
├── generate_demo_data.py          (NFS data gen)
└── generate_demo_s3_tags.py       (S3 tagging)
```

---

## Contact / Questions

- Review the comprehensive documents in vast-demo-stack
- Examine actual files in vast-analytics repository
- Test configuration values in development first
- Document any customizations for your environment


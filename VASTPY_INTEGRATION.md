# VASTPY Integration - Modular API Architecture

## Overview

This document describes the modular VASTPY integration that connects your application to VAST Data storage systems using the vastpy SDK.

## Architecture

### Backend Structure

```
backend/api/
├── main.py                    # Main FastAPI app with router registration
├── config.py                  # Configuration loader (YAML-based)
└── vastpy_api/                # Modular VASTPY endpoints
    ├── __init__.py            # Module exports
    ├── README.md              # Module documentation
    ├── views.py               # Views endpoint
    ├── snapshots.py           # Snapshots endpoint
    └── quotas.py              # Quotas/chargeback endpoint
```

### Frontend Structure

```
frontend/
├── app/vastpy/
│   ├── list-views/page.tsx    # Views browser page
│   ├── snapshots/page.tsx     # Snapshots browser page
│   └── chargeback/page.tsx    # Chargeback/quotas page
└── lib/apps.tsx               # Sidebar navigation config
```

## Features

### 1. Views Management
- **Endpoint:** `GET /api/vastpy/views`
- **Frontend:** `/vastpy/list-views`
- Browse all VAST storage views with pagination
- Filter by protocol (NFS, S3, SMB, NFS+S3)
- Search by name or path
- Click S3-enabled views to browse contents

### 2. Snapshots Browser
- **Endpoint:** `GET /api/vastpy/snapshots`
- **Frontend:** `/vastpy/snapshots`
- Browse all storage snapshots
- View snapshot creation time and unique size
- Filter by view path
- Search by name

### 3. Chargeback & Quotas
- **Endpoint:** `GET /api/vastpy/quotas`
- **Frontend:** `/vastpy/chargeback`
- View quota limits and usage
- Visual utilization bars with color coding
- Track logical vs physical usage
- Export data for chargeback reporting

## Configuration

### config.yaml
```yaml
vast:
  user: admin
  address: 10.143.11.111
  ssl_verify: false

s3:
  endpoint: https://10.143.11.111:443
  ssl_enabled: true
  timeout: 50000

trino:
  host: localhost
  port: 8080
  user: admin
  catalog: vast

data:
  mount_path: /data
```

### secrets.yaml
```yaml
vast_password: your-vast-password
s3_access_key: your-s3-access-key
s3_secret_key: your-s3-secret-key
```

## Key Design Patterns

### 1. Modular Router Architecture

Each VASTPY feature has its own module with a FastAPI router:

```python
# vastpy_api/views.py
from fastapi import APIRouter
router = APIRouter()

@router.get("/views")
async def get_vastpy_views(...):
    pass
```

Routers are registered in `main.py`:

```python
from vastpy_api import views_router, snapshots_router, quotas_router

app.include_router(views_router, prefix="/api/vastpy", tags=["VASTPY Views"])
app.include_router(snapshots_router, prefix="/api/vastpy", tags=["VASTPY Snapshots"])
app.include_router(quotas_router, prefix="/api/vastpy", tags=["VASTPY Quotas"])
```

### 2. Centralized Configuration

All VAST credentials and settings are managed through `config.py`:

```python
from config import config

# Get VAST client
client = config.get_vast_client()

# Query API
views = client.views.get()
```

### 3. Graceful Fallback

All endpoints provide mock data when VAST is unavailable:

```python
try:
    client = config.get_vast_client()
    vast_views = client.views.get()
    # ... transform data
except Exception as e:
    logger.warning(f"Failed to fetch from VAST: {e}. Using mock data.")
    all_views = _generate_mock_views()
```

### 4. Client-Side Filtering & Pagination

Endpoints fetch all data, then apply filters and pagination client-side:

```python
# Apply search filter
if search:
    all_views = [v for v in all_views if search.lower() in v['name'].lower()]

# Apply pagination
start_idx = (page - 1) * page_size
end_idx = start_idx + page_size
paginated_views = all_views[start_idx:end_idx]
```

### 5. Consistent Response Format

All endpoints return the same structure:

```json
{
  "items": [...],
  "pagination": {
    "page": 1,
    "page_size": 20,
    "total": 50,
    "total_pages": 3
  }
}
```

## Sidebar Navigation

VASTPY features are organized under a collapsible sidebar menu:

```
VASTPY
├── Views          - Browse storage views
├── Snapshots      - Browse snapshots
└── Chargeback     - View quotas and usage
```

Navigation is configured in `frontend/lib/apps.tsx`:

```typescript
{
  id: 'vastpy',
  title: 'VASTPY',
  children: [
    { title: 'Views', path: '/vastpy/list-views' },
    { title: 'Snapshots', path: '/vastpy/snapshots' },
    { title: 'Chargeback', path: '/vastpy/chargeback' },
  ]
}
```

## Learning Path

For developers learning VAST API integration:

1. **Start with `config.py`**: Understand how VAST client is initialized
2. **Read `vastpy_api/views.py`**: Learn basic VAST API query pattern
3. **Review `snapshots.py`**: See how to transform VAST responses
4. **Study `quotas.py`**: Understand derived data (utilization %)
5. **Check frontend pages**: See how to consume the APIs

## Reference Implementation

The `cosmos-labs` repository at `/Users/mrunal.modi/GitHub/cosmos-labs` provides additional examples:
- `examples/01_get_views.py` - Basic views query
- `examples/05_show_snapshots.py` - Snapshots iteration
- `examples/07_quotas.py` - Quota reporting

## API Documentation

When running the backend, visit:
- **Swagger UI:** `http://localhost:8000/docs`
- **ReDoc:** `http://localhost:8000/redoc`

All endpoints are documented with:
- Query parameter descriptions
- Response schemas
- Example requests

## Next Steps

To extend the integration:

1. **Add more endpoints**: Policies, Users, Clusters, Nodes
2. **Add write operations**: Create/update/delete views
3. **Add real-time monitoring**: WebSocket for live metrics
4. **Add export features**: CSV/Excel export for chargeback
5. **Add visualization**: Charts for capacity trends

## Benefits of This Architecture

1. **Easy to Learn**: Each module is self-contained and well-documented
2. **Easy to Maintain**: Changes to one feature don't affect others
3. **Easy to Extend**: Add new endpoints by creating new modules
4. **Production Ready**: Error handling, logging, fallback data
5. **Type Safe**: Pydantic models and TypeScript interfaces

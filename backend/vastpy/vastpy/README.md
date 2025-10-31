# VASTPY API Module

Modular endpoints for VAST Data management system integration using the vastpy SDK.

## Overview

This module provides clean, organized API endpoints for querying VAST storage systems. Each endpoint module is self-contained and easy to understand, making it simple to learn VAST API integration patterns.

## Module Structure

```
vastpy_api/
├── __init__.py       # Module exports and router registration
├── views.py          # Storage views endpoints
├── snapshots.py      # Snapshots endpoints
├── quotas.py         # Quotas/chargeback endpoints
└── README.md         # This file
```

## Endpoints

### Views (`views.py`)

**Endpoint:** `GET /api/vastpy/views`

List all VAST storage views with pagination and filtering.

**Query Parameters:**
- `page` (int): Page number (default: 1)
- `page_size` (int): Items per page (default: 20, max: 100)
- `search` (str): Search term for name or path
- `protocol` (str): Filter by protocol (NFS, S3, SMB, NFS+S3)

**Response:**
```json
{
  "views": [
    {
      "id": 1,
      "name": "genomics-001",
      "path": "/vast/views/genomics-001",
      "size": 1099511627776,
      "protocol": "NFS+S3",
      "created": "2025-10-15T12:00:00Z",
      "quota_gb": 1000,
      "policy": "high-performance",
      "bucket": "genomics-001-bucket"
    }
  ],
  "pagination": {
    "page": 1,
    "page_size": 20,
    "total": 50,
    "total_pages": 3
  }
}
```

### Snapshots (`snapshots.py`)

**Endpoint:** `GET /api/vastpy/snapshots`

List all VAST storage snapshots with pagination and filtering.

**Query Parameters:**
- `page` (int): Page number (default: 1)
- `page_size` (int): Items per page (default: 20, max: 100)
- `search` (str): Search term for name or path
- `view_path` (str): Filter by view path

**Response:**
```json
{
  "snapshots": [
    {
      "id": 1,
      "name": "snap-001",
      "path": "/vast/views/genomics-001/.snapshot/snap-001",
      "created": "2025-10-30T08:00:00Z",
      "unique_size": 52428800,
      "view_path": "/vast/views/genomics-001",
      "enabled": true
    }
  ],
  "pagination": {
    "page": 1,
    "page_size": 20,
    "total": 30,
    "total_pages": 2
  }
}
```

### Quotas (`quotas.py`)

**Endpoint:** `GET /api/vastpy/quotas`

List VAST storage quotas for chargeback and usage reporting.

**Query Parameters:**
- `page` (int): Page number (default: 1)
- `page_size` (int): Items per page (default: 20, max: 100)
- `search` (str): Search term for name or path
- `view_path` (str): Filter by view path

**Response:**
```json
{
  "quotas": [
    {
      "id": 1,
      "name": "genomics-001",
      "path": "/vast/views/genomics-001",
      "hard_quota_gb": 5000,
      "soft_quota_gb": 4500,
      "logical_used_gb": 3200,
      "physical_used_gb": 2560,
      "utilization_percent": 64.0,
      "policy": "high-performance",
      "created": "2025-10-15T12:00:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "page_size": 20,
    "total": 25,
    "total_pages": 2
  }
}
```

## Usage Pattern

### 1. Configuration

The module uses the global `config` object from `backend/api/config.py`:

```python
from ..config import config

# Get VAST client
client = config.get_vast_client()
```

### 2. Query VAST API

```python
# Query views
vast_views = client.views.get()

# Query snapshots
vast_snapshots = client.snapshots.get()
```

### 3. Transform Data

Each endpoint transforms VAST API responses into a consistent, user-friendly format:

```python
all_views = []
for idx, view in enumerate(vast_views):
    all_views.append({
        "id": view.get('id', idx + 1),
        "name": ...,
        "path": ...,
        # ... other fields
    })
```

### 4. Apply Filters

Client-side filtering for search and specific criteria:

```python
if search:
    search_lower = search.lower()
    all_views = [
        v for v in all_views
        if search_lower in v['name'].lower() or search_lower in v['path'].lower()
    ]
```

### 5. Pagination

Client-side pagination for better UX:

```python
total = len(all_views)
total_pages = (total + page_size - 1) // page_size
start_idx = (page - 1) * page_size
end_idx = start_idx + page_size
paginated_views = all_views[start_idx:end_idx]
```

### 6. Error Handling

Graceful fallback to mock data when VAST is unavailable:

```python
try:
    client = config.get_vast_client()
    vast_views = client.views.get()
    # ... transform data
except Exception as e:
    logger.warning(f"Failed to fetch from VAST: {e}. Using mock data.")
    all_views = _generate_mock_views()
```

## Adding New Endpoints

To add a new VASTPY endpoint:

1. **Create new module** (e.g., `policies.py`):
```python
from fastapi import APIRouter, Query
import logging
from ..config import config

router = APIRouter()
logger = logging.getLogger(__name__)

@router.get("/policies")
async def get_vastpy_policies(...):
    # Your implementation
    pass
```

2. **Export in `__init__.py`**:
```python
from .policies import router as policies_router
__all__ = [..., 'policies_router']
```

3. **Register in `main.py`**:
```python
from vastpy_api import policies_router
app.include_router(policies_router, prefix="/api/vastpy", tags=["VASTPY Policies"])
```

## Learning Resources

- **VAST API Documentation**: Refer to VAST Data management API docs
- **cosmos-labs**: Reference implementation at `/Users/mrunal.modi/GitHub/cosmos-labs`
- **vastpy SDK**: Python SDK for VAST management API

## Best Practices

1. **Use logging**: Always log when VAST queries succeed or fail
2. **Mock data fallback**: Provide mock data for development/demo
3. **Consistent format**: Transform VAST responses to consistent JSON structure
4. **Error handling**: Catch exceptions and return meaningful errors
5. **Documentation**: Document query parameters and response format
6. **Pagination**: Always support pagination for large datasets

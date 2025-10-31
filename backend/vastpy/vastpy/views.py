"""
VAST Views API
Endpoints for querying and managing VAST storage views
"""

from fastapi import APIRouter, Query
from typing import List, Dict, Any
import logging

from ..config import config

router = APIRouter()
logger = logging.getLogger(__name__)


@router.get("/views")
async def get_vastpy_views(
    page: int = Query(1, ge=1, description="Page number"),
    page_size: int = Query(20, ge=1, le=100, description="Items per page"),
    search: str = Query("", description="Search term for name or path"),
    protocol: str = Query("", description="Filter by protocol (NFS, S3, SMB)")
):
    """
    Get VAST storage views with pagination and filtering using vastpy

    This endpoint queries the VAST management system for all storage views,
    transforms the data into a consistent format, and applies client-side
    pagination and filtering.

    Args:
        page: Page number (1-indexed)
        page_size: Number of items per page (max 100)
        search: Filter views by name or path (case-insensitive)
        protocol: Filter by protocol type (NFS, S3, SMB, NFS+S3)

    Returns:
        JSON object with views list and pagination metadata
    """
    try:
        # Get VAST client
        client = config.get_vast_client()

        # Query all views from VAST
        vast_views = client.views.get()
        logger.info(f"Retrieved {len(vast_views)} views from VAST")

        # Transform VAST API response to consistent format
        all_views = []
        for idx, view in enumerate(vast_views):
            # Extract protocol information
            protocols = view.get('protocols', [])
            protocol_str = '+'.join(protocols) if protocols else 'Unknown'

            # Extract path and derive name
            path = view.get('path', '')
            name = path.split('/')[-1] if path else f"view-{idx+1}"

            all_views.append({
                "id": view.get('id', idx + 1),
                "name": name,
                "path": path,
                "size": view.get('logical_capacity', 0),
                "protocol": protocol_str,
                "created": view.get('created', ''),
                "quota_gb": view.get('hard_quota', 0) // (1024**3) if view.get('hard_quota') else 0,
                "policy": view.get('policy_name', 'default'),
                "bucket": view.get('bucket', ''),
            })

    except Exception as e:
        logger.warning(f"Failed to fetch views from VAST: {e}. Using mock data.")

        # Fallback to mock data for demo/development
        all_views = _generate_mock_views()

    # Apply search filter (case-insensitive)
    if search:
        search_lower = search.lower()
        all_views = [
            v for v in all_views
            if search_lower in v['name'].lower() or search_lower in v['path'].lower()
        ]

    # Apply protocol filter
    if protocol:
        all_views = [v for v in all_views if protocol in v['protocol']]

    # Client-side pagination
    total = len(all_views)
    total_pages = (total + page_size - 1) // page_size
    start_idx = (page - 1) * page_size
    end_idx = start_idx + page_size
    paginated_views = all_views[start_idx:end_idx]

    return {
        "views": paginated_views,
        "pagination": {
            "page": page,
            "page_size": page_size,
            "total": total,
            "total_pages": total_pages
        }
    }


def _generate_mock_views() -> List[Dict[str, Any]]:
    """
    Generate mock VAST views for demo/development purposes

    Returns:
        List of 20 mock views with varied protocols and configurations
    """
    protocols = ['NFS', 'S3', 'SMB', 'NFS+S3']
    policies = ['default', 'high-performance', 'capacity', 'archive']

    mock_views = []
    for i in range(1, 21):
        protocol = protocols[i % len(protocols)]
        policy = policies[i % len(policies)]

        mock_views.append({
            "id": i,
            "name": f"view-{i:03d}",
            "path": f"/vast/views/view-{i:03d}",
            "size": (i * 1024**3) * (i % 5 + 1),  # Varied sizes
            "protocol": protocol,
            "created": f"2025-10-{(i % 28) + 1:02d}T12:00:00Z",
            "quota_gb": (i % 10 + 1) * 100,
            "policy": policy,
            "bucket": f"bucket-{i:03d}" if 'S3' in protocol else '',
        })

    return mock_views

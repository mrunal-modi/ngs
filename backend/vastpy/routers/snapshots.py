"""
VAST Snapshots API
Endpoints for querying and managing VAST storage snapshots
"""

from fastapi import APIRouter, Query, HTTPException
from typing import List, Dict, Any
import logging
from datetime import datetime, timedelta

# Import config and REST API helper from views module
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent.parent))
from config import config
from routers.views import call_vast_api

router = APIRouter()
logger = logging.getLogger(__name__)


@router.get("/snapshots")
async def get_vastpy_snapshots(
    page: int = Query(1, ge=1, description="Page number"),
    page_size: int = Query(20, ge=1, le=100, description="Items per page"),
    search: str = Query("", description="Search term for name or path"),
    view_path: str = Query("", description="Filter by view path")
):
    """
    Get VAST storage snapshots with pagination and filtering using vastpy

    This endpoint queries the VAST management system for all snapshots,
    transforms the data into a consistent format, and applies client-side
    pagination and filtering.

    Args:
        page: Page number (1-indexed)
        page_size: Number of items per page (max 100)
        search: Filter snapshots by name or path (case-insensitive)
        view_path: Filter snapshots by view path

    Returns:
        JSON object with snapshots list and pagination metadata
    """
    try:
        # Call VAST REST API to get snapshots
        vast_response = call_vast_api("/snapshots")

        # Handle different response formats from VAST API
        if isinstance(vast_response, list):
            vast_snapshots = vast_response
        elif isinstance(vast_response, dict) and 'data' in vast_response:
            vast_snapshots = vast_response['data']
        else:
            vast_snapshots = []

        logger.info(f"Retrieved {len(vast_snapshots)} snapshots from VAST")

        # Transform VAST API response to consistent format
        all_snapshots = []
        for idx, snapshot in enumerate(vast_snapshots):
            # Extract snapshot information
            name = snapshot.get('name', f"snapshot-{idx+1}")
            path = snapshot.get('path', '')
            created = snapshot.get('created', '')
            unique_phys = snapshot.get('unique_phys_estimation', 0)
            snapshot_id = snapshot.get('id', idx + 1)

            all_snapshots.append({
                "id": snapshot_id,
                "name": name,
                "path": path,
                "created": created,
                "unique_size": unique_phys,
                "view_path": path.rsplit('/', 1)[0] if path else '',
                "enabled": snapshot.get('enabled', True),
            })

    except HTTPException:
        # Re-raise HTTP exceptions from call_vast_api
        raise
    except Exception as e:
        logger.warning(f"Failed to fetch snapshots from VAST: {e}. Using mock data.")

        # Fallback to mock data for demo/development
        all_snapshots = _generate_mock_snapshots()

    # Apply search filter (case-insensitive)
    if search:
        search_lower = search.lower()
        all_snapshots = [
            s for s in all_snapshots
            if search_lower in s['name'].lower() or search_lower in s['path'].lower()
        ]

    # Apply view_path filter
    if view_path:
        all_snapshots = [s for s in all_snapshots if view_path in s['view_path']]

    # Client-side pagination
    total = len(all_snapshots)
    total_pages = (total + page_size - 1) // page_size
    start_idx = (page - 1) * page_size
    end_idx = start_idx + page_size
    paginated_snapshots = all_snapshots[start_idx:end_idx]

    return {
        "snapshots": paginated_snapshots,
        "pagination": {
            "page": page,
            "page_size": page_size,
            "total": total,
            "total_pages": total_pages
        }
    }


def _generate_mock_snapshots() -> List[Dict[str, Any]]:
    """
    Generate mock VAST snapshots for demo/development purposes

    Returns:
        List of 30 mock snapshots with varied view paths and sizes
    """
    mock_snapshots = []
    base_time = datetime.now()

    for i in range(1, 31):
        view_num = (i % 10) + 1
        snapshot_time = base_time - timedelta(days=i, hours=i % 24)

        mock_snapshots.append({
            "id": i,
            "name": f"snap-{i:03d}",
            "path": f"/vast/views/view-{view_num:03d}/.snapshot/snap-{i:03d}",
            "created": snapshot_time.strftime("%Y-%m-%dT%H:%M:%SZ"),
            "unique_size": (i * 1024**2) * (i % 10 + 1),  # Varied sizes in MB
            "view_path": f"/vast/views/view-{view_num:03d}",
            "enabled": i % 5 != 0,  # Every 5th snapshot is disabled
        })

    return mock_snapshots

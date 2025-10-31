"""
VAST Quotas API (Chargeback)
Endpoints for querying VAST storage quotas and usage data for chargeback
"""

from fastapi import APIRouter, Query, HTTPException
from typing import List, Dict, Any
import logging

# Import config and REST API helper from views module
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent.parent))
from config import config
from routers.views import call_vast_api

router = APIRouter()
logger = logging.getLogger(__name__)


@router.get("/quotas")
async def get_vastpy_quotas(
    page: int = Query(1, ge=1, description="Page number"),
    page_size: int = Query(20, ge=1, le=100, description="Items per page"),
    search: str = Query("", description="Search term for path or name"),
    view_path: str = Query("", description="Filter by view path")
):
    """
    Get VAST storage quotas for chargeback with pagination and filtering

    This endpoint queries the VAST management system for quota information,
    which can be used for chargeback and usage reporting. It shows capacity
    usage, limits, and utilization percentages.

    Args:
        page: Page number (1-indexed)
        page_size: Number of items per page (max 100)
        search: Filter quotas by path or name (case-insensitive)
        view_path: Filter quotas by specific view path

    Returns:
        JSON object with quotas list and pagination metadata
    """
    try:
        # Call VAST REST API to get views (which contain quota information)
        # Note: VAST API provides quota data through views
        vast_response = call_vast_api("/views")

        # Handle different response formats from VAST API
        if isinstance(vast_response, list):
            vast_views = vast_response
        elif isinstance(vast_response, dict) and 'data' in vast_response:
            vast_views = vast_response['data']
        else:
            vast_views = []

        logger.info(f"Retrieved {len(vast_views)} views for quota data from VAST")

        # Transform VAST API response to quota/chargeback format
        all_quotas = []
        for idx, view in enumerate(vast_views):
            path = view.get('path', '')
            name = path.split('/')[-1] if path else f"view-{idx+1}"

            # Extract quota and usage information
            hard_quota = view.get('hard_quota', 0)
            soft_quota = view.get('soft_quota', 0)
            logical_capacity = view.get('logical_capacity', 0)
            physical_capacity = view.get('physical_capacity', 0)

            # Calculate utilization percentage
            utilization = 0
            if hard_quota > 0:
                utilization = (logical_capacity / hard_quota) * 100

            all_quotas.append({
                "id": view.get('id', idx + 1),
                "name": name,
                "path": path,
                "hard_quota_gb": hard_quota // (1024**3) if hard_quota else 0,
                "soft_quota_gb": soft_quota // (1024**3) if soft_quota else 0,
                "logical_used_gb": logical_capacity // (1024**3),
                "physical_used_gb": physical_capacity // (1024**3),
                "utilization_percent": round(utilization, 2),
                "policy": view.get('policy_name', 'default'),
                "created": view.get('created', ''),
            })

    except HTTPException:
        # Re-raise HTTP exceptions from call_vast_api
        raise
    except Exception as e:
        logger.warning(f"Failed to fetch quotas from VAST: {e}. Using mock data.")

        # Fallback to mock data for demo/development
        all_quotas = _generate_mock_quotas()

    # Apply search filter (case-insensitive)
    if search:
        search_lower = search.lower()
        all_quotas = [
            q for q in all_quotas
            if search_lower in q['name'].lower() or search_lower in q['path'].lower()
        ]

    # Apply view_path filter
    if view_path:
        all_quotas = [q for q in all_quotas if view_path in q['path']]

    # Client-side pagination
    total = len(all_quotas)
    total_pages = (total + page_size - 1) // page_size
    start_idx = (page - 1) * page_size
    end_idx = start_idx + page_size
    paginated_quotas = all_quotas[start_idx:end_idx]

    return {
        "quotas": paginated_quotas,
        "pagination": {
            "page": page,
            "page_size": page_size,
            "total": total,
            "total_pages": total_pages
        }
    }


def _generate_mock_quotas() -> List[Dict[str, Any]]:
    """
    Generate mock VAST quotas for demo/development purposes

    Returns:
        List of 25 mock quotas with varied usage and limits
    """
    policies = ['default', 'high-performance', 'capacity', 'archive']

    mock_quotas = []
    for i in range(1, 26):
        policy = policies[i % len(policies)]
        hard_quota_gb = (i % 10 + 1) * 1000  # 1TB to 10TB
        soft_quota_gb = int(hard_quota_gb * 0.9)  # 90% of hard quota

        # Varied utilization levels
        if i % 5 == 0:  # High utilization
            logical_used_gb = int(hard_quota_gb * 0.95)
        elif i % 3 == 0:  # Medium utilization
            logical_used_gb = int(hard_quota_gb * 0.65)
        else:  # Low utilization
            logical_used_gb = int(hard_quota_gb * 0.35)

        physical_used_gb = int(logical_used_gb * 0.8)  # 80% dedup/compression
        utilization = (logical_used_gb / hard_quota_gb) * 100

        mock_quotas.append({
            "id": i,
            "name": f"view-{i:03d}",
            "path": f"/vast/views/view-{i:03d}",
            "hard_quota_gb": hard_quota_gb,
            "soft_quota_gb": soft_quota_gb,
            "logical_used_gb": logical_used_gb,
            "physical_used_gb": physical_used_gb,
            "utilization_percent": round(utilization, 2),
            "policy": policy,
            "created": f"2025-10-{(i % 28) + 1:02d}T12:00:00Z",
        })

    return mock_quotas

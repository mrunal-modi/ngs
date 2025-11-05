"""
VAST Views API
Endpoints for querying and managing VAST storage views
"""

from fastapi import APIRouter, Query, HTTPException
from fastapi.responses import RedirectResponse
from typing import List, Dict, Any
import logging
import requests

# Import config from same level (absolute import, not relative)
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent.parent))
from config import config

router = APIRouter()
logger = logging.getLogger(__name__)


def call_vast_api(endpoint: str, method: str = "GET", params: dict = None, **kwargs) -> Any:
    """
    Call VAST REST API endpoint

    Args:
        endpoint: API endpoint path (e.g., "/views", "/snapshots")
        method: HTTP method (GET, POST, PUT, DELETE)
        params: Query parameters to pass to the API
        **kwargs: Additional arguments to pass to requests

    Returns:
        JSON response from VAST API

    Raises:
        HTTPException: If API call fails
    """
    try:
        base_url = config.get_vast_api_url()
        url = f"{base_url}{endpoint}"
        auth = config.get_vast_auth()
        verify_ssl = config.get_ssl_verify()

        # Disable SSL warnings if SSL verification is disabled
        if not verify_ssl:
            import urllib3
            urllib3.disable_warnings(urllib3.exceptions.InsecureRequestWarning)

        response = requests.request(
            method=method,
            url=url,
            auth=auth,
            verify=verify_ssl,
            timeout=30,
            params=params,
            **kwargs
        )
        response.raise_for_status()
        return response.json()

    except requests.exceptions.HTTPError as e:
        logger.error(f"VAST API HTTP error: {e}")
        raise HTTPException(status_code=e.response.status_code, detail=str(e))
    except requests.exceptions.ConnectionError as e:
        logger.error(f"VAST API connection error: {e}")
        raise HTTPException(status_code=503, detail=f"Cannot connect to VAST: {e}")
    except requests.exceptions.Timeout as e:
        logger.error(f"VAST API timeout: {e}")
        raise HTTPException(status_code=504, detail="VAST API request timed out")
    except Exception as e:
        logger.error(f"VAST API error: {e}")
        raise HTTPException(status_code=500, detail=f"VAST API error: {e}")


@router.get("/views")
async def get_vastpy_views(
    page: int = Query(1, ge=1, description="Page number"),
    page_size: int = Query(20, ge=1, le=10000, description="Items per page"),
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
        page_size: Number of items per page (max 10000)
        search: Filter views by name or path (case-insensitive)
        protocol: Filter by protocol type (NFS, S3, SMB, NFS+S3)

    Returns:
        JSON object with views list and pagination metadata
    """
    all_views = []
    try:
        # Build query parameters for VAST API
        params = {}

        # Add path filter if configured
        path_filter = config.get_path_filter()
        if path_filter:
            params['path__icontains'] = path_filter
            logger.info(f"Applying path filter: {path_filter}")

        # Add fields parameter (like VMS browser does)
        params['fields'] = 'path,alias,share,bucket,bucket_owner,policy,protocols,physical_capacity,logical_capacity,created,tenant_name,qos_policy,id,policy_id,qos_policy_id,tenant_id'

        # Call VAST REST API to get views
        vast_response = call_vast_api("/views", params=params)

        # Handle different response formats from VAST API
        if isinstance(vast_response, list):
            vast_views = vast_response
        elif isinstance(vast_response, dict) and 'data' in vast_response:
            vast_views = vast_response['data']
        else:
            vast_views = []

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

    except HTTPException as e:
        # VAST API not reachable - use mock data for demo
        logger.warning(f"VAST API not reachable (HTTP {e.status_code}). Using mock data.")
        all_views = _generate_mock_views()
    except Exception as e:
        logger.warning(f"Failed to fetch views from VAST: {e}. Using mock data.")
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
        List of mock views with varied protocols and configurations
    """
    protocols = ['NFS', 'S3', 'SMB', 'NFS+S3']
    policies = ['default', 'high-performance', 'capacity', 'archive']

    # Start with the actual default bucket
    mock_views = [{
        "id": 1,
        "name": "jupyter-notebooks",
        "path": "/mmodi/jupyter-notebooks",
        "size": 10 * 1024**3,  # 10GB
        "protocol": "NFS+S3",
        "created": "2025-10-01T12:00:00Z",
        "quota_gb": 10240,  # 10TB
        "policy": "default",
        "bucket": "mmodi-jupyter-notebooks",
    }]

    # Add more mock views
    for i in range(2, 21):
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


@router.get("/swagger-redirect")
async def swagger_redirect():
    """
    Redirect to VAST VMS Swagger UI

    This endpoint returns a redirect to the VAST Management System's
    Swagger API documentation at https://<VMS_IP>/api

    The VMS address is read from config.yaml (vast.address setting)
    """
    try:
        # Get VAST VMS address from config
        vms_address = config.get_vast_api_url()  # Returns https://var204.selab.vastdata.com/api

        # The Swagger UI is at the /api endpoint (same as API base)
        swagger_url = vms_address

        logger.info(f"Redirecting to VAST Swagger UI at: {swagger_url}")

        return RedirectResponse(url=swagger_url, status_code=302)

    except Exception as e:
        logger.error(f"Failed to get VAST Swagger URL: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Cannot determine VAST VMS address: {e}"
        )


@router.get("/swagger-proxy")
async def swagger_proxy():
    """
    Proxy VAST VMS Swagger UI to allow iframe embedding

    This endpoint fetches the Swagger UI from VAST VMS and serves it
    without X-Frame-Options headers, allowing it to be embedded in an iframe.
    """
    try:
        from fastapi.responses import HTMLResponse

        # Get VAST VMS address from config
        vms_address = config.get_vast_api_url()
        auth = config.get_vast_auth()
        verify_ssl = config.get_ssl_verify()

        # Disable SSL warnings if SSL verification is disabled
        if not verify_ssl:
            import urllib3
            urllib3.disable_warnings(urllib3.exceptions.InsecureRequestWarning)

        logger.info(f"Proxying VAST Swagger UI from: {vms_address}")

        # Fetch the Swagger UI HTML
        response = requests.get(
            vms_address,
            auth=auth,
            verify=verify_ssl,
            timeout=30
        )
        response.raise_for_status()

        # Return HTML without X-Frame-Options headers
        return HTMLResponse(content=response.text)

    except requests.exceptions.HTTPError as e:
        logger.error(f"VAST Swagger proxy HTTP error: {e}")
        raise HTTPException(status_code=e.response.status_code, detail=str(e))
    except requests.exceptions.ConnectionError as e:
        logger.error(f"VAST Swagger proxy connection error: {e}")
        raise HTTPException(status_code=503, detail=f"Cannot connect to VAST: {e}")
    except Exception as e:
        logger.error(f"VAST Swagger proxy error: {e}")
        raise HTTPException(status_code=500, detail=f"Swagger proxy error: {e}")

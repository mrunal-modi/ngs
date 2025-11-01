"""
VAST S3 API
Endpoints for S3 configuration and bucket operations
"""

from fastapi import APIRouter
import logging

# Import config from same level (absolute import, not relative)
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent.parent))
from config import config

router = APIRouter()
logger = logging.getLogger(__name__)


@router.get("/s3/config")
async def get_s3_config():
    """
    Get S3 configuration (public, non-sensitive settings only)

    Returns:
        JSON object with S3 endpoint and default bucket
    """
    try:
        # Get S3 config from config.yaml (no secrets)
        s3_config = config._config.get("s3", {})

        return {
            "endpoint": s3_config.get("endpoint", ""),
            "region": s3_config.get("region", "us-east-1"),
            "default_bucket": s3_config.get("default_bucket", ""),
            "verify_ssl": s3_config.get("verify_ssl", False),
        }
    except Exception as e:
        logger.error(f"Error fetching S3 config: {e}")
        return {
            "endpoint": "",
            "region": "us-east-1",
            "default_bucket": "",
            "verify_ssl": False,
        }

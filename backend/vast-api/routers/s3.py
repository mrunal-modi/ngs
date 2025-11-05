"""
VAST S3 API
Endpoints for S3 configuration and bucket operations
"""

from fastapi import APIRouter
import logging
import yaml
from pathlib import Path

router = APIRouter()
logger = logging.getLogger(__name__)


def load_config():
    """Load config.yaml from standard locations"""
    possible_locations = [
        Path(__file__).parent.parent / "config.yaml",  # Backend root
        Path("/etc/vast/config.yaml"),  # Container location
    ]

    for config_path in possible_locations:
        if config_path.exists():
            try:
                with open(config_path, 'r') as f:
                    return yaml.safe_load(f) or {}
            except Exception as e:
                logger.error(f"Error loading {config_path}: {e}")

    return {}


@router.get("/config")
async def get_s3_config():
    """
    Get S3 SDK configuration (public, non-sensitive settings only)

    Returns:
        JSON object with S3 endpoint and default bucket
    """
    try:
        # Load config.yaml (no secrets)
        config_data = load_config()
        s3_config = config_data.get("s3", {})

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

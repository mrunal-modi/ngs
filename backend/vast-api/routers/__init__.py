"""
VASTPY API Module
Modular endpoints for VAST Data management system integration
"""

from .views import router as views_router
from .snapshots import router as snapshots_router
from .quotas import router as quotas_router
from .s3 import router as s3_router

__all__ = ['views_router', 'snapshots_router', 'quotas_router', 's3_router']

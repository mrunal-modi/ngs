"""
Configuration loader for VAST credentials
Follows the cosmos-labs pattern with config.yaml and secrets.yaml
"""
import os
import yaml
from pathlib import Path
from typing import Optional, Dict, Any

class Config:
    """Configuration for VAST connections"""

    def __init__(self):
        """Load configuration from YAML files"""
        # Try multiple locations for config files (for different environments)
        possible_locations = [
            Path(__file__).parent,  # Same directory as config.py (default)
            Path("/etc/vast"),      # System config location (Jupyter container)
        ]

        self.config_file = None
        self.secrets_file = None

        for location in possible_locations:
            config_path = location / "config.yaml"
            secrets_path = location / "secrets.yaml"
            if config_path.exists() and secrets_path.exists():
                self.config_file = config_path
                self.secrets_file = secrets_path
                break

        # Fallback to default location if not found
        if self.config_file is None:
            self.config_file = Path(__file__).parent / "config.yaml"
            self.secrets_file = Path(__file__).parent / "secrets.yaml"

        # Load config and secrets
        self._config = self._load_yaml(self.config_file)
        self._secrets = self._load_yaml(self.secrets_file)

        # VAST Management API
        self.VAST_USER = self._config.get("vast", {}).get("user", "admin")
        self.VAST_PASSWORD = self._secrets.get("vast_password", "")
        self.VAST_ADDRESS = self._config.get("vast", {}).get("address", "")
        self.VAST_PATH_FILTER = self._config.get("vast", {}).get("path_filter", "")

        # VAST S3 Configuration
        self.VAST_S3_ENDPOINT = self._config.get("s3", {}).get("endpoint", "")
        self.VAST_S3_ACCESS_KEY = self._secrets.get("s3_access_key", "")
        self.VAST_S3_SECRET_KEY = self._secrets.get("s3_secret_key", "")
        self.VAST_S3_SSL_ENABLED = self._config.get("s3", {}).get("ssl_enabled", True)
        self.VAST_S3_TIMEOUT = self._config.get("s3", {}).get("timeout", 50000)  # milliseconds

        # Trino Connection
        self.TRINO_HOST = self._config.get("trino", {}).get("host", "localhost")
        self.TRINO_PORT = self._config.get("trino", {}).get("port", 8080)
        self.TRINO_USER = self._config.get("trino", {}).get("user", "admin")
        self.TRINO_CATALOG = self._config.get("trino", {}).get("catalog", "vast")

        # Data mount path
        self.DATA_MOUNT_PATH = self._config.get("data", {}).get("mount_path", "/data")

    def _load_yaml(self, filepath: Path) -> Dict[Any, Any]:
        """Load YAML file, return empty dict if not found"""
        if not filepath.exists():
            print(f"Warning: {filepath} not found, using defaults")
            return {}

        try:
            with open(filepath, 'r') as f:
                return yaml.safe_load(f) or {}
        except Exception as e:
            print(f"Error loading {filepath}: {e}")
            return {}

    def is_vast_configured(self) -> bool:
        """Check if VAST credentials are configured"""
        return bool(self.VAST_ADDRESS and self.VAST_PASSWORD)

    def is_s3_configured(self) -> bool:
        """Check if S3 credentials are configured"""
        return bool(self.VAST_S3_ENDPOINT and self.VAST_S3_ACCESS_KEY and self.VAST_S3_SECRET_KEY)

    def is_trino_configured(self) -> bool:
        """Check if Trino is configured"""
        return bool(self.TRINO_HOST)

    def get_vast_api_url(self) -> str:
        """Get the base URL for VAST REST API"""
        if not self.is_vast_configured():
            raise ValueError("VAST not configured. Check config.yaml and secrets.yaml")

        address = self.VAST_ADDRESS
        # Ensure we have http:// or https:// prefix
        if not address.startswith('http://') and not address.startswith('https://'):
            address = f"http://{address}"

        return f"{address}/api"

    def get_vast_auth(self) -> tuple:
        """Get VAST authentication credentials as (username, password) tuple"""
        if not self.is_vast_configured():
            raise ValueError("VAST not configured. Check config.yaml and secrets.yaml")

        return (self.VAST_USER, self.VAST_PASSWORD)

    def get_ssl_verify(self) -> bool:
        """Get SSL verification setting"""
        return self._config.get("vast", {}).get("ssl_verify", True)

    def get_path_filter(self) -> Optional[str]:
        """Get path filter for views (if configured)"""
        filter_value = self._config.get("vast", {}).get("path_filter", "")
        return filter_value if filter_value else None

# Global config instance
config = Config()

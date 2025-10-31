# Backend Configuration

This backend uses YAML-based configuration following the **cosmos-labs** pattern.

## Configuration Files

### 1. `config.sample.yaml` (Committed to Git)
Template for environment-specific configuration. Copy to `config.yaml` and update.

```yaml
vast:
  address: "172.200.204.100"
  user: "admin"

s3:
  endpoint: "http://172.200.204.100:80"
  ssl_enabled: false
  timeout: 50000

trino:
  host: "localhost"
  port: 8080
```

### 2. `config.yaml` (Gitignored - DO NOT COMMIT)
Your actual environment configuration with real IP addresses.

### 3. `secrets.sample.yaml` (Committed to Git)
Template for credentials. Copy to `secrets.yaml` and fill in.

```yaml
vast_password: "your-password"
s3_access_key: "0TQEBZXURB7V5O1DZCR5"
s3_secret_key: "JpAViusIeu5m7AnsjX1XrgQ2RfLDcuYwdITBiETL"
```

### 4. `secrets.yaml` (Gitignored - DO NOT COMMIT)
Your actual credentials with real passwords and keys.

## Setup Instructions

### First Time Setup

1. **Copy the config template:**
   ```bash
   cd backend
   cp config.sample.yaml config.yaml
   nano config.yaml
   ```
   Update IP addresses, ports, S3 endpoint, etc. to match your environment.

2. **Copy the secrets template:**
   ```bash
   cp secrets.sample.yaml secrets.yaml
   nano secrets.yaml
   ```
   Fill in your VAST password and S3 credentials.

4. **Start the backend:**
   ```bash
   cd ..
   make start-backend
   ```

## Configuration Loading

The backend automatically loads configuration from both files:
- **config.py** reads `config.yaml` and `secrets.yaml` on startup
- Docker mounts these files into the container as read-only volumes
- No environment variables needed for VAST credentials!

## Security Benefits

✅ **Secrets never in Git**: `secrets.yaml` is gitignored
✅ **Easy to template**: Commit `config.yaml` and `secrets.sample.yaml`
✅ **Separation of concerns**: Non-sensitive vs sensitive data
✅ **Consistent pattern**: Same as cosmos-labs projects

## Architecture

```
Your Laptop                          Server (via VPN)
┌─────────────────┐                 ┌──────────────────────────┐
│ Frontend        │                 │ Docker: vast-api         │
│ .env.local:     │    HTTP/VPN     │ ├─ config.yaml          │
│ - API_URL only  │────────────────>│ ├─ secrets.yaml         │
│                 │                 │ └─ Reads both on startup │
│ (No secrets!)   │                 │                          │
└─────────────────┘                 └──────────┬───────────────┘
                                               │
                                               v
                                    ┌──────────────────┐
                                    │  VAST Storage    │
                                    └──────────────────┘
```

## Updating Configuration

### Change non-sensitive settings:
```bash
nano backend/config.yaml
make restart-backend
```

### Change credentials:
```bash
nano backend/secrets.yaml
make restart-backend
```

## Troubleshooting

**Error: "Warning: secrets.yaml not found"**
- Copy `secrets.sample.yaml` to `secrets.yaml`
- Fill in your credentials

**Error: "VAST not configured"**
- Check that `secrets.yaml` exists and has `vast_password`
- Check that `config.yaml` has `vast.address`
- Restart the backend: `make restart-backend`

**Check current configuration:**
```bash
# View loaded config (inside container)
docker exec vast-api python -c "from config import config; print(f'VAST: {config.VAST_ADDRESS}')"
```

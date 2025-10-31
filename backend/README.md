# Backend Configuration

This backend uses YAML-based configuration following the **cosmos-labs** pattern.

## Configuration Files

### 1. `config.yaml` (Committed to Git)
Non-sensitive configuration like IP addresses, ports, usernames, etc.

```yaml
vast:
  address: "192.168.1.100"
  user: "admin"

s3:
  endpoint: "https://192.168.1.100:9000"

trino:
  host: "localhost"
  port: 8080
```

### 2. `secrets.yaml` (Gitignored - DO NOT COMMIT)
Sensitive credentials like passwords and API keys.

```yaml
vast_password: "your-password"
s3_access_key: "your-access-key"
s3_secret_key: "your-secret-key"
```

### 3. `secrets.sample.yaml` (Committed to Git)
Template for users to create their own `secrets.yaml`.

## Setup Instructions

### First Time Setup

1. **Copy the secrets template:**
   ```bash
   cd backend
   cp secrets.sample.yaml secrets.yaml
   ```

2. **Edit `secrets.yaml` with your credentials:**
   ```bash
   nano secrets.yaml
   ```

3. **Edit `config.yaml` if needed:**
   ```bash
   nano config.yaml
   ```
   Update IP addresses, ports, etc. to match your environment.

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

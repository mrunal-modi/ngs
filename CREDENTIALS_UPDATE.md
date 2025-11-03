# Credentials Update Instructions

## Context
Separating S3 credentials from VASTDB credentials to avoid policy conflicts and enable proper permissions.

## What Changed

### Before (Single Credential Set)
- One access key (`0TQEBZXURB7V5O1DZCR5`) used for both S3 and VASTDB operations
- Policies: `mmodi-data-query` + `mmodi-s3-policy` (potential conflict)

### After (Separate Credentials)
- **VASTDB credentials**: Existing key (`0TQEBZXURB7V5O1DZCR5`) with `mmodi-data-query` policy
  - Used by: Trino SQL queries, Jupyter notebooks accessing VASTDB
- **S3 credentials**: New key with `mmodi-s3-policy` only
  - Used by: S3 Browser uploads/downloads, direct S3 access

## Steps to Update

### 1. Create New S3 Access Key in VAST UI
1. Go to VAST UI → Users → Select your user (mrunal modi)
2. Create a **new S3 access key**
3. Assign **ONLY** the `mmodi-s3-policy` to this new key
4. Copy the new access key and secret key

### 2. Update secrets.yaml on Server
SSH to server and edit `/home/mrunal.modi/vast-demo-stack/backend/secrets.yaml`:

```bash
ssh <user>@10.143.11.111
cd ~/vast-demo-stack/backend
vim secrets.yaml
```

Update the file to:

```yaml
# VAST Management API password
vast_password: "123456"

# S3 Credentials (for S3 Browser and direct S3 operations)
s3_endpoint: "http://172.200.204.100:80"
s3_data_endpoints: "http://172.200.204.100:80"
s3_access_key: "<YOUR_NEW_S3_ACCESS_KEY>"    # New key with mmodi-s3-policy
s3_secret_key: "<YOUR_NEW_S3_SECRET_KEY>"    # New secret

# VastDB Credentials (for Trino SQL queries)
vastdb_access_key: "0TQEBZXURB7V5O1DZCR5"    # Existing key with mmodi-data-query
vastdb_secret_key: "JpAViusIeu5m7AnsjX1XrgQ2RfLDcuYwdITBiETL"
```

### 3. Rebuild and Restart Containers

```bash
cd ~/vast-demo-stack
make run
```

This will:
- Rebuild all containers with the updated configuration
- S3 Browser will use the new S3 credentials
- Trino will continue using the existing VASTDB credentials

### 4. Test Upload Functionality

1. Go to http://10.143.11.111/s3-browser
2. Select the `mmodi-jupyter-notebooks` bucket
3. Try uploading a file (drag-and-drop or click to select)
4. Verify upload succeeds without AccessDenied error

## Files Modified

### `/backend/secrets.sample.yaml`
- Added `vastdb_access_key` and `vastdb_secret_key` fields
- Updated comments to clarify which credentials are used where

### `/backend/trino/trino-entrypoint.sh`
- Updated to load `vastdb_access_key` and `vastdb_secret_key` for Trino
- Falls back to `s3_access_key` for backward compatibility

### `/backend/s3-browser/app.py`
- No changes needed - already uses `s3_access_key` and `s3_secret_key`

## Verification

After updating and restarting:

1. **Check Trino logs**:
   ```bash
   docker logs vast-trino 2>&1 | grep -i "credentials\|access"
   ```
   Should show "✅ VastDB credentials loaded successfully"

2. **Check S3 Browser logs**:
   ```bash
   docker logs vast-s3-browser 2>&1 | grep -i "s3\|configured"
   ```
   Should show "s3_configured: True" in health check

3. **Test upload**:
   - Open S3 Browser UI
   - Upload a test file
   - Check logs: `docker logs vast-s3-browser 2>&1 | tail -20`
   - Should see "✅ UPLOAD SUCCESS" instead of "❌ UPLOAD ERROR"

## Rollback

If something goes wrong, revert `secrets.yaml` to use `s3_access_key` for both:

```yaml
s3_access_key: "0TQEBZXURB7V5O1DZCR5"
s3_secret_key: "JpAViusIeu5m7AnsjX1XrgQ2RfLDcuYwdITBiETL"
# Comment out vastdb_* fields - trino-entrypoint.sh will fall back to s3_*
```

Then run `make restart`.

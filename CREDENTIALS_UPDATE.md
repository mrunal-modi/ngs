# Credentials Update Instructions

## Context
Switching to new S3 access key to resolve upload permission issues.

## What Changed

### Before
- Access key: `0TQEBZXURB7V5O1DZCR5`
- Policies: `mmodi-data-query` + `mmodi-s3-policy`
- Issue: Upload operations failing with AccessDenied

### After
- Access key: `MEFW51YXS35P7JIUVDPT` (new key)
- Policies: Same user, same policies (`mmodi-data-query` + `mmodi-s3-policy`)
- Benefit: Fresh key without policy propagation issues, better for auditing

## Steps to Update

### 1. New S3 Access Key Created ✅
- Access Key: `MEFW51YXS35P7JIUVDPT`
- Secret Key: `uDbS7jDj6NyPddP5o09rpeHQB6c+od3dzriAY4kD`
- Same user, same policies as before
- Already added to `backend/secrets.sample.yaml`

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

# S3 / VastDB Credentials (shared for all S3-based operations)
s3_endpoint: "http://172.200.204.100:80"
s3_data_endpoints: "http://172.200.204.100:80"
s3_access_key: "MEFW51YXS35P7JIUVDPT"
s3_secret_key: "uDbS7jDj6NyPddP5o09rpeHQB6c+od3dzriAY4kD"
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
- Updated to use new access key: `MEFW51YXS35P7JIUVDPT`
- Updated secret key
- Simplified to single credential set (both S3 and VASTDB use same credentials)

### `/backend/trino/trino-entrypoint.sh`
- Added support for separate `vastdb_access_key` field (optional)
- Falls back to `s3_access_key` if `vastdb_access_key` not present (used in this case)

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

If something goes wrong, revert `secrets.yaml` to use the old access key:

```yaml
s3_access_key: "0TQEBZXURB7V5O1DZCR5"
s3_secret_key: "JpAViusIeu5m7AnsjX1XrgQ2RfLDcuYwdITBiETL"
```

Then run `make restart`.

## Why This Might Fix the Issue

Even though both keys belong to the same user with the same policies, using a fresh key can resolve:
1. **Policy propagation delays**: Old key might have cached old policy state
2. **Stale credentials**: New key has clean state from creation
3. **Better auditing**: Can track which operations use which key

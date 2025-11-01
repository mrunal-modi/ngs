#!/usr/bin/env python3
"""
S3 Browser - HPC-Style Direct S3 Access
Uses boto3 (AWS SDK) - same as HPC users would use in their workflows
No FUSE, no filesystem emulation - direct object storage API
"""

from fastapi import FastAPI, HTTPException, Response
from fastapi.responses import StreamingResponse, HTMLResponse
import boto3
from botocore.exceptions import ClientError
import yaml
import os
from pathlib import Path
from typing import Optional

app = FastAPI(title="VAST S3 Browser")

# Load configuration (same pattern as other services)
def load_config():
    """Load config.yaml and secrets.yaml"""
    config_locations = ["/etc/vast", "/app", "."]

    for location in config_locations:
        config_file = Path(location) / "config.yaml"
        secrets_file = Path(location) / "secrets.yaml"

        if config_file.exists() and secrets_file.exists():
            with open(config_file) as f:
                config = yaml.safe_load(f)
            with open(secrets_file) as f:
                secrets = yaml.safe_load(f)

            return {
                'endpoint': config['s3']['endpoint'],
                'region': config['s3'].get('region', 'us-east-1'),
                'verify_ssl': config['s3'].get('verify_ssl', False),
                'access_key': secrets['s3_access_key'],
                'secret_key': secrets['s3_secret_key'],
                'default_bucket': config['s3'].get('default_bucket', '')
            }

    raise RuntimeError("config.yaml or secrets.yaml not found")

# Initialize S3 client (HPC pattern: create client once)
try:
    cfg = load_config()
    s3_client = boto3.client(
        's3',
        endpoint_url=cfg['endpoint'],
        aws_access_key_id=cfg['access_key'],
        aws_secret_access_key=cfg['secret_key'],
        region_name=cfg['region'],
        verify=cfg['verify_ssl']
    )
    DEFAULT_BUCKET = cfg['default_bucket']
except Exception as e:
    print(f"⚠️  Failed to load S3 configuration: {e}")
    s3_client = None
    DEFAULT_BUCKET = ""


@app.get("/")
async def root():
    """Simple HTML interface for browsing S3"""
    return HTMLResponse(content="""
    <!DOCTYPE html>
    <html>
    <head>
        <title>VAST S3 Browser (HPC Direct Access)</title>
        <style>
            body { font-family: monospace; margin: 20px; background: #1e1e1e; color: #d4d4d4; }
            h1 { color: #4ec9b0; }
            .info { background: #2d2d30; padding: 10px; border-left: 3px solid #007acc; margin: 10px 0; }
            .path { color: #ce9178; }
            .file { color: #9cdcfe; cursor: pointer; }
            .file:hover { text-decoration: underline; }
            .dir { color: #4ec9b0; font-weight: bold; cursor: pointer; }
            .dir:hover { text-decoration: underline; }
            .size { color: #b5cea8; margin-left: 20px; }
            .date { color: #808080; margin-left: 20px; }
            ul { list-style: none; padding-left: 20px; }
            li { padding: 5px; }
            input { background: #3c3c3c; color: #d4d4d4; border: 1px solid #007acc; padding: 5px; font-family: monospace; }
            button { background: #007acc; color: white; border: none; padding: 5px 15px; cursor: pointer; font-family: monospace; }
            button:hover { background: #005a9e; }
        </style>
    </head>
    <body>
        <h1>🗄️ VAST S3 Browser</h1>
        <div class="info">
            <strong>Direct S3 API Access (boto3)</strong><br>
            This is how HPC users access object storage - no filesystem emulation!<br>
            Same pattern as: <code>aws s3 ls s3://bucket/prefix/</code>
        </div>

        <div>
            <input type="text" id="bucket" placeholder="Bucket name" value="" style="width: 200px">
            <input type="text" id="prefix" placeholder="Prefix (path)" value="" style="width: 400px">
            <button onclick="listObjects()">List Objects</button>
        </div>

        <div id="content" style="margin-top: 20px;"></div>

        <script>
            async function listObjects() {
                const bucket = document.getElementById('bucket').value || 'default';
                const prefix = document.getElementById('prefix').value;
                const url = `/api/list?bucket=${encodeURIComponent(bucket)}&prefix=${encodeURIComponent(prefix)}`;

                try {
                    const response = await fetch(url);
                    const data = await response.json();

                    let html = '<div class="info">Bucket: <span class="path">' + data.bucket + '</span>';
                    if (data.prefix) {
                        html += ' / Prefix: <span class="path">' + data.prefix + '</span>';
                    }
                    html += '</div><ul>';

                    // Show directories (prefixes)
                    for (const dir of data.prefixes || []) {
                        html += '<li><span class="dir" onclick="navigate(\'' + dir + '\')\">📁 ' + dir + '</span></li>';
                    }

                    // Show files (objects)
                    for (const obj of data.objects || []) {
                        const size = formatBytes(obj.size);
                        const date = new Date(obj.last_modified).toLocaleString();
                        html += '<li><span class="file" onclick="downloadObject(\'' + obj.key + '\')">📄 ' + obj.key + '</span>';
                        html += '<span class="size">' + size + '</span>';
                        html += '<span class="date">' + date + '</span></li>';
                    }

                    html += '</ul>';
                    document.getElementById('content').innerHTML = html;
                } catch (error) {
                    document.getElementById('content').innerHTML = '<div class="info" style="border-left-color: #f48771;">Error: ' + error.message + '</div>';
                }
            }

            function navigate(prefix) {
                document.getElementById('prefix').value = prefix;
                listObjects();
            }

            async function downloadObject(key) {
                const bucket = document.getElementById('bucket').value || 'default';
                window.open(`/api/download?bucket=${encodeURIComponent(bucket)}&key=${encodeURIComponent(key)}`);
            }

            function formatBytes(bytes) {
                if (bytes === 0) return '0 B';
                const k = 1024;
                const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
                const i = Math.floor(Math.log(bytes) / Math.log(k));
                return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
            }

            // Load default on startup
            window.onload = function() {
                fetch('/api/default-bucket').then(r => r.json()).then(data => {
                    document.getElementById('bucket').value = data.bucket;
                    listObjects();
                });
            };
        </script>
    </body>
    </html>
    """)


@app.get("/api/default-bucket")
async def get_default_bucket():
    """Get default bucket from config"""
    return {"bucket": DEFAULT_BUCKET or "vast"}


@app.get("/api/list")
async def list_objects(bucket: str = "", prefix: str = ""):
    """
    List objects in S3 bucket
    HPC Pattern: s3_client.list_objects_v2(Bucket='...', Prefix='...')
    """
    if not s3_client:
        raise HTTPException(status_code=500, detail="S3 not configured")

    if not bucket or bucket == "default":
        bucket = DEFAULT_BUCKET

    try:
        # Use list_objects_v2 (recommended API)
        params = {'Bucket': bucket, 'Delimiter': '/'}
        if prefix:
            params['Prefix'] = prefix

        response = s3_client.list_objects_v2(**params)

        # Extract directories (CommonPrefixes)
        prefixes = [p['Prefix'] for p in response.get('CommonPrefixes', [])]

        # Extract files (Contents)
        objects = [{
            'key': obj['Key'],
            'size': obj['Size'],
            'last_modified': obj['LastModified'].isoformat()
        } for obj in response.get('Contents', [])]

        return {
            'bucket': bucket,
            'prefix': prefix,
            'prefixes': prefixes,
            'objects': objects,
            'count': len(objects)
        }

    except ClientError as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/download")
async def download_object(bucket: str, key: str):
    """
    Download object from S3
    HPC Pattern: s3_client.get_object(Bucket='...', Key='...')
    """
    if not s3_client:
        raise HTTPException(status_code=500, detail="S3 not configured")

    if not bucket or bucket == "default":
        bucket = DEFAULT_BUCKET

    try:
        response = s3_client.get_object(Bucket=bucket, Key=key)

        # Stream the object body
        def iterfile():
            for chunk in response['Body'].iter_chunks(chunk_size=8192):
                yield chunk

        return StreamingResponse(
            iterfile(),
            media_type=response.get('ContentType', 'application/octet-stream'),
            headers={
                'Content-Disposition': f'attachment; filename="{os.path.basename(key)}"'
            }
        )

    except ClientError as e:
        raise HTTPException(status_code=404, detail=str(e))


@app.get("/health")
async def health():
    """Health check endpoint"""
    if s3_client:
        return {"status": "healthy", "s3_configured": True}
    return {"status": "degraded", "s3_configured": False}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8081)

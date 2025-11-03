#!/usr/bin/env python3
"""
S3 Browser - HPC-Style Direct S3 Access
Uses boto3 (AWS SDK) - same as HPC users would use in their workflows
No FUSE, no filesystem emulation - direct object storage API
"""

from fastapi import FastAPI, HTTPException, Response, UploadFile, File
from fastapi.responses import StreamingResponse, HTMLResponse
from fastapi.middleware.cors import CORSMiddleware
import boto3
from botocore.exceptions import ClientError
import yaml
import os
from pathlib import Path
from typing import Optional

app = FastAPI(title="VAST S3 Browser")

# CORS middleware (allow frontend to call backend during local development)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, restrict to specific origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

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
                'access_key': secrets.get('s3_access_key', ''),
                'secret_key': secrets.get('s3_secret_key', ''),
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
    """Simple HTML interface for browsing S3 with drag-and-drop upload"""
    return HTMLResponse(content="""
    <!DOCTYPE html>
    <html>
    <head>
        <title>VAST S3 Browser</title>
        <style>
            body { font-family: monospace; margin: 20px; background: #1e1e1e; color: #d4d4d4; }
            h1 { color: #4ec9b0; margin: 0 0 10px 0; font-size: 16px; }
            .info { background: #2d2d30; padding: 10px; border-left: 3px solid #007acc; margin: 10px 0; font-size: 11px; }
            .dropzone {
                border: 2px dashed #007acc;
                border-radius: 5px;
                padding: 30px;
                text-align: center;
                margin: 15px 0;
                background: #2d2d30;
                cursor: pointer;
                transition: all 0.3s;
            }
            .dropzone:hover, .dropzone.dragover {
                background: #3c3c3c;
                border-color: #4ec9b0;
            }
            .path { color: #ce9178; }
            .file { color: #9cdcfe; cursor: pointer; }
            .file:hover { text-decoration: underline; }
            .dir { color: #4ec9b0; font-weight: bold; cursor: pointer; }
            .dir:hover { text-decoration: underline; }
            .size { color: #b5cea8; margin-left: 20px; }
            .date { color: #808080; margin-left: 20px; }
            .delete { color: #f48771; margin-left: 10px; cursor: pointer; font-size: 10px; }
            .delete:hover { text-decoration: underline; }
            ul { list-style: none; padding-left: 20px; }
            li { padding: 5px; }
            button { background: #007acc; color: white; border: none; padding: 5px 15px; cursor: pointer; font-family: monospace; }
            button:hover { background: #005a9e; }
            #uploadProgress { display: none; margin: 10px 0; padding: 10px; background: #2d2d30; border-left: 3px solid #4ec9b0; }
        </style>
    </head>
    <body>
        <h1>🗄️ S3 Browser - <span id="bucketName" class="path">Loading...</span></h1>

        <div id="dropzone" class="dropzone">
            <div style="font-size: 14px; margin-bottom: 5px;">📤 Drag & Drop Files Here</div>
            <div style="font-size: 11px; color: #808080;">or click to select files</div>
            <input type="file" id="fileInput" multiple style="display: none;">
        </div>

        <div id="uploadProgress"></div>
        <div id="content" style="margin-top: 20px;"></div>

        <script>
            let currentBucket = '';
            let currentPrefix = '';

            async function listObjects() {
                const url = `/api/list?bucket=${encodeURIComponent(currentBucket || 'default')}&prefix=${encodeURIComponent(currentPrefix)}`;

                try {
                    const response = await fetch(url);
                    const data = await response.json();
                    currentBucket = data.bucket;

                    document.getElementById('bucketName').textContent = data.bucket + (data.prefix ? ' / ' + data.prefix : '');

                    let html = '<ul>';

                    // Add "up" navigation if in a subdirectory
                    if (data.prefix) {
                        const parentPrefix = data.prefix.split('/').slice(0, -2).join('/');
                        html += '<li><span class="dir" onclick="navigate(\'' + (parentPrefix ? parentPrefix + '/' : '') + '\')">⬆️ ..</span></li>';
                    }

                    // Show directories (prefixes)
                    for (const dir of data.prefixes || []) {
                        const dirName = dir.split('/').slice(-2)[0];
                        html += '<li><span class="dir" onclick="navigate(\'' + dir + '\')">📁 ' + dirName + '/</span></li>';
                    }

                    // Show files (objects)
                    for (const obj of data.objects || []) {
                        if (obj.key.endsWith('/')) continue; // Skip directory markers
                        const fileName = obj.key.split('/').pop();
                        const size = formatBytes(obj.size);
                        const date = new Date(obj.last_modified).toLocaleString();
                        html += '<li><span class="file" onclick="downloadObject(\'' + obj.key + '\')">📄 ' + fileName + '</span>';
                        html += '<span class="size">' + size + '</span>';
                        html += '<span class="date">' + date + '</span>';
                        html += '<span class="delete" onclick="deleteObject(\'' + obj.key + '\')">🗑️ delete</span>';
                        html += '</li>';
                    }

                    html += '</ul>';
                    document.getElementById('content').innerHTML = html;
                } catch (error) {
                    document.getElementById('content').innerHTML = '<div class="info" style="border-left-color: #f48771;">Error: ' + error.message + '</div>';
                }
            }

            function navigate(prefix) {
                currentPrefix = prefix;
                listObjects();
            }

            async function downloadObject(key) {
                window.open(`/api/download?bucket=${encodeURIComponent(currentBucket)}&key=${encodeURIComponent(key)}`);
            }

            async function deleteObject(key) {
                if (!confirm('Delete ' + key + '?')) return;
                try {
                    const response = await fetch(`/api/delete?bucket=${encodeURIComponent(currentBucket)}&key=${encodeURIComponent(key)}`, {
                        method: 'DELETE'
                    });
                    if (response.ok) {
                        listObjects();
                    } else {
                        alert('Delete failed: ' + await response.text());
                    }
                } catch (error) {
                    alert('Delete error: ' + error.message);
                }
            }

            async function uploadFiles(files) {
                const progressDiv = document.getElementById('uploadProgress');
                progressDiv.style.display = 'block';
                progressDiv.innerHTML = 'Uploading ' + files.length + ' file(s)...';

                for (let i = 0; i < files.length; i++) {
                    const file = files[i];
                    const key = currentPrefix + file.name;

                    progressDiv.innerHTML = `Uploading ${i + 1}/${files.length}: ${file.name}...`;

                    try {
                        const formData = new FormData();
                        formData.append('file', file);

                        const response = await fetch(`/api/upload?bucket=${encodeURIComponent(currentBucket)}&key=${encodeURIComponent(key)}`, {
                            method: 'POST',
                            body: formData
                        });

                        if (!response.ok) {
                            throw new Error(await response.text());
                        }
                    } catch (error) {
                        alert(`Upload failed for ${file.name}: ${error.message}`);
                    }
                }

                progressDiv.innerHTML = '✓ Upload complete!';
                setTimeout(() => { progressDiv.style.display = 'none'; }, 2000);
                listObjects();
            }

            function formatBytes(bytes) {
                if (bytes === 0) return '0 B';
                const k = 1024;
                const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
                const i = Math.floor(Math.log(bytes) / Math.log(k));
                return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
            }

            // Drag and drop handlers
            const dropzone = document.getElementById('dropzone');
            const fileInput = document.getElementById('fileInput');

            dropzone.addEventListener('click', () => fileInput.click());
            fileInput.addEventListener('change', (e) => {
                if (e.target.files.length > 0) {
                    uploadFiles(e.target.files);
                }
            });

            dropzone.addEventListener('dragover', (e) => {
                e.preventDefault();
                dropzone.classList.add('dragover');
            });

            dropzone.addEventListener('dragleave', () => {
                dropzone.classList.remove('dragover');
            });

            dropzone.addEventListener('drop', (e) => {
                e.preventDefault();
                dropzone.classList.remove('dragover');
                if (e.dataTransfer.files.length > 0) {
                    uploadFiles(e.dataTransfer.files);
                }
            });

            // Load bucket from URL parameter or default
            window.onload = function() {
                const urlParams = new URLSearchParams(window.location.search);
                const bucketParam = urlParams.get('bucket');

                if (bucketParam) {
                    currentBucket = bucketParam;
                    listObjects();
                } else {
                    fetch('/api/default-bucket').then(r => r.json()).then(data => {
                        currentBucket = data.bucket;
                        listObjects();
                    });
                }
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


@app.post("/api/upload")
async def upload_object(bucket: str, key: str, file: UploadFile = File(...)):
    """
    Upload object to S3
    HPC Pattern: s3_client.put_object(Bucket='...', Key='...', Body=...)
    """
    if not s3_client:
        raise HTTPException(status_code=500, detail="S3 not configured")

    if not bucket or bucket == "default":
        bucket = DEFAULT_BUCKET

    try:
        # Read file content
        file_content = await file.read()

        # Upload to S3
        s3_client.put_object(Bucket=bucket, Key=key, Body=file_content)

        print(f"✅ UPLOAD SUCCESS - Bucket: {bucket}, Key: {key}, Size: {len(file_content)} bytes")
        return {"success": True, "bucket": bucket, "key": key, "size": len(file_content)}

    except ClientError as e:
        error_msg = f"S3 upload failed: {str(e)}"
        print(f"❌ UPLOAD ERROR - Bucket: {bucket}, Key: {key}, Error: {e}")
        raise HTTPException(status_code=500, detail=error_msg)
    except Exception as e:
        print(f"❌ UPLOAD ERROR - Bucket: {bucket}, Key: {key}, Error: {e}")
        raise HTTPException(status_code=500, detail=f"Upload failed: {str(e)}")


@app.delete("/api/delete")
async def delete_object(bucket: str, key: str):
    """
    Delete object from S3
    HPC Pattern: s3_client.delete_object(Bucket='...', Key='...')
    """
    if not s3_client:
        raise HTTPException(status_code=500, detail="S3 not configured")

    if not bucket or bucket == "default":
        bucket = DEFAULT_BUCKET

    try:
        s3_client.delete_object(Bucket=bucket, Key=key)
        return {"success": True, "bucket": bucket, "key": key}

    except ClientError as e:
        error_msg = f"S3 delete failed: {str(e)}"
        print(f"❌ DELETE ERROR - Bucket: {bucket}, Key: {key}, Error: {e}")
        raise HTTPException(status_code=500, detail=error_msg)


@app.get("/health")
async def health():
    """Health check endpoint"""
    if s3_client:
        return {"status": "healthy", "s3_configured": True}
    return {"status": "degraded", "s3_configured": False}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8081)

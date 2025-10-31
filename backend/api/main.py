"""
VAST Demo Stack - Backend API
FastAPI server with access to VAST storage for data analysis
"""
from fastapi import FastAPI, HTTPException, Query, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from typing import List, Optional
import os
from pathlib import Path
import pysam

app = FastAPI(
    title="VAST Demo Stack API",
    description="API for accessing and analyzing data from VAST storage",
    version="1.0.0"
)

# Configure CORS for local frontend development
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",  # Next.js default dev port
        "http://localhost:3001",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configuration
DATA_PATH = Path("/data")  # VAST mount point in container

# Models
class HealthResponse(BaseModel):
    status: str
    data_path_exists: bool
    data_path: str

class FileInfo(BaseModel):
    name: str
    path: str
    size: int
    is_dir: bool

class DirectoryListing(BaseModel):
    path: str
    files: List[FileInfo]
    total_count: int

class BAMStats(BaseModel):
    file_path: str
    total_reads: int
    mapped_reads: int
    unmapped_reads: int
    chromosomes: List[str]

# Routes
@app.get("/", response_model=HealthResponse)
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "data_path_exists": DATA_PATH.exists(),
        "data_path": str(DATA_PATH)
    }

@app.get("/api/files", response_model=DirectoryListing)
async def list_files(path: str = Query("/", description="Directory path to list")):
    """
    List files in a directory on VAST storage

    Example: /api/files?path=/
    """
    target_path = DATA_PATH / path.lstrip("/")

    if not target_path.exists():
        raise HTTPException(status_code=404, detail=f"Path not found: {path}")

    if not target_path.is_dir():
        raise HTTPException(status_code=400, detail=f"Path is not a directory: {path}")

    files = []
    for item in sorted(target_path.iterdir()):
        try:
            stat = item.stat()
            files.append(FileInfo(
                name=item.name,
                path=str(item.relative_to(DATA_PATH)),
                size=stat.st_size,
                is_dir=item.is_dir()
            ))
        except (PermissionError, OSError) as e:
            # Skip files we can't access
            continue

    return DirectoryListing(
        path=path,
        files=files,
        total_count=len(files)
    )

@app.get("/api/files/search")
async def search_files(
    pattern: str = Query(..., description="Search pattern (filename contains)"),
    extension: Optional[str] = Query(None, description="File extension filter (e.g., .bam)")
):
    """
    Search for files by pattern

    Example: /api/files/search?pattern=sample&extension=.bam
    """
    if not DATA_PATH.exists():
        raise HTTPException(status_code=503, detail="Data path not accessible")

    results = []

    # Walk through directory tree (limit depth for performance)
    for root, dirs, files in os.walk(DATA_PATH, followlinks=False):
        # Limit recursion depth to avoid long scans
        if str(root).count(os.sep) - str(DATA_PATH).count(os.sep) > 3:
            continue

        for filename in files:
            # Apply filters
            if pattern.lower() not in filename.lower():
                continue
            if extension and not filename.endswith(extension):
                continue

            file_path = Path(root) / filename
            try:
                stat = file_path.stat()
                results.append(FileInfo(
                    name=filename,
                    path=str(file_path.relative_to(DATA_PATH)),
                    size=stat.st_size,
                    is_dir=False
                ))
            except (PermissionError, OSError):
                continue

            # Limit results for performance
            if len(results) >= 100:
                break

        if len(results) >= 100:
            break

    return {
        "pattern": pattern,
        "extension": extension,
        "results": results,
        "count": len(results),
        "limited": len(results) >= 100
    }

@app.get("/api/bam/stats", response_model=BAMStats)
async def get_bam_stats(file_path: str = Query(..., description="Relative path to BAM file")):
    """
    Get basic statistics from a BAM file

    Example: /api/bam/stats?file_path=sample.bam
    """
    bam_path = DATA_PATH / file_path.lstrip("/")

    if not bam_path.exists():
        raise HTTPException(status_code=404, detail=f"BAM file not found: {file_path}")

    if not str(bam_path).endswith('.bam'):
        raise HTTPException(status_code=400, detail="File must be a BAM file")

    try:
        # Open BAM file
        samfile = pysam.AlignmentFile(str(bam_path), "rb")

        # Get basic stats
        total_reads = 0
        mapped_reads = 0
        unmapped_reads = 0

        # Sample first 100k reads for quick stats
        for i, read in enumerate(samfile.fetch(until_eof=True)):
            if i >= 100000:  # Limit sampling for performance
                break
            total_reads += 1
            if read.is_unmapped:
                unmapped_reads += 1
            else:
                mapped_reads += 1

        # Get chromosome list
        chromosomes = list(samfile.references)

        samfile.close()

        return BAMStats(
            file_path=file_path,
            total_reads=total_reads,
            mapped_reads=mapped_reads,
            unmapped_reads=unmapped_reads,
            chromosomes=chromosomes
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error reading BAM file: {str(e)}")

@app.get("/api/bam/coverage")
async def get_bam_coverage(
    file_path: str = Query(..., description="Relative path to BAM file"),
    chromosome: str = Query(..., description="Chromosome name"),
    start: int = Query(..., description="Start position"),
    end: int = Query(..., description="End position")
):
    """
    Get coverage data for a specific region

    Example: /api/bam/coverage?file_path=sample.bam&chromosome=chr1&start=1000&end=2000
    """
    bam_path = DATA_PATH / file_path.lstrip("/")

    if not bam_path.exists():
        raise HTTPException(status_code=404, detail=f"BAM file not found: {file_path}")

    try:
        samfile = pysam.AlignmentFile(str(bam_path), "rb")

        # Get coverage for region
        coverage = []
        for pileup_column in samfile.pileup(chromosome, start, end, truncate=True):
            coverage.append({
                "position": pileup_column.pos,
                "depth": pileup_column.n
            })

        samfile.close()

        return {
            "file_path": file_path,
            "chromosome": chromosome,
            "start": start,
            "end": end,
            "coverage": coverage
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error reading coverage: {str(e)}")

# Demo endpoints for VASTPY and Trino
@app.get("/api/vastpy/views")
async def get_vastpy_views(
    page: int = Query(1, ge=1, description="Page number"),
    page_size: int = Query(20, ge=1, le=100, description="Items per page"),
    search: str = Query("", description="Search term for name or path"),
    protocol: str = Query("", description="Filter by protocol (NFS, S3, SMB)")
):
    """
    Get VAST storage views with pagination and filtering (mock data for demo)

    In production, this would use vastpy:
    from vastpy import VASTClient
    client = VASTClient(user='...', password='...', address='...')
    views = client.views.get()
    """
    # Generate mock data (50 views for demonstration)
    all_views = []
    protocols = ["NFS", "S3", "SMB", "NFS+S3"]
    view_types = ["genomics", "imaging", "backup", "analytics", "ml-training", "archive", "scratch", "home", "projects", "datasets"]

    for i in range(50):
        view_name = f"{view_types[i % len(view_types)]}-{i+1:03d}"
        all_views.append({
            "id": i + 1,
            "name": view_name,
            "path": f"/{view_types[i % len(view_types)]}/{view_name}",
            "size": (i + 1) * 1099511627776,  # Incrementing TB sizes
            "protocol": protocols[i % len(protocols)],
            "created": f"2024-{(i % 12) + 1:02d}-{(i % 28) + 1:02d}",
            "quota_gb": (i + 1) * 1000,
            "policy": f"policy_{(i % 5) + 1}"
        })

    # Apply filters
    filtered_views = all_views

    # Search filter
    if search:
        search_lower = search.lower()
        filtered_views = [
            v for v in filtered_views
            if search_lower in v["name"].lower() or search_lower in v["path"].lower()
        ]

    # Protocol filter
    if protocol:
        filtered_views = [v for v in filtered_views if v["protocol"] == protocol]

    # Pagination
    total = len(filtered_views)
    start_idx = (page - 1) * page_size
    end_idx = start_idx + page_size
    paginated_views = filtered_views[start_idx:end_idx]

    return {
        "views": paginated_views,
        "pagination": {
            "page": page,
            "page_size": page_size,
            "total": total,
            "total_pages": (total + page_size - 1) // page_size
        }
    }

@app.get("/api/trino/catalogs")
async def get_trino_catalogs():
    """
    Get Trino catalogs (mock data for demo)

    In production, this would connect to Trino:
    import trino
    conn = trino.dbapi.connect(host='...', port=8080, user='...')
    cur = conn.cursor()
    cur.execute("SHOW CATALOGS")
    """
    # Mock data for demo
    return {
        "catalogs": [
            {
                "name": "vastdb",
                "type": "vast",
                "schemas": ["default", "genomics", "metadata"]
            },
            {
                "name": "hive",
                "type": "hive",
                "schemas": ["default", "warehouse"]
            },
            {
                "name": "system",
                "type": "system",
                "schemas": ["information_schema", "jdbc", "metadata", "runtime"]
            },
        ]
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

# ============================================================================
# VASTPY ENDPOINTS (VAST Management API)
# ============================================================================

class VASTView(BaseModel):
    """VAST storage view information"""
    id: int
    name: str
    path: str
    policy: Optional[str] = None
    protocols: Optional[List[str]] = []

@app.get("/api/vastpy/views")
async def list_vast_views():
    """
    List all VAST storage views using VASTPY SDK
    
    Requires environment variables:
    - VAST_USER
    - VAST_PASSWORD
    - VAST_ADDRESS
    """
    try:
        from vastpy import VASTClient
        from config import config
        
        if not config.is_vast_configured():
            return {
                "error": "VAST not configured",
                "message": "Set VAST_USER, VAST_PASSWORD, and VAST_ADDRESS environment variables",
                "views": []
            }
        
        # Initialize VAST client
        address = config.VAST_ADDRESS.replace('https://', '').replace('http://', '')
        client = VASTClient(
            user=config.VAST_USER,
            password=config.VAST_PASSWORD,
            address=address
        )
        
        # Get views
        views_data = client.views.get()
        
        # Format response
        views = []
        for view in views_data:
            views.append({
                "id": view.get('id'),
                "name": view.get('name', 'N/A'),
                "path": view.get('path', ''),
                "policy": view.get('policy_name'),
                "protocols": view.get('protocols', []),
            })
        
        return {
            "total": len(views),
            "views": views
        }
        
    except ImportError:
        raise HTTPException(
            status_code=503,
            detail="vastpy library not installed. Run: pip install vastpy"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching VAST views: {str(e)}")

class CreateViewRequest(BaseModel):
    """Request model for creating a VAST view"""
    name: str
    path: str
    protocols: Optional[List[str]] = ["NFS"]
    policy_id: Optional[int] = None
    s3_bucket_name: Optional[str] = None

@app.post("/api/vastpy/views")
async def create_vast_view(view_request: CreateViewRequest):
    """
    Create a new VAST storage view

    Example body:
    {
        "name": "my-view",
        "path": "/my-data",
        "protocols": ["NFS", "SMB"],
        "policy_id": 1
    }
    """
    try:
        from vastpy import VASTClient
        from config import config

        if not config.is_vast_configured():
            raise HTTPException(
                status_code=503,
                detail="VAST not configured. Set VAST_USER, VAST_PASSWORD, and VAST_ADDRESS environment variables"
            )

        # Initialize VAST client
        address = config.VAST_ADDRESS.replace('https://', '').replace('http://', '')
        client = VASTClient(
            user=config.VAST_USER,
            password=config.VAST_PASSWORD,
            address=address
        )

        # Prepare view data
        view_data = {
            "name": view_request.name,
            "path": view_request.path,
            "protocols": view_request.protocols,
        }

        if view_request.policy_id:
            view_data["policy_id"] = view_request.policy_id

        if view_request.s3_bucket_name:
            view_data["s3_bucket_name"] = view_request.s3_bucket_name

        # Create view
        result = client.views.post(**view_data)

        return {
            "message": "View created successfully",
            "view": result
        }

    except ImportError:
        raise HTTPException(
            status_code=503,
            detail="vastpy library not installed. Run: pip install vastpy"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error creating VAST view: {str(e)}")

@app.delete("/api/vastpy/views/{view_id}")
async def delete_vast_view(view_id: int):
    """
    Delete a VAST storage view by ID

    Example: DELETE /api/vastpy/views/123
    """
    try:
        from vastpy import VASTClient
        from config import config

        if not config.is_vast_configured():
            raise HTTPException(
                status_code=503,
                detail="VAST not configured. Set VAST_USER, VAST_PASSWORD, and VAST_ADDRESS environment variables"
            )

        # Initialize VAST client
        address = config.VAST_ADDRESS.replace('https://', '').replace('http://', '')
        client = VASTClient(
            user=config.VAST_USER,
            password=config.VAST_PASSWORD,
            address=address
        )

        # Delete view
        client.views.delete(view_id)

        return {
            "message": f"View {view_id} deleted successfully",
            "view_id": view_id
        }

    except ImportError:
        raise HTTPException(
            status_code=503,
            detail="vastpy library not installed. Run: pip install vastpy"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error deleting VAST view: {str(e)}")

@app.post("/api/s3/upload")
async def upload_file_to_s3(
    bucket: str = Query(..., description="S3 bucket name"),
    key: str = Query(..., description="Object key (file path in bucket)"),
    file: UploadFile = File(...)
):
    """
    Upload a file to VAST S3 storage

    Example: POST /api/s3/upload?bucket=my-bucket&key=folder/file.txt
    Body: multipart/form-data with file
    """
    try:
        import boto3
        from botocore.exceptions import ClientError
        from config import config

        if not config.is_s3_configured():
            raise HTTPException(
                status_code=503,
                detail="S3 not configured. Set VAST_S3_ENDPOINT, VAST_S3_ACCESS_KEY, and VAST_S3_SECRET_KEY environment variables"
            )

        # Initialize S3 client
        s3_client = boto3.client(
            's3',
            endpoint_url=config.VAST_S3_ENDPOINT,
            aws_access_key_id=config.VAST_S3_ACCESS_KEY,
            aws_secret_access_key=config.VAST_S3_SECRET_KEY,
            verify=False  # Disable SSL verification for self-signed certs
        )

        # Upload file
        file_content = await file.read()
        s3_client.put_object(
            Bucket=bucket,
            Key=key,
            Body=file_content,
            ContentType=file.content_type or 'application/octet-stream'
        )

        return {
            "message": "File uploaded successfully",
            "bucket": bucket,
            "key": key,
            "size": len(file_content),
            "filename": file.filename
        }

    except ImportError:
        raise HTTPException(
            status_code=503,
            detail="boto3 library not installed. Run: pip install boto3"
        )
    except ClientError as e:
        raise HTTPException(status_code=500, detail=f"S3 error: {str(e)}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error uploading file: {str(e)}")

@app.get("/api/s3/buckets")
async def list_s3_buckets():
    """
    List all S3 buckets in VAST storage
    """
    try:
        import boto3
        from botocore.exceptions import ClientError
        from config import config

        if not config.is_s3_configured():
            return {
                "error": "S3 not configured",
                "message": "Set VAST_S3_ENDPOINT, VAST_S3_ACCESS_KEY, and VAST_S3_SECRET_KEY environment variables",
                "buckets": []
            }

        # Initialize S3 client
        s3_client = boto3.client(
            's3',
            endpoint_url=config.VAST_S3_ENDPOINT,
            aws_access_key_id=config.VAST_S3_ACCESS_KEY,
            aws_secret_access_key=config.VAST_S3_SECRET_KEY,
            verify=False
        )

        # List buckets
        response = s3_client.list_buckets()
        buckets = [{"name": bucket['Name'], "created": bucket['CreationDate'].isoformat()}
                   for bucket in response.get('Buckets', [])]

        return {
            "total": len(buckets),
            "buckets": buckets
        }

    except ImportError:
        raise HTTPException(
            status_code=503,
            detail="boto3 library not installed. Run: pip install boto3"
        )
    except ClientError as e:
        raise HTTPException(status_code=500, detail=f"S3 error: {str(e)}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error listing buckets: {str(e)}")

@app.get("/api/s3/objects")
async def list_s3_objects(
    bucket: str = Query(..., description="S3 bucket name"),
    prefix: str = Query("", description="Object prefix (folder path)")
):
    """
    List objects in an S3 bucket

    Example: /api/s3/objects?bucket=my-bucket&prefix=folder/
    """
    try:
        import boto3
        from botocore.exceptions import ClientError
        from config import config

        if not config.is_s3_configured():
            raise HTTPException(status_code=503, detail="S3 not configured")

        # Initialize S3 client
        s3_client = boto3.client(
            's3',
            endpoint_url=config.VAST_S3_ENDPOINT,
            aws_access_key_id=config.VAST_S3_ACCESS_KEY,
            aws_secret_access_key=config.VAST_S3_SECRET_KEY,
            verify=False
        )

        # List objects
        response = s3_client.list_objects_v2(Bucket=bucket, Prefix=prefix)
        objects = [
            {
                "key": obj['Key'],
                "size": obj['Size'],
                "last_modified": obj['LastModified'].isoformat()
            }
            for obj in response.get('Contents', [])
        ]

        return {
            "bucket": bucket,
            "prefix": prefix,
            "total": len(objects),
            "objects": objects
        }

    except ImportError:
        raise HTTPException(
            status_code=503,
            detail="boto3 library not installed. Run: pip install boto3"
        )
    except ClientError as e:
        raise HTTPException(status_code=500, detail=f"S3 error: {str(e)}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error listing objects: {str(e)}")

@app.get("/api/s3/download")
async def download_s3_object(
    bucket: str = Query(..., description="S3 bucket name"),
    key: str = Query(..., description="Object key (file path)")
):
    """
    Download an object from S3 bucket

    Example: /api/s3/download?bucket=mmodi-jupyter-notebooks&key=mynotebook.ipynb
    """
    try:
        import boto3
        from botocore.exceptions import ClientError
        from config import config
        import io

        if not config.is_s3_configured():
            raise HTTPException(status_code=503, detail="S3 not configured")

        # Initialize S3 client
        s3_client = boto3.client(
            's3',
            endpoint_url=config.VAST_S3_ENDPOINT,
            aws_access_key_id=config.VAST_S3_ACCESS_KEY,
            aws_secret_access_key=config.VAST_S3_SECRET_KEY,
            verify=False
        )

        # Get object
        response = s3_client.get_object(Bucket=bucket, Key=key)

        # Get filename from key
        filename = key.split('/')[-1]

        # Determine content type
        content_type = response.get('ContentType', 'application/octet-stream')

        # Stream the file content
        return StreamingResponse(
            response['Body'].iter_chunks(),
            media_type=content_type,
            headers={
                'Content-Disposition': f'attachment; filename="{filename}"'
            }
        )

    except ImportError:
        raise HTTPException(
            status_code=503,
            detail="boto3 library not installed. Run: pip install boto3"
        )
    except ClientError as e:
        if e.response['Error']['Code'] == 'NoSuchKey':
            raise HTTPException(status_code=404, detail=f"Object not found: {key}")
        raise HTTPException(status_code=500, detail=f"S3 error: {str(e)}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error downloading object: {str(e)}")


# ============================================================================
# TRINO ENDPOINTS (VASTDB Catalog Queries)
# ============================================================================

class TrinoCatalog(BaseModel):
    """Trino catalog information"""
    catalog_name: str

class TrinoSchema(BaseModel):
    """Trino schema information"""
    schema_name: str

@app.get("/api/trino/catalogs")
async def list_trino_catalogs():
    """
    List all Trino catalogs
    
    Requires environment variables:
    - TRINO_HOST
    - TRINO_PORT (default: 8080)
    - TRINO_USER (default: admin)
    """
    try:
        import trino
        from config import config
        
        if not config.is_trino_configured():
            return {
                "error": "Trino not configured",
                "message": "Set TRINO_HOST environment variable",
                "catalogs": []
            }
        
        # Connect to Trino
        conn = trino.dbapi.connect(
            host=config.TRINO_HOST,
            port=config.TRINO_PORT,
            user=config.TRINO_USER,
        )
        
        cursor = conn.cursor()
        cursor.execute("SHOW CATALOGS")
        catalogs = [{"catalog_name": row[0]} for row in cursor.fetchall()]
        cursor.close()
        conn.close()
        
        return {
            "total": len(catalogs),
            "catalogs": catalogs
        }
        
    except ImportError:
        raise HTTPException(
            status_code=503,
            detail="trino library not installed. Run: pip install trino"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching Trino catalogs: {str(e)}")

@app.get("/api/trino/schemas")
async def list_trino_schemas(catalog: str = Query(..., description="Catalog name")):
    """
    List schemas in a Trino catalog
    
    Example: /api/trino/schemas?catalog=vast
    """
    try:
        import trino
        from config import config
        
        if not config.is_trino_configured():
            raise HTTPException(status_code=503, detail="Trino not configured")
        
        conn = trino.dbapi.connect(
            host=config.TRINO_HOST,
            port=config.TRINO_PORT,
            user=config.TRINO_USER,
            catalog=catalog,
        )
        
        cursor = conn.cursor()
        cursor.execute("SHOW SCHEMAS")
        schemas = [{"schema_name": row[0]} for row in cursor.fetchall()]
        cursor.close()
        conn.close()
        
        return {
            "catalog": catalog,
            "total": len(schemas),
            "schemas": schemas
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching schemas: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

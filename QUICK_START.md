# VAST Demo Stack - Quick Start Guide

## Access the Application

Open your browser and navigate to:
```
http://10.143.11.111
```

## Sidebar Navigation

The application features a collapsible sidebar with all major features:

### 📊 Home
**Dashboard and overview**
- View system status
- Quick links to all features
- Architecture diagram

### 🗄️ VAST API
**REST API examples** (hover to expand submenu)
- **Views**: Browse VAST views via REST API
- **Snapshots**: Browse snapshots via REST API
- **Chargeback**: View quotas and usage via REST API

### 🖥️ Trino-VASTDB
**Query VASTDB catalogs** (hover to expand submenu)
- **List Catalogs**: Browse Trino catalogs and schemas
- Query file metadata with SQL

### 📁 S3 Browser
**Browse, upload, and download files from VAST S3**
- Drag & drop file upload
- Navigate folders
- Download files
- View file metadata (size, last modified)
- Upload limit: 1GB per file

### 📓 Jupyter Notebooks
**Interactive Python environment with VAST SDK**
- Fully embedded in the UI (seamless experience)
- Pre-loaded example notebooks
- Access VAST APIs with `vastpy`
- Query Trino with SQL magic (`%sql`)
- All dependencies pre-installed

### 🔍 API Comparison
**Compare REST API vs Python Library usage**
- Side-by-side examples
- Learn different ways to access VAST

## Key Features

### S3 Browser Features
1. **Upload Files**
   - Drag and drop any file onto the upload zone
   - Or click "Choose File" to browse
   - Files upload to current folder
   - Progress feedback during upload

2. **Navigate Folders**
   - Click any folder to navigate into it
   - Use "Up" button to go back one level
   - Use "Root" button to return to bucket root

3. **Download Files**
   - Click "Download" button next to any file
   - File opens in new tab for download

### Jupyter Features
1. **Example Notebooks**
   - `01-connect-to-vast.ipynb` - Connect to VAST API
   - `02-list-views.ipynb` - List NFS views
   - `03-check-quotas.ipynb` - Check quota usage
   - `04-monitor-health.ipynb` - System health monitoring
   - `05-show-snapshots.ipynb` - View snapshots
   - `06-chargeback-report.ipynb` - Generate usage reports
   - `07-query-trino.ipynb` - **NEW!** Query VASTDB with SQL
   - `09-show-inventory.ipynb` - System inventory

2. **Running Notebooks**
   - Click on any `.ipynb` file in the file browser
   - Press `Shift+Enter` to run cells
   - Results display inline

3. **Trino Access from Jupyter**
   ```python
   # Load SQL magic
   %load_ext sql

   # Connect to Trino
   %sql trino://jovyan@trino:8080/vast

   # Run SQL queries
   %%sql
   SHOW CATALOGS
   ```

4. **VAST API Access from Jupyter**
   ```python
   from vastpy import VASTClient

   # Client auto-loads credentials from server
   client = VASTClient()

   # List views
   views = client.get_views()
   ```

## Tips & Tricks

### Sidebar
- Click the **chevron icon** (◀/▶) to collapse/expand the sidebar
- Hover over items with arrows to see submenus
- Sidebar remembers your preference

### Jupyter
- Use **"Reload"** button if Jupyter becomes unresponsive
- Use **"New Tab"** button to open Jupyter in separate window
- Your work is automatically saved to NFS storage
- Notebooks persist across container restarts

### S3 Browser
- File names are shown with full paths when nested in folders
- Green banner shows successful uploads
- Red banner shows errors
- Browser auto-refreshes after successful upload

## Common Tasks

### Upload a File to S3
1. Navigate to **S3 Browser** in sidebar
2. Navigate to desired folder (or stay at root)
3. Drag file onto the upload zone, or click "Choose File"
4. Wait for green success message
5. File appears in the list automatically

### Query VASTDB from Jupyter
1. Navigate to **Jupyter Notebooks** in sidebar
2. Open `07-query-trino.ipynb` from file browser
3. Run the connection cell: `Shift+Enter`
4. Replace `"your_catalog_table"` with your actual table name
5. Run query cells to see results

### Check VAST Quotas
1. Navigate to **VAST API** → **Chargeback** in sidebar
2. View quota usage in the UI
3. Or use **Jupyter** → `03-check-quotas.ipynb` for programmatic access

### Create Custom Notebooks
1. Navigate to **Jupyter Notebooks** in sidebar
2. Click **New** → **Notebook** in Jupyter
3. Save with `.ipynb` extension
4. Notebooks saved to `/home/jovyan/work` (NFS mounted)

## Architecture

All services run through a single nginx reverse proxy:

```
Browser → http://10.143.11.111
    ↓
  Nginx (Port 80)
    ├─→ /                  → Frontend (Next.js)
    ├─→ /api/s3/          → VAST API (S3 endpoints)
    ├─→ /api/vast/        → VAST API (REST endpoints)
    ├─→ /api/trino/       → Trino
    └─→ /jupyter-proxy/   → Jupyter
```

## Troubleshooting

### Page won't load
- Check services: `docker-compose ps`
- Check nginx: `docker-compose logs nginx`
- Restart: `./deploy.sh --quick`

### Jupyter not loading
- Check jupyter service: `docker-compose logs jupyter`
- Rebuild: `docker-compose build jupyter && docker-compose up -d jupyter`

### Upload fails
- Check file size (must be < 1GB)
- Check S3 credentials in `backend/secrets.yaml`
- Check vast-api logs: `docker-compose logs vast-api`

### Can't connect to Trino from Jupyter
- Verify Trino is running: `docker-compose ps trino`
- Check connection string: `trino://jovyan@trino:8080/vast`
- Make sure catalog name is correct

## Next Steps

1. **Explore Example Notebooks**
   - Open Jupyter Notebooks from sidebar
   - Try running `01-connect-to-vast.ipynb`
   - Learn VAST API basics

2. **Upload Some Files**
   - Go to S3 Browser
   - Upload test files
   - Verify they appear in VAST storage

3. **Query Metadata**
   - Open `07-query-trino.ipynb`
   - Connect to Trino
   - Query file metadata with SQL

4. **Monitor System**
   - Use VAST API → Views to see NFS views
   - Use VAST API → Chargeback to monitor quotas
   - Use `04-monitor-health.ipynb` for detailed health checks

## Resources

- **VAST Documentation**: [support.vastdata.com](https://support.vastdata.com)
- **VAST Python SDK**: [GitHub - vastpy](https://github.com/vast-data/vastpy)
- **Trino Documentation**: [trino.io/docs](https://trino.io/docs)
- **Deployment Guide**: See [DEPLOYMENT.md](DEPLOYMENT.md)

---

**Questions or Issues?**
- Check logs: `docker-compose logs -f`
- Restart services: `./deploy.sh`
- Review architecture: See [DEPLOYMENT.md](DEPLOYMENT.md)

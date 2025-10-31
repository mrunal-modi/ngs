# VAST Demo Stack - Frontend

**This folder contains LAPTOP-SIDE components only.**

Run these commands on your local development machine (your laptop), not the server.

## What's in this folder

A Next.js web application that provides:
- Architecture visualization
- S3 file browser for notebooks
- VASTPY API demos
- Trino query interface

## Quick Start (Laptop)

### 1. Install Dependencies

```bash
cd frontend
npm install
```

### 2. Configure API URL

```bash
cp .env.local.example .env.local
```

Edit `.env.local` to point to your server:
```bash
NEXT_PUBLIC_API_URL=http://10.143.11.111:8000
```

### 3. Start Development Server

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

## Available Scripts

```bash
npm run dev      # Development server (localhost:3000)
npm run build    # Production build
npm run start    # Production server
npm run lint     # Code linting
```

## Architecture

The frontend communicates with the backend API over HTTP:

```
Your Laptop                    Server (via VPN)
┌─────────────┐               ┌──────────────┐
│ Next.js     │──HTTP/VPN───▶│ FastAPI      │
│ localhost   │               │ :8000        │
│ :3000       │               │              │
└─────────────┘               └──────────────┘
```

All VAST credentials are stored on the server. The frontend only needs the API URL.

## Server Deployment

For server-side deployment, see `../deployment/README.md`.

## Main Documentation

See root README.md for full system architecture and setup guide.

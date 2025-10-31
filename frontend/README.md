# VAST Demo Stack - Frontend

Next.js frontend application for the VAST Demo Stack. This application provides a modern web interface for browsing and analyzing data stored on VAST systems via the backend API.

## Architecture

This frontend is designed to run **locally on your laptop** while connected to the backend API running on a server (via VPN). This separation allows for:
- Fast local development with hot reload
- Secure access to backend data via VPN
- No need to deploy frontend to production server

## Prerequisites

- Node.js 18+ installed on your local machine
- VPN access to the server running the backend API
- Backend API running and accessible (see root README.md)

## Quick Start

### 1. Install Dependencies

```bash
cd frontend
npm install
```

### 2. Configure Environment

Create a `.env.local` file with your server's backend API URL:

```bash
cp .env.local.example .env.local
```

Edit `.env.local` and set your server IP:

```bash
NEXT_PUBLIC_API_URL=http://your-server-ip:8000
```

**Examples:**
- Direct IP: `NEXT_PUBLIC_API_URL=http://192.168.1.100:8000`
- VPN hostname: `NEXT_PUBLIC_API_URL=http://lab-server.vpn.company.com:8000`
- Localhost (if testing locally): `NEXT_PUBLIC_API_URL=http://localhost:8000`

### 3. Run Development Server

```bash
npm run dev
```

The application will be available at [http://localhost:3000](http://localhost:3000)

## Development Workflow

### Typical Daily Workflow

1. **Connect to VPN** (if required to access server)
2. **Verify backend is running** on server:
   ```bash
   curl http://your-server-ip:8000/
   # Should return: {"status":"healthy",...}
   ```
3. **Start frontend** on your laptop:
   ```bash
   cd frontend
   npm run dev
   ```
4. **Open browser** to http://localhost:3000
5. **Develop and test** - changes auto-reload with hot module replacement

### Connecting to Different Servers

You can easily switch between different backend servers by changing `.env.local`:

```bash
# Development server
NEXT_PUBLIC_API_URL=http://dev-server:8000

# Staging server
# NEXT_PUBLIC_API_URL=http://staging-server:8000

# Production server
# NEXT_PUBLIC_API_URL=http://prod-server:8000
```

Just restart the dev server after changing the environment variable.

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server with hot reload |
| `npm run build` | Build production-optimized bundle |
| `npm run start` | Start production server (requires `npm run build` first) |
| `npm run lint` | Run ESLint to check code quality |

## Project Structure

```
frontend/
├── app/                    # Next.js app directory
│   ├── layout.tsx          # Root layout with providers
│   ├── page.tsx            # Home page
│   └── globals.css         # Global styles with Tailwind + CSS variables
├── components/             # React components
│   ├── ui/                 # shadcn/ui components
│   ├── ConnectionStatus.tsx
│   └── FileExplorer.tsx
├── lib/                    # Utility functions
│   ├── api.ts              # API client for backend
│   └── utils.ts            # cn() utility for class names
├── .env.local.example      # Environment template
├── .env.local              # Your local config (gitignored)
├── components.json         # shadcn/ui configuration
├── tailwind.config.js      # Tailwind CSS configuration
├── tsconfig.json           # TypeScript configuration
├── package.json            # Dependencies and scripts
└── README.md               # This file
```

## Tech Stack

### Core Framework
- **Next.js 14** - React framework with App Router
- **React 18** - UI library
- **TypeScript** - Type safety

### Styling
- **Tailwind CSS** - Utility-first CSS framework
- **shadcn/ui** - Beautifully designed components built on Radix UI
- **CSS Variables** - Theme customization with HSL color system

### UI Components
- **Radix UI** - Unstyled, accessible component primitives
- **Lucide React** - Modern icon library
- **class-variance-authority** - Component variant styling
- **Recharts** - Charting library for data visualization

## Features

### Current Features
- Connection status monitoring
- File browser with directory navigation
- File search with pattern and extension filtering
- BAM file statistics viewer
- Responsive design (mobile + desktop)
- Real-time error handling

### Planned Features
- [ ] Coverage visualization
- [ ] Multi-file comparison
- [ ] Data export functionality
- [ ] User preferences/settings
- [ ] Dark mode toggle
- [ ] File upload capabilities

## API Integration

The frontend communicates with the backend API using the `api` client in `lib/api.ts`:

```typescript
import { api } from '@/lib/api';

// Example: Health check
const health = await api.healthCheck();

// Example: List files
const files = await api.listFiles('/path/to/dir');

// Example: Search files
const results = await api.searchFiles('sample', '.bam');

// Example: Get BAM stats
const stats = await api.getBAMStats('sample.bam');
```

## Troubleshooting

### Cannot connect to backend

**Problem:** Connection error when accessing `http://localhost:3000`

**Solutions:**
1. Verify VPN is connected
2. Check backend is running: `curl http://your-server-ip:8000/`
3. Verify `.env.local` has correct `NEXT_PUBLIC_API_URL`
4. Check firewall allows port 8000 on server
5. Restart dev server after changing `.env.local`

### CORS errors

**Problem:** Browser console shows CORS errors

**Solution:** Backend API has CORS configured for `localhost:3000` and `localhost:3001`. If using a different port, update `backend/main.py`:

```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:YOUR_PORT",  # Add your port
    ],
    ...
)
```

### API URL not updating

**Problem:** Changes to `.env.local` not reflected

**Solution:**
1. Restart the dev server (Ctrl+C and `npm run dev` again)
2. Clear browser cache (Cmd+Shift+R / Ctrl+Shift+R)
3. Verify `.env.local` exists in the `frontend/` directory (not root)

### Slow file operations

**Problem:** File browsing is slow

**Solution:**
- Verify VPN bandwidth is sufficient
- Check server load (`htop` on server)
- Reduce search depth or use more specific patterns
- Enable caching in backend API (future enhancement)

## Adding New Features

### Adding a New Page

1. Create new file in `app/` directory:
```typescript
// app/analysis/page.tsx
export default function AnalysisPage() {
  return <div>Analysis Page</div>
}
```

2. Access at `http://localhost:3000/analysis`

### Adding a New API Endpoint

1. Add method to `lib/api.ts`:
```typescript
async getMyData(): Promise<MyDataType> {
  return this.fetch<MyDataType>('/api/my-endpoint');
}
```

2. Use in components:
```typescript
const data = await api.getMyData();
```

### Adding shadcn/ui Components

Install new components using the shadcn CLI:

```bash
npx shadcn-ui@latest add button
npx shadcn-ui@latest add card
npx shadcn-ui@latest add dialog
```

Components will be added to `components/ui/`.

## Production Build

To create a production build:

```bash
npm run build
npm run start
```

This creates an optimized build in `.next/` directory.

**Note:** For most use cases, you'll run the frontend in dev mode locally. Production builds are only needed if you want to deploy the frontend to a server.

## Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `NEXT_PUBLIC_API_URL` | Backend API base URL | `http://192.168.1.100:8000` |

**Important:** Variables must be prefixed with `NEXT_PUBLIC_` to be accessible in the browser.

## Support

For issues or questions:
1. Check the root README.md for backend setup
2. Verify backend API is accessible: `curl http://your-server-ip:8000/`
3. Check browser console for errors (F12 → Console tab)
4. Review backend logs: `make logs` on server

## License

Same as root project.

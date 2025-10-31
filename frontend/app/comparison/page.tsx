'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Code, Database, FileCode, ArrowRight } from 'lucide-react';

export default function ComparisonPage() {
  return (
    <div className="p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <div className="flex items-center gap-2">
            <Code className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold">API Usage Comparison</h1>
          </div>
          <p className="text-muted-foreground mt-1">
            Compare REST API (via vast-api service) vs Python Library (vastpy) usage patterns
          </p>
        </div>

        {/* Architecture Overview */}
        <Card>
          <CardHeader>
            <CardTitle>Architecture Overview</CardTitle>
            <CardDescription>Two ways to access VAST Management API</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              {/* REST API Path */}
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-green-600 font-semibold">
                  <Database className="h-5 w-5" />
                  REST API (vast-api service)
                </div>
                <div className="bg-muted p-4 rounded-md space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs">Frontend</span>
                    <ArrowRight className="h-3 w-3" />
                    <span className="font-mono text-xs">nginx</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs">nginx</span>
                    <ArrowRight className="h-3 w-3" />
                    <span className="font-mono text-xs">vast-api (FastAPI)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs">vast-api</span>
                    <ArrowRight className="h-3 w-3" />
                    <span className="font-mono text-xs">VAST Management API</span>
                  </div>
                </div>
                <div className="text-xs text-muted-foreground">
                  <strong>Use Case:</strong> Web frontend, mobile apps, external integrations
                </div>
              </div>

              {/* Python Library Path */}
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-purple-600 font-semibold">
                  <FileCode className="h-5 w-5" />
                  Python Library (vastpy)
                </div>
                <div className="bg-muted p-4 rounded-md space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs">Jupyter Notebook</span>
                    <ArrowRight className="h-3 w-3" />
                    <span className="font-mono text-xs">vastpy library</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs">vastpy</span>
                    <ArrowRight className="h-3 w-3" />
                    <span className="font-mono text-xs">VAST Management API</span>
                  </div>
                </div>
                <div className="text-xs text-muted-foreground">
                  <strong>Use Case:</strong> Data science, automation scripts, DevOps tooling
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Code Examples */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* REST API Example */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Database className="h-5 w-5 text-green-600" />
                REST API Example
              </CardTitle>
              <CardDescription>Frontend calling vast-api service</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <p className="text-sm font-medium mb-2">Fetch VAST Views:</p>
                  <pre className="bg-muted p-3 rounded-md text-xs overflow-x-auto">
{`// Frontend (TypeScript/JavaScript)
const response = await fetch(
  \`\${process.env.NEXT_PUBLIC_API_URL}/api/vast/views?page=1&page_size=20\`
);
const data = await response.json();
console.log(data.views);`}
                  </pre>
                </div>

                <div>
                  <p className="text-sm font-medium mb-2">Backend (FastAPI):</p>
                  <pre className="bg-muted p-3 rounded-md text-xs overflow-x-auto">
{`# vast-api service (Python)
@router.get("/views")
async def list_views(page: int = 1, page_size: int = 20):
    client = VASTClient(
        user=config.VAST_USER,
        password=config.VAST_PASSWORD,
        address=config.VAST_ADDRESS
    )
    views = client.views.get()
    return {"views": views, "pagination": {...}}`}
                  </pre>
                </div>

                <div className="pt-2 border-t">
                  <p className="text-xs font-semibold mb-1">Advantages:</p>
                  <ul className="text-xs text-muted-foreground space-y-1">
                    <li>• Credentials stored securely on server</li>
                    <li>• Works from any client (web, mobile, CLI)</li>
                    <li>• Can add caching, rate limiting</li>
                    <li>• Standard HTTP/REST patterns</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Python Library Example */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <FileCode className="h-5 w-5 text-purple-600" />
                Python Library Example
              </CardTitle>
              <CardDescription>Direct access from Jupyter notebooks</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <p className="text-sm font-medium mb-2">Fetch VAST Views:</p>
                  <pre className="bg-muted p-3 rounded-md text-xs overflow-x-auto">
{`# Jupyter Notebook (Python)
from vastpy import VASTClient
import sys
sys.path.append('/home/jovyan')
from config import config

client = VASTClient(
    user=config.VAST_USER,
    password=config.VAST_PASSWORD,
    address=config.VAST_ADDRESS
)

views = client.views.get()
for view in views:
    print(f"{view.name}: {view.path}")`}
                  </pre>
                </div>

                <div>
                  <p className="text-sm font-medium mb-2">Data Analysis:</p>
                  <pre className="bg-muted p-3 rounded-md text-xs overflow-x-auto">
{`# Analyze view sizes with pandas
import pandas as pd

df = pd.DataFrame([
    {"name": v.name, "size_gb": v.size / (1024**3)}
    for v in views
])
df.plot.bar(x="name", y="size_gb")`}
                  </pre>
                </div>

                <div className="pt-2 border-t">
                  <p className="text-xs font-semibold mb-1">Advantages:</p>
                  <ul className="text-xs text-muted-foreground space-y-1">
                    <li>• Direct API access, no middleware</li>
                    <li>• Rich Python ecosystem (pandas, matplotlib)</li>
                    <li>• Interactive data exploration</li>
                    <li>• Automation and scripting</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Use Case Guidance */}
        <Card>
          <CardHeader>
            <CardTitle>When to Use Each Approach</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold text-sm mb-2 text-green-600">Use REST API when:</h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Building web or mobile frontends</li>
                  <li>• Creating external integrations</li>
                  <li>• Need centralized credential management</li>
                  <li>• Want to add caching or rate limiting</li>
                  <li>• Supporting non-Python clients</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-sm mb-2 text-purple-600">Use Python Library when:</h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Data science and analytics workflows</li>
                  <li>• Interactive Jupyter notebook exploration</li>
                  <li>• Python automation scripts</li>
                  <li>• DevOps tooling and monitoring</li>
                  <li>• Need full Python ecosystem integration</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Links */}
        <Card>
          <CardHeader>
            <CardTitle>Try It Yourself</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-4">
              <a
                href="/vastpy/list-views"
                className="flex items-center gap-2 p-3 bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 rounded-md hover:bg-green-100 dark:hover:bg-green-900 transition-colors"
              >
                <Database className="h-5 w-5 text-green-600" />
                <div>
                  <div className="font-semibold text-sm">REST API Demo</div>
                  <div className="text-xs text-muted-foreground">Browse views via REST endpoints</div>
                </div>
              </a>
              <a
                href="http://localhost:8888"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 p-3 bg-purple-50 dark:bg-purple-950 border border-purple-200 dark:border-purple-800 rounded-md hover:bg-purple-100 dark:hover:bg-purple-900 transition-colors"
              >
                <FileCode className="h-5 w-5 text-purple-600" />
                <div>
                  <div className="font-semibold text-sm">Jupyter Notebooks</div>
                  <div className="text-xs text-muted-foreground">Open examples with Python library</div>
                </div>
              </a>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

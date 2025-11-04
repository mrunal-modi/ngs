'use client';

import React from 'react';
import Link from 'next/link';
import { Monitor, Server, Database, Code, FileText, Box, ArrowDown } from 'lucide-react';

// Step Component
function WorkflowStep({
  stepNumber,
  title,
  subtitle,
  icon: Icon,
  bgColor,
  borderColor,
  iconColor,
}: {
  stepNumber: number;
  title: string;
  subtitle: string;
  icon: React.ElementType;
  bgColor: string;
  borderColor: string;
  iconColor: string;
}) {
  return (
    <div className="flex flex-col items-center">
      <div className="relative">
        <div className={`absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-gray-400 text-white flex items-center justify-center text-white text-[10px] font-medium z-10`}>
          {stepNumber}
        </div>
        <div className={`w-12 h-12 rounded-lg ${bgColor} ${borderColor} border-2 flex items-center justify-center`}>
          <Icon className={`w-6 h-6 ${iconColor}`} />
        </div>
      </div>
      <div className="mt-1 text-center">
        <div className="text-xs font-semibold">{title}</div>
        <div className="text-[10px] text-muted-foreground">{subtitle}</div>
      </div>
    </div>
  );
}

const ThreeMethodsDiagram = () => {
  return (
    <div className="w-full p-4 bg-card border border-border rounded-lg">
      <h2 className="text-lg font-bold mb-3">Access Methods & Workflows</h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Method 1: REST API */}
        <Link href="/vast-rest-example" className="group">
          <div className="bg-card border border-border rounded-lg p-3 hover:bg-muted/50 transition-colors cursor-pointer h-full">
            <h3 className="text-sm font-semibold mb-2 text-indigo-600 dark:text-indigo-400">REST API Workflow</h3>

            <div className="space-y-1">
              <WorkflowStep
                stepNumber={1}
                title="Browser"
                subtitle="Your laptop"
                icon={Monitor}
                bgColor="bg-blue-100 dark:bg-blue-900/30"
                borderColor="border-blue-500 dark:border-blue-400"
                iconColor="text-blue-600 dark:text-blue-400"
              />

              <div className="flex justify-center">
                <div className="text-[9px] text-muted-foreground">HTTP request →</div>
              </div>

              <div className="flex justify-center">
                <ArrowDown className="h-3 w-3 text-gray-300" />
              </div>

              <WorkflowStep
                stepNumber={2}
                title="NGINX"
                subtitle="Routes requests"
                icon={Server}
                bgColor="bg-orange-100 dark:bg-orange-900/30"
                borderColor="border-orange-500 dark:border-orange-400"
                iconColor="text-orange-600 dark:text-orange-400"
              />

              <div className="flex justify-center">
                <div className="text-[9px] text-muted-foreground">/api/vast/* →</div>
              </div>

              <div className="flex justify-center">
                <ArrowDown className="h-3 w-3 text-gray-300" />
              </div>

              <WorkflowStep
                stepNumber={3}
                title="API Container"
                subtitle="vast-api:8000"
                icon={Box}
                bgColor="bg-indigo-100 dark:bg-indigo-900/30"
                borderColor="border-indigo-500 dark:border-indigo-400"
                iconColor="text-indigo-600 dark:text-indigo-400"
              />

              <div className="flex justify-center">
                <div className="text-[9px] text-muted-foreground">REST calls →</div>
              </div>

              <div className="flex justify-center">
                <ArrowDown className="h-3 w-3 text-gray-300" />
              </div>

              <WorkflowStep
                stepNumber={4}
                title="VAST REST API"
                subtitle="Management ops"
                icon={Database}
                bgColor="bg-purple-100 dark:bg-purple-900/30"
                borderColor="border-purple-500 dark:border-purple-400"
                iconColor="text-purple-600 dark:text-purple-400"
              />
            </div>

            <div className="mt-3 text-center text-[10px] text-muted-foreground group-hover:text-primary">
              Click to explore →
            </div>
          </div>
        </Link>

        {/* Method 2: VASTPY SDK */}
        <Link href="/jupyter-vastpy" className="group">
          <div className="bg-card border border-border rounded-lg p-3 hover:bg-muted/50 transition-colors cursor-pointer h-full">
            <h3 className="text-sm font-semibold mb-2 text-purple-600 dark:text-purple-400">VASTPY SDK Workflow</h3>

            <div className="space-y-1">
              <WorkflowStep
                stepNumber={1}
                title="Browser"
                subtitle="Your laptop"
                icon={Monitor}
                bgColor="bg-blue-100 dark:bg-blue-900/30"
                borderColor="border-blue-500 dark:border-blue-400"
                iconColor="text-blue-600 dark:text-blue-400"
              />

              <div className="flex justify-center">
                <div className="text-[9px] text-muted-foreground">HTTP request →</div>
              </div>

              <div className="flex justify-center">
                <ArrowDown className="h-3 w-3 text-gray-300" />
              </div>

              <WorkflowStep
                stepNumber={2}
                title="NGINX"
                subtitle="Routes requests"
                icon={Server}
                bgColor="bg-orange-100 dark:bg-orange-900/30"
                borderColor="border-orange-500 dark:border-orange-400"
                iconColor="text-orange-600 dark:text-orange-400"
              />

              <div className="flex justify-center">
                <div className="text-[9px] text-muted-foreground">/jupyter/* →</div>
              </div>

              <div className="flex justify-center">
                <ArrowDown className="h-3 w-3 text-gray-300" />
              </div>

              <WorkflowStep
                stepNumber={3}
                title="Jupyter Container"
                subtitle="vast-jupyter:8888"
                icon={Code}
                bgColor="bg-purple-100 dark:bg-purple-900/30"
                borderColor="border-purple-500 dark:border-purple-400"
                iconColor="text-purple-600 dark:text-purple-400"
              />

              <div className="flex justify-center">
                <div className="text-[9px] text-muted-foreground">VASTPY SDK →</div>
              </div>

              <div className="flex justify-center">
                <ArrowDown className="h-3 w-3 text-gray-300" />
              </div>

              <WorkflowStep
                stepNumber={4}
                title="VAST REST API"
                subtitle="Python SDK calls"
                icon={Database}
                bgColor="bg-indigo-100 dark:bg-indigo-900/30"
                borderColor="border-indigo-500 dark:border-indigo-400"
                iconColor="text-indigo-600 dark:text-indigo-400"
              />
            </div>

            <div className="mt-3 text-center text-[10px] text-muted-foreground group-hover:text-primary">
              Click to explore →
            </div>
          </div>
        </Link>

        {/* Method 3: Trino SQL */}
        <Link href="/jupyter-trino" className="group">
          <div className="bg-card border border-border rounded-lg p-3 hover:bg-muted/50 transition-colors cursor-pointer h-full">
            <h3 className="text-sm font-semibold mb-2 text-cyan-600 dark:text-cyan-400">Trino SQL Workflow</h3>

            <div className="space-y-1">
              <WorkflowStep
                stepNumber={1}
                title="Browser"
                subtitle="Your laptop"
                icon={Monitor}
                bgColor="bg-blue-100 dark:bg-blue-900/30"
                borderColor="border-blue-500 dark:border-blue-400"
                iconColor="text-blue-600 dark:text-blue-400"
              />

              <div className="flex justify-center">
                <div className="text-[9px] text-muted-foreground">HTTP request →</div>
              </div>

              <div className="flex justify-center">
                <ArrowDown className="h-3 w-3 text-gray-300" />
              </div>

              <WorkflowStep
                stepNumber={2}
                title="NGINX"
                subtitle="Routes requests"
                icon={Server}
                bgColor="bg-orange-100 dark:bg-orange-900/30"
                borderColor="border-orange-500 dark:border-orange-400"
                iconColor="text-orange-600 dark:text-orange-400"
              />

              <div className="flex justify-center">
                <div className="text-[9px] text-muted-foreground">/jupyter/* →</div>
              </div>

              <div className="flex justify-center">
                <ArrowDown className="h-3 w-3 text-gray-300" />
              </div>

              <WorkflowStep
                stepNumber={3}
                title="Jupyter Container"
                subtitle="vast-jupyter:8888"
                icon={Code}
                bgColor="bg-purple-100 dark:bg-purple-900/30"
                borderColor="border-purple-500 dark:border-purple-400"
                iconColor="text-purple-600 dark:text-purple-400"
              />

              <div className="flex justify-center">
                <div className="text-[9px] text-muted-foreground">Trino client →</div>
              </div>

              <div className="flex justify-center">
                <ArrowDown className="h-3 w-3 text-gray-300" />
              </div>

              <WorkflowStep
                stepNumber={4}
                title="Trino Container"
                subtitle="vast-trino:8080"
                icon={Database}
                bgColor="bg-cyan-100 dark:bg-cyan-900/30"
                borderColor="border-cyan-500 dark:border-cyan-400"
                iconColor="text-cyan-600 dark:text-cyan-400"
              />

              <div className="flex justify-center">
                <div className="text-[9px] text-muted-foreground">SQL queries →</div>
              </div>

              <div className="flex justify-center">
                <ArrowDown className="h-3 w-3 text-gray-300" />
              </div>

              <WorkflowStep
                stepNumber={5}
                title="VastDB"
                subtitle="Data storage"
                icon={Database}
                bgColor="bg-green-100 dark:bg-green-900/30"
                borderColor="border-green-500 dark:border-green-400"
                iconColor="text-green-600 dark:text-green-400"
              />
            </div>

            <div className="mt-3 text-center text-[10px] text-muted-foreground group-hover:text-primary">
              Click to explore →
            </div>
          </div>
        </Link>
      </div>
    </div>
  );
};

export default ThreeMethodsDiagram;

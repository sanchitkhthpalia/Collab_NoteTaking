"use client";

import { useEffect, useState } from "react";
import { useNoteStore } from "@/store/noteStore";
import { computeAnalytics, type AnalyticsMetrics } from "@/utils/analytics";
import { formatTimestamp } from "@/utils/formatTime";
import { Card, CardBody, CardHeader } from "@nextui-org/react";

interface AnalyticsPanelProps {
  className?: string;
}

export default function AnalyticsPanel({ className = "" }: AnalyticsPanelProps) {
  const { notes } = useNoteStore();
  const [analytics, setAnalytics] = useState<AnalyticsMetrics | null>(null);

  useEffect(() => {
    const metrics = computeAnalytics(notes);
    setAnalytics(metrics);
  }, [notes]);

  if (!analytics) {
    return (
      <div className="animate-pulse">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-32 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
          ))}
        </div>
      </div>
    );
  }

  const MetricCard = ({ 
    title, 
    value, 
    subtitle, 
    icon 
  }: { 
    title: string; 
    value: string | number; 
    subtitle?: string; 
    icon: string;
  }) => (
    <Card className="hover:shadow-lg transition-shadow duration-200">
      <CardBody className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
              {title}
            </p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
              {value}
            </p>
            {subtitle && (
              <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                {subtitle}
              </p>
            )}
          </div>
          <span className="text-2xl opacity-50">{icon}</span>
        </div>
      </CardBody>
    </Card>
  );

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Total Notes"
          value={analytics.totalNotes}
          icon="📝"
        />
        <MetricCard
          title="Total Versions"
          value={analytics.totalVersions}
          subtitle={`Across ${analytics.totalNotes} notes`}
          icon="📚"
        />
        <MetricCard
          title="Avg Word Count"
          value={analytics.averageWordCount.toLocaleString()}
          subtitle="Words per note"
          icon="📊"
        />
        <MetricCard
          title="Last Activity"
          value={formatTimestamp(analytics.lastEditedTime)}
          icon="⏰"
        />
      </div>

      {/* Most Edited Note */}
      {analytics.mostEditedNote && (
        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold">Most Edited Note</h3>
          </CardHeader>
          <CardBody>
            <div className="flex items-center justify-between">
              <div className="flex-1 min-w-0">
                <h4 className="text-md font-medium text-gray-900 dark:text-white truncate">
                  {analytics.mostEditedNote.note.title}
                </h4>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  {analytics.mostEditedNote.versionCount} versions • 
                  Last edited {formatTimestamp(analytics.mostEditedNote.note.updatedAt)}
                </p>
              </div>
              <div className="ml-4 flex-shrink-0">
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                  🏆 Top Edited
                </span>
              </div>
            </div>
          </CardBody>
        </Card>
      )}

      {/* Edits Per Note Chart */}
      {analytics.editsPerNote.length > 0 && (
        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold">Edit Activity</h3>
          </CardHeader>
          <CardBody>
            <div className="space-y-3">
              {analytics.editsPerNote.map((item, index) => (
                <div key={item.noteId} className="flex items-center space-x-4">
                  <div className="flex-shrink-0 w-8 text-right">
                    <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
                      {index + 1}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                        {item.title}
                      </p>
                      <span className="text-sm text-gray-500 dark:text-gray-400 ml-2">
                        {item.editCount} edits
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div
                        className="bg-gradient-to-r from-blue-500 to-violet-500 h-2 rounded-full transition-all duration-500"
                        style={{
                          width: `${Math.min(100, (item.editCount / Math.max(1, analytics.editsPerNote[0].editCount)) * 100)}%`
                        }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>
      )}

      {/* Empty State */}
      {analytics.totalNotes === 0 && (
        <Card>
          <CardBody className="text-center py-12">
            <div className="text-6xl mb-4">📊</div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              No notes yet
            </h3>
            <p className="text-gray-500 dark:text-gray-400">
              Start creating notes to see your analytics here!
            </p>
          </CardBody>
        </Card>
      )}
    </div>
  );
}

"use client";

import { useEffect } from "react";
import { useNoteStore } from "@/store/noteStore";
import PageHeader from "@/components/PageHeader";
import AnalyticsPanel from "@/components/AnalyticsPanel";

export default function AnalyticsPage() {
  const { initializeStore } = useNoteStore();

  useEffect(() => {
    initializeStore();
  }, [initializeStore]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <PageHeader
          title="Analytics"
          subtitle="Insights and statistics about your notes"
        />
        
        <div className="mt-8">
          <AnalyticsPanel />
        </div>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import type { Campaign } from "../types";
import { calculateMetrics } from "../lib/analytics";
import Sidebar from "@/components/Sidebar";
import CampaignChart from "@/components/CampaignChart";
import CsvUploader from "@/components/CsvUploader";
import CampaignTable from "@/components/CampaignTable";

export default function Dashboard() {

  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const metrics = calculateMetrics(campaigns);

  const metricCards = [
  {
    title: "Total Revenue",
    value: `£${metrics.totalRevenue.toLocaleString("en-GB")}`,
  },
  {
    title: "Ad Spend",
    value: `£${metrics.totalAdSpend.toLocaleString("en-GB")}`,
  },
  {
    title: "Conversions",
    value: metrics.totalConversions.toLocaleString("en-GB"),
  },
  {
    title: "Return on Ad Spend",
    value: `${metrics.returnOnAdSpend.toFixed(2)}x`,
  },
];

  return (
    <main className="flex min-h-screen bg-gray-50">
      <Sidebar />

      <section className="flex-1 p-8">

        {/* Header */}
        <header className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Overview
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Monitor your marketing performance.
            </p>
          </div>

          <div className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm text-gray-600">
            Last 30 days
          </div>
        </header>

        {/* Metrics */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {metricCards.map((metric) => (
            <div
              key={metric.title}
              className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
            >
              <p className="text-sm text-gray-500">
                {metric.title}
              </p>

              <div className="mt-3 flex items-end justify-between">
                <h2 className="text-2xl font-bold text-gray-900">
                  {metric.value}
                </h2>
              </div>

              <p className="mt-2 text-xs text-gray-400">
                Compared to previous period
              </p>
            </div>
          ))}
        </div>

        {/* Main Dashboard Area */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">

          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm lg:col-span-2">
            <h2 className="text-lg font-semibold text-gray-900">
              Campaign Performance
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Revenue and advertising performance over time.
            </p>
            <CampaignChart campaigns={campaigns} />
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-900">
              AI Insights
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Your marketing intelligence assistant.
            </p>

            <div className="mt-6 rounded-lg bg-indigo-50 p-4">
              <p className="text-sm font-medium text-indigo-900">
                Welcome to InsightAI
              </p>

              <p className="mt-2 text-sm text-indigo-700">
                Upload your campaign data to start discovering trends,
                analysing performance and generating insights.
              </p>
            </div>
          </div>

        </div>
        <div className="mt-8">
  <CsvUploader onUpload={setCampaigns} />
</div>
      </section>
      <div className="mt-8">
  <CampaignTable campaigns={campaigns} />
</div>
    </main>
  );
}
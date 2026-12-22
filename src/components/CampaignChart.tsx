"use client";

import type { Campaign } from "../types";

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface CampaignChartProps {
  campaigns: Campaign[];
}

export default function CampaignChart({ campaigns }: CampaignChartProps) {
  return (
    <div className="mt-6 h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={campaigns}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />

          <XAxis dataKey="campaign" tick={{ fontSize: 11 }} />

          <YAxis
            tick={{ fontSize: 12 }}
            stroke="#9CA3AF"
            tickFormatter={(value) => `£${value / 1000}k`}
          />

          <Tooltip
            formatter={(value, name) => [
              `£${Number(value).toLocaleString("en-GB")}`,
              name === "revenue" ? "Revenue" : "Ad Spend",
            ]}
          />

          <Legend />

          <Line
            type="monotone"
            dataKey="revenue"
            stroke="#4F46E5"
            strokeWidth={3}
            dot={{ r: 4 }}
          />

          <Line
            type="monotone"
            dataKey="adSpend"
            stroke="#10B981"
            strokeWidth={3}
            dot={{ r: 4 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
"use client";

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

const campaignData = [
  { month: "Jan", revenue: 12000, adSpend: 4200 },
  { month: "Feb", revenue: 15000, adSpend: 4800 },
  { month: "Mar", revenue: 13500, adSpend: 4500 },
  { month: "Apr", revenue: 18000, adSpend: 5200 },
  { month: "May", revenue: 21000, adSpend: 6100 },
  { month: "Jun", revenue: 24500, adSpend: 6800 },
];

export default function CampaignChart() {
  return (
    <div className="mt-6 h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={campaignData}
          margin={{ top: 5, right: 15, left: 5, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />

          <XAxis
            dataKey="month"
            tick={{ fontSize: 12 }}
            stroke="#9CA3AF"
          />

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
            activeDot={{ r: 6 }}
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
"use client";

import { useEffect, useState } from "react";
import type { Campaign } from "../types";
import { calculateMetrics } from "../lib/analytics";
import { createClient } from "@/lib/supabase/client";

import Sidebar from "@/components/Sidebar";
import CampaignChart from "@/components/CampaignChart";
import CsvUploader from "@/components/CsvUploader";
import CampaignTable from "@/components/CampaignTable";
import AIChat from "@/components/AIChat";
import LogoutButton from "@/components/LogoutButton";

export default function Dashboard() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [supabase] = useState(() => createClient());

  // Load campaigns belonging to the authenticated user
  useEffect(() => {
    async function loadCampaigns() {
      const { data, error } = await supabase
        .from("campaigns")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        setError("Unable to load campaigns.");
        console.error(error);
      } else {
        const formattedCampaigns: Campaign[] = (data ?? []).map((row) => ({
          campaign: row.campaign,
          revenue: Number(row.revenue),
          adSpend: Number(row.ad_spend),
          conversions: Number(row.conversions),
        }));

        setCampaigns(formattedCampaigns);
      }

      setLoading(false);
    }

    loadCampaigns();
  }, [supabase]);

  // Save campaigns while ignoring existing duplicates
  async function handleUpload(uploadedCampaigns: Campaign[]) {
    setError("");

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      throw new Error("You must be logged in to upload campaigns.");
    }

    const rows = uploadedCampaigns.map((campaign) => ({
      user_id: user.id,
      campaign: campaign.campaign,
      revenue: campaign.revenue,
      ad_spend: campaign.adSpend,
      conversions: campaign.conversions,
    }));

    const { data, error } = await supabase
      .from("campaigns")
      .upsert(rows, {
        onConflict:
          "user_id,campaign_normalized,revenue,ad_spend,conversions",
        ignoreDuplicates: true,
      })
      .select();

    if (error) {
      console.error("Campaign upload failed:", error);
      throw new Error("Unable to save campaigns to the database.");
    }

    const savedCampaigns: Campaign[] = (data ?? []).map((row) => ({
      campaign: row.campaign,
      revenue: Number(row.revenue),
      adSpend: Number(row.ad_spend),
      conversions: Number(row.conversions),
    }));

    setCampaigns((previous) => [...savedCampaigns, ...previous]);

return {
  imported: savedCampaigns.length,
  skipped: uploadedCampaigns.length - savedCampaigns.length,
  savedCampaigns,
};
  }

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
        <header className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Overview
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Monitor your marketing performance.
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm text-gray-600">
              Last 30 days
            </div>
            <LogoutButton />
          </div>
        </header>

        {error && (
          <div className="mb-6 rounded-lg bg-red-50 p-3 text-sm text-red-600">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {metricCards.map((metric) => (
            <div
              key={metric.title}
              className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
            >
              <p className="text-sm text-gray-500">
                {metric.title}
              </p>

              <h2 className="mt-3 text-2xl font-bold text-gray-900">
                {metric.value}
              </h2>

              <p className="mt-2 text-xs text-gray-400">
                Based on imported campaign data
              </p>
            </div>
          ))}
        </div>

        {loading ? (
          <p className="mt-8 text-sm text-gray-500">
            Loading your campaigns...
          </p>
        ) : (
          <>
            <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[1.2fr_0.8fr]">
              <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                <h2 className="text-lg font-semibold text-gray-900">
                  Campaign Performance
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Revenue and advertising performance.
                </p>

                <CampaignChart campaigns={campaigns} />
              </div>

              <AIChat campaigns={campaigns} metrics={metrics} />
            </div>

            <div className="mt-8">
              <CsvUploader onUpload={handleUpload} />
            </div>

            <div className="mt-8">
              <CampaignTable campaigns={campaigns} />
            </div>
          </>
        )}
      </section>
    </main>
  );
}
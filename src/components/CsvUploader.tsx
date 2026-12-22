"use client";

import { useState } from "react";
import Papa from "papaparse";
import { Upload, FileCheck, AlertCircle } from "lucide-react";
import type { Campaign } from "../types";

interface CsvUploaderProps {
  onUpload: (campaigns: Campaign[]) => void;
}

export default function CsvUploader({ onUpload }: CsvUploaderProps) {

    const [campaigns, setCampaigns] = useState<Campaign[]>([]);
    const [message, setMessage] = useState("");

  function handleFileUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) return;

    Papa.parse<Record<string, string>>(file, {
      header: true,
      skipEmptyLines: true,

      complete: (results) => {
        const requiredColumns = [
          "campaign",
          "revenue",
          "adSpend",
          "conversions",
        ];

        const headers = results.meta.fields ?? [];

        const missingColumns = requiredColumns.filter(
          (column) => !headers.includes(column)
        );

        if (missingColumns.length > 0) {
          setMessage(
            `Missing columns: ${missingColumns.join(", ")}`
          );
          setCampaigns([]);
          return;
        }

        const parsedCampaigns: Campaign[] = results.data.map((row) => ({
          campaign: row.campaign,
          revenue: Number(row.revenue),
          adSpend: Number(row.adSpend),
          conversions: Number(row.conversions),
        }));

setCampaigns(parsedCampaigns);
onUpload(parsedCampaigns);

setMessage(
  `Successfully imported ${parsedCampaigns.length} campaigns.`
);
      },

      error: () => {
        setMessage("Unable to read this CSV file.");
      },
    });
  }

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="mb-4 flex items-center gap-3">
        <Upload className="text-indigo-600" size={22} />

        <div>
          <h2 className="font-semibold text-gray-900">
            Import Campaign Data
          </h2>

          <p className="text-sm text-gray-500">
            Upload your marketing campaign CSV file.
          </p>
        </div>
      </div>

      <label className="flex cursor-pointer flex-col items-center rounded-lg border-2 border-dashed border-gray-300 px-6 py-8 hover:border-indigo-400 hover:bg-indigo-50">
        <Upload size={28} className="mb-3 text-gray-400" />

        <span className="text-sm font-medium text-gray-700">
          Choose a CSV file
        </span>

        <span className="mt-1 text-xs text-gray-400">
          CSV files only
        </span>

        <input
          type="file"
          accept=".csv,text/csv"
          className="hidden"
          onChange={handleFileUpload}
        />
      </label>

      {message && (
        <div className="mt-4 flex items-center gap-2 text-sm text-gray-600">
          {campaigns.length > 0 ? (
            <FileCheck size={18} className="text-green-600" />
          ) : (
            <AlertCircle size={18} className="text-red-500" />
          )}

          {message}
        </div>
      )}

      {campaigns.length > 0 && (
        <div className="mt-4">
          <h3 className="mb-2 text-sm font-semibold text-gray-800">
            Imported Campaigns
          </h3>

          {campaigns.map((campaign, index) => (
            <div
              key={index}
              className="border-b border-gray-100 py-2 text-sm text-gray-600"
            >
              {campaign.campaign} — Revenue: £
              {campaign.revenue.toLocaleString("en-GB")}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
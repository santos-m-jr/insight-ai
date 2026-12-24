"use client";

import { useState } from "react";
import type { ChangeEvent } from "react";
import Papa from "papaparse";
import { Upload, FileCheck, AlertCircle } from "lucide-react";
import type { Campaign } from "../types";

interface UploadResult {
  imported: number;
  skipped: number;
  savedCampaigns: Campaign[];
}

interface CsvUploaderProps {
  onUpload: (campaigns: Campaign[]) => Promise<UploadResult>;
}

interface ImportError {
  row: number;
  reason: string;
}

export default function CsvUploader({ onUpload }: CsvUploaderProps) {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<ImportError[]>([]);
  const [uploading, setUploading] = useState(false);

  function handleFileUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) return;

    setMessage("");
    setErrors([]);
    setCampaigns([]);

    if (!file.name.toLowerCase().endsWith(".csv")) {
      setMessage("Please upload a CSV file.");
      event.target.value = "";
      return;
    }

    Papa.parse<Record<string, string>>(file, {
      header: true,
      skipEmptyLines: true,

      transformHeader: (header) => header.trim(),

      complete: async (results) => {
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
            `Missing required columns: ${missingColumns.join(", ")}`
          );
          return;
        }

        const validCampaigns: Campaign[] = [];
        const importErrors: ImportError[] = [];
        const seenRows = new Set<string>();

        results.data.forEach((row, index) => {
          const rowNumber = index + 2;

          const campaign = row.campaign?.trim();
          const revenue = Number(row.revenue);
          const adSpend = Number(row.adSpend);
          const conversions = Number(row.conversions);

          // Validate campaign name
          if (!campaign) {
            importErrors.push({
              row: rowNumber,
              reason: "Campaign name is empty.",
            });
            return;
          }

          // Validate revenue
          if (
            row.revenue?.trim() === "" ||
            !Number.isFinite(revenue) ||
            revenue < 0
          ) {
            importErrors.push({
              row: rowNumber,
              reason: "Revenue must be a valid non-negative number.",
            });
            return;
          }

          // Validate advertising spend
          if (
            row.adSpend?.trim() === "" ||
            !Number.isFinite(adSpend) ||
            adSpend < 0
          ) {
            importErrors.push({
              row: rowNumber,
              reason: "Ad spend must be a valid non-negative number.",
            });
            return;
          }

          // Validate conversions
          if (
            row.conversions?.trim() === "" ||
            !Number.isInteger(conversions) ||
            conversions < 0
          ) {
            importErrors.push({
              row: rowNumber,
              reason: "Conversions must be a non-negative whole number.",
            });
            return;
          }

          // Detect duplicate rows within this CSV
          const duplicateKey = [
            campaign.toLowerCase(),
            revenue,
            adSpend,
            conversions,
          ].join("|");

          if (seenRows.has(duplicateKey)) {
            importErrors.push({
              row: rowNumber,
              reason: "Duplicate campaign row in this CSV.",
            });
            return;
          }

          seenRows.add(duplicateKey);

          validCampaigns.push({
            campaign,
            revenue,
            adSpend,
            conversions,
          });
        });

        setErrors(importErrors);

        if (validCampaigns.length === 0) {
          setMessage("No valid campaign records found.");
          return;
        }

        try {
          setUploading(true);

          // Save valid campaigns through the dashboard handler
          const result = await onUpload(validCampaigns);

          setCampaigns(result.savedCampaigns);

          // Report import results
          setMessage(
            `Imported ${result.imported} campaigns. Skipped ${result.skipped} duplicates. ${
              importErrors.length > 0
                ? `${importErrors.length} rows were rejected.`
                : "All rows passed validation."
            }`
          );
        } catch (error) {
          console.error("CSV import failed:", error);

          setMessage(
            "Import failed. Your campaigns could not be saved."
          );
        } finally {
          setUploading(false);
        }
      },

      error: (error) => {
        console.error("CSV parsing failed:", error);
        setMessage("Unable to read this CSV file.");
      },
    });

    event.target.value = "";
  }

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="mb-5">
        <h2 className="text-lg font-semibold text-gray-900">
          Import Campaign Data
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          Upload your marketing campaign data using a CSV file.
        </p>
      </div>

      <label
        htmlFor="csv-upload"
        className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 px-6 py-10 transition hover:border-blue-500 hover:bg-blue-50 ${
          uploading ? "pointer-events-none opacity-50" : ""
        }`}
      >
        <Upload className="mb-3 h-8 w-8 text-gray-400" />

        <span className="text-sm font-medium text-gray-700">
          {uploading ? "Importing campaigns..." : "Click to upload CSV"}
        </span>

        <span className="mt-1 text-xs text-gray-400">
          CSV files only
        </span>

        <input
          id="csv-upload"
          type="file"
          accept=".csv,text/csv"
          className="hidden"
          onChange={handleFileUpload}
          disabled={uploading}
        />
      </label>

      {/* Import feedback */}
      {message && (
        <div className="mt-5 flex items-start gap-3 rounded-lg bg-blue-50 p-4">
          <FileCheck className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" />

          <p className="text-sm text-blue-800">{message}</p>
        </div>
      )}

      {/* Successfully processed campaigns */}
      {campaigns.length > 0 && (
        <div className="mt-5">
          <h3 className="mb-3 text-sm font-semibold text-gray-700">
            Processed Campaigns
          </h3>

          <div className="space-y-2">
            {campaigns.map((campaign, index) => (
              <div
                key={`${campaign.campaign}-${index}`}
                className="flex items-center justify-between rounded-lg bg-gray-50 px-4 py-3"
              >
                <div>
                  <p className="text-sm font-medium text-gray-800">
                    {campaign.campaign}
                  </p>

                  <p className="text-xs text-gray-500">
                    {campaign.conversions.toLocaleString("en-GB")} conversions
                  </p>
                </div>

                <p className="text-sm font-semibold text-gray-700">
                  £
                  {campaign.revenue.toLocaleString("en-GB", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Rejected rows */}
      {errors.length > 0 && (
        <div className="mt-5 rounded-lg border border-red-200 bg-red-50 p-4">
          <div className="mb-3 flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-red-600" />

            <h3 className="text-sm font-semibold text-red-800">
              Rejected Rows ({errors.length})
            </h3>
          </div>

          <div className="space-y-2">
            {errors.map((error, index) => (
              <div
                key={`${error.row}-${index}`}
                className="text-sm text-red-700"
              >
                <span className="font-medium">
                  Row {error.row}:
                </span>{" "}
                {error.reason}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
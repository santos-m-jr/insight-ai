import type { Campaign } from "../types";
import { analyseCampaigns } from "../lib/analytics";

interface CampaignTableProps {
  campaigns: Campaign[];
}

export default function CampaignTable({ campaigns }: CampaignTableProps) {
  const analysedCampaigns = analyseCampaigns(campaigns);

  if (campaigns.length === 0) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-gray-900">
          Campaign Performance
        </h2>
        <p className="mt-3 text-sm text-gray-500">
          Upload campaign data to view individual performance.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
      <div className="border-b border-gray-100 p-6">
        <h2 className="text-lg font-semibold text-gray-900">
          Campaign Performance Breakdown
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Campaigns ranked by return on advertising spend.
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 text-xs uppercase text-gray-500">
            <tr>
              <th className="px-6 py-4">Campaign</th>
              <th className="px-6 py-4">Revenue</th>
              <th className="px-6 py-4">Ad Spend</th>
              <th className="px-6 py-4">Conversions</th>
              <th className="px-6 py-4">ROAS</th>
              <th className="px-6 py-4">Cost / Conversion</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {analysedCampaigns.map((campaign) => (
              <tr key={campaign.campaign} className="hover:bg-gray-50">
                <td className="px-6 py-4 font-medium text-gray-900">
                  {campaign.campaign}
                </td>

                <td className="px-6 py-4">
                  £{campaign.revenue.toLocaleString("en-GB")}
                </td>

                <td className="px-6 py-4">
                  £{campaign.adSpend.toLocaleString("en-GB")}
                </td>

                <td className="px-6 py-4">
                  {campaign.conversions.toLocaleString("en-GB")}
                </td>

                <td className="px-6 py-4 font-semibold text-indigo-600">
                  {campaign.roas.toFixed(2)}x
                </td>

                <td className="px-6 py-4">
                  £{campaign.costPerConversion.toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
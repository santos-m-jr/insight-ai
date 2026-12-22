import type { Campaign } from "../types";

export function calculateMetrics(campaigns: Campaign[]) {
  const totalRevenue = campaigns.reduce(
    (total, campaign) => total + campaign.revenue,
    0
  );

  const totalAdSpend = campaigns.reduce(
    (total, campaign) => total + campaign.adSpend,
    0
  );

  const totalConversions = campaigns.reduce(
    (total, campaign) => total + campaign.conversions,
    0
  );

  const returnOnAdSpend =
    totalAdSpend > 0 ? totalRevenue / totalAdSpend : 0;

  return {
    totalRevenue,
    totalAdSpend,
    totalConversions,
    returnOnAdSpend,
  };
  
}

export function analyseCampaigns(campaigns: Campaign[]) {
  return campaigns
    .map((campaign) => ({
      ...campaign,

      roas:
        campaign.adSpend > 0
          ? campaign.revenue / campaign.adSpend
          : 0,

      costPerConversion:
        campaign.conversions > 0
          ? campaign.adSpend / campaign.conversions
          : 0,
    }))
    .sort((a, b) => b.roas - a.roas);
}
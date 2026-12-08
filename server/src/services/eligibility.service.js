const NINETY_DAYS_MS = 90 * 24 * 60 * 60 * 1000;

/**
 * Computes donor eligibility based on a 90-day interval after the latest completed donation.
 */
export function computeEligibility(donations) {
  const completed = donations
    .filter((d) => d.status === "completed")
    .sort((a, b) => new Date(b.donationDate) - new Date(a.donationDate));

  if (completed.length === 0) {
    return {
      eligible: true,
      daysRemaining: 0,
      lastDonationDate: null,
      nextEligibleDate: null,
    };
  }

  const lastDate = new Date(completed[0].donationDate);
  const nextDate = new Date(lastDate.getTime() + NINETY_DAYS_MS);
  const diffMs = nextDate.getTime() - Date.now();
  const daysRemaining = Math.max(0, Math.ceil(diffMs / (24 * 60 * 60 * 1000)));

  return {
    eligible: daysRemaining === 0,
    daysRemaining,
    lastDonationDate: lastDate.toISOString().slice(0, 10),
    nextEligibleDate: nextDate.toISOString().slice(0, 10),
  };
}

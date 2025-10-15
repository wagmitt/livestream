export const formatNumber = (value: number | null | undefined): string => {
  if (value === null || value === undefined) return '0';
  // Basic formatting with commas, adjust as needed
  // Can be expanded for M/K formatting later if desired
  return value.toLocaleString(undefined, { maximumFractionDigits: 2 });
};

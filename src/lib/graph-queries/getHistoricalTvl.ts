import { BACKEND_URL } from '@/constants';

// Define the structure for each data point
export interface TvlDataPoint {
  id: number; // Added id field
  timestamp: number; // Unix timestamp (seconds or milliseconds)
  value: number; // TVL value in APT (human-readable, not Octas)
  apr: number; // APR value in APT (human-readable, not Octas)
  exchange_rate: number; // Exchange rate of APT to USD
}

// Define possible time periods
export type TimePeriod = '7D' | '30D' | '90D' | 'ALL';

interface GetHistoricalTvlArgs {
  period: TimePeriod;
}

// Placeholder function - Replace with actual indexer query
export const getHistoricalTvl = async (args: GetHistoricalTvlArgs): Promise<TvlDataPoint[]> => {
  const { period } = args;
  const response = await fetch(`${BACKEND_URL}/api/v1/tvl?period=${period}`);
  const data = await response.json();
  return data;
};

import { BACKEND_URL } from '@/constants';

// Define the structure for each leaderboard item
export interface LeaderboardItem {
  address: string;
  points: number;
  rank: number;
}

// Define the structure for the API response
export interface LeaderboardResponse {
  items: LeaderboardItem[];
  page: number;
  size: number;
  max_page: number;
  total_pages: number;
  total: number;
  last: boolean;
  first: boolean;
  visible: number;
}

export interface ReferralCodeResponse {
  referral_code: string;
}

// Placeholder function - Replace with actual indexer query
export const getKolLeaderboard = async (
  page: number,
  limit: number
): Promise<LeaderboardResponse> => {
  const response = await fetch(
    `${BACKEND_URL}/api/v1/users/leaderboard?page=${page}&size=${limit}`
  );
  if (!response.ok) {
    throw new Error('Failed to fetch leaderboard data');
  }
  const data: LeaderboardResponse = await response.json();
  return data;
};

export const getReferralCode = async (address: string): Promise<string> => {
  const response = await fetch(`${BACKEND_URL}/api/v1/referrals/user/${address}`);

  if (!response.ok) {
    throw new Error('Failed to fetch leaderboard data');
  }
  const data: ReferralCodeResponse = await response.json();

  return data.referral_code || '';
};

import { BACKEND_URL } from '@/constants';

export interface ReferralResponse {
  referral_code: string;
}

export interface DailyResponse {
  balances: DailyPoints[];
}

export enum PointsHistorySource {
  KAPT = 'KAPT',
  STAKE = 'STAKE',
}

export enum PointsHistoryType {
  MINT = 'MINT',
  HOLD = 'HOLD',
  STAKE = 'STAKE',
  LP = 'LP',
  REFERRAL = 'REFERRAL',
}

export interface PointsHistoryItem {
  amount: number;
  created_at: string;
  source: PointsHistorySource;
  tx_hash: string;
  type: PointsHistoryType;
  updated_at: string;
  user_address: string;
  version: number;
}

export interface PointsHistoryResponse {
  items: PointsHistoryItem[];
  page: number;
  size: number;
  max_page: number;
  total_pages: number;
  total: number;
  last: boolean;
  first: boolean;
  visible: number;
}

export interface PointsLeaderboardResponse {
  items: PointsLeaderboardItem[];
  page: number;
  size: number;
  max_page: number;
  total_pages: number;
  total: number;
  last: boolean;
  first: boolean;
  visible: number;
}

export interface PointsLeaderboardItem {
  address: string;
  points: number;
  rank: number;
}

export interface DailyPoints {
  type: string;
  source: string;
  amount: number;
}

export async function fetchReferralData(address: string): Promise<ReferralResponse> {
  try {
    const response = await fetch(
      `${BACKEND_URL}/api/v1/referrals/user/${address}`, {
      // Adding these headers may help with CORS issues
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
    }
    );

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Failed to fetch referral data:', error);
    return Promise.reject(error);
  }
}

export async function fetchPointsHistory(address: string): Promise<PointsHistoryResponse> {
  try {
    const response = await fetch(
      `${BACKEND_URL}/api/v1/users/${address}/points`, {
      // Adding these headers may help with CORS issues
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
    }
    );

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Failed to fetch points history:', error);
    return Promise.reject(error);
  }
}

export async function fetchPointsLeaderboard(): Promise<PointsLeaderboardResponse> {
  try {
    const response = await fetch(
      `${BACKEND_URL}/api/v1/users/leaderboard`, {
      // Adding these headers may help with CORS issues
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
    }
    );

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Failed to fetch points leaderboard:', error);
    return Promise.reject(error);
  }
}

export async function fetchPointsTotal(address: string): Promise<PointsLeaderboardItem> {
  try {
    const response = await fetch(
      `${BACKEND_URL}/api/v1/users/${address}/points/total`, {
      // Adding these headers may help with CORS issues
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
    }
    );

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Failed to fetch points total:', error);
    return Promise.reject(error);
  }
}

export async function fetchDailyPoints(address: string): Promise<DailyResponse> {
  try {
    const response = await fetch(
      `${BACKEND_URL}/api/v1/users/${address}/daily`, {
      // Adding these headers may help with CORS issues
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
    }
    );

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    return response.json();
  } catch (error) {
    console.error('Failed to fetch referral data:', error);
    return Promise.reject(error);
  }
} 

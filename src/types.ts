export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  walletAddress?: string;
  flowCredits: number;
  level: number;
  totalLevelTokens: number;
  lastPulse: number;
  isActive: boolean;
  isAdmin?: boolean;
  miningPower: number; // multiplier for mining
  upgrades?: string[];
}

export interface GlobalStats {
  totalTokensIssued: number;
  totalProducerTokens: number;
  activeUsersCount: number;
  taxRate: number; // 0-100 percentage
}

export interface EarningLog {
  userId: string;
  amount: number;
  type: 'connectivity' | 'level_reward' | 'claim';
  timestamp: number;
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: 'create' | 'update' | 'delete' | 'list' | 'get' | 'write';
  path: string | null;
  authInfo: {
    userId: string;
    email: string;
    emailVerified: boolean;
    isAnonymous: boolean;
    providerInfo: { providerId: string; displayName: string; email: string; }[];
  }
}

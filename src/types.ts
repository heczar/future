/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum SPEPhase {
  INVESTIGATION = 'investigation',
  STRATEGY = 'strategy',
  EXECUTION = 'execution',
  OPTIMIZATION = 'optimization',
  SCALING = 'scaling'
}


export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
  }
}

export interface BrandFlyer {
  id: string;
  imageUrl: string;
  headline?: string;
  subtext?: string;
  badge?: string;
  format?: string;
  prompt?: string;
  style?: string;
  logoUrl?: string;
  createdAt?: string;
}

export interface ProjectContext {
  id: string;
  name: string;
  description: string;
  logos: string[]; // Base64 or URLs
  logoVariations?: Array<{ id: string; name: string; imageUrl: string; description?: string }>;
  discardedLogos?: string[]; // Logotipos no aprobados / descartados en la papelera
  trainingMaterial?: string[]; // Base64 or URLs
  savedFlyers?: BrandFlyer[]; // Guardados y Re-editables (Aprobados)
  discardedFlyers?: BrandFlyer[]; // Flyers no aprobados / descartados en la papelera
  savedMockups?: Array<{ id: string; imageUrl: string; prompt?: string; createdAt?: string }>; // Mockups guardados
  driveContext?: { name: string; content: string }[];
  methodology: 'SPE' | 'DE' | 'Custom';
  brandGuidelines?: {
    primaryColor: string;
    secondaryColor: string;
    tone: string;
    instagram?: string;
  };
  instagram?: string;
  legalRif?: string;
  prefersNoLogo?: boolean;
  colors?: Array<{ hex: string; name: string }>;
}

export type BrandProject = ProjectContext;

export interface UserProfile {
  id?: string;
  name: string;
  phone?: string;
  roles: string[];
  bio: string;
  philosophy: string;
  projects: string[];
  companyRif?: string;
  credits?: number;
  isPremium?: boolean;
  hasSalesAgentAccess?: boolean;
  hasCrmAccess?: boolean;
  email?: string;
  githubPat?: string;
  membershipMonths?: number;
  membershipExpiresAt?: string | null;
  activePlan?: string;
  trialUsed?: boolean;
  trialChannel?: 'WEB' | 'WHATSAPP';
  trialUsedAt?: string;
  apiConsumption?: {
    dailyConsultsUsed: number;
    dailyConsultsLimit: number;
    monthlyConsultsUsed?: number;
    monthlyConsultsLimit?: number;
    dailyVoiceUsed?: number;
    dailyVoiceLimit?: number;
    monthlyVoiceUsed?: number;
    monthlyVoiceLimit?: number;
    monthlyTokensUsed: number;
    monthlyTokensLimit: number;
    monthlyImagesUsed: number;
    monthlyImagesLimit: number;
    lastResetDate: string;
  };
  pagoMovilRequest?: {
    bank: string;
    phone: string;
    id: string;
    reference: string;
    amountUsd: number;
    amountBs: number;
    timestamp: string;
    status: 'pending' | 'approved' | 'rejected';
    approvedAt?: string;
    rejectedAt?: string;
    paymentType?: 'pago_movil' | 'binance_eth' | 'paypal' | 'transferencia';
  } | null;
  openwaConfig?: {
    webhookUrl: string;
    apiHost: string;
    apiPort: number;
    sessionName: string;
    isEnabled: boolean;
    aiResponderEnabled: boolean;
    aiPromptRules: string;
    triggerKeywords: { id: string; keyword: string; response: string }[];
  };
}

export interface GeneratedContent {
  id: string;
  type: 'infographic' | 'flyer' | 'photo' | 'social_post';
  title: string;
  description: string;
  imageUrl: string;
  createdAt: number;
  metadata: {
    prompt: string;
    phase?: SPEPhase;
  };
}

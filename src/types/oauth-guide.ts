export type DifficultyLevel = 'Easy (Instant)' | 'Moderate (Manual Review)' | 'Hard (Security Audit / Gated)';
export type EvidenceConfidence = 'Verified via Live Probe' | 'Backed by Official Docs' | 'Reported by Dev Community' | 'Unverified / Behind Auth Wall';
export type ActorResponsibility = 'Agent Prepared' | 'Human Required' | 'Automated Probe';

export interface EvidenceClaim {
  claim: string;
  confidence: EvidenceConfidence;
  sourceUrl?: string;
  sourceSnippet?: string;
  verificationNote: string;
}

export interface ScopeTier {
  tierName: 'Read-Only / Basic' | 'Read & Write (Standard Agent)' | 'Restricted / Admin';
  exampleScopes: string[];
  approvalImpact: string;
  estimatedWaitTime: string;
  extraRequirements: string[];
}

export interface SetupStep {
  stepNumber: number;
  title: string;
  phase: '1. Console & Sandbox' | '2. Scope & Webhook Config' | '3. Verification & Production Submission';
  actor: ActorResponsibility;
  estimatedMinutes: number;
  instructions: string;
  portalDeepLink?: string;
  confidence: EvidenceConfidence;
  watchOutFor?: string;
}

export interface AgentGeneratedArtifacts {
  envTemplate: string;
  oauthEndpointsConfig: string;
  appReviewJustificationDraft: string;
  privacyPolicyClauseDraft: string;
  curlTokenExchangeTest: string;
}

export interface HumanVerificationAudit {
  testedDate: string;
  whatWeAttempted: string;
  whatDocsGotRight: string[];
  whatWeCorrectedOrLearned: string[];
  whatRemainsUncertain: string[];
}

export interface OAuthGuide {
  slug: string;
  appName: string;
  appWebsite: string;
  category: string;
  archetypeLabel: string;
  isLiveGenerated?: boolean;
  generatedAt: string;

  scorecard: {
    difficulty: DifficultyLevel;
    sandboxSetupTime: string;
    productionApprovalWait: string;
    selfServeDevAccount: boolean;
    accountRequirementNote: string;
    pkceRequired: boolean;
    refreshTokenBehavior: string;
  };

  executiveSummary: string;
  scopeSensitivityMatrix: ScopeTier[];
  steps: SetupStep[];
  blockersAndLandmines: {
    title: string;
    severity: 'Critical Blocker' | 'Common Rejection Reason' | 'Gotcha';
    mitigation: string;
    confidence: EvidenceConfidence;
  }[];
  agentArtifacts: AgentGeneratedArtifacts;
  evidenceLog: EvidenceClaim[];
  verificationAudit: HumanVerificationAudit;
}

export interface ProbeResult {
  endpoint: string;
  status: number | string;
  reachable: boolean;
  responseTimeMs: number;
  discoveredData?: Record<string, unknown>;
  error?: string;
}

export interface InvestigationTelemetry {
  domain: string;
  timestamp: string;
  probes: {
    openIdConfig: ProbeResult;
    oauthAuthServer: ProbeResult;
  };
  jinaScrapeSuccess: boolean;
  geminiGroundingUsed: boolean;
}

export interface InvestigateApiResponse {
  success: boolean;
  guide?: OAuthGuide;
  telemetry?: InvestigationTelemetry;
  error?: string;
}


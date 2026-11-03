import { OAuthGuide } from '@/types/oauth-guide';
import { SEED_GUIDES } from '@/data/seed-guides';

const STORAGE_KEY = 'oauth_compass_custom_guides';

export function getAllGuides(): OAuthGuide[] {
  if (typeof window === 'undefined') {
    return SEED_GUIDES;
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return SEED_GUIDES;
    const customGuides: OAuthGuide[] = JSON.parse(raw);

    // Merge custom guides, avoiding duplicates with seed guides
    const combined = [...SEED_GUIDES];
    for (const cg of customGuides) {
      const existingIdx = combined.findIndex((g) => g.slug === cg.slug);
      if (existingIdx >= 0) {
        combined[existingIdx] = cg;
      } else {
        combined.push(cg);
      }
    }
    return combined;
  } catch (e) {
    console.error('Failed to load custom guides from localStorage:', e);
    return SEED_GUIDES;
  }
}

export function saveCustomGuide(guide: OAuthGuide): void {
  if (typeof window === 'undefined') return;

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const customGuides: OAuthGuide[] = raw ? JSON.parse(raw) : [];

    const existingIdx = customGuides.findIndex((g) => g.slug === guide.slug);
    if (existingIdx >= 0) {
      customGuides[existingIdx] = guide;
    } else {
      customGuides.unshift(guide);
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(customGuides));
  } catch (e) {
    console.error('Failed to save guide to localStorage:', e);
  }
}

export function encodeGuidePayload(guide: OAuthGuide): string {
  try {
    const jsonStr = JSON.stringify(guide);
    return btoa(encodeURIComponent(jsonStr))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
  } catch (e) {
    console.error('Failed to encode guide payload:', e);
    return '';
  }
}

export function decodeGuidePayload(encodedParam: string): OAuthGuide | null {
  try {
    let cleaned = encodedParam.trim().replace(/\s/g, '+').replace(/-/g, '+').replace(/_/g, '/');
    while (cleaned.length % 4 !== 0) {
      cleaned += '=';
    }
    const jsonStr = decodeURIComponent(atob(cleaned));
    return JSON.parse(jsonStr) as OAuthGuide;
  } catch (e) {
    console.warn('Could not decode guide payload:', e);
    return null;
  }
}

export function findGuideBySlug(slug: string, encodedParam?: string | null): OAuthGuide | undefined {
  // 1. Check URL-encoded guide payload if provided
  if (encodedParam) {
    const parsed = decodeGuidePayload(encodedParam);
    if (parsed) {
      if (!parsed.slug) {
        parsed.slug = slug;
      }
      // Auto-persist into localStorage so the recipient now has it in their library!
      if (typeof window !== 'undefined') {
        saveCustomGuide(parsed);
      }
      return parsed;
    }
  }

  // 2. Check Seed Guides
  const seed = SEED_GUIDES.find((g) => g.slug === slug);
  if (seed) return seed;

  // 3. Check localStorage
  if (typeof window !== 'undefined') {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const customGuides: OAuthGuide[] = JSON.parse(raw);
        const match = customGuides.find((g) => g.slug === slug);
        if (match) return match;
      }
    } catch (e) {
      console.error('Error finding guide in localStorage:', e);
    }
  }

  return undefined;
}

export function generateShareableUrl(guide: OAuthGuide): string {
  if (typeof window === 'undefined') return '';
  const origin = window.location.origin;

  // If it's a seed guide, slug is sufficient
  const isSeed = SEED_GUIDES.some((g) => g.slug === guide.slug);
  if (isSeed) {
    return `${origin}/guides/${guide.slug}`;
  }

  // For custom generated guides, encode the guide JSON into URL-safe base64 query param
  const encoded = encodeGuidePayload(guide);
  if (encoded) {
    return `${origin}/guides/${guide.slug}?data=${encoded}`;
  }
  return `${origin}/guides/${guide.slug}`;
}

export function exportGuideToMarkdown(guide: OAuthGuide): string {
  return `# OAuth Integration Playbook: ${guide.appName}
**Category:** ${guide.category} | **Archetype:** ${guide.archetypeLabel}
**Generated:** ${new Date(guide.generatedAt).toLocaleDateString()} | **Difficulty:** ${guide.scorecard.difficulty}

---

## Executive Summary
${guide.executiveSummary}

---

## Scorecard & Verification Baseline
- **Difficulty Level:** ${guide.scorecard.difficulty}
- **Sandbox Setup Time:** ${guide.scorecard.sandboxSetupTime}
- **Production Approval Wait:** ${guide.scorecard.productionApprovalWait}
- **Self-Serve Developer Account:** ${guide.scorecard.selfServeDevAccount ? 'Yes' : 'No'} (${guide.scorecard.accountRequirementNote})
- **PKCE Required:** ${guide.scorecard.pkceRequired ? 'Yes (Mandatory)' : 'No (Optional/Standard)'}
- **Refresh Token Behavior:** ${guide.scorecard.refreshTokenBehavior}

---

## Scope Sensitivity Matrix (Approval Escalation)
${guide.scopeSensitivityMatrix
  .map(
    (tier) => `### ${tier.tierName}
- **Example Scopes:** \`${tier.exampleScopes.join('`, `')}\`
- **Approval Impact:** ${tier.approvalImpact}
- **Estimated Approval Wait Time:** ${tier.estimatedWaitTime}
- **Prerequisites / Requirements:** ${tier.extraRequirements.join('; ')}`
  )
  .join('\n\n')}

---

## Agent vs. Human Setup Flow

${guide.steps
  .map(
    (s) => `### Step ${s.stepNumber}: ${s.title}
- **Phase:** ${s.phase}
- **Responsible Party:** **[${s.actor}]**
- **Confidence Badge:** \`${s.confidence}\`
- **Est. Time:** ${s.estimatedMinutes} min
${s.portalDeepLink ? `- **Deep Link:** [Open Developer Console](${s.portalDeepLink})\n` : ''}
${s.instructions}

${s.watchOutFor ? `> **Watch Out:** ${s.watchOutFor}` : ''}`
  )
  .join('\n\n')}

---

## Blockers & Rejection Landmines
${guide.blockersAndLandmines
  .map(
    (b) => `### ⚠️ ${b.title} [${b.severity}]
- **Confidence:** \`${b.confidence}\`
- **Mitigation Strategy:** ${b.mitigation}`
  )
  .join('\n\n')}

---

## Ready-to-Use Agent Artifacts

### 1. App Review Justification Draft
\`\`\`text
${guide.agentArtifacts.appReviewJustificationDraft}
\`\`\`

### 2. Privacy Policy Data Usage Clause
\`\`\`text
${guide.agentArtifacts.privacyPolicyClauseDraft}
\`\`\`

### 3. Environment Variables Template (\`.env.example\`)
\`\`\`bash
${guide.agentArtifacts.envTemplate}
\`\`\`

### 4. OAuth Endpoints Configuration
\`\`\`json
${guide.agentArtifacts.oauthEndpointsConfig}
\`\`\`

### 5. cURL Token Exchange Test
\`\`\`bash
${guide.agentArtifacts.curlTokenExchangeTest}
\`\`\`

---

## Ground-Truth Verification Audit
- **Tested Date:** ${guide.verificationAudit.testedDate}
- **Verification Attempt:** ${guide.verificationAudit.whatWeAttempted}

### What Official Docs Got Right
${guide.verificationAudit.whatDocsGotRight.map((r) => `- ✅ ${r}`).join('\n')}

### What We Corrected or Discovered During Testing
${guide.verificationAudit.whatWeCorrectedOrLearned.map((c) => `- 🔍 ${c}`).join('\n')}

### What Remains Uncertain (Auth Wall / Gated)
${guide.verificationAudit.whatRemainsUncertain.map((u) => `- ❓ ${u}`).join('\n')}

---
*Exported from OAuth Compass — Built for AI Agent Engineers.*
`;
}


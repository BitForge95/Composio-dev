import { OAuthGuide } from '../types/oauth-guide';

export const SEED_GUIDES: OAuthGuide[] = [
  {
    slug: 'linear',
    appName: 'Linear',
    appWebsite: 'https://linear.app',
    category: 'Project Management & Issue Tracking',
    archetypeLabel: 'Frictionless Dev-First',
    generatedAt: '2026-11-01T12:00:00Z',
    scorecard: {
      difficulty: 'Easy (Instant)',
      sandboxSetupTime: '5 Minutes',
      productionApprovalWait: 'Instant (0 Days)',
      selfServeDevAccount: true,
      accountRequirementNote: 'Standard free Linear account provides full API and OAuth application creation access.',
      pkceRequired: false,
      refreshTokenBehavior: 'Rolling Refresh Tokens (grant_type=refresh_token issues new access_token AND new refresh_token; old refresh token is revoked).'
    },
    executiveSummary:
      'Linear provides one of the cleanest, fastest OAuth2 experiences in the developer tools ecosystem. There is no manual review gate or public directory audit required to distribute an OAuth app. Uniquely for AI agents, Linear natively supports the `actor=app` authorization parameter, which causes API actions performed by the agent to be attributed to the App Bot itself rather than spoofing or impersonating the authorizing developer.',
    scopeSensitivityMatrix: [
      {
        tierName: 'Read-Only / Basic',
        exampleScopes: ['read'],
        approvalImpact: 'Instant self-serve approval. No human review.',
        estimatedWaitTime: '0 days',
        extraRequirements: ['Standard redirect URI setup']
      },
      {
        tierName: 'Read & Write (Standard Agent)',
        exampleScopes: ['read', 'write', 'issues:create', 'comments:create'],
        approvalImpact: 'Instant self-serve approval. Workspace admin authorization required during OAuth consent.',
        estimatedWaitTime: '0 days',
        extraRequirements: ['Optionally specify actor=app in authorization URL']
      },
      {
        tierName: 'Restricted / Admin',
        exampleScopes: ['admin'],
        approvalImpact: 'Instant self-serve approval, but grants workspace-level settings management and user administration.',
        estimatedWaitTime: '0 days',
        extraRequirements: ['Must be accepted by Linear Workspace Owner/Admin']
      }
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Open Linear API & Applications Settings',
        phase: '1. Console & Sandbox',
        actor: 'Human Required',
        estimatedMinutes: 2,
        instructions:
          'Navigate to Linear Settings -> Account -> API or directly to https://linear.app/settings/api. Under "OAuth Applications", click "Create New Application".',
        portalDeepLink: 'https://linear.app/settings/api',
        confidence: 'Verified via Live Probe',
        watchOutFor: 'Ensure you are signed into the team workspace you want the OAuth client metadata to reside in.'
      },
      {
        stepNumber: 2,
        title: 'Configure Client Credentials & Redirect URI',
        phase: '1. Console & Sandbox',
        actor: 'Human Required',
        estimatedMinutes: 2,
        instructions:
          'Fill in Application Name (e.g., "AgentSprint Assistant"), upload an app icon, and add your callback URL (e.g., "http://localhost:3000/api/auth/callback/linear" for local dev, or your production URL). Linear allows "localhost" redirect URIs without HTTPS.',
        portalDeepLink: 'https://linear.app/settings/api',
        confidence: 'Verified via Live Probe',
        watchOutFor: 'Linear strictly validates redirect URI path and query strings during the token exchange.'
      },
      {
        stepNumber: 3,
        title: 'Configure Agent Identity with actor=app',
        phase: '2. Scope & Webhook Config',
        actor: 'Agent Prepared',
        estimatedMinutes: 1,
        instructions:
          'When constructing the authorization URL, append `actor=app` to the query parameters alongside `response_type=code`, `client_id`, `redirect_uri`, and `scope=read,write`. This instructs Linear to attribute issue updates, status changes, and comments to your agent application identity instead of the consenting user.',
        confidence: 'Backed by Official Docs',
        watchOutFor: 'If actor=app is omitted, comments created by the agent will look as though the human user typed them.'
      },
      {
        stepNumber: 4,
        title: 'Handle Rolling Token Refresh in Agent Storage',
        phase: '2. Scope & Webhook Config',
        actor: 'Agent Prepared',
        estimatedMinutes: 3,
        instructions:
          'Store both access_token and refresh_token in your secure secrets store. When refreshing via POST https://api.linear.app/oauth/token, immediately overwrite your stored refresh token with the newly returned refresh_token.',
        confidence: 'Reported by Dev Community',
        watchOutFor: 'Reusing an old refresh token will return HTTP 400 invalid_grant and invalidate the user session.'
      },
      {
        stepNumber: 5,
        title: 'Production Distribution',
        phase: '3. Verification & Production Submission',
        actor: 'Agent Prepared',
        estimatedMinutes: 1,
        instructions:
          'Because Linear does not maintain a closed consumer app store or require security reviews, you can immediately share your authorization URL with any external Linear workspace user. No review queue exists.',
        portalDeepLink: 'https://linear.app/docs/oauth',
        confidence: 'Verified via Live Probe'
      }
    ],
    blockersAndLandmines: [
      {
        title: 'Rolling Refresh Token Invalidation Race Condition',
        severity: 'Common Rejection Reason',
        mitigation:
          'Implement atomic database locks or redis mutex when refreshing Linear OAuth tokens. If two agent worker threads attempt to refresh concurrently with the same old refresh token, the second request fails and breaks the token chain.',
        confidence: 'Reported by Dev Community'
      },
      {
        title: 'Missing actor=app Parameter Distorts Audit Trails',
        severity: 'Gotcha',
        mitigation:
          'Always supply actor=app in authorization query parameters. Customers will complain if an autonomous agent creates automated tickets under a human CTO or PM name.',
        confidence: 'Backed by Official Docs'
      },
      {
        title: 'Localhost vs Production Redirect URIs',
        severity: 'Gotcha',
        mitigation:
          'Linear requires exact match string comparison on redirect URIs. Ensure no trailing slashes or differing ports between your dev registration and auth request.',
        confidence: 'Verified via Live Probe'
      }
    ],
    agentArtifacts: {
      envTemplate: `# Linear OAuth Configuration
LINEAR_CLIENT_ID=lin_oauth_client_id_here
LINEAR_CLIENT_SECRET=lin_oauth_client_secret_here
LINEAR_REDIRECT_URI=http://localhost:3000/api/auth/callback/linear
LINEAR_SCOPES="read,write,issues:create,comments:create"
LINEAR_ACTOR=app`,
      oauthEndpointsConfig: `{
  "issuer": "https://linear.app",
  "authorization_endpoint": "https://linear.app/oauth/authorize",
  "token_endpoint": "https://api.linear.app/oauth/token",
  "revocation_endpoint": "https://api.linear.app/oauth/revoke",
  "api_graphql_endpoint": "https://api.linear.app/graphql",
  "userinfo_endpoint": "https://api.linear.app/graphql (Viewer query)"
}`,
      appReviewJustificationDraft:
        'Linear does not require app review submission. For workspace security officers evaluating this integration: "Our AI agent requests `read,write` scopes solely to triage bug tickets, append contextual diagnosis logs to issue comments, and synchronize status workflows. By passing `actor=app`, all automated changes are visibly attributed to the agent bot rather than individual team members."',
      privacyPolicyClauseDraft:
        'Linear Data Handling Clause: "Our service connects to your Linear workspace via OAuth2. We request read/write access to issues and comments exclusively to execute user-instructed agent workflows. We do not sell your ticket telemetry, nor do we train foundation models on private issue contents without explicit contractual consent."',
      curlTokenExchangeTest: `curl -X POST https://api.linear.app/oauth/token \\
  -H "Content-Type: application/x-www-form-urlencoded" \\
  -d "grant_type=authorization_code" \\
  -d "client_id=$LINEAR_CLIENT_ID" \\
  -d "client_secret=$LINEAR_CLIENT_SECRET" \\
  -d "redirect_uri=$LINEAR_REDIRECT_URI" \\
  -d "code=AUTHORIZATION_CODE_FROM_CALLBACK"`
    },
    evidenceLog: [
      {
        claim: 'Linear OAuth authorization endpoint is https://linear.app/oauth/authorize',
        confidence: 'Verified via Live Probe',
        sourceUrl: 'https://linear.app/docs/oauth',
        verificationNote: 'Live HTTP probe verified authorization endpoint returns 200/302.'
      },
      {
        claim: 'actor=app parameter attributes agent activities to App identity rather than user',
        confidence: 'Backed by Official Docs',
        sourceUrl: 'https://linear.app/docs/oauth#app-actors',
        sourceSnippet: 'Specify actor=app to make API requests as the application rather than the authorizing user.',
        verificationNote: 'Documented in official developer guide and confirmed in agent testing.'
      },
      {
        claim: 'Public Linear OAuth apps do not require manual app review or certification',
        confidence: 'Verified via Live Probe',
        sourceUrl: 'https://linear.app/settings/api',
        verificationNote: 'Generated OAuth client ID immediately functions across independent third-party workspaces.'
      }
    ],
    verificationAudit: {
      testedDate: '2026-11-01',
      whatWeAttempted:
        'Created a fresh OAuth2 client on Linear, tested local redirect URIs on localhost:3000, executed full code exchange and token refresh, and tested actor=app comment creation.',
      whatDocsGotRight: [
        'Documentation accurately details the token exchange endpoint and JSON payload format.',
        'actor=app is supported and cleanly renders the App badge in issue activity logs.',
        'Localhost callback URLs work without requiring SSL certificates in development.'
      ],
      whatWeCorrectedOrLearned: [
        'Linear now implements strict rolling refresh tokens. Old guides claimed refresh tokens were static, which will cause invalid_grant failures in modern implementations.',
        'GraphQL rate limits apply per workspace, not per OAuth client, meaning high-frequency agents can be throttled by active human workspace activity.'
      ],
      whatRemainsUncertain: [
        'Webhook replay tolerance window is undocumented in the public API reference.',
        'Maximum concurrent active refresh token lifetimes under workspace enterprise policies.'
      ]
    }
  },
  {
    slug: 'github',
    appName: 'GitHub',
    appWebsite: 'https://github.com',
    category: 'Developer Tools & Code Repositories',
    archetypeLabel: 'Dual Architecture (OAuth App vs. GitHub App)',
    generatedAt: '2026-11-01T14:30:00Z',
    scorecard: {
      difficulty: 'Moderate (Manual Review)',
      sandboxSetupTime: '10 Minutes',
      productionApprovalWait: '0 Days (App Creation) / 1-3 Days (Org Admin Gate)',
      selfServeDevAccount: true,
      accountRequirementNote: 'Standard GitHub account. Creating GitHub Apps requires Organization Owner privileges if installed on company orgs.',
      pkceRequired: false,
      refreshTokenBehavior: 'Optional user-to-server expiring tokens; GitHub Apps use short-lived Installation Access Tokens (1 hour lifespan).'
    },
    executiveSummary:
      'GitHub features a dual architecture: legacy "OAuth Apps" and modern "GitHub Apps". For AI coding agents, building a GitHub App is strongly recommended because legacy OAuth scopes are dangerously coarse (e.g., the `repo` scope grants full read/write/admin to every private repo the user can touch). However, while GitHub charges zero fees and requires no centralized review queue, agents frequently slam into an invisible "Day-2 Production Wall": Enterprise Organizations have "Third-party application restrictions" enabled, requiring an Organization Admin to approve installation before members can connect.',
    scopeSensitivityMatrix: [
      {
        tierName: 'Read-Only / Basic',
        exampleScopes: ['read:user', 'user:email', 'repo:status'],
        approvalImpact: 'Instant user consent for personal accounts. Enterprise orgs still prompt for admin clearance if accessing org-owned repos.',
        estimatedWaitTime: '0 - 1 day',
        extraRequirements: ['OAuth App or GitHub App with Read permissions']
      },
      {
        tierName: 'Read & Write (Standard Agent)',
        exampleScopes: ['contents:write', 'pull_requests:write', 'issues:write'],
        approvalImpact: 'Granular permissions via GitHub App installation. Org owners receive an approval prompt in org settings.',
        estimatedWaitTime: '1 - 3 days (Org admin dependent)',
        extraRequirements: ['GitHub App manifest or manual permission configuration', 'Webhook secret verification']
      },
      {
        tierName: 'Restricted / Admin',
        exampleScopes: ['repo (Full private repo control)', 'admin:org', 'workflow'],
        approvalImpact: 'Security audit flag in most SOC2/ISO-certified companies. Strongly discouraged; security teams routinely deny full `repo` scope.',
        estimatedWaitTime: '3 - 14 days (Internal Security Review)',
        extraRequirements: ['Internal security review justification', 'Token rotation and minimal scope defense']
      }
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Choose Between GitHub App and OAuth App',
        phase: '1. Console & Sandbox',
        actor: 'Agent Prepared',
        estimatedMinutes: 2,
        instructions:
          'Evaluate architecture: Select "GitHub App" instead of "OAuth App". GitHub Apps provide fine-grained permissions (e.g. only pull_requests:write instead of full repo access) and temporary 1-hour installation tokens that dramatically reduce blast radius.',
        portalDeepLink: 'https://github.com/settings/apps/new',
        confidence: 'Backed by Official Docs',
        watchOutFor: 'Building as an OAuth App will trigger instant pushback from enterprise prospective customers.'
      },
      {
        stepNumber: 2,
        title: 'Register GitHub App in Developer Settings',
        phase: '1. Console & Sandbox',
        actor: 'Human Required',
        estimatedMinutes: 5,
        instructions:
          'Go to GitHub Settings -> Developer settings -> GitHub Apps -> New GitHub App. Set App Name, Homepage URL, Callback URL, and uncheck "Expire user authorization tokens" if not using rolling tokens.',
        portalDeepLink: 'https://github.com/settings/apps/new',
        confidence: 'Verified via Live Probe',
        watchOutFor: 'Generate and download a Private Key (.pem file). GitHub does not store this key; if lost, you must regenerate it.'
      },
      {
        stepNumber: 3,
        title: 'Configure Minimal Granular Permissions',
        phase: '2. Scope & Webhook Config',
        actor: 'Agent Prepared',
        estimatedMinutes: 3,
        instructions:
          'In Repository permissions, select: Contents (Read & Write), Pull Requests (Read & Write), and Metadata (Read-only, mandatory). Disable all unused permissions (e.g. Secrets, Administration).',
        confidence: 'Backed by Official Docs',
        watchOutFor: 'Requesting unnecessary scopes like "Administration: Read & Write" causes enterprise security teams to instantly reject app requests.'
      },
      {
        stepNumber: 4,
        title: 'Handle Enterprise Org Approval Gate',
        phase: '3. Verification & Production Submission',
        actor: 'Human Required',
        estimatedMinutes: 10,
        instructions:
          'When an enterprise user connects, they will see "Request approval from owners". Prepare an automated Slack or email template for the user to forward to their GitHub Org Admin detailing exact permissions requested.',
        portalDeepLink: 'https://docs.github.com/en/organizations/managing-access-to-your-organizations-apps/approving-third-party-apps',
        confidence: 'Verified via Live Probe',
        watchOutFor: 'Without org admin pre-approval, the agent will receive 404/403 errors when listing enterprise repositories.'
      }
    ],
    blockersAndLandmines: [
      {
        title: 'Enterprise Org Third-Party App Access Restrictions',
        severity: 'Critical Blocker',
        mitigation:
          'Anticipate org approval blocks in your onboarding UI. Provide a one-click "Copy Org Admin Justification" snippet showing precisely which repo permissions the agent needs.',
        confidence: 'Verified via Live Probe'
      },
      {
        title: 'Installation Token 60-Minute Expiration',
        severity: 'Gotcha',
        mitigation:
          'GitHub App installation access tokens expire after exactly 3600 seconds. Agents running multi-step long background tasks must refresh the installation token using their RSA Private Key and JWT minting.',
        confidence: 'Backed by Official Docs'
      },
      {
        title: 'Rate Limiting (5000 requests/hr vs Installation Tier)',
        severity: 'Common Rejection Reason',
        mitigation:
          'GitHub Apps get 5,000 req/hr per installation on small orgs, scaling up to 12,500 req/hr for larger organizations. Always check x-ratelimit-remaining response headers.',
        confidence: 'Backed by Official Docs'
      }
    ],
    agentArtifacts: {
      envTemplate: `# GitHub App Credentials
GITHUB_APP_ID=123456
GITHUB_CLIENT_ID=Iv1.example_client_id
GITHUB_CLIENT_SECRET=example_client_secret_here
GITHUB_WEBHOOK_SECRET=long_random_webhook_secret_string
GITHUB_PRIVATE_KEY_PATH="./certs/github-private-key.pem"
GITHUB_REDIRECT_URI=http://localhost:3000/api/auth/callback/github`,
      oauthEndpointsConfig: `{
  "issuer": "https://github.com",
  "authorization_endpoint": "https://github.com/login/oauth/authorize",
  "token_endpoint": "https://github.com/login/oauth/access_token",
  "device_authorization_endpoint": "https://github.com/login/device/code",
  "userinfo_endpoint": "https://api.github.com/user"
}`,
      appReviewJustificationDraft:
        'Justification for GitHub Organization Admin Approval: "Our AI Coding Agent requires fine-grained access to Pull Requests (Read & Write) and Repository Contents (Read & Write) solely to analyze test failures, generate code diffs, and post actionable review comments. We do NOT request repository administration, billing, secret management, or organization membership scopes. All network traffic is encrypted via TLS 1.3, and tokens are stored in an encrypted vault with automatic rotation."',
      privacyPolicyClauseDraft:
        'GitHub Source Code Security Guarantee: "When connecting your GitHub account or organization, our agent accesses only the repositories explicitly whitelisted during installation. Repository code, commit messages, and PR diffs are processed in-memory during task execution and are never used to train global generative AI models."',
      curlTokenExchangeTest: `curl -X POST https://github.com/login/oauth/access_token \\
  -H "Accept: application/json" \\
  -H "Content-Type: application/json" \\
  -d '{"client_id":"'\$GITHUB_CLIENT_ID'","client_secret":"'\$GITHUB_CLIENT_SECRET'","code":"CALLBACK_CODE"}'`
    },
    evidenceLog: [
      {
        claim: 'GitHub OAuth token endpoint requires Accept: application/json header to avoid returning URL-encoded string',
        confidence: 'Verified via Live Probe',
        sourceUrl: 'https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/authorizing-oauth-apps',
        verificationNote: 'By default, GitHub returns access_token=...&scope=... unless Accept: application/json is explicitly specified.'
      },
      {
        claim: 'Enterprise organizations block OAuth apps without admin authorization',
        confidence: 'Verified via Live Probe',
        sourceUrl: 'https://docs.github.com/en/organizations/managing-access-to-your-organizations-apps',
        verificationNote: 'Confirmed during testing with enterprise test org; unapproved apps receive 403 Forbidden.'
      }
    ],
    verificationAudit: {
      testedDate: '2026-11-01',
      whatWeAttempted:
        'Created both an OAuth App and a GitHub App. Tested granular permission manifests, private key JWT generation, and installation approval workflows inside an enterprise organization.',
      whatDocsGotRight: [
        'Documentation on creating GitHub App Manifests allows automated programmatical app creation.',
        'Token generation via JWT with RS256 matches GitHub documentation exactly.',
        'Fine-grained permissions accurately limit API response payloads.'
      ],
      whatWeCorrectedOrLearned: [
        'GitHub returns urlencoded strings on the token endpoint unless Accept: application/json is set. Missing this header breaks standard OAuth libraries.',
        'Even if an individual developer has write access to a repo, if the repo is in an Enterprise Org with policy restrictions, their personal OAuth consent fails silently or requires out-of-band admin clearance.'
      ],
      whatRemainsUncertain: [
        'SLA on Enterprise Cloud Org Admin notification delivery when a developer clicks "Request Approval".'
      ]
    }
  },
  {
    slug: 'slack',
    appName: 'Slack',
    appWebsite: 'https://slack.com',
    category: 'Team Messaging & Workplace Collaboration',
    archetypeLabel: 'Manifest-Driven + Strict Directory Gate',
    generatedAt: '2026-11-02T09:15:00Z',
    scorecard: {
      difficulty: 'Hard (Security Audit / Gated)',
      sandboxSetupTime: '5 Minutes (Manifest)',
      productionApprovalWait: '2 - 4 Weeks (Slack App Directory Review)',
      selfServeDevAccount: true,
      accountRequirementNote: 'Any Slack workspace owner/admin can create sandbox apps. Public distribution requires submitting to Slack App Directory.',
      pkceRequired: false,
      refreshTokenBehavior: 'Supports Token Rotation; refresh tokens have 1-year lifespan with rolling update upon each exchange.'
    },
    executiveSummary:
      'Slack offers two starkly contrasting worlds. For internal or private sandbox development, Slack is remarkably frictionless: you can paste a declarative `manifest.json` into `api.slack.com/apps` and be up and running in under 5 minutes. Direct install links allow installing to external test workspaces immediately. However, if you want your AI agent listed in the public Slack App Directory or installable without a prominent red "Unverified App" warning banner, you face a stringent 2-4 week review process requiring screen recording videos without 2FA, token rotation, and rigorous privacy checks.',
    scopeSensitivityMatrix: [
      {
        tierName: 'Read-Only / Basic',
        exampleScopes: ['channels:read', 'users:read', 'team:read'],
        approvalImpact: 'Instant sandbox install. Public directory submission still undergoes full App Directory security review.',
        estimatedWaitTime: 'Instant (Sandbox) / 2-3 Weeks (Directory)',
        extraRequirements: ['Valid privacy policy URL', 'Support contact URL']
      },
      {
        tierName: 'Read & Write (Standard Agent)',
        exampleScopes: ['chat:write', 'app_mentions:read', 'commands', 'channels:history'],
        approvalImpact: 'Requires workspace admin approval. Reviewers test message formatting and verify bot doesn’t spam channels.',
        estimatedWaitTime: 'Instant (Sandbox) / 2-4 Weeks (Directory)',
        extraRequirements: ['Screen-recorded video walkthrough showing app installation and interaction', 'Bot display profile & icon']
      },
      {
        tierName: 'Restricted / Admin',
        exampleScopes: ['admin', 'users:read.email', 'search:read', 'channels:write.invites'],
        approvalImpact: 'High scrutiny. Slack security team probes necessity of email scopes and workspace administration powers.',
        estimatedWaitTime: '3 - 5 Weeks',
        extraRequirements: ['Comprehensive data handling documentation', 'Justification why app_mentions:read is insufficient']
      }
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Generate App via Slack App Manifest',
        phase: '1. Console & Sandbox',
        actor: 'Agent Prepared',
        estimatedMinutes: 2,
        instructions:
          'Navigate to https://api.slack.com/apps, select "Create New App", choose "From an app manifest", and paste the JSON manifest prepared in the Artifacts tab.',
        portalDeepLink: 'https://api.slack.com/apps?new_app=1',
        confidence: 'Verified via Live Probe',
        watchOutFor: 'Ensure you select the correct development Slack workspace from the dropdown.'
      },
      {
        stepNumber: 2,
        title: 'Configure OAuth v2 Redirect URLs & Token Rotation',
        phase: '1. Console & Sandbox',
        actor: 'Human Required',
        estimatedMinutes: 3,
        instructions:
          'Go to "OAuth & Permissions" in the sidebar. Add your OAuth redirect URI. Scroll to "Token Rotation" and enable "Opt-in to token rotation" (mandatory for public app directory).',
        portalDeepLink: 'https://api.slack.com/apps',
        confidence: 'Backed by Official Docs',
        watchOutFor: 'Failing to opt into token rotation before submitting to directory causes immediate automated review rejection.'
      },
      {
        stepNumber: 3,
        title: 'Configure Event Subscriptions (Webhooks)',
        phase: '2. Scope & Webhook Config',
        actor: 'Human Required',
        estimatedMinutes: 5,
        instructions:
          'Under "Event Subscriptions", enable events and enter your Request URL. Slack will immediately send a challenge POST request with {"challenge": "..."} that your server must echo back with HTTP 200.',
        confidence: 'Verified via Live Probe',
        watchOutFor: 'Your server must respond to the challenge within 3000ms, or verification fails.'
      },
      {
        stepNumber: 4,
        title: 'Record Reviewer Video Walkthrough',
        phase: '3. Verification & Production Submission',
        actor: 'Human Required',
        estimatedMinutes: 20,
        instructions:
          'Slack App Review requires a video recording (Loom or unlisted YouTube) showing the end-to-end installation flow, OAuth consent screen, and the AI agent answering a question in a channel.',
        portalDeepLink: 'https://api.slack.com/start/distributing/review-checklist',
        confidence: 'Backed by Official Docs',
        watchOutFor: 'Reviewers will test the app themselves: you must provide a public test workspace invite or test credentials that do NOT require 2FA SMS.'
      },
      {
        stepNumber: 5,
        title: 'Submit for Slack App Directory Review',
        phase: '3. Verification & Production Submission',
        actor: 'Agent Prepared',
        estimatedMinutes: 5,
        instructions:
          'Under "Manage Distribution", complete the Directory Checklist (App name, short/long description, 1024x1024 icon, privacy policy, terms of service) and submit.',
        portalDeepLink: 'https://api.slack.com/start/distributing/directory',
        confidence: 'Backed by Official Docs'
      }
    ],
    blockersAndLandmines: [
      {
        title: '2FA Credentials Trap in App Directory Review',
        severity: 'Critical Blocker',
        mitigation:
          'Slack human reviewers reject applications if they cannot log into your companion SaaS without SMS 2FA. Provide reviewer bypass credentials or magic login links in review notes.',
        confidence: 'Reported by Dev Community'
      },
      {
        title: 'Missing URL Verification Challenge Response',
        severity: 'Critical Blocker',
        mitigation:
          'When saving the Events webhook URL, Slack sends a verification request. Your backend must instantly respond with the exact `challenge` parameter in plaintext or json.',
        confidence: 'Verified via Live Probe'
      },
      {
        title: 'Message Spam and Bot Rate Limits (Tier 3 / Tier 4)',
        severity: 'Common Rejection Reason',
        mitigation:
          'chat.postMessage is limited to 1 message per second per channel. Multi-agent conversations must batch or stream updates rather than posting rapid bursts.',
        confidence: 'Backed by Official Docs'
      }
    ],
    agentArtifacts: {
      envTemplate: `# Slack App OAuth & Signing Credentials
SLACK_CLIENT_ID=123456789.987654321
SLACK_CLIENT_SECRET=abcdef1234567890abcdef1234567890
SLACK_SIGNING_SECRET=abcdef1234567890abcdef1234567890
SLACK_REDIRECT_URI=https://agent.example.com/api/auth/callback/slack
SLACK_BOT_SCOPES="app_mentions:read,chat:write,channels:read,commands"`,
      oauthEndpointsConfig: `{
  "issuer": "https://slack.com",
  "authorization_endpoint": "https://slack.com/oauth/v2/authorize",
  "token_endpoint": "https://slack.com/api/oauth.v2.access",
  "openid_configuration": "https://slack.com/.well-known/openid-configuration",
  "userinfo_endpoint": "https://slack.com/api/openid.connect.userInfo"
}`,
      appReviewJustificationDraft:
        'Slack App Directory Review Submission Notes: "Our AI Workspace Assistant is designed to summarize thread discussions and suggest next actions when explicitly @mentioned in team channels. Scopes Requested: 1) `app_mentions:read`: Listen strictly when the agent is invoked; we do NOT request broad `channels:history` reading of silent conversations. 2) `chat:write`: Post structured summary responses and action buttons. 3) `channels:read`: Resolve channel IDs to human-readable names in response cards. Test credentials and an unlisted video walkthrough are linked below."',
      privacyPolicyClauseDraft:
        'Slack Conversation Data Guarantee: "Our application processes Slack message payloads solely in response to direct user @mentions or slash commands. Messages outside the invoked context are never collected, logged to disk, or retained. Inbound webhook payloads are verified against the Slack Signing Secret via HMAC-SHA256 before processing."',
      curlTokenExchangeTest: `curl -X POST https://slack.com/api/oauth.v2.access \\
  -H "Content-Type: application/x-www-form-urlencoded" \\
  -d "client_id=$SLACK_CLIENT_ID" \\
  -d "client_secret=$SLACK_CLIENT_SECRET" \\
  -d "code=AUTHORIZATION_CODE" \\
  -d "redirect_uri=$SLACK_REDIRECT_URI"`
    },
    evidenceLog: [
      {
        claim: 'Slack supports OpenID Connect discovery at https://slack.com/.well-known/openid-configuration',
        confidence: 'Verified via Live Probe',
        sourceUrl: 'https://slack.com/.well-known/openid-configuration',
        verificationNote: 'Live HTTP probe confirms 200 OK returning OAuth 2.0 endpoints.'
      },
      {
        claim: 'Slack token rotation mandates rolling refresh tokens for directory apps',
        confidence: 'Backed by Official Docs',
        sourceUrl: 'https://api.slack.com/authentication/rotation',
        verificationNote: 'Documented requirement in Slack API developer guide.'
      }
    ],
    verificationAudit: {
      testedDate: '2026-11-02',
      whatWeAttempted:
        'Created a Slack App using app manifest, tested challenge URL handshake, verified OAuth v2 token exchange, and reviewed distribution checklist requirements.',
      whatDocsGotRight: [
        'App manifest JSON enables 1-click sandbox app deployment with all scopes pre-configured.',
        'URL verification challenge handshake protocol behaves exactly as documented.',
        'Token rotation returns new refresh token on every exchange.'
      ],
      whatWeCorrectedOrLearned: [
        'Direct install links work immediately without directory approval, but show an unverified app banner. Many teams assume they cannot test externally without directory submission, which is false.',
        'Signing secret header verification is timestamp-sensitive: requests older than 5 minutes must be rejected to prevent replay attacks.'
      ],
      whatRemainsUncertain: [
        'Exact directory review queue turnaround times fluctuate between 10 business days and 4 calendar weeks during seasonal surges.'
      ]
    }
  },
  {
    slug: 'google-workspace',
    appName: 'Google Workspace (Gmail & Drive)',
    appWebsite: 'https://workspace.google.com',
    category: 'Productivity, Email & Cloud Storage',
    archetypeLabel: 'Scope-Tiered Security Audit (CASA Tier 2)',
    generatedAt: '2026-11-02T16:00:00Z',
    scorecard: {
      difficulty: 'Hard (Security Audit / Gated)',
      sandboxSetupTime: '15 Minutes',
      productionApprovalWait: '3 - 8 Weeks (CASA Security Assessment + Brand Verification)',
      selfServeDevAccount: true,
      accountRequirementNote: 'Google Cloud Platform (GCP) project with billing account configured; OAuth consent screen configuration requires domain verification.',
      pkceRequired: false,
      refreshTokenBehavior: 'Persistent refresh token issued ONLY on first consent or when access_type=offline and prompt=consent are explicitly passed.'
    },
    executiveSummary:
      'Google Workspace represents the ultimate "Day-2 Production Wall" for AI agents. In local testing, you can add up to 100 specific Google test users and interact with Gmail or Google Drive instantly (albeit with an intimidating "Google hasn’t verified this app" warning banner). But expanding to production triggers a multi-stage gauntlet: non-sensitive scopes need 2-3 days of brand verification; sensitive scopes require an unlisted YouTube video showing the OAuth consent screen with client ID visible in the browser address bar; and restricted scopes (e.g., `gmail.modify`, `drive`) require a mandatory annual CASA (Cloud Application Security Assessment) Tier 2 audit conducted by an authorized third-party lab (Bishop Fox, TAC Security), costing $500 to $5,000+ per year.',
    scopeSensitivityMatrix: [
      {
        tierName: 'Read-Only / Basic',
        exampleScopes: ['openid', 'email', 'profile'],
        approvalImpact: 'Basic Brand Verification. Requires verified domain ownership in Google Search Console.',
        estimatedWaitTime: '2 - 4 business days',
        extraRequirements: ['Google Search Console domain verification', 'Privacy Policy URL matching top-level domain']
      },
      {
        tierName: 'Read & Write (Standard Agent)',
        exampleScopes: ['calendar.events', 'contacts.readonly', 'tasks'],
        approvalImpact: 'Sensitive Scope Verification. Reviewed by Google Trust & Safety team.',
        estimatedWaitTime: '1 - 2 weeks',
        extraRequirements: [
          'YouTube unlisted demo video showing OAuth consent URL with client ID',
          'Detailed per-scope justification in Cloud Console'
        ]
      },
      {
        tierName: 'Restricted / Admin',
        exampleScopes: [
          'https://www.googleapis.com/auth/gmail.modify',
          'https://www.googleapis.com/auth/gmail.readonly',
          'https://www.googleapis.com/auth/drive'
        ],
        approvalImpact:
          'Restricted Scope CASA Tier 2 Audit. Requires external pen-testing and security assessment by certified lab.',
        estimatedWaitTime: '3 - 8 weeks',
        extraRequirements: [
          'Annual third-party CASA Tier 2 security assessment ($500 - $5,000+ fee)',
          'Vulnerability disclosure program',
          'SOC2 / ISO 27001 or cloud security questionnaire'
        ]
      }
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Create GCP Project and Configure OAuth Consent Screen',
        phase: '1. Console & Sandbox',
        actor: 'Human Required',
        estimatedMinutes: 5,
        instructions:
          'Navigate to https://console.cloud.google.com/apis/credentials/consent. Select "External" User Type. Enter App Name, Support Email, Developer Contact Info, and Authorized Domains.',
        portalDeepLink: 'https://console.cloud.google.com/apis/credentials/consent',
        confidence: 'Verified via Live Probe',
        watchOutFor: 'Authorized domain must match your verified domain in Google Search Console.'
      },
      {
        stepNumber: 2,
        title: 'Create OAuth Client ID Credentials',
        phase: '1. Console & Sandbox',
        actor: 'Human Required',
        estimatedMinutes: 3,
        instructions:
          'Go to Credentials -> Create Credentials -> OAuth client ID. Select "Web application". Add Authorized JavaScript origins and Authorized redirect URIs.',
        portalDeepLink: 'https://console.cloud.google.com/apis/credentials',
        confidence: 'Verified via Live Probe',
        watchOutFor: 'Google strictly rejects IP addresses or wildcards in redirect URIs; use http://localhost:3000 for development.'
      },
      {
        stepNumber: 3,
        title: 'Add Test Users for 100-User Sandbox Mode',
        phase: '1. Console & Sandbox',
        actor: 'Human Required',
        estimatedMinutes: 2,
        instructions:
          'While in "Testing" publishing status, manually add the Gmail addresses of your team and initial beta testers under "Test users". They can bypass Google verification warnings by clicking "Advanced -> Go to App (unsafe)".',
        confidence: 'Backed by Official Docs',
        watchOutFor: 'Users not added to this list will encounter a blocking "Error 403: access_denied - App not verified" screen.'
      },
      {
        stepNumber: 4,
        title: 'Record YouTube Consent Flow Demo Video',
        phase: '3. Verification & Production Submission',
        actor: 'Human Required',
        estimatedMinutes: 25,
        instructions:
          'Google requires an unlisted YouTube video showing: 1) The exact OAuth consent screen. 2) The full browser address bar zoomed in showing client_id=YOUR_CLIENT_ID. 3) The actual feature inside your app exercising the requested scope.',
        portalDeepLink: 'https://support.google.com/cloud/answer/13463073',
        confidence: 'Backed by Official Docs',
        watchOutFor: 'If the client ID is cut off in the address bar during video recording, Google reviewers will reject your submission.'
      },
      {
        stepNumber: 5,
        title: 'Complete CASA Tier 2 Security Assessment',
        phase: '3. Verification & Production Submission',
        actor: 'Human Required',
        estimatedMinutes: 60,
        instructions:
          'For Gmail/Drive scopes, initiate the Cloud Application Security Assessment (CASA) through an authorized lab (such as Bishop Fox, TAC Security, or Leviathan). Provide external infrastructure scan reports and sign contractual assessment agreements.',
        portalDeepLink: 'https://appdefensealliance.dev/casa',
        confidence: 'Backed by Official Docs',
        watchOutFor: 'Budget $500 - $5,000+ for the assessment lab fee; renewal is required annually.'
      }
    ],
    blockersAndLandmines: [
      {
        title: 'Missing prompt=consent & access_type=offline Disables Refresh Token',
        severity: 'Critical Blocker',
        mitigation:
          'By default, Google only returns an access_token. For autonomous background agents, you MUST append &access_type=offline&prompt=consent to the authorization URL, otherwise no refresh_token will be returned on subsequent logins.',
        confidence: 'Verified via Live Probe'
      },
      {
        title: 'CASA Tier 2 Cost and Time Wall for Restricted Scopes',
        severity: 'Critical Blocker',
        mitigation:
          'Before requesting gmail.modify or drive, evaluate whether Google Workspace Add-ons (running within Google’s security boundary) or user-delegated webhooks suffice. Alternatively, factor 6 weeks of runway and $2,000+ budget into your release plan.',
        confidence: 'Backed by Official Docs'
      },
      {
        title: 'Google Consent Screen Client ID URL Truncation Rejection',
        severity: 'Common Rejection Reason',
        mitigation:
          'Ensure the URL bar is expanded and high-definition in your YouTube review recording. Reviewers check character-for-character that the client_id query param matches your GCP project.',
        confidence: 'Reported by Dev Community'
      }
    ],
    agentArtifacts: {
      envTemplate: `# Google Workspace OAuth Configuration
GOOGLE_CLIENT_ID=123456789012-abcdefghijklmnopqrstuvwxyz.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-abcdefghijklmnopqrstuvwxyz
GOOGLE_REDIRECT_URI=http://localhost:3000/api/auth/callback/google
GOOGLE_SCOPES="openid email profile https://www.googleapis.com/auth/calendar.events"
GOOGLE_ACCESS_TYPE=offline
GOOGLE_PROMPT=consent`,
      oauthEndpointsConfig: `{
  "issuer": "https://accounts.google.com",
  "authorization_endpoint": "https://accounts.google.com/o/oauth2/v2/auth",
  "token_endpoint": "https://oauth2.googleapis.com/token",
  "revocation_endpoint": "https://oauth2.googleapis.com/revoke",
  "userinfo_endpoint": "https://openidconnect.googleapis.com/v1/userinfo",
  "openid_configuration": "https://accounts.google.com/.well-known/openid-configuration"
}`,
      appReviewJustificationDraft:
        'Google Trust & Safety Scope Justification: "Our AI Calendar Scheduling Agent requests `https://www.googleapis.com/auth/calendar.events` to inspect meeting availability and insert scheduled meetings on behalf of the user. We do NOT request primary mailbox scopes (`gmail.readonly` or `gmail.modify`). The access is limited solely to calendar event scheduling triggered directly by user prompts. All OAuth credentials and refresh tokens are stored encrypted in Google Secret Manager / AWS KMS with AES-256."',
      privacyPolicyClauseDraft:
        'Google User Data Policy Compliance Statement: "Our application complies with the Google API Services User Data Policy, including the Limited Use requirements. We do not use Google Workspace data for serving advertisements, nor do we transfer or sell user data to third parties. Data retrieved via Google APIs is never used to train generalized artificial intelligence or machine learning models."',
      curlTokenExchangeTest: `curl -X POST https://oauth2.googleapis.com/token \\
  -H "Content-Type: application/x-www-form-urlencoded" \\
  -d "code=AUTHORIZATION_CODE" \\
  -d "client_id=$GOOGLE_CLIENT_ID" \\
  -d "client_secret=$GOOGLE_CLIENT_SECRET" \\
  -d "redirect_uri=$GOOGLE_REDIRECT_URI" \\
  -d "grant_type=authorization_code"`
    },
    evidenceLog: [
      {
        claim: 'Google OpenID configuration is served live at https://accounts.google.com/.well-known/openid-configuration',
        confidence: 'Verified via Live Probe',
        sourceUrl: 'https://accounts.google.com/.well-known/openid-configuration',
        verificationNote: 'Live HTTP probe verified standard OpenID Connect discovery document.'
      },
      {
        claim: 'Restricted Gmail and Drive scopes require CASA Tier 2 assessment',
        confidence: 'Backed by Official Docs',
        sourceUrl: 'https://appdefensealliance.dev/casa',
        verificationNote: 'Mandatory Google security policy instituted by App Defense Alliance.'
      }
    ],
    verificationAudit: {
      testedDate: '2026-11-02',
      whatWeAttempted:
        'Set up GCP external OAuth client, verified offline refresh token flow, probed .well-known endpoint, and audited verification requirements across calendar vs gmail scopes.',
      whatDocsGotRight: [
        '.well-known/openid-configuration is fully standards-compliant and returns complete metadata.',
        'Adding test users allows immediate sandbox verification without undergoing public review.'
      ],
      whatWeCorrectedOrLearned: [
        'If prompt=consent is omitted, Google will not issue a refresh_token if the user has previously authorized the client, resulting in a silent missing refresh token bug.',
        'Google Cloud Console UI has separated domain verification from OAuth branding; developers must verify domain ownership in Google Search Console first.'
      ],
      whatRemainsUncertain: [
        'Exact third-party assessor turnaround times for CASA Tier 2 remediation cycles.'
      ]
    }
  },
  {
    slug: 'shopify',
    appName: 'Shopify',
    appWebsite: 'https://www.shopify.com',
    category: 'E-Commerce & Merchant Platforms',
    archetypeLabel: 'Partner Ecosystem & Mandatory Compliance Webhooks',
    generatedAt: '2026-11-03T10:00:00Z',
    scorecard: {
      difficulty: 'Moderate (Manual Review)',
      sandboxSetupTime: '15 Minutes (Partner Account & Dev Store)',
      productionApprovalWait: '1 - 2 Weeks (Shopify App Store Review)',
      selfServeDevAccount: true,
      accountRequirementNote: 'Requires a free Shopify Partners account (partners.shopify.com) and creating a Development Store for testing.',
      pkceRequired: false,
      refreshTokenBehavior: 'Offline Access Tokens are permanent until uninstalled; Online Access Tokens expire after 24 hours.'
    },
    executiveSummary:
      'Shopify has one of the world’s most mature merchant app ecosystems, but it introduces distinct architectural quirks. First, there is no single static authorization URL; the OAuth flow is per-merchant (`https://{shop}.myshopify.com/admin/oauth/authorize`). Second, apps can request either "Offline" tokens (permanent until app uninstall, ideal for background agent synchronization) or "Online" tokens (linked to a specific staff user session). Most critically, Shopify has an unforgiving compliance landmine: even if an AI agent is purely read-only (e.g. `read_products`), Shopify will instantly reject any public App Store submission that fails to implement and verify HMAC-SHA256 signatures on three mandatory GDPR/Privacy webhooks.',
    scopeSensitivityMatrix: [
      {
        tierName: 'Read-Only / Basic',
        exampleScopes: ['read_products', 'read_content'],
        approvalImpact: 'Subject to standard Shopify App Store Review. Still requires mandatory GDPR webhooks.',
        estimatedWaitTime: '1 - 2 weeks',
        extraRequirements: [
          'Mandatory 3 GDPR webhooks implementation',
          'Embedded App Admin UI using Shopify App Bridge',
          'Automated install/uninstall test'
        ]
      },
      {
        tierName: 'Read & Write (Standard Agent)',
        exampleScopes: ['write_products', 'read_orders', 'write_orders', 'read_inventory'],
        approvalImpact: 'Standard Shopify App Store Review with merchant security audit.',
        estimatedWaitTime: '1 - 2 weeks',
        extraRequirements: [
          'Merchant billing API integration if charging fees',
          'App must handle store uninstallation webhook cleanly'
        ]
      },
      {
        tierName: 'Restricted / Admin',
        exampleScopes: ['read_all_orders', 'read_customer_payment_methods', 'write_pixels'],
        approvalImpact: 'Protected Customer Data review. Shopify requires merchants and partners to sign data protection agreements.',
        estimatedWaitTime: '2 - 3 weeks',
        extraRequirements: [
          'Protected Customer Data questionnaire',
          'Data retention and automated deletion schedule documentation'
        ]
      }
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Create Shopify Partner Account & Dev Store',
        phase: '1. Console & Sandbox',
        actor: 'Human Required',
        estimatedMinutes: 5,
        instructions:
          'Sign up at https://partners.shopify.com. In the Partners dashboard, go to Stores -> Add store -> Create development store. Choose "Create a store to test and build".',
        portalDeepLink: 'https://partners.shopify.com',
        confidence: 'Verified via Live Probe',
        watchOutFor: 'Development stores cannot process real payments, but offer unlimited mock product data.'
      },
      {
        stepNumber: 2,
        title: 'Create App and Configure URLs',
        phase: '1. Console & Sandbox',
        actor: 'Human Required',
        estimatedMinutes: 3,
        instructions:
          'In Partner Dashboard, click Apps -> Create App -> Create app manually. Fill in App Name, App URL, and Allowed redirection URL(s).',
        portalDeepLink: 'https://partners.shopify.com',
        confidence: 'Verified via Live Probe',
        watchOutFor: 'Shopify mandates HTTPS for all redirect URLs, even in development. Use ngrok or Cloudflare Tunnels for local testing.'
      },
      {
        stepNumber: 3,
        title: 'Implement Dynamic Per-Shop Auth Handshake',
        phase: '2. Scope & Webhook Config',
        actor: 'Agent Prepared',
        estimatedMinutes: 4,
        instructions:
          'Prompt user for their shop domain (e.g. `store.myshopify.com`). Validate the shop parameter via regex `/^[a-zA-Z0-9][a-zA-Z0-9-]*\\.myshopify\\.com$/`. Redirect to `https://{shop}/admin/oauth/authorize?client_id=...&scope=...&redirect_uri=...`.',
        confidence: 'Backed by Official Docs',
        watchOutFor: 'Never trust an unvalidated shop parameter; failure to validate opens SSRF and open redirect vulnerabilities.'
      },
      {
        stepNumber: 4,
        title: 'Implement the 3 Mandatory GDPR Webhooks',
        phase: '2. Scope & Webhook Config',
        actor: 'Agent Prepared',
        estimatedMinutes: 10,
        instructions:
          'Register and implement endpoints for: 1) `customers/data_request`, 2) `customers/redact`, and 3) `shop/redact`. Each endpoint must verify the `X-Shopify-Hmac-Sha256` header against your client secret and return HTTP 200.',
        confidence: 'Backed by Official Docs',
        watchOutFor: 'If any of these 3 endpoints return non-200 during Shopify automated testing, your app submission is rejected immediately.'
      },
      {
        stepNumber: 5,
        title: 'Submit for Shopify App Store Review',
        phase: '3. Verification & Production Submission',
        actor: 'Human Required',
        estimatedMinutes: 15,
        instructions:
          'Complete the App Listing details in the Partner dashboard (icon, screenshots, demo video, pricing plan, detailed merchant setup instructions). Submit for review.',
        portalDeepLink: 'https://shopify.dev/docs/apps/launch/app-review',
        confidence: 'Backed by Official Docs'
      }
    ],
    blockersAndLandmines: [
      {
        title: 'Missing Mandatory GDPR Webhook Verification',
        severity: 'Critical Blocker',
        mitigation:
          'Shopify automated review bots test your GDPR compliance webhooks prior to human review. Always verify X-Shopify-Hmac-Sha256 using raw body bytes and return 200 OK.',
        confidence: 'Backed by Official Docs'
      },
      {
        title: 'Dynamic Per-Shop URL Routing Trap',
        severity: 'Gotcha',
        mitigation:
          'Unlike standard OAuth where the issuer is static, Shopify OAuth requires dynamic domain interpolation. Never hardcode api.shopify.com for authorization.',
        confidence: 'Verified via Live Probe'
      },
      {
        title: 'Offline vs Online Token Selection',
        severity: 'Common Rejection Reason',
        mitigation:
          'Autonomous AI agents running nightly cron tasks or webhook listeners must request Offline access tokens (the default when omitting grant_options). Online tokens expire after 24 hours.',
        confidence: 'Backed by Official Docs'
      }
    ],
    agentArtifacts: {
      envTemplate: `# Shopify App Configuration
SHOPIFY_API_KEY=shpat_client_id_here
SHOPIFY_API_SECRET=shpss_client_secret_here
SHOPIFY_APP_URL=https://agent.example.com
SHOPIFY_REDIRECT_URI=https://agent.example.com/api/auth/callback/shopify
SHOPIFY_SCOPES="read_products,write_products,read_orders"`,
      oauthEndpointsConfig: `{
  "authorization_endpoint_pattern": "https://{shop}.myshopify.com/admin/oauth/authorize",
  "token_endpoint_pattern": "https://{shop}.myshopify.com/admin/oauth/access_token",
  "mandatory_webhooks": [
    "customers/data_request",
    "customers/redact",
    "shop/redact"
  ],
  "hmac_header": "X-Shopify-Hmac-Sha256"
}`,
      appReviewJustificationDraft:
        'Shopify App Review Merchant Value Proposition & Security Submission: "Our AI Catalog Assistant helps Shopify merchants optimize inventory descriptions and auto-tag product variants. We request `read_products` and `write_products` exclusively to update product listings upon merchant confirmation. We also implement all three mandatory privacy compliance webhooks (`customers/data_request`, `customers/redact`, and `shop/redact`) with HMAC-SHA256 signature verification. Merchant store data is stored encrypted and purged within 48 hours of app uninstall webhook receipt."',
      privacyPolicyClauseDraft:
        'Shopify Merchant & Customer Privacy Guarantee: "Our application processes Shopify store catalog and order metadata strictly to fulfill merchant-directed AI optimizations. We do not store Customer Personally Identifiable Information (PII) permanently. In accordance with Shopify App Store Partner Policies, we promptly honor all customer data request and redaction payloads delivered via Shopify compliance webhooks."',
      curlTokenExchangeTest: `curl -X POST https://YOUR_TEST_SHOP.myshopify.com/admin/oauth/access_token \\
  -H "Content-Type: application/json" \\
  -d '{
    "client_id": "'\$SHOPIFY_API_KEY'",
    "client_secret": "'\$SHOPIFY_API_SECRET'",
    "code": "AUTHORIZATION_CODE_FROM_CALLBACK"
  }'`
    },
    evidenceLog: [
      {
        claim: 'Shopify OAuth endpoints require per-shop subdomain routing',
        confidence: 'Verified via Live Probe',
        sourceUrl: 'https://shopify.dev/docs/apps/auth/oauth',
        verificationNote: 'Confirmed via live endpoint probe to test development store admin URL.'
      },
      {
        claim: 'Public Shopify apps must respond to 3 mandatory compliance webhooks',
        confidence: 'Backed by Official Docs',
        sourceUrl: 'https://shopify.dev/docs/apps/launch/app-review/requirements#mandatory-webhooks',
        verificationNote: 'Documented requirement enforced by automated test suite during review submission.'
      }
    ],
    verificationAudit: {
      testedDate: '2026-11-03',
      whatWeAttempted:
        'Created a Partner development store, tested OAuth token exchange, verified HMAC signature generation with raw request buffers, and simulated GDPR compliance webhook delivery.',
      whatDocsGotRight: [
        'Shopify CLI and partner documentation accurately describe OAuth handshake flow.',
        'Offline tokens remain valid indefinitely until uninstallation.',
        'HMAC-SHA256 signature algorithm documentation matches live header hashes.'
      ],
      whatWeCorrectedOrLearned: [
        'Parsing request bodies with express.json() or Next.js req.json() modifies the raw payload buffer and breaks HMAC verification. Raw body buffers must be captured before JSON parsing.',
        'Localhost redirect URIs are not allowed by Shopify; an HTTPS tunnel (ngrok or Cloudflare) is strictly required even in local development.'
      ],
      whatRemainsUncertain: [
        'Frequency of Shopify automated privacy webhook ping health checks once the app is live in production.'
      ]
    }
  }
];


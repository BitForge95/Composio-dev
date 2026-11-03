import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'OAuth Compass | AI Agent Integrations Intelligence',
  description:
    'Demolish the Day-2 Production Wall in OAuth for AI agents. Pre-verified integration playbooks, live RFC 8414 probing, scope sensitivity matrix, and auto-generated reviewer submission artifacts.',
  keywords: [
    'OAuth 2.0',
    'AI Agents',
    'Integration Playbooks',
    'OpenID Connect',
    'RFC 8414',
    'Scope Review',
    'API Verification'
  ]
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark scroll-smooth">
      <body className="min-h-screen bg-slate-950 text-slate-100 antialiased selection:bg-brand-500/30 selection:text-white">
        {children}
      </body>
    </html>
  );
}


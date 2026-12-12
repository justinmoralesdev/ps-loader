import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Static HTML in out/.
  output: 'export',
  reactStrictMode: true,
  // The dev badge sits over the design in previews.
  devIndicators: false,
  // The project's CLAUDE.md is the agent brief; don't let `next dev` write AGENTS.md.
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default nextConfig;

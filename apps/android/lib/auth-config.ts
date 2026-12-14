import type { Provider } from '@supabase/supabase-js';

export const SUPPORTED_OAUTH_PROVIDERS = [
  'apple',
  'azure',
  'bitbucket',
  'discord',
  'facebook',
  'figma',
  'github',
  'gitlab',
  'google',
  'kakao',
  'keycloak',
  'linkedin',
  'linkedin_oidc',
  'notion',
  'slack',
  'slack_oidc',
  'spotify',
  'twitch',
] as const satisfies readonly Provider[];

export type OAuthProvider = (typeof SUPPORTED_OAUTH_PROVIDERS)[number];

const providerSet = new Set<string>(SUPPORTED_OAUTH_PROVIDERS);

export function parseOAuthProviders(value: string | undefined): OAuthProvider[] {
  if (!value) return [];

  return [...new Set(value.split(',').map((item) => item.trim().toLowerCase()))].filter(
    (item): item is OAuthProvider => providerSet.has(item),
  );
}

export function getProviderLabel(provider: OAuthProvider): string {
  const labels: Record<OAuthProvider, string> = {
    apple: 'Apple',
    azure: 'Microsoft',
    bitbucket: 'Bitbucket',
    discord: 'Discord',
    facebook: 'Facebook',
    figma: 'Figma',
    github: 'GitHub',
    gitlab: 'GitLab',
    google: 'Google',
    kakao: 'Kakao',
    keycloak: 'Keycloak',
    linkedin: 'LinkedIn',
    linkedin_oidc: 'LinkedIn',
    notion: 'Notion',
    slack: 'Slack',
    slack_oidc: 'Slack',
    spotify: 'Spotify',
    twitch: 'Twitch',
  };

  return labels[provider];
}

/**
 * OAuth provider architecture (not yet integrated).
 *
 * Google and GitHub sign-in buttons are part of the interface, but no
 * OAuth flow is wired up: clicking them shows a clean notice and never
 * creates a session. When the backend exposes provider endpoints
 * (e.g. GET /api/auth/google, GET /api/auth/github with server-side
 * client secrets), implement startProviderSignIn to redirect there and
 * handle the callback session exactly like email/password sessions.
 * Provider client secrets must never live in frontend code or env vars.
 */
export type AuthProvider = 'google' | 'github';

export const AUTH_PROVIDERS: { id: AuthProvider; label: string; available: boolean }[] = [
  { id: 'google', label: 'Continue with Google', available: false },
  { id: 'github', label: 'Continue with GitHub', available: false },
];

export function providerUnavailableMessage(provider: AuthProvider): string {
  return provider === 'google'
    ? "Google sign-in isn't available yet. Please continue with email."
    : "GitHub sign-in isn't available yet. Please continue with email.";
}

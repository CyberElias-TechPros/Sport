import { createApiClient } from '@sporteefied/api-client';

const configuredOrigin = process.env.EXPO_PUBLIC_API_BASE_URL?.replace(/\/+$/, '');
const apiRoot = configuredOrigin ? `${configuredOrigin}/api/v1` : '/api/v1';

/** Android points to the configured API origin; Expo web falls back to the same-origin BFF. */
export const apiClient = createApiClient({ baseUrl: apiRoot });

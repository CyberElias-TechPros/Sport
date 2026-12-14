import { createApiClient } from '@sporteefied/api-client';

/** Browser calls stay same-origin; private API origins are never shipped to the client. */
export const apiClient = createApiClient();

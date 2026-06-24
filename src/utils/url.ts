/**
 * Strip trailing slashes from baseUrl and append /v1.
 */
export function normalizeBaseUrl(baseUrl: string): string {
  return baseUrl.replace(/\/+$/, "") + "/v1";
}

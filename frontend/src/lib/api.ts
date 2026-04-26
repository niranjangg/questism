const BASE_URL = 'http://localhost:3000/api';

/**
 * Converts a snake_case string to camelCase.
 */
function toCamelCase(str: string): string {
  return str.replace(/_([a-z])/g, (g) => g[1].toUpperCase());
}

/**
 * Recursively converts object keys from snake_case to camelCase.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function keysToCamel(obj: any): any {
  if (obj === null || obj === undefined) return obj;

  if (Array.isArray(obj)) {
    return obj.map((v) => keysToCamel(v));
  } else if (typeof obj === 'object') {
    return Object.keys(obj).reduce((result, key) => {
      const camelKey = toCamelCase(key);
      result[camelKey] = keysToCamel(obj[key]);
      return result;
    }, {} as Record<string, any>);
  }

  return obj;
}

/**
 * Wrapper around native fetch that handles credentials and JSON extraction.
 */
export async function apiFetch(endpoint: string, options: RequestInit = {}) {
  const isFormData = options.body instanceof FormData;
  const headers = new Headers(options.headers || {});

  if (!isFormData && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
    credentials: 'include', // essential for cookies
  });

  let data;
  try {
    data = await response.json();
  } catch (err) {
    if (!response.ok) {
      throw new Error('An error occurred but no response body was given.');
    }
    return null;
  }

  if (!response.ok) {
    throw new Error(data?.message || data?.error || 'An error occurred with the API request.');
  }

  return keysToCamel(data);
}

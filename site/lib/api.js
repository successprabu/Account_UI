/** Calls to the MySuccess API from the public pages. Results are { ok, message, data } like the app's api/mahal.js. */
export const API = (process.env.NEXT_PUBLIC_API_BASE_URL || 'https://successapi.azurewebsites.net/api/').replace(/\/?$/, '/');

export async function call(path, { method = 'GET', body, timeout = 20000 } = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeout);
  try {
    // Content-Type only when sending JSON, so simple reads need no CORS preflight.
    const res = await fetch(API + path, {
      method,
      signal: ctrl.signal,
      ...(body ? { body: JSON.stringify(body), headers: { 'Content-Type': 'application/json' } } : {}),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      const message =
        json.message || (res.status === 429 ? 'Too many requests. Please wait a few minutes and try again.' : 'Something went wrong. Please try again.');
      return { ok: false, message, data: json.data, status: res.status };
    }
    return { ok: json.result !== false, message: json.message || '', data: json.data };
  } catch {
    return { ok: false, message: 'Could not reach the server. Check your connection and try again.' };
  } finally {
    clearTimeout(timer);
  }
}

/** GA4 event (when the tag has loaded). */
export const track = (name, params = {}) => window.gtag?.('event', name, { page_location: window.location.origin + window.location.pathname, ...params });

const API_BASE =
  (import.meta as unknown as { env?: Record<string, string> }).env
    ?.VITE_API_URL ?? 'http://localhost:3001/api';

export function getApiBase() {
  return API_BASE;
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit & { token?: string } = {},
): Promise<T> {
  const { token, headers, ...rest } = options;
  const res = await fetch(`${API_BASE}${path}`, {
    ...rest,
    headers: {
      ...(rest.body && !(rest.body instanceof FormData)
        ? { 'Content-Type': 'application/json' }
        : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const err = await res.json();
      message = err.message
        ? Array.isArray(err.message)
          ? err.message.join(', ')
          : String(err.message)
        : message;
    } catch {
      // ignore json parse error
    }
    throw new Error(message);
  }

  return res.json() as Promise<T>;
}

export async function uploadFile(file: File): Promise<{ url: string }> {
  const form = new FormData();
  form.append('file', file);
  const res = await apiFetch<{ url: string }>('/uploads', {
    method: 'POST',
    body: form,
  });
  const origin = API_BASE.replace(/\/api\/?$/, '');
  return { url: res.url.startsWith('http') ? res.url : `${origin}${res.url}` };
}

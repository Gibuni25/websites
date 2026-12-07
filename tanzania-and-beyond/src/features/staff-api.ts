export async function staffRequest<T>(path: string, token: string, data?: object, method = data ? 'POST' : 'GET'): Promise<T> {
  const response = await fetch('/api/staff/' + path, {
    method,
    headers: { Authorization: 'Bearer ' + token, ...(data ? { 'Content-Type': 'application/json' } : {}) },
    body: data ? JSON.stringify(data) : undefined,
    cache: 'no-store',
  });
  if (!response.ok) {
    const detail = await response.json().catch(() => null) as { error?: string } | null;
    throw new Error(response.status === 404 ? 'Staff access is unavailable or this record does not exist.' :
      detail?.error ?? 'The request failed. Try again.');
  }
  return response.json() as Promise<T>;
}

export function staffError(error: unknown) {
  return error instanceof Error ? error.message : 'The request failed. Try again.';
}

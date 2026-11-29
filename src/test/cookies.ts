/**
 * In-memory stand-in for the store `cookies()` of `next/headers` returns. Use with
 * `vi.mock("next/headers", () => ({ cookies: vi.fn() }))` and
 * `vi.mocked(cookies).mockResolvedValue(createCookieStore() as never)`.
 */
export interface StoredCookie {
  value: string;
  options?: Record<string, unknown>;
}

export function createCookieStore(initial: Record<string, string> = {}) {
  const jar = new Map<string, StoredCookie>(
    Object.entries(initial).map(([name, value]) => [name, { value }]),
  );
  const alive = (name: string) => {
    const cookie = jar.get(name);
    return cookie && cookie.value !== "" && cookie.options?.maxAge !== 0 ? cookie : undefined;
  };
  return {
    jar,
    get(name: string) {
      const cookie = alive(name);
      return cookie ? { name, value: cookie.value } : undefined;
    },
    has(name: string) {
      return Boolean(alive(name));
    },
    set(name: string, value: string, options?: Record<string, unknown>) {
      jar.set(name, { value, options });
    },
    delete(name: string) {
      jar.delete(name);
    },
  };
}

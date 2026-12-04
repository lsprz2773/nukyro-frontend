import { vi } from "vitest";

/** Router spy shared by the view tests. Use with `vi.mock("next/navigation", () => navigationMock)`. */
export const routerMock = {
  push: vi.fn(),
  replace: vi.fn(),
  back: vi.fn(),
  prefetch: vi.fn(),
  refresh: vi.fn(),
  forward: vi.fn(),
};

export const navigationMock = {
  useRouter: () => routerMock,
  usePathname: () => "/",
  useSearchParams: () => new URLSearchParams(),
};

import { describe, expect, test } from "bun:test";
import { afterLogin, loginPath } from "./login-path.ts";

/** What the login page reads back from the path the session hook sent. */
function nextOf(path: string): string | null {
  return new URL(path, "https://vendeya.test").searchParams.get("next");
}

describe("the page a login returns to", () => {
  test("is the one the signed-out person opened, with its query", () => {
    const opened = "/dashboard/abc/orders?q=ana%20ruiz&page=2";
    const login = loginPath(new URL(opened, "https://vendeya.test"));

    expect(afterLogin(nextOf(login))).toBe(opened);
  });

  test("is the panel when nothing was asked for", () => {
    const login = loginPath(new URL("https://vendeya.test/dashboard"));

    expect(login).toBe("/login");
    expect(afterLogin(nextOf(login))).toBe("/dashboard");
  });

  test.each([
    "https://evil.test/dashboard",
    "//evil.test/dashboard",
    "/\\evil.test/dashboard",
    "/dashboard/..//evil.test",
    "/dashboardx",
    "javascript:alert(1)",
    "http://",
  ])("is the panel for %s", (next) => {
    expect(afterLogin(next)).toBe("/dashboard");
  });
});

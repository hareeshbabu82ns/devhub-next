import { pathAfterSignIn, safeRedirect } from "../auth/redirect";

const to = (wanted: string | null) =>
  safeRedirect(wanted, "https://app.test", "/dashboard").href;

describe("safeRedirect", () => {
  it("goes to pages of the app", () => {
    expect(to("/entities/1?x=2")).toBe("https://app.test/entities/1?x=2");
    expect(to("https://app.test/ask")).toBe("https://app.test/ask");
    expect(to(null)).toBe("https://app.test/dashboard");
  });

  it("does not leave the app", () => {
    for (const wanted of [
      "https://evil.test/",
      "//evil.test",
      "/\\evil.test",
      "javascript:alert(1)",
      "http://",
    ]) {
      expect(to(wanted)).toBe("https://app.test/dashboard");
    }
  });
});

describe("pathAfterSignIn", () => {
  const after = (query: string) =>
    pathAfterSignIn(`https://app.test/sign-in${query}`, "/dashboard");

  it("returns to the page the visitor came for", () => {
    expect(after(`?from=${encodeURIComponent("/entities/1?tab=parents&x=2")}`)).toBe(
      "/entities/1?tab=parents&x=2",
    );
    expect(
      after(`?callbackUrl=${encodeURIComponent("https://app.test/ask")}`),
    ).toBe("/ask");
  });

  it("opens the dashboard when no page was asked for", () => {
    expect(after("")).toBe("/dashboard");
    expect(after("?error=OAuthCallbackError")).toBe("/dashboard");
  });

  it("does not leave the app", () => {
    for (const wanted of [
      "https://evil.test/",
      "//evil.test",
      "/.//evil.test",
      "/x/..//evil.test",
      "/\\evil.test",
      "javascript:alert(1)",
    ]) {
      expect(after(`?from=${encodeURIComponent(wanted)}`)).toBe("/dashboard");
    }
  });
});

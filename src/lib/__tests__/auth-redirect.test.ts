import { safeRedirect } from "../auth/redirect";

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

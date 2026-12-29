import { createAuthRequestHeaders } from "@common/utils/auth-request-headers.util";
import { appendReturnTo, getSafeReturnTo } from "@common/utils/return-to.util";

describe("createAuthRequestHeaders", () => {
  it("forwards only the trusted client metadata", () => {
    const requestHeaders = new Headers({
      authorization: "Bearer secret",
      cookie: "session=secret",
      "user-agent": "Mozilla/5.0",
      "x-forwarded-for": "198.51.100.10, 172.18.0.1",
      "x-real-ip": "203.0.113.20",
    });

    expect(createAuthRequestHeaders(requestHeaders)).toEqual({
      "Content-Type": "application/json",
      "User-Agent": "Mozilla/5.0",
      "X-Forwarded-For": "203.0.113.20",
      "X-Real-IP": "203.0.113.20",
    });
  });

  it("uses the first forwarded address when the real IP header is absent", () => {
    const requestHeaders = new Headers({ "x-forwarded-for": "198.51.100.10, 172.18.0.1" });

    expect(createAuthRequestHeaders(requestHeaders)).toEqual({
      "Content-Type": "application/json",
      "X-Forwarded-For": "198.51.100.10",
      "X-Real-IP": "198.51.100.10",
    });
  });
});

describe("return-to.util", () => {
  it("keeps safe internal paths", () => {
    expect(getSafeReturnTo("/roles?page=2", "/roles/role-1")).toBe("/roles?page=2");
  });

  it("falls back for external and malformed paths", () => {
    expect(getSafeReturnTo("//evil.example", "/roles/role-1")).toBe("/roles/role-1");
    expect(getSafeReturnTo("/\\evil.example", "/roles/role-1")).toBe("/roles/role-1");
    expect(getSafeReturnTo("https://evil.example/roles", "/roles/role-1")).toBe("/roles/role-1");
    expect(getSafeReturnTo(undefined, "/roles/role-1")).toBe("/roles/role-1");
  });

  it("encodes the return path in a destination", () => {
    expect(appendReturnTo("/roles/role-1/edit", "/roles?page=2")).toBe("/roles/role-1/edit?returnTo=%2Froles%3Fpage%3D2");
  });
});

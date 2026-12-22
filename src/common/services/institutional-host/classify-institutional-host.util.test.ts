import { classifyInstitutionalHost } from "@common/services/institutional-host/classify-institutional-host.util";
import { InstitutionalHostKind } from "@common/services/institutional-host/institutional-host-kind.types";

const canonical = "https://testing.typeit.com.ar";
const domain = "testing.typeit.com.ar";

describe("institutional host classification", () => {
  it.each(["testing.typeit.com.ar", "TESTING.TYPEIT.COM.AR"])("recognizes the main domain %s", (host) => {
    expect(classifyInstitutionalHost(host, canonical, domain).kind).toBe(InstitutionalHostKind.GENERIC);
  });
  it("takes the base domain from the public URL when it is not configured", () => {
    expect(classifyInstitutionalHost("localhost:3000", "http://localhost:3000", "").kind).toBe(InstitutionalHostKind.GENERIC);
    expect(classifyInstitutionalHost("cboero.localhost:3000", "http://localhost:3000", "")).toMatchObject({
      kind: InstitutionalHostKind.INSTITUTIONAL,
      publicSubdomain: "cboero",
    });
    expect(classifyInstitutionalHost("staging.typeit.com.ar", "http://localhost:3000", "").kind).toBe(InstitutionalHostKind.INVALID);
  });
  it.each(["test", "staging"])("resolves one institution label in the %s namespace", (environment) => {
    expect(
      classifyInstitutionalHost(`cboero.${environment}.typeit.com.ar:443`, `https://${environment}.typeit.com.ar`, `${environment}.typeit.com.ar`),
    ).toEqual({
      kind: InstitutionalHostKind.INSTITUTIONAL,
      hostname: `cboero.${environment}.typeit.com.ar`,
      publicSubdomain: "cboero",
    });
  });
  it.each([
    null,
    "evil.test",
    "cboero.testing.typeit.com.ar.evil.test",
    "a.b.testing.typeit.com.ar",
    "-a.testing.typeit.com.ar",
    "a-.testing.typeit.com.ar",
    "a_test.testing.typeit.com.ar",
    "https://cboero.testing.typeit.com.ar",
    "a@testing.typeit.com.ar",
    "testing.typeit.com.ar:8080",
    " testing.typeit.com.ar",
    "testing.typeit.com.ar,evil.test",
  ])("rejects unconfigured or malformed authority %s", (host) => {
    expect(classifyInstitutionalHost(host, canonical, domain).kind).toBe(InstitutionalHostKind.INVALID);
  });
});

it.each([
  "https://staging.typeit.com.ar",
  "staging.typeit.com.ar/evil",
  "staging.typeit.com.ar,peer",
  "staging.typeit.com.ar:65536",
  "bad_host",
  "user@staging.typeit.com.ar",
  "host%2edomain",
])("[A03.untrusted-header] rejects malformed Host %s without a configured base domain", (host) => {
  expect(classifyInstitutionalHost(host, "https://staging.typeit.com.ar", "").kind).toBe(InstitutionalHostKind.INVALID);
});

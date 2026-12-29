import { getPasskeyAssertion, isUserCancelled, toPublicKeyRequestOptions } from "@features/institutional-auth/utils/passkey-authentication.util";
import { toPublicKeyCreationOptions } from "@features/institutional-auth/utils/passkey-registration.util";
import { base64UrlToBytes, bytesToBase64Url } from "@features/institutional-auth/utils/webauthn-base64url.util";

const CHALLENGE = bytesToBase64Url(new Uint8Array([1, 2, 3]));
const DESCRIPTOR_ID = bytesToBase64Url(new Uint8Array([4, 5, 6]));
const USER_ID = bytesToBase64Url(new Uint8Array([7, 8, 9]));

function clearNativeWebAuthn(): void {
  delete (globalThis as Record<string, unknown>).PublicKeyCredential;
}

function validCreationOptions(): Record<string, unknown> {
  return {
    challenge: CHALLENGE,
    rp: { id: "localhost", name: "Bemol" },
    user: { id: USER_ID, name: "12345678", displayName: "Ana Garcia" },
    pubKeyCredParams: [
      { type: "public-key", alg: -8 },
      { type: "public-key", alg: -7 },
      { type: "public-key", alg: -257 },
    ],
    timeout: 300000,
    excludeCredentials: [{ id: DESCRIPTOR_ID, type: "public-key", transports: ["hybrid", "internal"] }],
    authenticatorSelection: { residentKey: "required", userVerification: "required" },
    attestation: "none",
  };
}

describe("webauthn-base64url", () => {
  it.each([
    [[], ""],
    [[0], "AA"],
    [[0, 1], "AAE"],
    [[0, 1, 2, 250, 255], "AAEC-v8"],
    [[251, 255, 190], "-_--"],
  ])("encodes and decodes known bytes %j", (bytes, encoded) => {
    const value = new Uint8Array(bytes);

    expect(bytesToBase64Url(value)).toBe(encoded);
    expect(bytesToBase64Url(value.buffer)).toBe(encoded);
    expect(base64UrlToBytes(encoded)).toEqual(value);
  });

  it("encodes only the selected view of a buffer", () => {
    expect(bytesToBase64Url(new Uint8Array([255, 0, 1, 255]).subarray(1, 3))).toBe("AAE");
  });

  it("rejects values outside the base64url alphabet", () => {
    expect(() => base64UrlToBytes("!!!")).toThrow();
    expect(() => base64UrlToBytes("ab cd")).toThrow();
  });
});

describe("passkey-authentication", () => {
  const originalNavigator = Object.getOwnPropertyDescriptor(globalThis, "navigator");

  afterEach(() => {
    clearNativeWebAuthn();

    if (originalNavigator) {
      Object.defineProperty(globalThis, "navigator", originalNavigator);
    } else {
      Reflect.deleteProperty(globalThis, "navigator");
    }
  });

  it("maps server options to a credential request without allowCredentials", () => {
    clearNativeWebAuthn();

    const options = toPublicKeyRequestOptions({
      challenge: CHALLENGE,
      rpId: "localhost",
      userVerification: "required",
      allowCredentials: [],
    });

    expect(options.rpId).toBe("localhost");
    expect(options.allowCredentials).toEqual([]);
    expect(options.challenge).toBeInstanceOf(Uint8Array);
  });

  it("uses the native JSON parser when available", () => {
    const sentinel = { native: true };
    const parse = jest.fn().mockReturnValue(sentinel);
    (globalThis as Record<string, unknown>).PublicKeyCredential = {
      parseRequestOptionsFromJSON: parse,
    };
    const raw = { challenge: CHALLENGE, allowCredentials: [] };

    expect(toPublicKeyRequestOptions(raw)).toBe(sentinel);
    expect(parse).toHaveBeenCalledWith(raw);
  });

  it.each([
    ["missing challenge", {}],
    ["non-string challenge", { challenge: 42 }],
    ["invalid base64url challenge", { challenge: "!!!" }],
    ["empty challenge", { challenge: "" }],
    ["null options", null],
    ["array options", []],
    ["non-array allowCredentials", { challenge: CHALLENGE, allowCredentials: "no" }],
    ["descriptor without id", { challenge: CHALLENGE, allowCredentials: [{}] }],
    ["descriptor with invalid id", { challenge: CHALLENGE, allowCredentials: [{ id: "!!!", type: "public-key" }] }],
    ["descriptor with wrong type", { challenge: CHALLENGE, allowCredentials: [{ id: DESCRIPTOR_ID, type: "password" }] }],
    [
      "descriptor with invalid transports",
      {
        challenge: CHALLENGE,
        allowCredentials: [{ id: DESCRIPTOR_ID, type: "public-key", transports: "usb" }],
      },
    ],
    ["invalid userVerification", { challenge: CHALLENGE, userVerification: "sometimes" }],
    ["invalid timeout", { challenge: CHALLENGE, timeout: -1 }],
  ])("fails closed on %s instead of inventing a ceremony", (_name, options) => {
    clearNativeWebAuthn();

    expect(() => toPublicKeyRequestOptions(options)).toThrow();
  });

  it("defaults to discoverable credentials when the server omits the allow list", () => {
    clearNativeWebAuthn();

    expect(toPublicKeyRequestOptions({ challenge: CHALLENGE }).allowCredentials).toEqual([]);
  });

  it("detects user cancellation as a silent error", () => {
    expect(isUserCancelled(new DOMException("cancelled", "NotAllowedError"))).toBe(true);
    expect(isUserCancelled(new DOMException("aborted", "AbortError"))).toBe(true);
    expect(isUserCancelled(new Error("boom"))).toBe(false);
  });

  it("forwards an abort signal to the authenticator", async () => {
    const getMock = jest.fn().mockResolvedValue(null);
    Object.defineProperty(globalThis, "navigator", {
      value: { credentials: { get: getMock } },
      configurable: true,
    });
    const controller = new AbortController();

    await expect(
      getPasskeyAssertion(toPublicKeyRequestOptions({ challenge: bytesToBase64Url(new Uint8Array([1])) }), controller.signal),
    ).rejects.toThrow();

    expect(getMock).toHaveBeenCalledWith(expect.objectContaining({ signal: controller.signal }));
  });
});

describe("passkey-registration", () => {
  afterEach(clearNativeWebAuthn);

  it("maps server options to creation options without inventing fields", () => {
    clearNativeWebAuthn();

    const options = toPublicKeyCreationOptions(validCreationOptions());

    expect(options.challenge).toBeInstanceOf(Uint8Array);
    expect(options.rp).toEqual({ id: "localhost", name: "Bemol" });
    expect(options.user.name).toBe("12345678");
    expect(options.user.displayName).toBe("Ana Garcia");
    expect(options.pubKeyCredParams).toEqual([
      { type: "public-key", alg: -8 },
      { type: "public-key", alg: -7 },
      { type: "public-key", alg: -257 },
    ]);
    expect(options.excludeCredentials).toHaveLength(1);
    expect(options.authenticatorSelection).toEqual({
      residentKey: "required",
      userVerification: "required",
    });
    expect(options.attestation).toBe("none");
  });

  it("uses the native JSON parser when available", () => {
    const sentinel = { native: true };
    const parse = jest.fn().mockReturnValue(sentinel);
    (globalThis as Record<string, unknown>).PublicKeyCredential = {
      parseCreationOptionsFromJSON: parse,
    };
    const raw = validCreationOptions();

    expect(toPublicKeyCreationOptions(raw)).toBe(sentinel);
    expect(parse).toHaveBeenCalledWith(raw);
  });

  it.each([
    ["missing challenge", { ...validCreationOptions(), challenge: undefined }],
    ["invalid base64url challenge", { ...validCreationOptions(), challenge: "!!!" }],
    ["missing user", { ...validCreationOptions(), user: undefined }],
    ["invalid user id", { ...validCreationOptions(), user: { id: "!!!", name: "12345678", displayName: "Ana" } }],
    ["missing user name", { ...validCreationOptions(), user: { id: USER_ID, displayName: "Ana" } }],
    ["missing pubKeyCredParams", { ...validCreationOptions(), pubKeyCredParams: undefined }],
    ["invented fallback alg is rejected", { ...validCreationOptions(), pubKeyCredParams: [{ type: "public-key" }] }],
    ["wrong param type", { ...validCreationOptions(), pubKeyCredParams: [{ type: "password", alg: -7 }] }],
    ["invalid exclude entry is not dropped silently", { ...validCreationOptions(), excludeCredentials: [{ id: "!!!", type: "public-key" }] }],
    ["invalid residentKey", { ...validCreationOptions(), authenticatorSelection: { residentKey: "sometimes" } }],
    ["invalid attestation", { ...validCreationOptions(), attestation: "sometimes" }],
    ["null options", null],
  ])("fails closed on %s instead of inventing a ceremony", (_name, options) => {
    clearNativeWebAuthn();

    expect(() => toPublicKeyCreationOptions(options)).toThrow();
  });

  it("omits optional sections the server does not send", () => {
    clearNativeWebAuthn();
    const minimal = validCreationOptions();
    delete minimal.authenticatorSelection;
    delete minimal.attestation;
    delete minimal.excludeCredentials;

    const options = toPublicKeyCreationOptions(minimal);

    expect(options.excludeCredentials).toEqual([]);
    expect(options.authenticatorSelection).toBeUndefined();
    expect(options.attestation).toBeUndefined();
  });
});

import { publicApiFetch } from "@common/services/public-api-fetch.service";

import { getInstitutionLogoUrl } from "@features/institutions/utils/institution-logo-url.util";

import { GET } from "@app/api/public/institutions/[institutionId]/logo/route";

jest.mock("@common/services/public-api-fetch.service", () => ({ publicApiFetch: jest.fn() }));
const id = "22222222-2222-4222-8222-222222222222";
const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aP1sAAAAASUVORK5CYII=", "base64");

const webp = Buffer.from("UklGRhwAAABXRUJQVlA4TA8AAAAvA8AAEAcQ/Y/+BSKi/wEA", "base64");

const storageUrl = "https://storage.example.test/logo?X-Amz-Signature=abc";

let storageFetch: jest.SpyInstance | undefined;

afterEach(() => storageFetch?.mockRestore());

function serveFromStorage(file: Response): void {
  jest.mocked(publicApiFetch).mockResolvedValue(Response.json({ url: storageUrl, expiresAt: "2026-11-13T12:00:00Z" }));
  storageFetch = jest.spyOn(global, "fetch").mockResolvedValue(file);
}

function get(institutionId = id, query = "?v=opaque%2Bversion"): Promise<Response> {
  return GET(new Request(`https://testing.typeit.com.ar/api/public/logo${query}`), {
    params: Promise.resolve({ institutionId }),
  });
}

it.each([
  ["image/png", png],
  ["image/webp", webp],
] as const)("streams versioned %s as immutable without exposing provider paths", async (type, bytes) => {
  serveFromStorage(
    new Response(bytes, {
      headers: { "Content-Type": type, "X-Storage-Key": "private/secret" },
    }),
  );
  const response = await get();
  expect(response.status).toBe(200);
  expect(response.headers.get("Cache-Control")).toBe("public, max-age=31536000, immutable");
  expect(response.headers.get("X-Content-Type-Options")).toBe("nosniff");
  expect(response.headers.get("X-Storage-Key")).toBeNull();
  expect(Buffer.from(await response.arrayBuffer())).toEqual(bytes);
  expect(publicApiFetch).toHaveBeenCalledWith(`/api/v1/institutions/${id}/logo?v=opaque%2Bversion`);
  expect(storageFetch).toHaveBeenCalledWith(storageUrl, expect.objectContaining({ cache: "no-store" }));
});
it("does not cache unversioned logos", async () => {
  serveFromStorage(new Response(png, { headers: { "Content-Type": "image/png" } }));
  const response = await get(id, "");
  expect(response.status).toBe(200);
  expect(response.headers.get("Cache-Control")).toBe("no-store");
});
it.each(["image/svg+xml", "text/html", "application/octet-stream"])("[L03.real-image-validation] does not serve unsupported %s", async (type) => {
  serveFromStorage(new Response(png, { headers: { "Content-Type": type } }));
  expect((await get()).status).toBe(503);
});
it("[L03.real-image-validation] rejects MIME-spoofed non-image bytes", async () => {
  serveFromStorage(new Response("<svg onload='alert(1)'/>", { headers: { "Content-Type": "image/png" } }));
  expect((await get()).status).toBe(503);
});
it("[L03.logo-cache-fallback] invalid IDs/missing logo/outage never expose backend response", async () => {
  expect((await get("../private")).status).toBe(404);
  expect(publicApiFetch).not.toHaveBeenCalled();
  jest.mocked(publicApiFetch).mockResolvedValueOnce(new Response("private/path", { status: 404 }));
  expect((await get()).status).toBe(404);
  jest.mocked(publicApiFetch).mockRejectedValueOnce(new Error("private/provider"));
  const response = await get();
  expect(response.status).toBe(503);
  expect(await response.text()).not.toContain("private");
});

it("reads a fragmented WebP header before streaming the unchanged image", async () => {
  let offset = 0;
  const body = new ReadableStream<Uint8Array>({
    pull(controller) {
      if (offset === webp.length) {
        controller.close();

        return;
      }

      controller.enqueue(webp.subarray(offset, ++offset));
    },
  });
  serveFromStorage(new Response(body, { headers: { "Content-Type": "image/webp" } }));

  const response = await get();
  expect(response.status).toBe(200);
  expect(response.headers.get("Content-Type")).toBe("image/webp");
  expect(Buffer.from(await response.arrayBuffer())).toEqual(webp);
});

it.each([Buffer.from("RIFF"), Buffer.from("RIFF0000WAVE"), Buffer.from("<html>invalid</html>")])(
  "rejects incomplete or spoofed WebP signatures",
  async (bytes) => {
    serveFromStorage(new Response(bytes, { headers: { "Content-Type": "image/webp" } }));
    expect((await get()).status).toBe(503);
  },
);

it("[L03.logo-cache-fallback] maps opaque logo version to safe same-host public BFF", () => {
  expect(getInstitutionLogoUrl(id, `/api/v1/institutions/${id}/logo?v=opaque%2Bversion`)).toBe(
    `/api/public/institutions/${id}/logo?v=opaque%2Bversion`,
  );
});

it.each([
  null,
  "https://private-storage.example/logo.png",
  "/files/private.png",
  "/api/v1/institutions/33333333-3333-4333-8333-333333333333/logo?v=1",
])("[L03.logo-cache-fallback] does not expose private/provider/other-tenant path %s", (url) => {
  expect(getInstitutionLogoUrl(id, url)).toBeNull();
});

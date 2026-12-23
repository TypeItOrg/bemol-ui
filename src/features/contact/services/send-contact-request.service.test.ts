import { publicApiFetch } from "@common/services/public-api-fetch.service";

import { sendContactRequest } from "@features/contact/services/send-contact-request.service";

jest.mock("@common/services/public-api-fetch.service", () => ({ publicApiFetch: jest.fn() }));

const apiFetch = jest.mocked(publicApiFetch);

function contact(email = "ana@example.test"): Promise<Response> {
  return sendContactRequest(
    new Request("https://bemol.example.test/api/public/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Real-IP": "203.0.113.20", "User-Agent": "Navegador de prueba" },
      body: JSON.stringify({ email }),
    }),
  );
}

it("envía a la API la dirección IP y el navegador del visitante", async () => {
  apiFetch.mockResolvedValue(new Response(null, { status: 204 }));

  expect((await contact()).status).toBe(204);

  const headers = new Headers(apiFetch.mock.calls[0]?.[1]?.headers);
  expect(headers.get("X-Forwarded-For")).toBe("203.0.113.20");
  expect(headers.get("User-Agent")).toBe("Navegador de prueba");
  expect(headers.get("Content-Type")).toBe("application/json");
});

it.each([
  [429, 429],
  [400, 400],
  [503, 503],
  [500, 503],
])("traduce la respuesta %i de la API a %i", async (received, expected) => {
  apiFetch.mockResolvedValue(new Response(null, { status: received }));

  const response = await contact();

  expect(response.status).toBe(expected);
  expect(response.headers.get("Cache-Control")).toBe("no-store");
});

it("rechaza un correo inválido sin consultar la API", async () => {
  apiFetch.mockClear();

  expect((await contact("sin-arroba")).status).toBe(400);
  expect(apiFetch).not.toHaveBeenCalled();
});

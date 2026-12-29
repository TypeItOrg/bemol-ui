import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";

import { RATE_LIMIT_ERROR_MESSAGE, RATE_LIMIT_RETRY_MESSAGE } from "@common/constants/rate-limit.constants";

import { loginPlatform } from "@features/platform-auth/actions/platform-login.action";
import { beginPlatformPasskey, finishPlatformPasskey } from "@features/platform-auth/actions/platform-passkey.actions";
import { PlatformLoginForm } from "@features/platform-auth/components/platform-login-form";
import { PlatformPasskeyLogin } from "@features/platform-auth/components/platform-passkey-login";
import { PLATFORM_AUTH_ERROR_MESSAGES } from "@features/platform-auth/constants/error-messages.constants";

jest.mock("@features/platform-auth/actions/platform-login.action", () => ({ loginPlatform: jest.fn() }));
jest.mock("@features/platform-auth/actions/platform-passkey.actions", () => ({ beginPlatformPasskey: jest.fn(), finishPlatformPasskey: jest.fn() }));
jest.mock("@features/institutional-auth/components/institutional-brand-identity", () => ({ InstitutionalBrandIdentity: () => null }));
jest.mock("@features/institutional-auth/utils/passkey-authentication.util", () => ({
  getPasskeyAssertion: jest.fn(async () => ({ id: "demo" })),
  isUserCancelled: () => false,
  toPublicKeyRequestOptions: () => ({}),
}));
jest.mock("@features/institutional-auth/utils/passkey-registration.util", () => ({
  createPasskeyCredential: jest.fn(async () => ({ id: "created" })),
  toPublicKeyCreationOptions: () => ({}),
}));

afterEach(() => jest.useRealTimers());

describe("PlatformLoginForm", () => {
  beforeEach(() => jest.mocked(loginPlatform).mockReset());

  it("does not send empty credentials to the server", async () => {
    render(<PlatformLoginForm />);
    fireEvent.submit(screen.getByLabelText("Correo electrónico").closest("form")!);
    expect(await screen.findByText(PLATFORM_AUTH_ERROR_MESSAGES.REQUIRED_EMAIL)).toBeInTheDocument();
    expect(loginPlatform).not.toHaveBeenCalled();
  });

  it("keeps the form and credentials after an edge 429, then allows a retry", async () => {
    jest.useFakeTimers();
    jest.mocked(loginPlatform).mockRejectedValue(new Error(RATE_LIMIT_ERROR_MESSAGE));
    render(<PlatformLoginForm />);
    const email = screen.getByLabelText("Correo electrónico");
    const password = screen.getByLabelText("Contraseña");
    fireEvent.change(email, { target: { value: "qa@example.test" } });
    fireEvent.change(password, { target: { value: "test-password" } });
    await act(async () => {
      fireEvent.submit(email.closest("form")!);
    });
    expect(screen.getByText(RATE_LIMIT_RETRY_MESSAGE)).toBeInTheDocument();
    expect(screen.getByText("¡Ups! Algo salió mal")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Iniciar sesión" })).toBeDisabled();
    expect(email).toHaveValue("qa@example.test");
    expect(password).toHaveValue("test-password");
    await act(async () => {
      fireEvent.submit(email.closest("form")!);
    });
    expect(loginPlatform).toHaveBeenCalledTimes(1);
    act(() => {
      jest.advanceTimersByTime(1000);
    });
    expect(screen.getByText(RATE_LIMIT_RETRY_MESSAGE)).toBeInTheDocument();
    act(() => {
      jest.advanceTimersByTime(29000);
    });
    expect(screen.getByRole("button", { name: "Iniciar sesión" })).toBeEnabled();
    expect(screen.queryByText(RATE_LIMIT_RETRY_MESSAGE)).not.toBeInTheDocument();
    expect(screen.queryByText("No pudimos cargar esta página")).not.toBeInTheDocument();
  });

  it("uses a form action instead of a default GET submission and advances to the real passkey step", async () => {
    jest.mocked(loginPlatform).mockResolvedValue({ challenge: { loginAttemptId: "11111111-1111-4111-8111-111111111111", setupRequired: true } });

    render(<PlatformLoginForm />);

    const email = screen.getByLabelText("Correo electrónico");
    const password = screen.getByLabelText("Contraseña");
    const form = email.closest("form")!;

    expect(form.getAttribute("action")).not.toBeNull();

    fireEvent.change(email, { target: { value: "qa@example.test" } });
    fireEvent.change(password, { target: { value: "Test-password123" } });
    fireEvent.submit(form);

    await waitFor(() => expect(loginPlatform).toHaveBeenCalledTimes(1));

    const data = jest.mocked(loginPlatform).mock.calls[0][1];

    expect(data.get("email")).toBe("qa@example.test");
    expect(data.get("password")).toBe("Test-password123");
    expect(await screen.findByText("Configurá tu llave de acceso")).toBeInTheDocument();
  });
});

describe("PlatformPasskeyLogin", () => {
  it.each(["begin", "finish"])("retains the key challenge and handles a 429 during %s", async (phase) => {
    jest.useFakeTimers();
    jest.mocked(beginPlatformPasskey).mockReset().mockResolvedValue({ ceremonyId: "ceremony", options: {} });
    jest.mocked(finishPlatformPasskey).mockReset();

    if (phase === "begin") {
      jest.mocked(beginPlatformPasskey).mockRejectedValue(new Error(RATE_LIMIT_ERROR_MESSAGE));
    } else {
      jest.mocked(finishPlatformPasskey).mockRejectedValue(new Error(RATE_LIMIT_ERROR_MESSAGE));
    }

    render(<PlatformPasskeyLogin challenge={{ loginAttemptId: "attempt", setupRequired: false }} />);
    const button = screen.getByRole("button", { name: "Usar llave de acceso" });
    await act(async () => {
      fireEvent.click(button);
    });
    expect(screen.getByText("Confirmá que sos vos")).toBeInTheDocument();
    expect(screen.getByText(RATE_LIMIT_RETRY_MESSAGE)).toBeInTheDocument();
    expect(button).toBeDisabled();
    act(() => {
      jest.advanceTimersByTime(30000);
    });
    expect(button).toBeEnabled();
    expect(screen.queryByText(RATE_LIMIT_RETRY_MESSAGE)).not.toBeInTheDocument();
  });

  it("supports device enrollment and recovery modes with friendly terminology", async () => {
    jest.mocked(beginPlatformPasskey).mockReset().mockResolvedValue({ ceremonyId: "enroll-ceremony", options: {} });
    jest.mocked(finishPlatformPasskey).mockReset().mockResolvedValue(undefined);

    const { container } = render(<PlatformPasskeyLogin challenge={{ loginAttemptId: "attempt", setupRequired: false }} next="/accounts" />);

    expect(container.textContent?.toLowerCase()).not.toContain("passkey");

    fireEvent.click(screen.getByRole("button", { name: "código de vinculación" }));
    expect(screen.getByText("Vinculá este dispositivo")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Código de vinculación"), { target: { value: "abcd-2345" } });
    fireEvent.change(screen.getByLabelText("Nombre de la llave"), { target: { value: "Mi teléfono" } });

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Vincular e ingresar" }));
    });

    expect(beginPlatformPasskey).toHaveBeenCalledWith("attempt", {
      mode: "enroll",
      code: "abcd-2345",
      label: "Mi teléfono",
    });
    expect(finishPlatformPasskey).toHaveBeenCalledWith("enroll-ceremony", { id: "created" }, "enroll", "/accounts");

    fireEvent.click(screen.getByRole("button", { name: "Usar llave de acceso" }));
    fireEvent.click(screen.getByRole("button", { name: "recuperá tu acceso" }));
    expect(screen.getByRole("heading", { name: "Recuperá tu acceso" })).toBeInTheDocument();
  });
});

import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { RATE_LIMIT_ERROR_MESSAGE, RATE_LIMIT_RETRY_MESSAGE } from "@common/constants/rate-limit.constants";

import { beginInstitutionalPasskeyLogin } from "@features/institutional-auth/actions/begin-passkey-login.action";
import { finishPasskeyLogin } from "@features/institutional-auth/actions/finish-passkey-login.action";
import { institutionalCredentialsLogin } from "@features/institutional-auth/actions/institutional-credentials-login.action";
import { InstitutionalBrandProvider } from "@features/institutional-auth/components/institutional-brand-context";
import { InstitutionalLoginForm } from "@features/institutional-auth/components/institutional-login-form";
import { INSTITUTIONAL_AUTH_ERROR_MESSAGES } from "@features/institutional-auth/constants/error-messages.constants";

const pushMock = jest.fn();

jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: pushMock }),
}));

jest.mock("@features/institutional-auth/actions/institutional-credentials-login.action", () => ({
  institutionalCredentialsLogin: jest.fn(),
}));
jest.mock("@features/institutional-auth/actions/begin-passkey-login.action", () => ({
  beginInstitutionalPasskeyLogin: jest.fn(),
}));
jest.mock("@features/institutional-auth/actions/finish-passkey-login.action", () => ({
  finishPasskeyLogin: jest.fn(),
}));
jest.mock("@features/institutional-auth/actions/consume-institutional-login-flashes.action", () => ({
  consumeInstitutionalLoginFlashes: jest.fn(),
}));

const credentialsMock = jest.mocked(institutionalCredentialsLogin);
const beginMock = jest.mocked(beginInstitutionalPasskeyLogin);
const finishMock = jest.mocked(finishPasskeyLogin);
const institution = {
  id: "22222222-2222-4222-8222-222222222222",
  name: "Conservatorio Boero",
  shortName: null,
  publicSubdomain: "cboero",
  logoUrl: `/api/v1/institutions/22222222-2222-4222-8222-222222222222/logo?v=opaque`,
};

function renderLogin(): void {
  render(
    <InstitutionalBrandProvider institution={institution}>
      <InstitutionalLoginForm />
    </InstitutionalBrandProvider>,
  );
}

describe("InstitutionalLoginForm", () => {
  afterEach(() => jest.useRealTimers());

  it.each(["password", "passkey"])("keeps %s edge rejections inside the login form", async (method) => {
    jest.useFakeTimers();

    if (method === "password") {
      credentialsMock.mockRejectedValue(new Error(RATE_LIMIT_ERROR_MESSAGE));
    } else {
      beginMock.mockRejectedValue(new Error(RATE_LIMIT_ERROR_MESSAGE));
    }

    renderLogin();
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: method === "password" ? "Iniciar sesión" : "Usar una llave de acceso" }));
    });
    expect(screen.getByText(RATE_LIMIT_RETRY_MESSAGE)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Iniciar sesión" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Usar una llave de acceso" })).toBeDisabled();
    fireEvent.change(screen.getByLabelText(/Documento/), { target: { value: "12345678" } });
    expect(screen.getByText(RATE_LIMIT_RETRY_MESSAGE)).toBeInTheDocument();
    act(() => {
      jest.advanceTimersByTime(30000);
    });
    expect(screen.getByRole("button", { name: "Iniciar sesión" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Usar una llave de acceso" })).toBeEnabled();
    expect(screen.queryByText(RATE_LIMIT_RETRY_MESSAGE)).not.toBeInTheDocument();
  });

  beforeEach(() => {
    credentialsMock.mockReset().mockResolvedValue({});
    beginMock.mockReset().mockResolvedValue({ error: "No se pudo usar la llave." });
    Object.defineProperty(window, "PublicKeyCredential", { value: function () {}, configurable: true });
    Object.defineProperty(navigator, "credentials", { value: { get: jest.fn(), create: jest.fn() }, configurable: true });
  });

  it("shows credentials and an explicit passkey option on the initial step", () => {
    renderLogin();

    expect(screen.queryByLabelText("Institución")).not.toBeInTheDocument();
    expect(screen.getByLabelText(/Documento/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Contraseña/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Iniciar sesión" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "¿Olvidaste tu contraseña?" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Usar una llave de acceso" })).toBeInTheDocument();
    expect(beginMock).not.toHaveBeenCalled();
  });

  it("shows the authentication error returned by the credentials action", async () => {
    const user = userEvent.setup();
    credentialsMock.mockResolvedValue({ error: "Documento o contraseña incorrectos." });
    renderLogin();

    await user.type(screen.getByLabelText(/Documento/), "99999999");
    await user.type(screen.getByLabelText(/Contraseña/), "wrong-password");
    await user.click(screen.getByRole("button", { name: "Iniciar sesión" }));

    expect(await screen.findByText("Documento o contraseña incorrectos.")).toBeInTheDocument();
  });

  it("submits the institution, document and password directly without an identification step", async () => {
    const user = userEvent.setup();
    renderLogin();

    await user.type(screen.getByLabelText(/Documento/), "12345678");
    await user.type(screen.getByLabelText(/Contraseña/), "secret-password");
    await user.click(screen.getByRole("button", { name: "Iniciar sesión" }));
    await screen.findByRole("button", { name: "Iniciar sesión" });

    expect(credentialsMock).toHaveBeenCalledTimes(1);
    const form = credentialsMock.mock.calls[0][1];
    expect(form.get("institutionId")).toBe(institution.id);
    expect(form.get("documentNumber")).toBe("12345678");
    expect(form.get("password")).toBe("secret-password");
    expect(beginMock).not.toHaveBeenCalled();
  });

  it("starts passkey login from the first click without replacing the form", async () => {
    const user = userEvent.setup();
    renderLogin();

    await user.type(screen.getByLabelText(/Documento/), "12345678");
    await user.type(screen.getByLabelText(/Contraseña/), "kept-password");
    await user.click(screen.getByRole("button", { name: "Usar una llave de acceso" }));

    expect(await screen.findByText("No se pudo usar la llave.")).toBeInTheDocument();
    expect(beginMock).toHaveBeenCalledTimes(1);
    expect(beginMock).toHaveBeenCalledWith({ institutionId: institution.id });
    expect(screen.getByLabelText(/Contraseña/)).toHaveValue("kept-password");
    expect(screen.getByLabelText(/Documento/)).toHaveValue("12345678");
    expect(screen.queryByRole("button", { name: "Continuar" })).not.toBeInTheDocument();
  });

  it("navigates after password login and keeps the form locked until unmount", async () => {
    const user = userEvent.setup();
    credentialsMock.mockResolvedValue({ redirectTo: "/" });
    renderLogin();

    await user.type(screen.getByLabelText(/Documento/), "12345678");
    await user.type(screen.getByLabelText(/Contraseña/), "secret-password");
    const submit = screen.getByRole("button", { name: "Iniciar sesión" });
    await user.click(submit);

    await waitFor(() => expect(pushMock).toHaveBeenCalledWith("/"));
    expect(screen.getByLabelText(/Documento/)).toBeDisabled();
    expect(submit).toBeDisabled();
    expect(screen.getByRole("button", { name: "Usar una llave de acceso" })).toBeDisabled();
  });

  it("drops the previous password error when changing the account document", async () => {
    const user = userEvent.setup();
    credentialsMock.mockResolvedValue({ error: "wrong password" });
    renderLogin();

    await user.type(screen.getByLabelText(/Documento/), "11111111");
    await user.type(screen.getByLabelText(/Contraseña/), "wrong");
    await user.click(screen.getByRole("button", { name: "Iniciar sesión" }));
    expect(await screen.findByText("wrong password")).toBeInTheDocument();

    await user.clear(screen.getByLabelText(/Documento/));
    await user.type(screen.getByLabelText(/Documento/), "22222222");

    expect(screen.queryByText("wrong password")).not.toBeInTheDocument();
    expect(screen.getByLabelText(/Contraseña/)).toBeInTheDocument();
  });

  it("allows password login after a failed passkey without re-entering credentials", async () => {
    const user = userEvent.setup();
    renderLogin();

    await user.type(screen.getByLabelText(/Documento/), "12345678");
    await user.type(screen.getByLabelText(/Contraseña/), "kept-password");
    await user.click(screen.getByRole("button", { name: "Usar una llave de acceso" }));
    await screen.findByText("No se pudo usar la llave.");
    await user.click(screen.getByRole("button", { name: "Iniciar sesión" }));

    expect(credentialsMock).toHaveBeenCalledTimes(1);
    expect(credentialsMock.mock.calls[0][1].get("password")).toBe("kept-password");
    expect(screen.getByLabelText(/Documento/)).toHaveValue("12345678");
  });

  describe("passkey ceremony lifecycle", () => {
    const validOptions = {
      challenge: "dGVzdC1jaGFsbGVuZ2U",
      rpId: "localhost",
      userVerification: "required",
      allowCredentials: [],
    };
    const fakeCredential = { toJSON: () => ({ id: "credential-id", type: "public-key" }) };
    const getMock = jest.fn();

    function deferred<T>() {
      let resolve!: (value: T) => void;
      let reject!: (reason?: unknown) => void;
      const promise = new Promise<T>((res, rej) => {
        resolve = res;
        reject = rej;
      });

      return { promise, resolve, reject };
    }

    async function prepareLogin(documentNumber = "12345678") {
      const user = userEvent.setup();
      beginMock.mockResolvedValue({
        ceremonyId: "ceremony-9",
        options: validOptions,
      });
      finishMock.mockResolvedValue({});
      Object.defineProperty(window, "PublicKeyCredential", {
        value: function () {},
        configurable: true,
      });
      Object.defineProperty(navigator, "credentials", {
        value: { create: jest.fn(), get: getMock },
        configurable: true,
      });

      const view = render(
        <InstitutionalBrandProvider institution={institution}>
          <InstitutionalLoginForm />
        </InstitutionalBrandProvider>,
      );

      if (documentNumber) {
        await user.type(screen.getByLabelText(/Documento/), documentNumber);
      }

      return view;
    }

    function passkeyButton(): HTMLElement {
      return screen.getByRole("button", { name: "Usar una llave de acceso" });
    }

    beforeEach(() => {
      finishMock.mockReset();
      getMock.mockReset();
    });

    it.each(["", "1", "12345678"])("uses discoverable login independently of document %j and password", async (documentNumber) => {
      await prepareLogin(documentNumber);
      fireEvent.change(screen.getByLabelText(/Contraseña/), { target: { value: "unrelated-password" } });
      beginMock.mockResolvedValueOnce({ ceremonyId: "discoverable", options: validOptions });
      getMock.mockResolvedValueOnce(fakeCredential);
      fireEvent.click(screen.getByLabelText("Recordarme"));
      fireEvent.click(passkeyButton());

      await waitFor(() =>
        expect(finishMock).toHaveBeenCalledWith({
          ceremonyId: "discoverable",
          credentialJson: JSON.stringify(fakeCredential.toJSON()),
          rememberMe: true,
        }),
      );
      expect(beginMock).toHaveBeenCalledWith({ institutionId: institution.id });
      expect(getMock.mock.calls[0][0].publicKey.allowCredentials).toEqual([]);
    });

    it("shows an inline error when the browser does not support passkeys", async () => {
      await prepareLogin();
      Object.defineProperty(window, "PublicKeyCredential", { value: undefined, configurable: true });
      fireEvent.click(passkeyButton());

      expect(await screen.findByText(INSTITUTIONAL_AUTH_ERROR_MESSAGES.PASSKEY_UNSUPPORTED)).toBeInTheDocument();
      expect(beginMock).not.toHaveBeenCalled();
      expect(screen.getByLabelText(/Contraseña/)).toBeInTheDocument();
    });

    it("keeps field validation on the same form and allows correction", async () => {
      await prepareLogin();
      beginMock.mockResolvedValueOnce({ fieldErrors: { institutionId: "Seleccioná una institución." } });
      fireEvent.click(passkeyButton());

      expect(await screen.findByText("Seleccioná una institución.")).toBeInTheDocument();
      expect(getMock).not.toHaveBeenCalled();
      fireEvent.change(screen.getByLabelText(/Documento/), { target: { value: "87654321" } });
      expect(screen.queryByText("Seleccioná una institución.")).not.toBeInTheDocument();
      expect(passkeyButton()).toBeEnabled();
    });

    it("ignores a second click while a ceremony is in flight", async () => {
      await prepareLogin();
      getMock.mockReturnValue(new Promise(() => {}));
      const button = passkeyButton();

      fireEvent.click(button);
      fireEvent.click(button);

      await waitFor(() => {
        expect(beginMock).toHaveBeenCalledTimes(1);
        expect(beginMock).toHaveBeenCalledWith({
          institutionId: institution.id,
        });
        expect(getMock).toHaveBeenCalledTimes(1);
        expect(screen.getByLabelText(/Contraseña/)).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Continuar" })).not.toBeInTheDocument();
      });
    });

    it.each([
      ["NotAllowedError", new DOMException("cancelled", "NotAllowedError")],
      ["AbortError", new DOMException("aborted", "AbortError")],
    ])("stays silent on %s without leaving a spinner", async (_, error) => {
      await prepareLogin();
      getMock.mockRejectedValueOnce(error);

      fireEvent.click(passkeyButton());

      await waitFor(() => expect(getMock).toHaveBeenCalledTimes(1));
      await waitFor(() => expect(passkeyButton()).toHaveAttribute("aria-busy", "false"));
      expect(screen.queryByText("¡Ups! Algo salió mal")).not.toBeInTheDocument();
      expect(passkeyButton()).toBeEnabled();
    });

    it("restores password login after cancelling in the browser without an app cancel button", async () => {
      await prepareLogin();
      const assertion = deferred<unknown>();
      getMock.mockReturnValueOnce(assertion.promise);
      fireEvent.click(passkeyButton());
      await waitFor(() => expect(getMock).toHaveBeenCalled());

      expect(screen.queryByRole("button", { name: "Cancelar" })).not.toBeInTheDocument();
      expect(screen.getByLabelText(/Contraseña/)).toBeDisabled();

      await act(async () => {
        assertion.reject(new DOMException("cancelled", "NotAllowedError"));
      });

      expect(screen.getByLabelText(/Contraseña/)).toBeEnabled();
      expect(screen.getByRole("button", { name: "Iniciar sesión" })).toBeEnabled();
      expect(passkeyButton()).toBeEnabled();
      expect(screen.queryByText("¡Ups! Algo salió mal")).not.toBeInTheDocument();
    });

    it("does not cancel or filter the ceremony when the document is edited", async () => {
      await prepareLogin();
      getMock.mockReturnValue(new Promise(() => {}));
      fireEvent.click(passkeyButton());
      await waitFor(() => expect(getMock).toHaveBeenCalled());
      const signal = getMock.mock.calls[0][0].signal as AbortSignal;

      fireEvent.change(screen.getByLabelText(/Documento/), { target: { value: "87654321" } });

      expect(signal.aborted).toBe(false);
      expect(beginMock).toHaveBeenCalledTimes(1);
      expect(beginMock).toHaveBeenCalledWith({ institutionId: institution.id });
    });

    it("aborts the pending ceremony on unmount", async () => {
      const boundScreen = await prepareLogin();
      getMock.mockReturnValue(new Promise(() => {}));
      fireEvent.click(passkeyButton());
      await waitFor(() => expect(getMock).toHaveBeenCalled());

      const signal = getMock.mock.calls[0][0].signal as AbortSignal | undefined;
      expect(signal?.aborted).toBe(false);

      boundScreen.unmount();

      expect(signal?.aborted).toBe(true);
    });

    it("shows no error flash on a successful ceremony", async () => {
      await prepareLogin();
      getMock.mockResolvedValue(fakeCredential);
      finishMock.mockResolvedValue({});

      fireEvent.click(passkeyButton());

      await waitFor(() => expect(finishMock).toHaveBeenCalled());
      expect(screen.queryByText("¡Ups! Algo salió mal")).not.toBeInTheDocument();
    });

    it("keeps the controls locked while navigating after passkey login", async () => {
      await prepareLogin();
      getMock.mockResolvedValue(fakeCredential);
      finishMock.mockResolvedValueOnce({ redirectTo: "/" });

      fireEvent.click(passkeyButton());

      await waitFor(() => expect(finishMock).toHaveBeenCalled());
      await waitFor(() => expect(passkeyButton()).toHaveAttribute("aria-busy", "true"));
      expect(pushMock).toHaveBeenCalledWith("/");
      expect(screen.queryByText("¡Ups! Algo salió mal")).not.toBeInTheDocument();
      expect(screen.queryByText(INSTITUTIONAL_AUTH_ERROR_MESSAGES.PASSKEY_FAILED)).not.toBeInTheDocument();
    });
  });
});

import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useTheme } from "next-themes";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { toast } from "sonner";

import { PwaInstallCard, PwaInstallProvider } from "@common/components/pwa-install";
import { PwaRuntime } from "@common/components/pwa-runtime";
import { SidebarProvider } from "@common/components/ui/sidebar";
import { TooltipProvider } from "@common/components/ui/tooltip";
import type { PwaInstallPromptEvent } from "@common/types/pwa-install-prompt-event.types";

jest.mock("sonner", () => ({ toast: { error: jest.fn() } }));
jest.mock("next-themes", () => ({ useTheme: jest.fn() }));

describe("PwaInstall", () => {
  const originalMatchMedia = Object.getOwnPropertyDescriptor(window, "matchMedia");
  let listeners: jest.SpyInstance;
  let browserMode: MediaQueryList;

  beforeEach(() => {
    listeners = jest.spyOn(window, "addEventListener");
    browserMode = Object.assign(new EventTarget(), {
      matches: true,
      media: "(display-mode: browser)",
      onchange: null,
      addListener: jest.fn(),
      removeListener: jest.fn(),
    });

    Object.defineProperty(window, "matchMedia", { configurable: true, value: () => browserMode });
  });

  afterEach(() => {
    listeners.mockRestore();
  });

  afterAll(() => {
    if (originalMatchMedia) {
      Object.defineProperty(window, "matchMedia", originalMatchMedia);
    } else {
      Reflect.deleteProperty(window, "matchMedia");
    }
  });

  function renderInstallation() {
    return render(
      <TooltipProvider>
        <SidebarProvider>
          <PwaInstallProvider>
            <PwaInstallCard />
          </PwaInstallProvider>
        </SidebarProvider>
      </TooltipProvider>,
    );
  }

  function offerInstallation(prompt = jest.fn().mockResolvedValue(undefined), isTrusted = true): PwaInstallPromptEvent {
    const listener = listeners.mock.calls.find(([name]) => name === "beforeinstallprompt")?.[1];
    expect(typeof listener).toBe("function");
    const event = { prompt, isTrusted, preventDefault: jest.fn() } as unknown as PwaInstallPromptEvent;

    act(() => (listener as EventListener)(event));

    return event;
  }

  it("stays hidden without a trusted browser prompt and inside an installed app", () => {
    renderInstallation();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(offerInstallation(undefined, false).preventDefault).not.toHaveBeenCalled();
    Object.defineProperty(browserMode, "matches", { value: false });
    expect(offerInstallation().preventDefault).not.toHaveBeenCalled();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("disables a pending single-use prompt and preserves a newer offer", async () => {
    renderInstallation();
    let finish!: () => void;
    const prompt = jest.fn(
      () =>
        new Promise<void>((resolve) => {
          finish = resolve;
        }),
    );
    const first = offerInstallation(prompt);
    expect(first.preventDefault).toHaveBeenCalledTimes(1);
    const button = screen.getByRole("button", { name: "Instalar aplicación" });

    fireEvent.click(button);
    fireEvent.click(button);
    expect(prompt).toHaveBeenCalledTimes(1);
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
    const next = offerInstallation();
    await act(async () => finish());
    expect(button).toBeEnabled();

    fireEvent.click(button);
    await waitFor(() => expect(screen.queryByRole("button")).not.toBeInTheDocument());
    expect(next.prompt).toHaveBeenCalledTimes(1);
  });

  it("reports a native prompt error without reusing the consumed event", async () => {
    renderInstallation();
    offerInstallation(jest.fn().mockRejectedValue(new Error("unavailable")));

    fireEvent.click(screen.getByRole("button", { name: "Instalar aplicación" }));

    await waitFor(() => expect(screen.queryByRole("button")).not.toBeInTheDocument());
    expect(toast.error).toHaveBeenCalledWith("No se pudo abrir la instalación. Intentá de nuevo más tarde.");
  });

  it.each(["appinstalled", "display-mode"])("clears the offer after %s", (event) => {
    renderInstallation();
    offerInstallation();
    expect(screen.getByRole("button", { name: "Instalar aplicación" })).toBeEnabled();

    act(() => {
      if (event === "appinstalled") {
        window.dispatchEvent(new Event("appinstalled"));
      } else {
        browserMode.dispatchEvent(new Event("change"));
      }
    });

    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});

describe("PwaRuntime", () => {
  const originalOnline = Object.getOwnPropertyDescriptor(window.navigator, "onLine");
  const originalWorker = Object.getOwnPropertyDescriptor(window.navigator, "serviceWorker");
  const originalNodeEnvironment = process.env.NODE_ENV;
  const register = jest.fn();

  function setConnection(online: boolean): void {
    Object.defineProperty(window.navigator, "onLine", { configurable: true, value: online });
    act(() => window.dispatchEvent(new Event(online ? "online" : "offline")));
  }

  beforeEach(() => {
    jest.mocked(useTheme).mockReturnValue({ themes: ["light", "dark", "system"], setTheme: jest.fn() });
    register.mockReset().mockResolvedValue({});
    Object.defineProperty(window.navigator, "serviceWorker", { configurable: true, value: { register } });
    setConnection(true);
    jest.replaceProperty(process.env, "NODE_ENV", "production");
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  afterAll(() => {
    for (const [object, key, descriptor] of [
      [window.navigator, "onLine", originalOnline],
      [window.navigator, "serviceWorker", originalWorker],
    ] as const) {
      if (descriptor) {
        Object.defineProperty(object, key, descriptor);
      } else {
        Reflect.deleteProperty(object, key);
      }
    }

    expect(process.env.NODE_ENV).toBe(originalNodeEnvironment);
  });

  it("registers only the root worker, without installation buttons or prompts", async () => {
    render(<PwaRuntime />);
    await waitFor(() => expect(register).toHaveBeenCalledWith("/sw.js", { scope: "/", updateViaCache: "none" }));
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it.each(["development", "test"] as const)("does not install a worker in %s", (environment) => {
    jest.replaceProperty(process.env, "NODE_ENV", environment);
    render(<PwaRuntime />);
    expect(register).not.toHaveBeenCalled();
  });

  it("does not register when the API is absent, including in insecure contexts", () => {
    Reflect.deleteProperty(window.navigator, "serviceWorker");
    render(<PwaRuntime />);
    expect(register).not.toHaveBeenCalled();
  });

  it("keeps the web app usable when registration fails", async () => {
    const warn = jest.spyOn(console, "warn").mockImplementation(() => {});
    register.mockRejectedValueOnce(new Error("registration unavailable"));
    render(<PwaRuntime />);
    await waitFor(() => expect(warn).toHaveBeenCalledTimes(1));
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("shows a polite offline hint without unmounting, disabling or resubmitting an open form", () => {
    const submit = jest.fn((event) => event.preventDefault());
    render(
      <>
        <PwaRuntime />
        <form onSubmit={submit}>
          <label>
            Nombre
            <input name="name" />
          </label>
          <button>Guardar</button>
        </form>
      </>,
    );
    const input = screen.getByRole("textbox", { name: "Nombre" });
    fireEvent.change(input, { target: { value: "Borrador local" } });
    setConnection(false);
    expect(screen.getByRole("status")).toHaveTextContent("Necesitás conexión para usar Bemol");
    expect(screen.getByRole("status")).toHaveAttribute("aria-live", "polite");
    expect(input).toHaveValue("Borrador local");
    expect(input).not.toBeDisabled();
    setConnection(true);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(screen.getByRole("textbox")).toBe(input);
    expect(input).toHaveValue("Borrador local");
    expect(submit).not.toHaveBeenCalled();
  });

  it("shows the hint when the app is already offline at mount", () => {
    setConnection(false);
    render(<PwaRuntime />);
    expect(screen.getByRole("status")).toBeVisible();
  });

  it.each(["light", "dark"])("hydrates stable icons when the client resolves the %s theme", async (resolvedTheme) => {
    const error = jest.spyOn(console, "error").mockImplementation(() => {});
    const recoverableError = jest.fn();
    const container = document.createElement("div");
    container.innerHTML = renderToString(<PwaRuntime />);
    const serverIcons = Array.from(container.querySelectorAll("img"));
    jest.mocked(useTheme).mockReturnValue({ themes: ["light", "dark", "system"], setTheme: jest.fn(), resolvedTheme });

    const root = await act(() => hydrateRoot(container, <PwaRuntime />, { onRecoverableError: recoverableError }));

    try {
      const icons = container.querySelectorAll("img");
      expect(icons).toHaveLength(2);
      expect(icons[0]).toBe(serverIcons[0]);
      expect(icons[0]).toHaveAttribute("src", "/brand/favicon.svg");
      expect(icons[0]).toHaveClass("dark:hidden");
      expect(icons[1]).toBe(serverIcons[1]);
      expect(icons[1]).toHaveAttribute("src", "/brand/favicon-dark.svg");
      expect(icons[1]).toHaveClass("hidden", "dark:block");
      expect(error).not.toHaveBeenCalled();
      expect(recoverableError).not.toHaveBeenCalled();
    } finally {
      await act(() => root.unmount());
    }
  });
});

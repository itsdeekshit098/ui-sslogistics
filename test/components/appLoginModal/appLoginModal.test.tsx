// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import { renderWithStore } from "../../support/renderWithStore";
import { AppLoginModal } from "@/components/appLoginModal";

const RAVI = { id: 7, name: "Ravi Kumar", is_active: true };
const LOGIN = { email: "ravi@example.test", last_sign_in_at: null, first_password: true, blocked: false };

const reply = (data: object, status = 200) => new Response(JSON.stringify(data), { status });
const ok = (data: object) => reply({ success: true, data });

function open(answer: (method: string, body: unknown) => Response, driver = RAVI) {
  const fetchMock = vi.fn(async (_url: string, init?: RequestInit) =>
    answer(init?.method ?? "GET", init?.body ? JSON.parse(String(init.body)) : undefined),
  );
  vi.stubGlobal("fetch", fetchMock);
  const onChanged = vi.fn();
  const onClose = vi.fn();
  renderWithStore(<AppLoginModal driver={driver} onClose={onClose} onChanged={onChanged} />);
  return { fetchMock, onChanged, onClose };
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("AppLoginModal", () => {
  it("makes a login and shows its password", async () => {
    const { fetchMock, onChanged, onClose } = open((method) => ok(method === "POST" ? { login: LOGIN, password: "Kfm7-xq2p-9wtr" } : { login: null }));
    fireEvent.click(await screen.findByTestId("app-login-create"));
    expect(screen.getByText("Enter their email")).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(1);

    fireEvent.change(screen.getByLabelText(/Email/), { target: { value: "ravi@example.test" } });
    fireEvent.click(screen.getByTestId("app-login-create"));
    expect(await screen.findByTestId("app-login-password")).toHaveTextContent("Kfm7-xq2p-9wtr");
    expect(screen.getByText(/shown only once/)).toBeInTheDocument();
    expect(onChanged).toHaveBeenCalledTimes(1);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.click(screen.getByTestId("app-login-done"));
    expect(onClose).toHaveBeenCalled();
  });

  it("asks before linking a login that already exists, and forgets when the email changes", async () => {
    const sent: unknown[] = [];
    open((method, body) => {
      if (method === "GET") return ok({ login: null });
      sent.push(body);
      return (body as { link_existing?: boolean }).link_existing
        ? ok({ login: LOGIN })
        : reply({ success: false, error: "exists", code: "LOGIN_EXISTS" }, 409);
    });
    fireEvent.change(await screen.findByLabelText(/Email/), { target: { value: "ravi@example.test" } });
    fireEvent.click(screen.getByTestId("app-login-create"));
    await waitFor(() => expect(screen.getByTestId("app-login-create")).toHaveTextContent("Link this login"));
    fireEvent.change(screen.getByLabelText(/Email/), { target: { value: "ravi@example.tes" } });
    expect(screen.getByTestId("app-login-create")).toHaveTextContent("Create login");
    fireEvent.change(screen.getByLabelText(/Email/), { target: { value: "ravi@example.test" } });
    fireEvent.click(screen.getByTestId("app-login-create"));
    await waitFor(() => expect(screen.getByTestId("app-login-create")).toHaveTextContent("Link this login"));
    fireEvent.click(screen.getByTestId("app-login-create"));
    expect(await screen.findByTestId("app-login-email")).toHaveTextContent("ravi@example.test");
    expect(sent.at(-1)).toEqual({ email: "ravi@example.test", link_existing: true });
  });

  it("asks before removing, and shows a refusal", async () => {
    const { fetchMock } = open((method) => (method === "DELETE" ? reply({ success: false, error: "Try later" }, 500) : ok({ login: LOGIN })));
    fireEvent.click(await screen.findByTestId("app-login-remove"));
    expect(fetchMock).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByTestId("app-login-confirm"));
    expect(await screen.findByText("Try later")).toBeInTheDocument();
  });

  it("offers nothing for a driver who is not active", async () => {
    open(() => ok({ login: null }), { ...RAVI, is_active: false });
    expect(await screen.findByText(/marked not active/)).toBeInTheDocument();
    expect(screen.queryByTestId("app-login-create")).toBeNull();
  });
});

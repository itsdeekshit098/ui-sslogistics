// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, waitFor, act, cleanup } from "@testing-library/react";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { SESSION_ENDED_EVENT } from "@/lib/callApi";

function Consumer() {
  const { user, userRole, loading, unreachable, refreshSession } = useAuth();
  return (
    <div>
      <span data-testid="loading">{String(loading)}</span>
      <span data-testid="role">{userRole ?? "none"}</span>
      <span data-testid="unreachable">{String(unreachable)}</span>
      <button onClick={refreshSession}>again</button>
      <span data-testid="email">{user?.email ?? "none"}</span>
    </div>
  );
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("AuthProvider", () => {
  it("signs out at once when an API call finds the session ended", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ success: true, data: { id: "1", email: "a@b.com", role: "admin", displayName: "A" } }),
      }),
    );
    render(
      <AuthProvider>
        <Consumer />
      </AuthProvider>,
    );
    await waitFor(() => expect(screen.getByTestId("role").textContent).toBe("admin"));

    act(() => {
      window.dispatchEvent(new Event(SESSION_ENDED_EVENT));
    });
    expect(screen.getByTestId("role").textContent).toBe("none");
    expect(screen.getByTestId("email").textContent).toBe("none");
  });

  it("fetches the session on mount and exposes the user/role", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          success: true,
          data: { id: "1", email: "a@b.com", role: "admin", displayName: "A" },
        }),
      }),
    );

    render(
      <AuthProvider>
        <Consumer />
      </AuthProvider>,
    );

    await waitFor(() => expect(screen.getByTestId("loading").textContent).toBe("false"));
    expect(screen.getByTestId("role").textContent).toBe("admin");
    expect(screen.getByTestId("email").textContent).toBe("a@b.com");
  });

  it("asks again, then says the server was not reached, when a page opens and nothing answers", async () => {
    vi.useFakeTimers();
    const fetchMock = vi.fn().mockRejectedValue(new Error("down"));
    vi.stubGlobal("fetch", fetchMock);
    render(
      <AuthProvider>
        <Consumer />
      </AuthProvider>,
    );

    await act(async () => { await vi.advanceTimersByTimeAsync(500); });
    expect(screen.getByTestId("loading").textContent).toBe("true");
    await act(async () => { await vi.advanceTimersByTimeAsync(5000); });
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(screen.getByTestId("loading").textContent).toBe("false");
    expect(screen.getByTestId("role").textContent).toBe("none");
    expect(screen.getByTestId("unreachable").textContent).toBe("true");

    // The next answer, whatever it is, settles it.
    fetchMock.mockResolvedValue({ ok: false, status: 401, json: async () => ({ success: false, code: "SESSION_INVALID" }) });
    await act(async () => { screen.getByText("again").click(); await vi.advanceTimersByTimeAsync(10); });
    expect(screen.getByTestId("unreachable").textContent).toBe("false");
    vi.useRealTimers();
  });

  it("clears user/role at once when the server says not signed in", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false, status: 401, json: async () => ({ success: false, code: "SESSION_INVALID" }),
    });
    vi.stubGlobal("fetch", fetchMock);
    render(
      <AuthProvider>
        <Consumer />
      </AuthProvider>,
    );

    await waitFor(() => expect(screen.getByTestId("loading").textContent).toBe("false"));
    expect(screen.getByTestId("role").textContent).toBe("none");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it.each([
    ["the network drops", () => Promise.reject(new Error("offline")), "admin"],
    ["the server errors", () => Promise.resolve({ ok: false, status: 500, json: async () => ({ success: false }) }), "admin"],
    ["the sign-in check is unavailable", () => Promise.resolve({ ok: false, status: 503, json: async () => ({ success: false, code: "AUTH_UNAVAILABLE" }) }), "admin"],
    ["the session has really ended", () => Promise.resolve({ ok: false, status: 401, json: async () => ({ success: false, code: "SESSION_INVALID" }) }), "none"],
  ])("on returning to the tab when %s", async (_name, answer, role) => {
    vi.useFakeTimers();
    const fetchMock = vi.fn().mockResolvedValueOnce({
      ok: true, status: 200,
      json: async () => ({ success: true, data: { id: "1", email: "a@b.com", role: "admin", displayName: "A" } }),
    });
    vi.stubGlobal("fetch", fetchMock);
    render(
      <AuthProvider>
        <Consumer />
      </AuthProvider>,
    );
    await act(async () => { await vi.advanceTimersByTimeAsync(16_000); });
    expect(screen.getByTestId("role").textContent).toBe("admin");

    fetchMock.mockImplementation(answer);
    Object.defineProperty(document, "visibilityState", { value: "visible", configurable: true });
    await act(async () => {
      document.dispatchEvent(new Event("visibilitychange"));
      await vi.advanceTimersByTimeAsync(10);
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(screen.getByTestId("role").textContent).toBe(role);
    vi.useRealTimers();
  });

  it("re-fetches on visibilitychange when stale enough", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        success: true,
        data: { id: "1", email: "a@b.com", role: "admin", displayName: "A" },
      }),
    });
    vi.stubGlobal("fetch", fetchMock);
    vi.useFakeTimers();

    render(
      <AuthProvider>
        <Consumer />
      </AuthProvider>,
    );

    await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));

    vi.advanceTimersByTime(16_000);
    Object.defineProperty(document, "visibilityState", {
      value: "visible",
      configurable: true,
    });

    await act(async () => {
      document.dispatchEvent(new Event("visibilitychange"));
    });

    expect(fetchMock.mock.calls.length).toBeGreaterThanOrEqual(2);
    vi.useRealTimers();
  });

  it("does not re-fetch on visibilitychange within the stale threshold", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ success: true, data: { id: "1", email: null, role: "staff", displayName: null } }),
    });
    vi.stubGlobal("fetch", fetchMock);

    render(
      <AuthProvider>
        <Consumer />
      </AuthProvider>,
    );

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));

    Object.defineProperty(document, "visibilityState", {
      value: "visible",
      configurable: true,
    });
    await act(async () => {
      document.dispatchEvent(new Event("visibilitychange"));
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("useAuth outside a provider returns the default context", () => {
    render(<Consumer />);
    expect(screen.getByTestId("role").textContent).toBe("none");
  });
});

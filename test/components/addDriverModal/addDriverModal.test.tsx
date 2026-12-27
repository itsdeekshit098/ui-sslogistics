// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from "vitest";
import { screen, fireEvent, waitFor } from "@testing-library/react";
import { renderWithStore } from "../../support/renderWithStore";
import AddDriverModal from "@/components/addDriverModal/addDriverModal";

describe("AddDriverModal", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("shows the similar-name warning returned by the server after Save", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      json: async () => ({
        success: false,
        error: "A similar driver already exists",
        code: "SIMILAR_DRIVER_EXISTS",
        similar: [
          { id: 1, name: "Ravi Kumar", place: "Chennai", phone: "9876543210", is_active: true },
        ],
      }),
    });
    vi.stubGlobal("fetch", fetchMock);

    renderWithStore(
      <AddDriverModal isOpen={true} onClose={() => {}} onSuccess={() => {}} />,
    );

    fireEvent.change(screen.getByLabelText(/name/i), {
      target: { value: "Ravi Kumar" },
    });
    fireEvent.click(screen.getByRole("button", { name: /save driver/i }));

    expect(
      await screen.findByRole("heading", { name: "Is this the same person?" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Ravi Kumar")).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/drivers",
      expect.objectContaining({ method: "POST" }),
    );

    await waitFor(() =>
      expect(screen.getByRole("button", { name: "No, add a new driver" })).toBeInTheDocument(),
    );
  });
});

// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";

const mobile = vi.hoisted(() => ({ value: true }));
vi.mock("@ui/hooks/useIsMobile", () => ({ useIsMobile: () => mobile.value }));
vi.mock("@/hooks/useLoadData", () => ({
  useLoadData: () => ({ data: { data: [] }, loading: false, error: null, reload: vi.fn(), updateData: vi.fn() }),
}));

import { AttachmentsPanel } from "@/components/attachmentsPanel";

afterEach(cleanup);

const panel = () => <AttachmentsPanel ownerType="loan" ownerId={1} canManage accept="application/pdf" layout="list" />;

describe("AttachmentsPanel uploads", () => {
  it("offers camera or file on a phone, in place of the Upload button and empty box", () => {
    mobile.value = true;
    render(panel());
    expect(screen.getByLabelText("Take a photo")).toHaveAttribute("capture", "environment");
    expect(screen.getByLabelText("Choose files")).toHaveAttribute("accept", "application/pdf");
    expect(screen.queryByText("Nothing uploaded yet")).toBeNull();
  });

  it("keeps the Upload button and empty state on desktop", () => {
    mobile.value = false;
    render(panel());
    expect(screen.getByRole("button", { name: /upload/i })).toBeInTheDocument();
    expect(screen.getByText("Nothing uploaded yet")).toBeInTheDocument();
  });
});

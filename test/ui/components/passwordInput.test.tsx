// @vitest-environment jsdom
import { describe, it, expect, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { PasswordInput } from "@ui/components/passwordInput";

afterEach(cleanup);

describe("PasswordInput", () => {
  it("hides what is typed until asked to show it", () => {
    render(<PasswordInput aria-label="Password" />);
    expect(screen.getByLabelText("Password")).toHaveAttribute("type", "password");
    fireEvent.click(screen.getByRole("button", { name: "Show password" }));
    expect(screen.getByLabelText("Password")).toHaveAttribute("type", "text");
    expect(screen.getByRole("button", { name: "Hide password" })).toBeInTheDocument();
  });

  it("disables the button with the field and takes a custom icon", () => {
    render(<PasswordInput aria-label="Password" disabled renderToggleIcon={(shown) => <span>{shown ? "on" : "off"}</span>} />);
    expect(screen.getByRole("button", { name: "Show password" })).toBeDisabled();
    expect(screen.getByText("off")).toBeInTheDocument();
  });
});

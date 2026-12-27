// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { TwoLine } from "@ui/components/twoLine";

// jsdom does not read rules inside a cascade layer, so compare the style each line was given.
const look = (text: string) => screen.getByText(text).className;

describe("TwoLine", () => {
  it("keeps a phone number on one line, and lets words wrap", () => {
    render(
      <>
        <TwoLine top="Anitha Rao" sub="9848012345" />
        <TwoLine top="12 Dec" sub="Ended 10 days ago" />
        <TwoLine top="13 Dec" sub="Ask at the gate" />
      </>,
    );
    expect(look("9848012345")).not.toBe(look("Ended 10 days ago"));
    expect(look("Ask at the gate")).toBe(look("Ended 10 days ago"));
  });
});

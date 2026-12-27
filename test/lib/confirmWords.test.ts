import { describe, expect, it } from "vitest";
import { deleteWords, ledgerNote } from "@/lib/confirmWords";

describe("deleteWords", () => {
  it("asks about the record by what it is, and names the button after it", () => {
    expect(deleteWords("part", { name: "Clutch plate", lines: ["TS 09 UB 4521"], text: "The part is removed." })).toEqual({
      title: "Delete this part?",
      name: "Clutch plate",
      lines: ["TS 09 UB 4521"],
      text: "The part is removed. You can’t undo this.",
      confirmText: "Delete part",
    });
  });
});

describe("ledgerNote", () => {
  it("drops the server's reversal words and keeps a reason or an ordinary note", () => {
    expect(ledgerNote("Reversal of #12")).toBeNull();
    expect(ledgerNote("Reversal of #12: wrong amount")).toBe("wrong amount");
    expect(ledgerNote("Paid at the branch")).toBe("Paid at the branch");
    expect(ledgerNote(null)).toBeNull();
  });
});

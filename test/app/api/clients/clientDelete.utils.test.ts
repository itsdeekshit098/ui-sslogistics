import { describe, expect, it } from "vitest";
import { deleteBlock } from "@/app/api/clients/clientDelete.utils";

describe("deleteBlock", () => {
  it.each([
    [{ entries: 0, contacts: 0, vehicles: 0 }, null],
    [{ entries: 2, contacts: 1, vehicles: 0 }, "Not possible: there are bills or payments"],
    [{ entries: 0, contacts: 1, vehicles: 0 }, "Not possible until you remove the 1 contact"],
    [{ entries: 0, contacts: 2, vehicles: 1 }, "Not possible until you remove the 2 contacts and 1 vehicle"],
  ])("%j", (counts, words) => expect(deleteBlock(counts)).toBe(words));
});

import { describe, expect, it } from "vitest";
import { agoWords, clientSub, countWords, listWords, namesUnder, owedSub } from "@/components/clientsPage/clientsDesktop.utils";
import { usageWords } from "@/components/entitiesPage/entitiesPage.utils";
import { accountName, accountSub, accountUseWords } from "@/components/bankAccountsPage/bankAccountsDesktop.utils";
import { owedAfter } from "@/components/clientDetailPage/ledgerEntryForm.utils";

describe("client list words", () => {
  it("counts and joins", () => {
    expect([countWords(0, "loan"), countWords(1, "loan"), countWords(3, "loan")]).toEqual([null, "a loan", "3 loans"]);
    expect([listWords([]), listWords(["a"]), listWords(["a", "b"]), listWords(["a", "b", "c"])]).toEqual(["", "a", "a and b", "a, b and c"]);
  });

  it("names two under a figure, then how many more", () => {
    expect(namesUnder([], "Nobody")).toBe("Nobody");
    expect(namesUnder(["A", "B"], "")).toBe("A and B");
    expect(namesUnder(["A", "B", "C", "D"], "")).toBe("A, B and 2 more");
  });

  it("says how many owe, and what is held as advance", () => {
    const summary = { totalClients: 6, activeClients: 6, totalOutstanding: 1, totalAdvance: 0, clientsWithDues: 5 };
    expect(owedSub(summary, String)).toBe("5 of 6 clients");
    expect(owedSub({ ...summary, totalAdvance: 500 }, String)).toBe("5 of 6 clients · 500 held as advance");
  });

  it("says how long ago, across a month end", () => {
    expect(agoWords("2026-12-24", "2026-12-24")).toBe("today");
    expect(agoWords("2026-12-23", "2026-12-24")).toBe("yesterday");
    expect(agoWords("2026-10-12", "2026-12-24")).toBe("73 days ago");
  });

  it("puts the place first under a name, or nothing", () => {
    expect(clientSub({ location: " Medchal ", deployment_mix: { BUS: 3 } })).toBe("Medchal · 3 × Bus");
    expect(clientSub({ location: null, deployment_mix: {} })).toBe("");
  });
});

describe("what stops a delete", () => {
  it("lists what uses a firm", () => {
    const none = { vehicles: 0, loans: 0, fundings: 0, firms: 0, clients: 0, bankAccounts: 0 };
    expect(usageWords(none)).toBe("");
    expect(usageWords({ ...none, vehicles: 2, loans: 3, bankAccounts: 1 })).toBe("2 vehicles, 3 loans and a bank account");
    expect(usageWords({ ...none, firms: 1 })).toBe("a firm that belongs to them");
  });

  it("says which EMIs and clients use an account", () => {
    expect(accountUseWords(0, 0)).toBe("");
    expect(accountUseWords(3, 0)).toBe("The EMIs of 3 loans are taken from this account. Change them to another account first.");
    expect(accountUseWords(0, 1)).toBe("1 client pays into it. Change them to another account first.");
  });

  it("names an account by its bank and last four digits", () => {
    const account = { bank_name: "HDFC Bank", account_number: "50100123456532", account_type: "CURRENT" as const, nickname: " ", ifsc: "HDFC0001234", branch: null };
    expect(accountName(account)).toBe("HDFC Bank ••6532");
    expect(accountSub(account)).toBe("Current · HDFC0001234");
  });
});

describe("what a client owes after an entry", () => {
  it("counts money paid ahead as less than nothing owed", () => {
    const bill = owedAfter(100, 50);
    expect([bill.now.amount, bill.now.label("now"), bill.after.amount, bill.after.label("after this"), bill.advance]).toEqual([100, "They owe you now", 150, "They owe after this", 0]);
    const tooMuch = owedAfter(100, -130);
    expect([tooMuch.after.amount, tooMuch.after.label("after this"), tooMuch.advance]).toEqual([30, "Their advance after this", 30]);
    // Money they already paid ahead is used up first.
    expect(owedAfter(-50, 20).after.amount).toBe(30);
  });
});

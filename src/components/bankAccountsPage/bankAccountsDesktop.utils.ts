import type { BankAccount } from "./bankAccountsPage.types";

const TYPES: Record<string, string> = { SAVINGS: "Savings", CURRENT: "Current", OD: "Overdraft", CC: "Cash credit" };

/** "HDFC Bank ••6532". */
export function accountName(account: Pick<BankAccount, "bank_name" | "account_number">): string {
  return `${account.bank_name} ••${account.account_number.slice(-4)}`;
}

/** "Salary account · Current · HDFC0001234 · Kukatpally". */
export function accountSub(account: Pick<BankAccount, "account_type" | "nickname" | "ifsc" | "branch">): string {
  return [account.nickname?.trim(), TYPES[account.account_type] ?? account.account_type, account.ifsc, account.branch].filter(Boolean).join(" · ");
}

/** What stops an account from being deleted, in a sentence, or "" when nothing does. */
export function accountUseWords(loans: number, clients: number): string {
  const loan = loans === 0 ? null : loans === 1 ? "The EMIs of 1 loan are taken from this account." : `The EMIs of ${loans} loans are taken from this account.`;
  const client = clients === 0 ? null : clients === 1 ? "1 client pays into it." : `${clients} clients pay into it.`;
  if (!loan && !client) return "";
  return [loan, client, "Change them to another account first."].filter(Boolean).join(" ");
}

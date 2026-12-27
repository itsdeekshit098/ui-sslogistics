import { callApi } from "@/lib/callApi";
import type { PayType, SalaryRow, SetPayTypePayload, SetSalaryPayload } from "./salariesPage.types";

/** Sends one salary change. Answers the refusal's words, or null once it is saved. */
export async function sendSalary(url: string, body: unknown): Promise<string | null> {
  const result = await callApi(url, { method: "POST", body, fallbackError: "Failed to save" });
  return result.ok ? null : result.error;
}

/** What is wrong with a pay figure before it is sent, or null. */
export function payProblem(payType: PayType, amount: number | null, fromMonth: string | null): string | null {
  if (amount == null || amount < 0 || (payType === "PER_TRIP" && amount <= 0)) {
    return payType === "PER_TRIP" ? "Enter a rate greater than zero" : "Enter the monthly salary";
  }
  return fromMonth ? null : "Choose the month it starts from";
}

/**
 * How a driver is paid, and the figure that goes with it, from a month onward.
 *
 * The pay-type switch and the figure are two separate rows/tables
 * (driver_pay_types vs driver_salary_rates), so a change of type is always
 * sent first: setting a rate for a driver who is still MONTHLY would be
 * refused by the rates route, and vice versa. MONTHLY always needs its rate on
 * driver_salary_rates, whether or not the type changed, which is also how a
 * raise is given. PER_TRIP's rate lives on the pay-type row alone.
 */
export async function savePay(row: Pick<SalaryRow, "driver_id" | "pay_type">, payType: PayType, amount: number, fromMonth: string): Promise<string | null> {
  if (payType !== row.pay_type || payType === "PER_TRIP") {
    const body: SetPayTypePayload = { pay_type: payType, effective_month: fromMonth, ...(payType === "PER_TRIP" ? { rate_per_trip: amount } : {}) };
    const failure = await sendSalary(`/api/driver-salaries/${row.driver_id}/pay-type`, body);
    if (failure) return failure;
  }
  if (payType === "PER_TRIP") return null;
  const body: SetSalaryPayload = { monthly_salary: amount, effective_month: fromMonth };
  return sendSalary(`/api/driver-salaries/${row.driver_id}/rates`, body);
}

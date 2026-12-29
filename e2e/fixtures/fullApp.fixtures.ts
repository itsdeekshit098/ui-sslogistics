import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { type Page, type Request } from "@playwright/test";
import type { ActivityLogEntry } from "@/app/admin/activity-log/activityLog.types";
import type { DieselRecordWithVehicle } from "@/app/admin/diesel-records/dieselRecords.types";
import type { AttendanceDayDriver, AttendanceMonthDriver } from "@/components/attendancePage/attendancePage.types";
import type { BankAccount } from "@/components/bankAccountsPage/bankAccountsPage.types";
import type { Client, ClientContact, ClientDeployment, LedgerEntry } from "@/components/clientsPage/clientsPage.types";
import type { Driver } from "@/components/driversPage/driversPage.types";
import type { Entity } from "@/components/entitiesPage/entitiesPage.types";
import type { Funding, FundingComputation, FundingEntry, Loan, LoanInstallment, LoanPayment } from "@/components/loansPage/loansPage.types";
import type { RepairRecordWithVehicle } from "@/components/repairRecordsPage/repairRecordsPage.types";
import type { SessionUser } from "@/components/sessionsPage/sessionsPage.types";
import type { Technician } from "@/components/techniciansPage/techniciansPage.types";
import type { TripBookingWithDetails } from "@/components/tripBookingsPage/tripBookingsPage.types";
import type { Vehicle } from "@/components/vehiclesPage/vehiclesPage.types";
import type { WarrantyItem } from "@/components/warrantyPage/warrantyPage.types";
import type { NotificationItem } from "@/hooks/useNotifications";
import type { UserRole } from "@/lib/routePermissions";
import { failJson, successfulJson } from "./mockEnvelope";
import { initialDetail, salaryRow, sheetFixture } from "./salaries.fixtures";
import { HOME_DETAILS, HOME_SUMMARY } from "./smoke.fixtures";
import type { Attention } from "@/app/api/notifications/attention/attention.types";
import type { AttentionItem } from "@/services/attention";
import { DATED_PAPERS } from "@/lib/datedPapers";

/**
 * One data set for the whole app, for the test that opens every page as every
 * role (e2e/features/smoke/every-page.spec.ts). Each list holds an awkward
 * full row (long names, big amounts) and a bare one (every optional value
 * missing), because those are what break a screen.
 *
 * The rows are typed with the screens' own types, so a changed shape fails
 * `npm run typecheck` here. A new API route a page reads on opening belongs in
 * READS below: the test fails on one it does not know.
 */

export type AppState = "full" | "empty" | "failing";

const AT = "2026-06-01T05:00:00.000Z";
const LONG = "Sri Venkateswara Lakshmi Narasimha Transport and Logistics Private Limited";
const UNBROKEN = "VENKATESWARALAKSHMINARASIMHATRANSPORTANDLOGISTICSHYDERABAD";
const dated = { created_at: AT, updated_at: AT };

const papers = {
  fc_start_date: "2025-06-10", fc_end_date: "2026-06-09", fc_status: "expired",
  insurance_start_date: "2025-07-01", insurance_end_date: "2026-06-30", insurance_status: "expiring_soon",
  permit_start_date: "2025-01-01", permit_end_date: "2029-12-31", permit_status: "active",
} as const;

export const vehicles: Vehicle[] = [
  { id: 1, vehicle_number: "TS09UB4521", vehicle_type: "BUS", seating_capacity: 52, company: "Ashok Leyland", model: "Viking Super Deluxe Air Suspension", status: "Active", last_service_date: "2026-05-01", rc_url: "rc.pdf", fc_url: "fc.pdf", insurance_url: "ins.pdf", permit_url: "permit.pdf", ...papers, expected_kml: 4.5, tank_capacity: 200, fuel_type: "DIESEL", owner_type: "OWN", owner_name: LONG, ...dated },
  { id: 2, vehicle_number: "AP28", vehicle_type: "TRUCK", seating_capacity: null, company: null as unknown as string, model: null as unknown as string, status: "Maintenance", last_service_date: null },
];
const vehicleRef = { vehicle_number: "TS09UB4521", company: "Ashok Leyland", model: "Viking Super Deluxe Air Suspension" };

export const drivers: Driver[] = [
  { id: 1, name: "Venkata Satya Surya Narayana Murthy Chowdary", phone: "9876543210", place: "Visakhapatnam", dl_number: "TS0920180012345", photo_url: null, is_active: true, has_login: true, ...dated },
  { id: 2, name: "Ravi", phone: null, place: null, dl_number: null, photo_url: null, is_active: false, ...dated },
];

const technicians: Technician[] = [
  { id: 1, name: LONG, phone: "9876543210", location: "Auto Nagar, Vijayawada", specializations: ["Engine", "Electrical", "Suspension", "Air Conditioning"], is_active: true, ...dated },
  { id: 2, name: "Ali", phone: null, location: null, specializations: [], is_active: false, ...dated },
];

export const entities: Entity[] = [
  { id: 1, name: LONG, entity_kind: "FIRM", relationship: "INTERNAL", proprietor_entity_id: 2, proprietor_name: "Ravi", phone: "9876543210", email: "accounts.receivable.hyderabad@srivenkateswaratransport.example", pan: "ABCDE1234F", gst_number: "36ABCDE1234F1Z5", address: `${LONG}, Plot 12, Phase 3`, notes: UNBROKEN, is_active: true, ...dated, vehicle_count: 12 },
  { id: 2, name: "Ravi", entity_kind: "PERSON", relationship: "EXTERNAL", proprietor_entity_id: null, phone: null, email: null, pan: null, gst_number: null, address: null, notes: null, is_active: false, ...dated, vehicle_count: 0 },
];
const entityRef = { id: 1, name: LONG, entity_kind: "FIRM", relationship: "INTERNAL" } as const;

const bankAccounts: BankAccount[] = [
  { id: 1, holder_entity_id: 1, bank_name: "State Bank of India", account_number: "123456789012345678", account_type: "CURRENT", ifsc: "SBIN0001234", branch: "Kukatpally Housing Board Colony", nickname: "Main diesel and salaries account", notes: LONG, is_active: true, ...dated, entities: entityRef, loan_count: 3 },
  { id: 2, holder_entity_id: 2, bank_name: "HDFC Bank", account_number: "5678", account_type: "SAVINGS", ifsc: null, branch: null, nickname: null, notes: null, is_active: false, ...dated, entities: null, loan_count: 0 },
];

const diesel: DieselRecordWithVehicle[] = [
  { id: 1, vehicle_id: 1, driver_name: drivers[0].name, fill_date: "2026-06-10", fill_type: "full", fuel_litres: 180.55, price_per_l: 95.65, current_odo: 1234567, station: "Indian Oil, Outer Ring Road Exit 14, Shamshabad", payment_method: "Fleet", receipt_number: "RCPT-2026-000123456", notes: LONG, amount: 17269.61, prev_odo: 1233767, distance: 800, kml: 3.1, expected_kml: 4.5, dev_pct: -31.11, cost_per_km: 21.59, cycle_distance: 800, cycle_fuel: 180.55, cycle_id: 1, cycle_status: "closed", verified_by: null, created_by: null, ...dated, vehicles: { ...vehicleRef, expected_kml: 4.5, tank_capacity: 200 } },
  { id: 2, vehicle_id: 2, driver_name: "Ravi", fill_date: "2026-06-09", fill_type: "partial", fuel_litres: 10, price_per_l: 95, current_odo: 100, station: null, payment_method: null, receipt_number: null, notes: null, amount: 950, prev_odo: null, distance: null, kml: null, expected_kml: null, dev_pct: null, cost_per_km: null, cycle_distance: null, cycle_fuel: null, cycle_id: 2, cycle_status: "open", verified_by: null, created_by: null, ...dated },
];

const vendor = { id: 1, name: LONG, phone: "9876543210", location: "Auto Nagar" };
const part = { id: 1, repair_record_id: 1, vehicle_id: 1, part_name: "Clutch plate assembly with pressure plate and release bearing", vendor_id: 1, cost: 18500.5, purchase_date: "2026-05-01", warranty_duration: 12, warranty_duration_unit: "months", warranty_expiry: "2027-05-01", notes: null, created_by: null, created_at: AT } as const;

const repairs: RepairRecordWithVehicle[] = [
  { id: 1, vehicle_id: 1, repair_date: "2026-05-01", category: "mechanical", issues: ["Clutch", "Gearbox", "Brake lining", "Suspension"], description: LONG, cost: 1234567.89, status: "Open", technician_id: 1, created_by: null, updated_by: null, ...dated, vehicles: { ...vehicleRef, status: "Maintenance" }, technicians: technicians[0], parts: [{ ...part, vendors: vendor }] },
  { id: 2, vehicle_id: 2, repair_date: "2026-04-01", category: "electrical", issues: [], description: null, cost: 0, status: "Closed", technician_id: null, created_by: null, updated_by: null, ...dated, parts: [] },
];

const warranty: WarrantyItem[] = [
  { ...part, warranty_status: "expiring_soon", vendors: vendor, vehicles: vehicleRef, repair_records: { id: 1, repair_date: "2026-05-01", category: "mechanical", issues: ["Clutch"], status: "Open" } },
  { ...part, id: 2, repair_record_id: null, part_name: "Bulb", cost: 0, warranty_status: "expired", vendors: null, vehicles: null, repair_records: null },
];

const trips: TripBookingWithDetails[] = [
  { id: 1, customer_name: LONG, customer_phone: "9876543210", from_location: "Rajiv Gandhi International Airport, Shamshabad", to_location: "Tirumala Tirupati Devasthanams, Tirupati", start_date: "2026-06-12", end_date: "2026-06-18", vehicle_type: "BUS", seating_capacity: 52, vehicle_id: 1, driver_id: 1, status: "confirmed", quoted_amount: 1234567.5, advance_amount: 25000, trip_type: null, cost_items: null, total_cost: null, amount_received: null, completed_at: null, notes: LONG, external_trip_id: null, created_by: null, updated_by: null, ...dated, vehicles: vehicleRef, drivers: { id: 1, name: drivers[0].name, phone: "9876543210" } },
  { id: 2, customer_name: "Ali", customer_phone: null, from_location: "A", to_location: "B", start_date: "2026-06-20", end_date: null, vehicle_type: "CAR", seating_capacity: null, vehicle_id: null, driver_id: null, status: "confirmed", quoted_amount: null, advance_amount: 0, trip_type: null, cost_items: null, total_cost: null, amount_received: null, completed_at: null, notes: null, external_trip_id: null, created_by: null, updated_by: null, ...dated, vehicles: null, drivers: null },
  { id: 3, customer_name: "Kakatiya Textiles", customer_phone: null, from_location: "Warangal", to_location: "Hyderabad", start_date: "2026-05-01", end_date: "2026-05-02", vehicle_type: "TRUCK", seating_capacity: null, vehicle_id: 1, driver_id: 1, status: "completed", quoted_amount: 20000, advance_amount: 5000, trip_type: "external_user", cost_items: [{ label: "Diesel", amount: 12000 }], total_cost: 22000, amount_received: 20000, completed_at: AT, notes: null, external_trip_id: 1, created_by: null, updated_by: null, ...dated, vehicles: vehicleRef, drivers: null },
];

const loans: Loan[] = [
  { id: 1, loan_type: "VEHICLE_LOAN", borrower_entity_id: 1, lender_id: 1, loan_number: "HDFC-CV-2026-0001234567890", vehicle_id: 1, collateral_description: LONG, principal_amount: 98765432.5, disbursed_amount: 98000000, interest_rate: 9.75, processing_fee: 12500, start_date: "2026-01-01", first_emi_date: "2026-02-05", emi_amount: 2345678.5, emi_day_of_month: 5, total_installments: 48, outstanding_override: null, debit_account_id: 1, mandate_type: "NACH", status: "ACTIVE", closed_on: null, notes: LONG, ...dated, entities: entityRef, lenders: { id: 1, name: LONG, lender_kind: "INSTITUTION" }, vehicles: { id: 1, vehicle_type: "BUS", ...vehicleRef }, bank_accounts: { id: 1, bank_name: "State Bank of India", account_number: "123456789012345678", account_type: "CURRENT", nickname: null, entities: { name: LONG } }, balance: { loan_id: 1, total_payable: 112592568, total_paid: 7037035.5, total_charges: 590, outstanding: 105555532.5, installments_paid: 3, installments_left: 45, next_due_date: "2026-05-05", next_due_amount: 2345678.5, overdue_count: 2, overdue_amount: 4691357, final_due_date: "2030-01-05", last_payment_date: "2026-04-05" } },
  { id: 2, loan_type: "PERSONAL", borrower_entity_id: 2, lender_id: null, loan_number: null, vehicle_id: null, collateral_description: null, principal_amount: 1000, disbursed_amount: null, interest_rate: null, processing_fee: null, start_date: "2026-01-01", first_emi_date: "2026-02-05", emi_amount: 1000, emi_day_of_month: 5, total_installments: 1, outstanding_override: null, debit_account_id: null, mandate_type: null, status: "CLOSED", closed_on: "2026-02-05", notes: null, ...dated, entities: null, lenders: null, vehicles: null, bank_accounts: null, balance: { loan_id: 2, total_payable: 1000, total_paid: 1000, total_charges: 0, outstanding: 0, installments_paid: 1, installments_left: 0, next_due_date: null, next_due_amount: null, overdue_count: 0, overdue_amount: 0, final_due_date: null, last_payment_date: null } },
];
const installments: LoanInstallment[] = (["PAID", "PARTIAL", "OVERDUE", "BOUNCED", "WAIVED", "PENDING"] as const).map((status, i) => ({
  id: i + 1, loan_id: 1, installment_no: i + 1, due_date: `2026-0${i + 2}-05`, amount_due: 2345678.5, amount_paid: status === "PAID" ? 2345678.5 : status === "PARTIAL" ? 1000000 : 0,
  amount_remaining: status === "PAID" || status === "WAIVED" ? 0 : status === "PARTIAL" ? 1345678.5 : 2345678.5, manual_status: status === "BOUNCED" || status === "WAIVED" ? status : null, status, notes: status === "WAIVED" ? LONG : null,
}));
const payments: LoanPayment[] = [
  { id: 1, loan_id: 1, installment_id: 1, payment_type: "EMI", amount: 2345678.5, paid_on: "2026-02-05", payment_method: "NACH", reference: UNBROKEN, notes: LONG, reverses_payment_id: null, is_reversed: false, is_reversal: false, created_at: AT },
  { id: 2, loan_id: 1, installment_id: null, payment_type: "CHARGE", amount: 590, paid_on: "2026-03-05", payment_method: null, reference: null, notes: null, reverses_payment_id: null, is_reversed: true, is_reversal: false, created_at: AT },
  { id: 3, loan_id: 1, installment_id: null, payment_type: "CHARGE", amount: 590, paid_on: "2026-03-06", payment_method: null, reference: null, notes: null, reverses_payment_id: 2, is_reversed: false, is_reversal: true, created_at: AT },
];

const computed: FundingComputation = {
  principal_taken: 5000000, principal_repaid: 1000000, principal_outstanding: 4000000, interest_accrued: 312345.67, interest_paid: 200000, interest_due: 112345.67, monthly_interest: 80000, total_due: 4112345.67,
  monthly_breakdown: [{ month: "2026-05", days: 31, average_principal: 4000000, monthly_rate: 2, interest_accrued: 80000, interest_paid: 0, interest_balance: 80000 }],
};
const fundings: Funding[] = [
  { id: 1, funder_id: 1, borrower_entity_id: 1, counterparty_entity_id: null, direction: "BORROWED", linked_loan_id: 1, interest_mode: "PERCENT", interest_due_day: 10, start_date: "2026-01-10", status: "OPEN", settled_on: null, notes: LONG, lenders: { id: 1, name: LONG, lender_kind: "PRIVATE", phone: "9876543210" }, borrower: { id: 1, name: LONG, entity_kind: "FIRM" }, counterparty: null, loans: { id: 1, loan_type: "VEHICLE_LOAN", loan_number: "HDFC-CV-2026-0001234567890" }, computed, current_rate: { id: 1, funding_id: 1, roi: 2, roi_basis: "MONTHLY", fixed_interest_amount: null, effective_from: "2026-01-10", note: null } },
  { id: 2, funder_id: null, borrower_entity_id: null, counterparty_entity_id: 2, direction: "LENT", linked_loan_id: null, interest_mode: "FIXED", interest_due_day: null, start_date: "2026-01-10", status: "SETTLED", settled_on: "2026-05-01", notes: null, lenders: null, borrower: null, counterparty: { id: 2, name: "Ravi", entity_kind: "PERSON" }, loans: null, computed: null, current_rate: null },
];
const fundingEntries: FundingEntry[] = [
  { id: 1, funding_id: 1, entry_type: "PRINCIPAL_TAKEN", amount: 5000000, entry_date: "2026-01-10", payment_method: "NEFT", reference: UNBROKEN, description: LONG, reverses_entry_id: null, is_reversed: false, is_reversal: false, created_at: AT },
  { id: 2, funding_id: 1, entry_type: "INTEREST_PAID", amount: 200000, entry_date: "2026-03-10", payment_method: null, reference: null, description: null, reverses_entry_id: null, is_reversed: false, is_reversal: false, created_at: AT },
];

export const clients: Client[] = [
  { id: 1, name: LONG, client_type: "VENDOR", location: "Visakhapatnam Special Economic Zone, Duvvada", address: LONG, gst_number: "36ABCDE1234F1Z5", notes: UNBROKEN, is_active: true, party_kind: "COMPANY", entity_id: null, entities: null, receiving_account_id: 1, bank_accounts: loans[0].bank_accounts, ...dated, balance: { client_id: 1, total_billed: 12345678.5, total_paid: 345678, outstanding: 12000000.5, advance_amount: 0, last_payment_date: "2026-05-01", last_entry_date: "2026-06-01", oldest_unpaid_date: "2026-01-01", entry_count: 2 }, deployment_mix: { BUS: 12, TEMPO_TRAVELLER: 4, CONTAINER: 2 } },
  { id: 2, name: "Ali", client_type: "OTHER", location: null, address: null, gst_number: null, notes: null, is_active: false, party_kind: "INDIVIDUAL", entity_id: 2, entities: null, receiving_account_id: null, bank_accounts: null, ...dated, balance: { client_id: 2, total_billed: 0, total_paid: 500, outstanding: 0, advance_amount: 500, last_payment_date: null, last_entry_date: null, oldest_unpaid_date: null, entry_count: 0 }, deployment_mix: {} },
];
const ledger: LedgerEntry[] = [
  { id: 2, client_id: 1, entry_type: "PAYMENT", direction: "CREDIT", amount: 345678, entry_date: "2026-05-01", invoice_no: null, period_month: null, payment_method: "NEFT", reference: UNBROKEN, description: LONG, reverses_entry_id: null, running_balance: 12000000.5, is_reversed: false, is_reversal: false, attachment_count: 2, created_at: AT },
  { id: 1, client_id: 1, entry_type: "BILL", direction: "DEBIT", amount: 12345678.5, entry_date: "2026-01-01", invoice_no: "INV/2026/0000123456", period_month: "2026-01-01", payment_method: null, reference: null, description: null, reverses_entry_id: null, running_balance: 12345678.5, is_reversed: false, is_reversal: false, attachment_count: 0, created_at: AT },
];
const contacts: ClientContact[] = [
  { id: 1, client_id: 1, name: drivers[0].name, role: "ACCOUNTS", designation: "Deputy General Manager, Accounts Payable", phone: "9876543210", alt_phone: "9876543211", email: entities[0].email, notes: LONG, is_primary: true },
  { id: 2, client_id: 1, name: "Ali", role: null, designation: null, phone: null, alt_phone: null, email: null, notes: null, is_primary: false },
];
const deployments: ClientDeployment[] = [
  { id: 1, client_id: 1, vehicle_id: 1, quantity: 1, vehicle_type: "BUS", seating_capacity: 52, truck_type: null, container_length: null, axle_type: null, container_body_type: null, monthly_rate: 123456.5, start_date: "2026-01-01", end_date: null, is_active: true, notes: LONG, vehicles: { id: 1, ...vehicleRef } },
];

const dayDrivers: AttendanceDayDriver[] = [
  { driver_id: 1, name: drivers[0].name, place: "Visakhapatnam", is_active: true, shift_count: 3, pay_type: "MONTHLY", shifts: ["A", "B"], status: null, previous: { shifts: ["A"], status: null } },
  { driver_id: 2, name: "Ravi", place: null, is_active: true, shift_count: 1, pay_type: "PER_TRIP", shifts: [], status: null, previous: null },
];
const monthDrivers: AttendanceMonthDriver[] = [
  { driver_id: 1, name: drivers[0].name, place: "Visakhapatnam", is_active: true, shift_count: 3, pay_type: "MONTHLY", days: { "2026-06-01": { shifts: ["A", "B", "C"], status: null }, "2026-06-02": { shifts: [], status: "ABSENT" }, "2026-06-03": { shifts: [], status: "HOLIDAY" } }, totals: { shifts: 3, days_present: 1, full_days: 1, absent: 1, leave: 0, holiday: 1 } },
  { driver_id: 2, name: "Ravi", place: null, is_active: false, shift_count: 1, pay_type: "PER_TRIP", days: {}, totals: { shifts: 0, days_present: 0, full_days: 0, absent: 0, leave: 0, holiday: 0 } },
];

const activity: ActivityLogEntry[] = [
  { id: 1, action: "UPDATE_VEHICLE", user_id: "u1", user_email: "someone.with.a.long.address@example.test", user_display_name: drivers[0].name, table_name: "vehicles", subject_name: "TS09UB4521", record_id: 1, details: { vehicle_number: "TS09UB4521", note: UNBROKEN, status: { from: "Idle", to: "Active" } }, created_at: AT },
  { id: 2, action: "SOMETHING_NEW", user_id: null, user_email: null, user_display_name: null, table_name: "unknown_table", record_id: null, details: {}, created_at: AT },
];

const people: SessionUser[] = [
  { id: "u1", email: "someone.with.a.long.address@srivenkateswaratransport.example", displayName: drivers[0].name, role: "admin", lastSignInAt: AT, createdAt: AT, isBanned: false, bannedUntil: null, sessions: [{ id: "s1", device: "Chrome on macOS", ip: "2401:4900:1c5e:8f2a:1234:5678:9abc:def0", createdAt: AT, lastActiveAt: AT }] },
  { id: "u2", email: "a@example.test", displayName: "", role: null, lastSignInAt: null, createdAt: AT, isBanned: true, bannedUntil: "2126-01-01T00:00:00Z", sessions: [] },
];

const alerts: NotificationItem[] = [
  { id: 3, type: "vehicle_updated", title: "Ramesh changed TS 07 FK 3310", body: "Insurance date", link_path: "/admin/vehicles/2", metadata: { actor: LONG, actor_id: "u1", vehicle_id: 2, vehicle_number: "TS07FK3310" }, read_at: null, created_at: AT },
  { id: 4, type: "loan_emi_auto_settled", title: "EMI ₹52,900 was marked paid by itself", body: "HDFC Bank. Check it if you did not pay", link_path: "/admin/loans/1", metadata: {}, read_at: null, created_at: AT },
  { id: 1, type: "diesel_record_created", title: "New diesel record", body: `${drivers[0].name} logged a diesel fill for vehicle TS09UB4521`, link_path: "/admin/diesel-records?vehicle_id=1", metadata: {}, read_at: null, created_at: AT },
  { id: 2, type: "something_new", title: "Alert", body: UNBROKEN, link_path: null, metadata: {}, read_at: AT, created_at: AT },
];

/** Six late and six coming, so "See all" shows; the longest names. */
const attention: Attention = {
  today: "2026-06-15",
  late: [
    { kind: "emi", id: installments[2].id, loan_id: 1, date: "2026-06-05", days: 10, amount: 2345678.5, lender: LONG, vehicle_number: "TS09UB4521", bounced: false },
    ...([400, 90, 45, 7, 1] as const).map((days, i): AttentionItem => ({ kind: "paper", vehicle_id: 1, paper: DATED_PAPERS[i].key, name: DATED_PAPERS[i].name, date: "2026-06-01", days, vehicle_number: "TS09UB4521" })),
  ],
  coming_up: [
    { kind: "trip", id: 1, date: "2026-06-15", days: 0, from_location: LONG, to_location: LONG, customer_name: LONG, vehicle_number: null },
    { kind: "emi", id: 90, loan_id: 1, date: "2026-06-16", days: 1, amount: 67450, lender: "State Bank of India", vehicle_number: null, bounced: false },
    ...([4, 6, 20, 30] as const).map((days, i): AttentionItem => ({ kind: "paper", vehicle_id: 2, paper: DATED_PAPERS[i].key, name: DATED_PAPERS[i].name, date: "2026-06-30", days, vehicle_number: "TS07FK3310" })),
  ],
  next: null,
};
const nothingWaits: Attention = { today: "2026-06-15", late: [], coming_up: [], next: { kind: "emi", id: 91, loan_id: 1, date: "2026-07-10", days: 25, amount: 67450, lender: LONG, vehicle_number: null, bounced: false } };

const salaries = [salaryRow({ name: drivers[0].name, driver_id: 1, monthly_salary: 123456.5, net_pay: 111111.25 }), salaryRow({ driver_id: 2, name: "Ravi", place: null, monthly_salary: null, net_pay: null, attendance_cut: 0 })];
const settings = { maintenanceMode: false, message: null, minAndroidVersionCode: null };
const options = (category: string | null) => [{ id: 1, category, value: "VEHICLE_LOAN", label: "Vehicle loan", sort_order: 1, is_active: true }];

type Read = (url: URL, id: number) => { full: unknown; empty: unknown };
const list = (rows: unknown[], extra: (some: boolean) => object = () => ({})): Read => () => ({
  full: { data: rows, total: rows.length, ...extra(true) },
  empty: { data: [], total: 0, ...extra(false) },
});
const same = (data: unknown): Read => () => ({ full: data, empty: data });
const byId = (rows: { id: number }[], build: (row: never) => unknown): Read => (_url, id) => {
  const row = rows.find((r) => r.id === id) ?? rows[0];
  return { full: build(row as never), empty: build(row as never) };
};

/** What the server answers to each page's reads; `:id` matches a number. */
const READS: Record<string, Read> = {
  "/api/system/build": same({ version: "0.1.0", commit: "abc1234", branch: "main", builtAt: AT, environment: "production", localChanges: false }),
  "/api/home/summary": same(HOME_SUMMARY),
  "/api/home/details": same(HOME_DETAILS),
  "/api/vehicles": list(vehicles, (some) => ({
    summary: { total: some ? 2 : 0, active: some ? 1 : 0, maintenance: some ? 1 : 0, idle: 0 },
    chips: { all: some ? 2 : 0, active: some ? 1 : 0, maintenance: some ? 1 : 0, idle: 0, due: some ? 1 : 0 },
  })),
  "/api/vehicles/all": () => ({ full: vehicles, empty: [] }),
  "/api/vehicles/:id": byId(vehicles, (v) => v),
  "/api/vehicle-owners": (url) => {
    const owners = entities.map((e) => ({ id: e.id, name: e.name, owner_type: "OWN" }));
    return url.searchParams.has("page") ? list(owners)(url, 0) : { full: owners, empty: [] };
  },
  "/api/drivers": list(drivers),
  "/api/technicians": list(technicians),
  "/api/specializations": () => ({ full: [{ id: 1, name: "Engine" }], empty: [] }),
  "/api/entities": list(entities),
  "/api/bank-accounts": list(bankAccounts),
  "/api/lenders": list([{ id: 1, name: LONG, lender_kind: "INSTITUTION", phone: null, contact_person: null, is_active: true }]),
  "/api/lookups": (url) => list(options(url.searchParams.get("category")))(url, 0),
  "/api/part-options": list([{ id: 1, name: part.part_name }]),
  "/api/repair-issues": () => ({ full: { electrical: ["Battery"], mechanical: ["Clutch"] }, empty: { electrical: [], mechanical: [] } }),
  "/api/vendors": list([vendor]),
  "/api/attachments": list([{ id: 1, vehicle_id: 1, client_entry_id: null, loan_id: null, storage_path: "x", file_name: `${UNBROKEN}.pdf`, mime_type: "application/pdf", size_bytes: 4_500_000, caption: null, created_at: AT }]),
  "/api/diesel-records": list(diesel, (some) => ({ totals: { litres: some ? 190.55 : 0, amount: some ? 18219.61 : 0, fills: some ? 2 : 0 } })),
  "/api/repair-records": list(repairs, (some) => ({ summary: { totalCount: some ? 2 : 0, totalCost: some ? 1234567.89 : 0, electricalCost: 0, mechanicalCost: some ? 1234567.89 : 0, openCount: some ? 1 : 0, closedCount: some ? 1 : 0 } })),
  "/api/warranty": list(warranty),
  "/api/trip-bookings": list(trips, (some) => ({
    summary: { upcomingCount: some ? 2 : 0, overdueCount: 0, completedCount: some ? 1 : 0, cancelledCount: 0, totalCost: some ? 22000 : 0, totalReceived: some ? 20000 : 0, totalProfit: some ? -2000 : 0 },
    list_totals: { received: some ? 20000 : 0, cost: some ? 22000 : 0, profit: some ? -2000 : 0 },
  })),
  "/api/trip-bookings/busy-drivers": list([]),
  "/api/trip-bookings/busy-vehicles": list([]),
  "/api/external-trips": list([]),
  "/api/loans": list(loans, (some) => ({ summary: { totalOutstanding: some ? 105555532.5 : 0, totalMonthlyEmi: some ? 2345678.5 : 0, dueThisMonth: some ? 1 : 0, overdueCount: some ? 2 : 0, overdueAmount: some ? 4691357 : 0, activeLoans: some ? 1 : 0, closedLoans: some ? 1 : 0, openFundings: some ? 1 : 0, openLent: 0, fundingPrincipalOutstanding: some ? 4000000 : 0 } })),
  "/api/loans/calendar": () => ({ full: { data: [{ date: "2026-06-05", is_overdue: true, total: 2345678.5, installments: [{ ...installments[2], loan: { id: 1, loan_type: "VEHICLE_LOAN", loan_number: loans[0].loan_number, status: "ACTIVE", entities: { id: 1, name: LONG }, lenders: { id: 1, name: LONG }, vehicles: { id: 1, vehicle_number: "TS09UB4521" } } }] }] }, empty: { data: [] } }),
  "/api/loans/:id": byId(loans, (loan: Loan) => ({ loan, balance: loan.balance, installments: loan.id === 1 ? installments : [], payments: loan.id === 1 ? payments : [] })),
  "/api/fundings": list(fundings),
  "/api/fundings/:id": byId(fundings, (funding: Funding) => ({ funding, rates: funding.current_rate ? [funding.current_rate] : [], entries: funding.id === 1 ? fundingEntries : [], computed: funding.computed ?? { ...computed, principal_outstanding: 0, total_due: 0, monthly_breakdown: [] } })),
  "/api/clients": list(clients, (some) => ({ summary: { totalClients: some ? 2 : 0, activeClients: some ? 1 : 0, totalOutstanding: some ? 12000000.5 : 0, totalAdvance: some ? 500 : 0, clientsWithDues: some ? 1 : 0 } })),
  "/api/clients/:id": byId(clients, (client: Client) => ({ client, balance: client.balance, contacts: client.id === 1 ? contacts : [], deployments: client.id === 1 ? deployments : [], fleet_mix: client.deployment_mix, delete_block: null })),
  "/api/clients/:id/entries": list(ledger, (some) => ({ closing_balance: some ? 12000000.5 : 0 })),
  "/api/driver-attendance": (url) => {
    const month = url.searchParams.get("month");
    const answer = (some: boolean) => month ? { month, today: "2026-06-15", drivers: some ? monthDrivers : [] } : { date: url.searchParams.get("date") ?? "2026-06-15", today: "2026-06-15", editable: true, drivers: some ? dayDrivers : [] };
    return { full: answer(true), empty: answer(false) };
  },
  "/api/driver-salaries": (url) => {
    const month = url.searchParams.get("month") ?? "2026-06";
    return { full: sheetFixture(month, salaries), empty: sheetFixture(month, []) };
  },
  "/api/driver-salaries/:id": (url) => same(initialDetail(url.searchParams.get("month") ?? "2026-06"))(url, 1),
  "/api/driver-attendance/shift-counts/:id": same({ counts: [{ id: 1, driver_id: 1, shift_count: 3, effective_from: "2026-01-01", note: LONG, created_at: AT }] }),
  "/api/drivers/:id/login": same({ login: null }),
  "/api/bank-accounts/:id/usage": same({ loans: [{ id: 1, loan_type: "VEHICLE_LOAN", loan_number: null, lenders: { name: LONG }, vehicles: { vehicle_number: "TS09UB4521" } }], clients: [{ id: 1, name: LONG }] }),
  "/api/entities/:id/usage": same({ vehicles: 12, loans: 1, fundings: 0, firms: 0, clients: 1, bankAccounts: 1 }),
  "/api/activity-log": list(activity, (some) => ({ page: 1, limit: 30, totalPages: some ? 1 : 0 })),
  "/api/admin/sessions": () => {
    const answer = (users: SessionUser[]) => ({ users, total: users.length, currentSessionId: "s1", page: 1, perPage: 10 });
    return { full: answer(people), empty: answer([]) };
  },
  "/api/admin/settings/maintenance": same(settings),
  "/api/admin/settings/app-version": same(settings),
  "/api/notifications/attention": () => ({ full: attention, empty: nothingWaits }),
  "/api/notifications/settings": same({ coming_up: true, others: false, show_amounts: true }),
  "/api/notifications": list(alerts, (some) => ({ unreadCount: some ? 1 : 0 })),
};

/**
 * Whether the real route lets this role read it, taken from the guard its GET
 * calls. So a page that asks for something its visitor may not have shows up
 * as a refused request, as it would on the real server.
 */
function mayRead(path: string, role: UserRole): boolean {
  let dir = "src/app/api";
  for (const part of path.split("/").slice(2)) {
    const exact = join(dir, part);
    dir = existsSync(exact) ? exact : join(dir, readdirSync(dir).find((name) => name.startsWith("[")) ?? part);
  }
  const get = readFileSync(join(dir, "route.ts"), "utf8").split(/^export async function GET\b/m)[1]?.split(/^export /m)[0] ?? "";
  if (get.includes("requireSuperAdminAuth(")) return role === "superadmin";
  if (get.includes("requireStrictAdminAuth(")) return role === "superadmin" || role === "admin";
  if (get.includes("requireAdminAuth(")) return role !== "driver";
  return true;
}

export interface FullAppApi {
  /** Reads no rule above answers: a new route the page reads on opening. */
  unknown: string[];
  writes: Request[];
}

/** Answers every read of every page in one state, as one role. Writes are refused and noted. */
export async function installFullApp(page: Page, role: UserRole, state: AppState = "full"): Promise<FullAppApi> {
  const api: FullAppApi = { unknown: [], writes: [] };
  await page.route("**/api/**", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const path = url.pathname;
    if (path === "/api/auth/session") {
      return route.fulfill({ json: successfulJson({ id: "mock-user", email: "mock@example.test", role, displayName: drivers[0].name }) });
    }
    if (path.endsWith("-stream") || path.endsWith("/stream")) {
      const body = path.startsWith("/api/system") ? `data: ${JSON.stringify({ maintenanceMode: false, message: null })}\n\n` : "";
      return route.fulfill({ status: 200, contentType: "text/event-stream", body });
    }
    if (request.method() !== "GET") {
      api.writes.push(request);
      return route.fulfill({ status: 400, json: failJson("Not saved: this is a test.") });
    }
    const id = Number(path.match(/\/(\d+)(?=\/|$)/)?.[1] ?? 0);
    const read = READS[path.replace(/\/\d+(?=\/|$)/g, "/:id")];
    if (!read) {
      api.unknown.push(path);
      return route.fulfill({ status: 404, json: failJson("Not found") });
    }
    if (!mayRead(path, role)) return route.fulfill({ status: 403, json: failJson("Forbidden") });
    if (state === "failing") return route.fulfill({ status: 500, json: failJson("Something went wrong. Please try again.") });
    return route.fulfill({ json: successfulJson(read(url, id)[state]) });
  });
  return api;
}

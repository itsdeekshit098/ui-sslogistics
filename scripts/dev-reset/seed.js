/* eslint-disable @typescript-eslint/no-require-imports */
/**
 * Loads realistic, fictional operating data into a DEV copy of the app by calling the
 * app's own API routes from a signed-in browser, so every validation rule, derived
 * figure and audit entry behaves as it does for a real user.
 *
 *   node scripts/dev-reset/seed.js [stage ...]      stages: base, money, drivers, ops, all
 *
 * A Chrome window opens on /login; sign in there (the script never sees the password).
 * Re-running is safe: what was created is remembered in SEED_DIR/state.json and skipped.
 * Every refusal, 5xx or odd shape is appended to SEED_DIR/issues.json for follow-up.
 *
 * Needs the dev server on http://localhost:3000 (npm run dev) pointing at the DEV project.
 */
const { chromium } = require("@playwright/test");
const fs = require("fs");
const os = require("os");
const path = require("path");

const BASE = process.env.SEED_BASE || "http://localhost:3000";
const DIR = process.env.SEED_DIR || path.join(os.tmpdir(), "ss-seed");
fs.mkdirSync(DIR, { recursive: true });
const STATE_FILE = path.join(DIR, "state.json");
const ISSUES_FILE = path.join(DIR, "issues.json");
const state = fs.existsSync(STATE_FILE) ? JSON.parse(fs.readFileSync(STATE_FILE, "utf8")) : {};
const issues = fs.existsSync(ISSUES_FILE) ? JSON.parse(fs.readFileSync(ISSUES_FILE, "utf8")) : [];
const save = () => {
  fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2));
  fs.writeFileSync(ISSUES_FILE, JSON.stringify(issues, null, 2));
};

let page;

/** Calls the app's API from inside the signed-in page. Returns { status, body }. */
async function api(method, url, body) {
  return page.evaluate(
    async ({ method, url, body }) => {
      const r = await fetch(url, {
        method,
        headers: body === undefined ? {} : { "content-type": "application/json" },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
      const body2 = await r.json().catch(() => null);
      return { status: r.status, body: body2 };
    },
    { method, url, body },
  );
}

function issue(step, detail) {
  issues.push({ step, ...detail, at: new Date().toISOString() });
  console.log(`  ! ISSUE ${step}: ${JSON.stringify(detail).slice(0, 220)}`);
  save();
}

/** Create once: skipped when `key` is already in the state file. Returns the new id. */
async function create(key, url, payload, pick) {
  if (state[key] !== undefined) return state[key];
  const res = await api("POST", url, payload);
  if (res.status >= 200 && res.status < 300 && res.body?.success !== false) {
    const id = pick(res.body.data);
    if (id === undefined || id === null) {
      issue(key, { kind: "unexpected-shape", status: res.status, body: res.body });
      return null;
    }
    state[key] = id;
    save();
    console.log(`  + ${key} -> ${id}`);
    return id;
  }
  issue(key, {
    kind: res.status >= 500 ? "server-error" : "refused",
    status: res.status,
    error: res.body?.error,
    payload,
  });
  return null;
}

async function waitForLogin() {
  await page.goto(BASE + "/login");
  console.log("WAITING_FOR_LOGIN (sign in in the Chrome window)");
  const deadline = Date.now() + 10 * 60 * 1000;
  while (Date.now() < deadline) {
    const status = await page.evaluate(() => fetch("/api/auth/session").then((r) => r.status)).catch(() => 0);
    if (status === 200) return console.log("LOGGED_IN");
    await page.waitForTimeout(2000);
  }
  throw new Error("Login timed out");
}

const id = (d) => d?.id ?? d?.[0]?.id;

// ───────────────────────── data ─────────────────────────
const phone = (n) => `9${String(8000000 + n * 7919).padStart(9, "0").slice(0, 9)}`;

async function lookupValue(category, prefer) {
  const res = await api("GET", `/api/lookups?category=${category}`);
  const list = res.body?.data?.data ?? res.body?.data ?? [];
  const values = Array.isArray(list) ? list.map((o) => o.value) : [];
  console.log(`  lookup ${category}: ${values.join(", ") || "(none)"}`);
  if (!values.length) {
    issue("lookup:" + category, { kind: "empty-lookup", note: "no options; dependent creates will be refused" });
    return null;
  }
  return values.find((v) => prefer && new RegExp(prefer, "i").test(v)) ?? values[0];
}

async function stageBase() {
  console.log("== base: owner firm, bank account, lenders, vehicles");
  const firm = await create("entity:firm", "/api/entities", {
    name: "Sri Srinivasa Enterprises",
    entity_kind: "FIRM",
    relationship: "INTERNAL",
    phone: "9848012345",
    email: "accounts@srisrinivasa.example",
    notes: "Own business: owns the fleet and carries the loans.",
  }, (d) => id(d?.entity ?? d));

  if (firm) {
    await create("bank:hdfc", "/api/bank-accounts", {
      holder_entity_id: firm,
      bank_name: "HDFC Bank",
      account_number: "50200041876532",
      ifsc: "HDFC0001234",
      account_type: "CURRENT",
      notes: "EMI mandate account",
    }, (d) => id(d?.account ?? d?.bank_account ?? d));
  }

  const lenders = [
    ["lender:hdfc", "HDFC Bank Ltd – Commercial Vehicles", "INSTITUTION", "Ramesh Naidu", "9885551201"],
    ["lender:sbi", "State Bank of India – Kukatpally Branch", "INSTITUTION", "Suma Reddy", "9440028833"],
    ["lender:shriram", "Shriram Finance Ltd", "INSTITUTION", "Anil Kumar", "9000117762"],
    ["lender:private1", "Venkata Subbaiah", "PRIVATE", null, "9848076655"],
  ];
  for (const [key, name, kind, contact, ph] of lenders) {
    await create(key, "/api/lenders", { name, lender_kind: kind, contact_person: contact, phone: ph }, (d) => id(d?.lender ?? d));
  }

  const vehicles = [
    ["TS09UB4521", "BUS", 45, "OWN", "Active", "2026-09-14"],
    ["TS09UC1187", "BUS", 49, "OWN", "Active", "2026-10-02"],
    ["TS08UA7733", "TEMPO_TRAVELLER", 17, "OWN", "Active", "2026-08-21"],
    ["TS09UD0456", "TEMPO_TRAVELLER", 12, "OWN", "Maintenance", "2026-11-18"],
    ["AP28TB9021", "BUS", 35, "OWN", "Active", "2026-07-30"],
    ["TS07FK3310", "CAR", 4, "OWN", "Active", "2026-10-25"],
    ["TS12UE6674", "TEMPO_TRAVELLER", 26, "OWN", "Idle", "2026-06-12"],
    ["TS10UF2209", "BUS", 52, "OWN", "Active", "2026-11-05"],
  ];
  for (const [num, type, seats, owner, status, svc] of vehicles) {
    await create("vehicle:" + num, "/api/vehicles", {
      vehicle_number: num,
      vehicle_type: type,
      seating_capacity: seats,
      fuel_type: "DIESEL",
      owner_type: owner,
      status,
      last_service_date: svc,
    }, (d) => id(d?.vehicle ?? d));
  }
}

async function stageDrivers() {
  console.log("== drivers");
  const drivers = [
    ["Srinivas Goud", 1, "Medchal", "TS0920110045678"],
    ["Mohammed Ismail", 2, "Mehdipatnam", "TS0720130091234"],
    ["Ravi Teja Yadav", 3, "Shamshabad", "TS1320150023411"],
    ["Narsimha Chary", 4, "Kukatpally", "TS0920090067120"],
    ["Balaraju Mudiraj", 5, "Uppal", "AP2820120034455"],
    ["Pavan Kalyan Reddy", 6, "LB Nagar", "TS0820180012987"],
  ];
  for (const [name, n, place, dl] of drivers) {
    await create("driver:" + name, "/api/drivers", { name, phone: phone(n), place, dl_number: dl }, (d) => id(d?.driver ?? d));
  }
}

async function stageMoney() {
  console.log("== money: clients, loans, fundings");
  const clientType = await lookupValue("client_type", "corporate|primary|company");
  const loanType = await lookupValue("loan_type", "vehicle|bus|commercial");
  const firm = state["entity:firm"];

  const clients = [
    ["client:vasavi", "Vasavi Infra Projects Pvt Ltd", "COMPANY", "Hitech City, Hyderabad", "36AABCV4521K1Z7", 0],
    ["client:kakatiya", "Kakatiya Textiles Ltd", "COMPANY", "Warangal", "36AAACK1190D1Z2", 0],
    ["client:deccan", "Deccan Public School", "COMPANY", "Secunderabad", null, 0],
    ["client:lakshmi", "Lakshmi Narayana Reddy", "INDIVIDUAL", "Kompally", null, 0],
    ["client:sai", "Sai Ganesh Travels", "COMPANY", "Dilsukhnagar", "36ABKPS7788L1Z5", 12000.5],
  ];
  for (const [key, name, kind, location, gst, opening] of clients) {
    const payload = { name, party_kind: kind, location, gst_number: gst };
    if (kind === "INDIVIDUAL") {
      // An individual client must be linked to a person record (entity).
      const person = await create("entity:" + key, "/api/entities", { name, entity_kind: "PERSON", relationship: "EXTERNAL", phone: phone(40) }, (d) => id(d?.entity ?? d));
      if (person) payload.entity_id = person;
    }
    if (clientType) payload.client_type = clientType;
    if (opening) { payload.opening_balance = opening; payload.opening_date = "2026-04-01"; }
    await create(key, "/api/clients", payload, (d) => id(d?.client ?? d));
  }

  // Ledger: bills and part-payments (some with paise).
  const ledger = [
    ["client:vasavi", [
      ["BILL", 148500, "2026-09-30", "INV-2026-0911", "2026-09"],
      ["PAYMENT", 100000, "2026-10-12", null, null, "NEFT"],
      ["BILL", 152750.5, "2026-10-31", "INV-2026-1014", "2026-10"],
      ["BILL", 149000, "2026-11-30", "INV-2026-1107", "2026-11"],
    ]],
    ["client:kakatiya", [
      ["BILL", 86400, "2026-10-31", "INV-2026-1019", "2026-10"],
      ["PAYMENT", 86400, "2026-11-14", null, null, "UPI"],
      ["BILL", 91200, "2026-11-30", "INV-2026-1120", "2026-11"],
    ]],
    ["client:deccan", [
      ["BILL", 64800, "2026-11-30", "INV-2026-1131", "2026-11"],
      ["PAYMENT", 30000, "2026-12-01", null, null, "CASH"],
    ]],
    ["client:lakshmi", [["BILL", 18500, "2026-11-22", "INV-2026-1124", null]]],
  ];
  for (const [ckey, rows] of ledger) {
    const cid = state[ckey];
    if (!cid) continue;
    for (const [type, amount, date, inv, period, method] of rows) {
      const key = `entry:${ckey}:${date}:${type}`;
      const payload = { entry_type: type, amount, entry_date: date };
      if (type === "BILL") { payload.direction = "DEBIT"; payload.invoice_no = inv; if (period) payload.period_month = period; payload.description = "Monthly staff transport"; }
      else { payload.direction = "CREDIT"; payload.payment_method = method; }
      await create(key, `/api/clients/${cid}/entries`, payload, (d) => id(d?.entry ?? d) ?? true);
    }
  }

  // Loans on three of the buses.
  const loans = [
    ["loan:bus1", "lender:hdfc", "vehicle:TS09UB4521", 2450000, 52900, 5, "2024-06-05", 60, "NACH"],
    ["loan:bus2", "lender:sbi", "vehicle:TS09UC1187", 3150000, 67450, 10, "2025-02-10", 60, "ECS"],
    ["loan:tt1", "lender:shriram", "vehicle:TS08UA7733", 1480000, 41300, 7, "2025-08-07", 48, "NACH"],
  ];
  for (const [key, lender, veh, principal, emi, day, first, n, mandate] of loans) {
    if (!firm || !state[lender] || !state[veh]) { issue(key, { kind: "skipped", why: "missing firm, lender or vehicle" }); continue; }
    const payload = {
      borrower_entity_id: firm,
      lender_id: state[lender],
      vehicle_id: state[veh],
      principal_amount: principal,
      emi_amount: emi,
      emi_day_of_month: day,
      first_emi_date: first,
      total_installments: n,
      start_date: first,
      mandate_type: mandate,
      notes: "Vehicle purchase loan",
    };
    if (loanType) payload.loan_type = loanType;
    if (state["bank:hdfc"]) payload.debit_account_id = state["bank:hdfc"];
    await create(key, "/api/loans", payload, (d) => d?.loan?.id ?? id(d));
  }

  // Private fundings.
  if (firm && state["lender:private1"]) {
    await create("funding:b1", "/api/fundings", {
      direction: "BORROWED",
      funder_id: state["lender:private1"],
      borrower_entity_id: firm,
      amount: 500000,
      start_date: "2026-05-10",
      interest_mode: "PERCENT",
      roi: 1.5,
      roi_basis: "MONTHLY",
      interest_due_day: 10,
      notes: "Working capital for diesel and tyres",
    }, (d) => d?.funding?.id ?? id(d));
  }
}

const isoDay = (y, m, d) => `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

async function stagePayments() {
  console.log("== payments: EMIs and funding interest");
  const today = "2026-12-02";
  const loans = [["loan:bus1", "2024-06-05", 52900, 5], ["loan:bus2", "2025-02-10", 67450, 10], ["loan:tt1", "2025-08-07", 41300, 7]];
  for (const [key, first, emi, day] of loans) {
    const loanId = state[key];
    if (!loanId) continue;
    const detail = await api("GET", `/api/loans/${loanId}`);
    const installments = detail.body?.data?.installments ?? [];
    if (!installments.length) { issue(key + ":detail", { kind: "unexpected-shape", body: Object.keys(detail.body?.data ?? {}) }); continue; }
    for (const inst of installments) {
      const due = String(inst.due_date).slice(0, 10);
      if (due > today) continue;
      // Leave the second bus's November EMI unpaid so there is a genuinely overdue instalment.
      if (key === "loan:bus2" && due === "2026-11-10") continue;
      const pkey = `pay:${key}:${due}`;
      await create(pkey, `/api/loans/${loanId}/payments`, {
        installment_id: inst.id, amount: emi, paid_on: due, payment_method: "NACH", payment_type: "EMI",
      }, (d) => id(d?.payment ?? d) ?? true);
    }
  }
  if (state["loan:bus1"]) {
    await create("pay:loan:bus1:charge", `/api/loans/${state["loan:bus1"]}/payments`, {
      amount: 1180.5, paid_on: "2026-10-18", payment_method: "MANUAL", payment_type: "CHARGE", notes: "Cheque-bounce charge incl. GST",
    }, (d) => id(d?.payment ?? d) ?? true);
  }

  const f = state["funding:b1"];
  if (f) {
    for (const [m, d] of [[6, 10], [7, 10], [8, 10], [9, 10], [10, 10], [11, 10]]) {
      await create(`fund:interest:${m}`, `/api/fundings/${f}/entries`, { entry_type: "INTEREST_PAID", amount: 7500, entry_date: isoDay(2026, m, d), payment_method: "UPI" }, (x) => id(x?.entry ?? x) ?? true);
    }
    await create("fund:repay1", `/api/fundings/${f}/entries`, { entry_type: "PRINCIPAL_REPAID", amount: 100000, entry_date: "2026-10-20", payment_method: "NEFT", description: "Part repayment after Dussehra bookings" }, (x) => id(x?.entry ?? x) ?? true);
  }
}

async function stageDriverOps() {
  console.log("== driver ops: salary rates, attendance, advances");
  const salaries = { "Srinivas Goud": 28000, "Mohammed Ismail": 26500, "Ravi Teja Yadav": 24000, "Narsimha Chary": 25500, "Balaraju Mudiraj": 22000, "Pavan Kalyan Reddy": 21000 };
  for (const [name, salary] of Object.entries(salaries)) {
    const did = state["driver:" + name];
    if (!did) continue;
    await create(`rate:${name}`, `/api/driver-salaries/${did}/rates`, { effective_month: "2026-01", monthly_salary: salary, note: "Joining rate" }, (x) => id(x?.rate ?? x) ?? true);
  }

  const drivers = Object.keys(salaries).map((n) => [n, state["driver:" + n]]).filter(([, d]) => d);
  const marks = {
    "2026-11-08": { "Mohammed Ismail": "ABSENT" },
    "2026-11-09": { "Mohammed Ismail": "LEAVE" },
    "2026-11-14": { "Narsimha Chary": "LEAVE" },
    "2026-11-15": { "Narsimha Chary": "LEAVE" },
    "2026-11-21": { "Balaraju Mudiraj": "ABSENT" },
  };
  const days = [];
  for (let d = 1; d <= 30; d++) days.push(isoDay(2026, 11, d));
  days.push("2026-12-01", "2026-12-02");
  for (const date of days) {
    const key = `att:${date}`;
    if (state[key]) continue;
    const entries = drivers.map(([name, did]) => {
      const status = marks[date]?.[name];
      return status ? { driver_id: did, shifts: [], status } : { driver_id: did, shifts: ["A", "B", "C"], status: null };
    });
    const res = await api("PUT", "/api/driver-attendance", { date, entries });
    if (res.status >= 200 && res.status < 300 && res.body?.success !== false) { state[key] = true; save(); }
    else issue(key, { kind: res.status >= 500 ? "server-error" : "refused", status: res.status, error: res.body?.error });
  }
  console.log("  attendance days saved:", days.filter((d) => state[`att:${d}`]).length);

  const adv = state["driver:Ravi Teja Yadav"];
  if (adv) await create("sal:adv:ravi", `/api/driver-salaries/${adv}/entries`, { entry_type: "ADVANCE", amount: 5000, entry_date: "2026-11-12", period_month: "2026-11", description: "Advance for family function" }, (x) => id(x?.entry ?? x) ?? true);
  const ded = state["driver:Srinivas Goud"];
  if (ded) await create("sal:ded:srinivas", `/api/driver-salaries/${ded}/entries`, { entry_type: "DEDUCTION", amount: 750.5, entry_date: "2026-11-20", period_month: "2026-11", description: "Traffic challan, Outer Ring Road" }, (x) => id(x?.entry ?? x) ?? true);
}

async function stageOps() {
  console.log("== ops: diesel, repair");
  const fills = [
    ["vehicle:TS09UB4521", "Srinivas Goud", [["2026-10-04", 118200, 142.4, 91.62, "full"], ["2026-10-14", 118960, 96.8, 91.84, "full"], ["2026-10-27", 119910, 118.0, 92.10, "full"], ["2026-11-08", 120805, 104.6, 91.95, "full"], ["2026-11-21", 121790, 121.3, 92.30, "full"]]],
    ["vehicle:TS09UC1187", "Mohammed Ismail", [["2026-10-06", 84120, 160.2, 91.62, "full"], ["2026-10-19", 85140, 131.5, 91.90, "full"], ["2026-11-03", 86230, 148.7, 92.05, "full"], ["2026-11-24", 87410, 139.9, 92.30, "full"]]],
    ["vehicle:TS08UA7733", "Ravi Teja Yadav", [["2026-10-09", 61400, 58.4, 91.70, "full"], ["2026-10-30", 62320, 66.2, 92.00, "full"], ["2026-11-17", 63290, 61.9, 92.15, "full"]]],
  ];
  for (const [vkey, driver, rows] of fills) {
    const vid = state[vkey];
    if (!vid) continue;
    for (const [date, odo, litres, price, type] of rows) {
      await create(`diesel:${vkey}:${date}`, "/api/diesel-records", {
        vehicle_id: vid, driver_name: driver, fill_date: date, current_odo: odo, fuel_litres: litres, price_per_l: price, fill_type: type,
        station: "HP Petrol Pump, Medchal", payment_method: "Cash",
      }, (x) => id(x?.record ?? x) ?? true);
    }
  }

  const tech = await create("tech:mahesh", "/api/technicians", {
    name: "Mahesh Auto Works (Mahesh Kumar)", phone: "9849033120", location: "Balanagar", specializations: ["Mechanical", "Clutch & Gearbox"],
  }, (x) => id(x?.technician ?? x));

  const vendor = await create("vendor:spares", "/api/vendors", {
    name: "Hyderabad Auto Spares", phone: "9908877120", location: "Jeedimetla",
  }, (x) => id(x?.vendor ?? x));

  const v4 = state["vehicle:TS09UD0456"];
  if (v4 && tech && vendor) {
    await create("repair:tt2:clutch", "/api/repair-records", {
      vehicle_id: v4, technician_id: tech, category: "mechanical", repair_date: "2026-11-18", cost: 18650.5,
      issues: ["Clutch slipping"], description: "Clutch plate and pressure plate replaced; gearbox oil changed.",
      parts: [{ part_name: "Clutch plate", vendor_id: vendor, cost: 9800, purchase_date: "2026-11-18", warranty_duration: 6, warranty_duration_unit: "months" }, { part_name: "Pressure plate", vendor_id: vendor, cost: 6200, purchase_date: "2026-11-18", warranty_duration: 6, warranty_duration_unit: "months" }],
    }, (x) => id(x?.record ?? x) ?? true);
  }
}

// A tiny but genuine PDF, so previews and downloads have something real to open.
const PDF_TEXT = "%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 300 120]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>endobj\n4 0 obj<</Length 60>>stream\nBT /F1 14 Tf 20 60 Td (Sample document - dev data) Tj ET\nendstream endobj\n5 0 obj<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF";

async function uploadDoc(vehicleId, type, label) {
  return page.evaluate(async ({ vehicleId, type, label, pdf }) => {
    const f = new FormData();
    f.set("file", new File([pdf.replace("Sample document - dev data", label)], `${type}.pdf`, { type: "application/pdf" }));
    f.set("vehicleId", String(vehicleId));
    f.set("documentType", type);
    const r = await fetch("/api/vehicles/documents", { method: "POST", body: f });
    const j = await r.json().catch(() => null);
    return { status: r.status, path: j?.data?.filePath ?? null, error: j?.error ?? null };
  }, { vehicleId, type, label, pdf: PDF_TEXT });
}

async function stageDocs() {
  console.log("== vehicle documents and validity dates");
  const types = [["rc_url", "Registration Certificate"], ["insurance_url", "Insurance Policy"], ["fc_url", "Fitness Certificate"], ["permit_url", "Permit"], ["pollution_url", "Pollution Certificate"], ["tax_url", "Road Tax Receipt"]];
  // [vehicle, insurance start, insurance end, fc start, fc end]: a spread, so expiry filters have something to find.
  const dates = {
    "TS09UB4521": ["2026-03-12", "2027-03-11", "2025-09-20", "2027-09-19"],
    "TS09UC1187": ["2026-01-05", "2026-12-12", "2025-06-30", "2027-06-29"], // insurance ends in 10 days
    "TS08UA7733": ["2025-12-20", "2026-12-19", "2026-02-01", "2028-01-31"], // insurance ends in 17 days
    "TS09UD0456": ["2025-11-01", "2026-10-31", "2024-12-10", "2026-12-09"], // insurance expired, FC ends in 7 days
    "AP28TB9021": ["2026-06-18", "2027-06-17", "2025-05-02", "2027-05-01"],
    "TS07FK3310": ["2026-08-09", "2027-08-08", "2025-08-09", "2027-08-08"],
    "TS12UE6674": ["2026-04-22", "2027-04-21", "2025-10-15", "2027-10-14"],
    "TS10UF2209": ["2026-10-03", "2027-10-02", "2026-03-27", "2028-03-26"],
  };
  for (const [num, [is, ie, fs_, fe]] of Object.entries(dates)) {
    const vid = state["vehicle:" + num];
    if (!vid) continue;
    for (const [type, label] of types) {
      const key = `doc:${num}:${type}`;
      if (state[key]) continue;
      const res = await uploadDoc(vid, type, `${label} ${num}`);
      if (res.status === 201) { state[key] = res.path; save(); }
      else issue(key, { kind: res.status >= 500 ? "server-error" : "refused", status: res.status, error: res.error });
    }
    const dkey = `dates:${num}`;
    if (!state[dkey]) {
      const res = await api("PUT", "/api/vehicles", { id: vid, insurance_start_date: is, insurance_end_date: ie, fc_start_date: fs_, fc_end_date: fe });
      if (res.status >= 200 && res.status < 300 && res.body?.success !== false) { state[dkey] = true; save(); console.log("  + " + dkey); }
      else issue(dkey, { kind: res.status >= 500 ? "server-error" : "refused", status: res.status, error: res.body?.error });
    }
  }
}

async function stageTrips() {
  console.log("== trips and bookings");
  const v = (n) => state["vehicle:" + n];
  const d = (n) => state["driver:" + n];
  const trips = [
    ["trip:vasavi-offsite", v("TS09UB4521"), d("Srinivas Goud"), "Vasavi Infra Projects Pvt Ltd", "9848122210", "Hitech City", "Srisailam", "2026-11-15", "2026-11-16", 46500, [["Diesel", 11200], ["Driver", 1800], ["Toll and parking", 1450.5]]],
    ["trip:school-picnic", v("TS09UC1187"), d("Mohammed Ismail"), "Deccan Public School", "9848099001", "Secunderabad", "Nagarjuna Sagar", "2026-11-22", "2026-11-22", 38000, [["Diesel", 9300], ["Driver", 900], ["Toll and parking", 720]]],
    ["trip:wedding", v("TS08UA7733"), d("Ravi Teja Yadav"), "Ramesh Goud", "9391100456", "Kompally", "Vijayawada", "2026-11-28", "2026-11-29", 29500, [["Diesel", 6100], ["Driver", 1500], ["Toll and parking", 1180]]],
  ];
  // Clear rows an earlier run made through the legacy standalone route: no screen lists them.
  for (const [key] of trips) {
    const legacy = state[key];
    if (legacy && !state["moved:" + key]) {
      const del = await api("DELETE", `/api/external-trips?id=${legacy}`);
      if (del.status >= 200 && del.status < 300) { state["moved:" + key] = true; delete state[key]; save(); console.log(`  - removed legacy ${key}`); }
      else issue("legacy-delete:" + key, { kind: "refused", status: del.status, error: del.body?.error });
    }
  }
  // The real "Record Completed Trip" flow: a completed booking with cost items.
  for (const [key, vehicle, driver, customer, cphone, from, to, start, end, received, costs] of trips) {
    if (!vehicle || !driver) continue;
    await create(key + ":done", "/api/trip-bookings/complete", {
      vehicle_id: vehicle, driver_id: driver, trip_type: "external_user", customer_name: customer, customer_phone: cphone,
      from_location: from, to_location: to, start_date: start, end_date: end, amount_received: received,
      cost_items: costs.map(([label, amount]) => ({ label, amount })),
    }, (x) => id(x?.booking ?? x?.trip ?? x) ?? true);
  }
  const bookings = [
    ["booking:wedding2", "Anitha Rao", "9440123987", "Kukatpally", "Tirupati", "2026-12-12", "2026-12-14", "TEMPO_TRAVELLER", 17, v("TS08UA7733"), d("Ravi Teja Yadav"), 42000, 10000],
    ["booking:corporate", "Kakatiya Textiles Ltd", "9848033377", "Warangal", "Hyderabad", "2026-12-18", "2026-12-18", "BUS", 45, v("TS09UB4521"), d("Srinivas Goud"), 26500, 5000],
  ];
  for (const [key, customer, cphone, from, to, start, end, vtype, seats, vehicle, driver, quoted, advance] of bookings) {
    await create(key, "/api/trip-bookings", {
      customer_name: customer, customer_phone: cphone, from_location: from, to_location: to, start_date: start, end_date: end,
      vehicle_type: vtype, seating_capacity: seats, vehicle_id: vehicle, driver_id: driver, quoted_amount: quoted, advance_amount: advance,
    }, (x) => id(x?.booking ?? x) ?? true);
  }
}

async function stageSalaryPlus() {
  console.log("== salary extras: per-trip driver, two-shift driver, settled October");
  const per = state["driver:Pavan Kalyan Reddy"];
  if (per) {
    await create("paytype:pavan", `/api/driver-salaries/${per}/pay-type`, { effective_month: "2026-11", pay_type: "PER_TRIP", rate_per_trip: 900, note: "Moved to per-trip pay" }, (x) => id(x?.pay_type ?? x) ?? true);
    await create("tripcount:pavan:nov", `/api/driver-salaries/${per}/trip-count`, { period_month: "2026-11", trip_count: 22, note: "From the trip register" }, (x) => id(x?.trip_count ?? x) ?? true);
  }
  const two = state["driver:Balaraju Mudiraj"];
  if (two) await create("shifts:balaraju", `/api/driver-attendance/shift-counts/${two}`, { effective_month: "2026-12", shift_count: 2, note: "Runs the day shifts only from December" }, (x) => id(x?.shift_count ?? x) ?? true);

  // Settle October for every monthly driver, paying exactly the net the server works out.
  const res = await api("GET", "/api/driver-salaries?month=2026-10");
  const rows = res.body?.data?.drivers ?? [];
  for (const r of rows) {
    const did = r.driver_id ?? r.id;
    if (!did || r.pay_type === "PER_TRIP" || state[`settle:${did}:2026-10`]) continue;
    const out = await api("POST", `/api/driver-salaries/${did}/settle`, { period_month: "2026-10", amount_paid: r.net_pay, note: "Paid by bank transfer" });
    if (out.status >= 200 && out.status < 300 && out.body?.success !== false) { state[`settle:${did}:2026-10`] = true; save(); console.log(`  + settled ${r.name} ${r.net_pay}`); }
    else issue(`settle:${r.name}`, { kind: out.status >= 500 ? "server-error" : "refused", status: out.status, error: out.body?.error, net: r.net_pay });
  }
  if (!rows.length) issue("settle:october", { kind: "unexpected-shape", note: "no drivers in the October salaries response", keys: Object.keys(res.body?.data ?? {}) });
}

/** Phone pass: visit the main screens at 390px on the seeded data, screenshot each and flag problems. */
async function stageScreens() {
  console.log("== screens at 390px");
  await page.setViewportSize({ width: 390, height: 844 });
  const shotDir = path.join(DIR, "screens");
  fs.mkdirSync(shotDir, { recursive: true });
  const pages = [
    "/admin", "/admin/vehicles", `/admin/vehicles/${state["vehicle:TS09UC1187"] ?? 2}`, "/admin/drivers", "/admin/attendance", "/admin/salaries",
    "/admin/loans", `/admin/loans/${state["loan:bus2"] ?? 2}`, `/admin/fundings/${state["funding:b1"] ?? 1}`, "/admin/clients", `/admin/clients/${state["client:vasavi"] ?? 1}`,
    "/admin/diesel-records", "/admin/repair-records", "/admin/warranty", "/admin/external-trips", "/admin/trip-bookings", "/admin/technicians", "/admin/bank-accounts", "/admin/entities", "/admin/reports",
  ];
  const report = [];
  for (const p of pages) {
    const errors = [];
    const onConsole = (m) => { if (m.type() === "error") errors.push(m.text().slice(0, 160)); };
    page.on("console", onConsole);
    await page.goto(BASE + p, { waitUntil: "networkidle" }).catch(() => {});
    await page.waitForTimeout(1200);
    const info = await page.evaluate(() => {
      const w = window.innerWidth;
      const wide = [...document.querySelectorAll("body *")].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.right > w + 2 && getComputedStyle(e).position !== "fixed"; }).length;
      const text = document.body.innerText;
      return {
        overflowX: document.documentElement.scrollWidth > w + 1,
        widerThanScreen: wide,
        badText: ["NaN", "undefined", "[object Object]", "Invalid Date", "null"].filter((t) => text.includes(t)),
        notFound: /Page not found|404/.test(text) && text.length < 400,
        rupees: (text.match(/₹[-\d,]+(?:\.\d+)?/g) || []).length,
        title: document.title,
      };
    });
    page.off("console", onConsole);
    const name = p.replace(/\//g, "_").replace(/^_/, "") || "root";
    await page.screenshot({ path: path.join(shotDir, name + ".png"), fullPage: false });
    const row = { page: p, ...info, consoleErrors: [...new Set(errors)] };
    report.push(row);
    const flags = [info.overflowX && "OVERFLOW-X", info.badText.length && "BAD-TEXT:" + info.badText.join("/"), info.notFound && "404", errors.length && `console:${errors.length}`].filter(Boolean);
    console.log(`  ${p} ${flags.length ? "!! " + flags.join(" ") : "ok"} (₹ figures: ${info.rupees})`);
  }
  fs.writeFileSync(path.join(DIR, "screens-report.json"), JSON.stringify(report, null, 2));
}

async function stageVerify() {
  console.log("== verify: saving the app's own figures for checking");
  const targets = {
    loans: "/api/loans?page=1&page_size=50",
    clients: "/api/clients?page=1&page_size=50",
    fundings: "/api/fundings?direction=BORROWED&page=1&page_size=50",
    funding1: state["funding:b1"] ? `/api/fundings/${state["funding:b1"]}` : null,
    loan1: state["loan:bus1"] ? `/api/loans/${state["loan:bus1"]}` : null,
    loan2: state["loan:bus2"] ? `/api/loans/${state["loan:bus2"]}` : null,
    loan3: state["loan:tt1"] ? `/api/loans/${state["loan:tt1"]}` : null,
    salaries: "/api/driver-salaries?month=2026-11",
    attendance: "/api/driver-attendance?month=2026-11",
    diesel: "/api/diesel-records?page=1&page_size=50",
    repairs: "/api/repair-records?page=1&page_size=50",
    trips: "/api/external-trips?page=1&page_size=50",
    bookings: "/api/trip-bookings?page=1&page_size=50",
    salariesOct: "/api/driver-salaries?month=2026-10",
    salariesNov: "/api/driver-salaries?month=2026-11",
    vehicles: "/api/vehicles?page=1&page_size=50",
  };
  for (const [name, url] of Object.entries(targets)) {
    if (!url) continue;
    const res = await api("GET", url);
    fs.writeFileSync(path.join(DIR, `verify-${name}.json`), JSON.stringify(res, null, 2));
    console.log(`  ${name}: ${res.status}`);
    if (res.status !== 200) issue("verify:" + name, { kind: "read-failed", status: res.status, error: res.body?.error });
  }
}

async function main() {
  const stages = process.argv.slice(2).length ? process.argv.slice(2) : ["all"];
  const ctx = await chromium.launchPersistentContext(path.join(DIR, "profile"), { headless: false, viewport: { width: 1280, height: 900 } });
  page = ctx.pages()[0] || (await ctx.newPage());
  try {
    await waitForLogin();
    await page.goto(BASE + "/admin");
    // Refuse to pile fresh data onto old data: after the wipe there should be nothing but
    // what an earlier run of this script created.
    const existing = await api("GET", "/api/vehicles?page=1&page_size=1");
    const total = existing.body?.data?.total ?? 0;
    const mine = Object.keys(state).filter((k) => k.startsWith("vehicle:")).length;
    if (total > mine && !process.env.SEED_FORCE) {
      console.log(`ABORT: the database already has ${total} vehicles (this script made ${mine}). Run the wipe first, or set SEED_FORCE=1.`);
      return;
    }
    const want = (s) => stages.includes("all") || stages.includes(s);
    if (want("base")) await stageBase();
    if (want("drivers")) await stageDrivers();
    if (want("money")) await stageMoney();
    if (want("payments")) await stagePayments();
    if (want("driverops")) await stageDriverOps();
    if (want("ops")) await stageOps();
    if (want("docs")) await stageDocs();
    if (want("trips")) await stageTrips();
    if (want("salaryplus")) await stageSalaryPlus();
    if (want("screens")) await stageScreens();
    if (want("verify")) await stageVerify();
    console.log(`DONE. created: ${Object.keys(state).length}, issues: ${issues.length}. Files in ${DIR}`);
  } finally {
    await ctx.close();
  }
}

main().catch((e) => { console.error("SEED_ERROR", e.message); process.exit(1); });

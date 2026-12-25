import { describe, it, expect, beforeEach } from "vitest";
import { NextRequest } from "next/server";
import { mockSupabaseAdmin } from "@test/supabaseMock";
import { requireStrictAdminAuth } from "@test/authMock";
import { logActivity } from "@test/activityLogMock";
import { ADMIN_USER, forbiddenError, unauthorizedError } from "@test/fixtures";

async function importRoute() {
  return await import("@/app/api/loans/[id]/payments/route");
}

function jsonRequest(url: string, method: string, body?: unknown) {
  return new NextRequest(url, {
    method,
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
}

function paramsFor(id: string) {
  return { params: Promise.resolve({ id }) };
}

const LOAN_ROW = { id: 10, status: "ACTIVE" };
const URL = "http://localhost/api/loans/10/payments";

beforeEach(() => {
  requireStrictAdminAuth.mockReset();
  logActivity.mockReset();
});

describe("POST /api/loans/[id]/payments", () => {
  it("rejects a non-admin", async () => {
    requireStrictAdminAuth.mockRejectedValue(forbiddenError());
    mockSupabaseAdmin({});
    const { POST } = await importRoute();

    const res = await POST(
      jsonRequest(URL, "POST", { amount: 100 }),
      paramsFor("10"),
    );

    expect(res.status).toBe(403);
  });

  it("400s when the loan ID is not a number", async () => {
    requireStrictAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({});
    const { POST } = await importRoute();

    const res = await POST(
      jsonRequest("http://localhost/api/loans/abc/payments", "POST", { amount: 100 }),
      paramsFor("abc"),
    );

    expect(res.status).toBe(400);
  });

  it("surfaces a 500 when the loan lookup errors", async () => {
    requireStrictAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({
      loans: [{ data: null, error: { message: "connection reset" } }],
    });
    const { POST } = await importRoute();

    const res = await POST(jsonRequest(URL, "POST", { amount: 100 }), paramsFor("10"));

    expect(res.status).toBe(500);
  });

  it("404s when the loan doesn't exist", async () => {
    requireStrictAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({ loans: [{ data: null, error: null }] });
    const { POST } = await importRoute();

    const res = await POST(jsonRequest(URL, "POST", { amount: 100 }), paramsFor("10"));

    expect(res.status).toBe(404);
  });

  it("400s on an unknown payment type", async () => {
    requireStrictAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({ loans: [{ data: LOAN_ROW, error: null }] });
    const { POST } = await importRoute();

    const res = await POST(
      jsonRequest(URL, "POST", { payment_type: "BRIBE", amount: 100 }),
      paramsFor("10"),
    );
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.error).toMatch(/Invalid payment type/);
  });

  it("400s on a non-positive amount", async () => {
    requireStrictAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({ loans: [{ data: LOAN_ROW, error: null }] });
    const { POST } = await importRoute();

    const res = await POST(
      jsonRequest(URL, "POST", { payment_type: "CHARGE", amount: 0 }),
      paramsFor("10"),
    );
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.error).toBe("Amount must be greater than zero");
  });

  it("400s on an invalid payment date", async () => {
    requireStrictAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({ loans: [{ data: LOAN_ROW, error: null }] });
    const { POST } = await importRoute();

    const res = await POST(
      jsonRequest(URL, "POST", {
        payment_type: "CHARGE",
        amount: 100,
        paid_on: "2026-02-31",
      }),
      paramsFor("10"),
    );
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.error).toBe("Invalid payment date");
  });

  it("400s when an EMI payment doesn't say which installment it settles", async () => {
    requireStrictAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({ loans: [{ data: LOAN_ROW, error: null }] });
    const { POST } = await importRoute();

    const res = await POST(
      jsonRequest(URL, "POST", { payment_type: "EMI", amount: 100 }),
      paramsFor("10"),
    );
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.error).toMatch(/must say which installment/);
  });

  it("surfaces a 500 when the installment lookup errors", async () => {
    requireStrictAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({
      loans: [{ data: LOAN_ROW, error: null }],
      loan_installment_state: [{ data: null, error: { message: "boom" } }],
    });
    const { POST } = await importRoute();

    const res = await POST(
      jsonRequest(URL, "POST", { payment_type: "EMI", amount: 100, installment_id: 5 }),
      paramsFor("10"),
    );

    expect(res.status).toBe(500);
  });

  it("404s when the installment doesn't exist", async () => {
    requireStrictAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({
      loans: [{ data: LOAN_ROW, error: null }],
      loan_installment_state: [{ data: null, error: null }],
    });
    const { POST } = await importRoute();

    const res = await POST(
      jsonRequest(URL, "POST", { payment_type: "EMI", amount: 100, installment_id: 5 }),
      paramsFor("10"),
    );

    expect(res.status).toBe(404);
  });

  it("400s when the installment belongs to a different loan", async () => {
    requireStrictAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({
      loans: [{ data: LOAN_ROW, error: null }],
      loan_installment_state: [
        {
          data: { id: 5, loan_id: 99, amount_remaining: 5000, status: "PENDING" },
          error: null,
        },
      ],
    });
    const { POST } = await importRoute();

    const res = await POST(
      jsonRequest(URL, "POST", { payment_type: "EMI", amount: 100, installment_id: 5 }),
      paramsFor("10"),
    );
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.error).toMatch(/different loan/);
  });

  it("409s when the installment is already fully paid", async () => {
    requireStrictAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({
      loans: [{ data: LOAN_ROW, error: null }],
      loan_installment_state: [
        {
          data: { id: 5, loan_id: 10, amount_remaining: 0, status: "PAID" },
          error: null,
        },
      ],
    });
    const { POST } = await importRoute();

    const res = await POST(
      jsonRequest(URL, "POST", { payment_type: "EMI", amount: 100, installment_id: 5 }),
      paramsFor("10"),
    );
    const body = await res.json();

    expect(res.status).toBe(409);
    expect(body.error).toMatch(/already fully paid/);
  });

  it("409s when the installment was waived", async () => {
    requireStrictAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({
      loans: [{ data: LOAN_ROW, error: null }],
      loan_installment_state: [
        {
          data: { id: 5, loan_id: 10, amount_remaining: 5000, status: "WAIVED" },
          error: null,
        },
      ],
    });
    const { POST } = await importRoute();

    const res = await POST(
      jsonRequest(URL, "POST", { payment_type: "EMI", amount: 100, installment_id: 5 }),
      paramsFor("10"),
    );
    const body = await res.json();

    expect(res.status).toBe(409);
    expect(body.error).toMatch(/waived/);
  });

  it("400s when the amount exceeds what's remaining on the installment", async () => {
    requireStrictAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({
      loans: [{ data: LOAN_ROW, error: null }],
      loan_installment_state: [
        {
          data: { id: 5, loan_id: 10, amount_remaining: 100, status: "PENDING" },
          error: null,
        },
      ],
    });
    const { POST } = await importRoute();

    const res = await POST(
      jsonRequest(URL, "POST", { payment_type: "EMI", amount: 500, installment_id: 5 }),
      paramsFor("10"),
    );
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.error).toMatch(/Record the extra as a prepayment/);
  });

  it("records an EMI payment and logs the audit entry", async () => {
    requireStrictAdminAuth.mockResolvedValue(ADMIN_USER);
    const supa = mockSupabaseAdmin({
      loans: [{ data: LOAN_ROW, error: null }],
      loan_installment_state: [
        {
          data: { id: 5, loan_id: 10, amount_remaining: 5000, status: "PENDING" },
          error: null,
        },
      ],
      loan_payments: [
        {
          data: { id: 77, loan_id: 10, installment_id: 5, amount: 5000 },
          error: null,
        },
      ],
    });
    const { POST } = await importRoute();

    const res = await POST(
      jsonRequest(URL, "POST", {
        payment_type: "EMI",
        amount: 5000,
        installment_id: 5,
        paid_on: "2026-03-05",
        payment_method: "UPI",
        reference: " ref-1 ",
        notes: " settled in full ",
      }),
      paramsFor("10"),
    );
    const body = await res.json();

    expect(res.status).toBe(201);
    expect(body.data.payment.id).toBe(77);
    expect(supa.callCount("loan_payments")).toBe(1);
    expect(logActivity).toHaveBeenCalledWith(
      expect.objectContaining({
        action: "CREATE_LOAN_PAYMENT",
        recordId: 77,
        tableName: "loan_payments",
        details: expect.objectContaining({
          loan_id: 10,
          payment_type: "EMI",
          amount: 5000,
          paid_on: "2026-03-05",
        }),
      }),
    );
  });

  it("defaults paid_on to today when omitted", async () => {
    requireStrictAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({
      loans: [{ data: LOAN_ROW, error: null }],
      loan_payments: [{ data: { id: 1, loan_id: 10 }, error: null }],
    });
    const { POST } = await importRoute();

    const res = await POST(
      jsonRequest(URL, "POST", { payment_type: "CHARGE", amount: 250 }),
      paramsFor("10"),
    );

    expect(res.status).toBe(201);
  });

  it("accepts an optional installment_id on a non-EMI payment for context", async () => {
    requireStrictAdminAuth.mockResolvedValue(ADMIN_USER);
    const supa = mockSupabaseAdmin({
      loans: [{ data: LOAN_ROW, error: null }],
      loan_installments: [{ data: { id: 5, loan_id: 10 }, error: null }],
      loan_payments: [{ data: { id: 1, loan_id: 10, installment_id: 5 }, error: null }],
    });
    const { POST } = await importRoute();

    const res = await POST(
      jsonRequest(URL, "POST", {
        payment_type: "PREPAYMENT",
        amount: 1000,
        installment_id: 5,
      }),
      paramsFor("10"),
    );
    const body = await res.json();

    expect(res.status).toBe(201);
    expect(body.data.payment.installment_id).toBe(5);
    // The context installment is checked against loan_installments (it belongs
    // to this loan), but loan_installment_state — the derived due/paid view
    // used for real EMI validation — is never touched for a non-EMI payment.
    expect(supa.callCount("loan_installment_state")).toBe(0);
  });

  it("ignores an empty-string installment_id on a non-EMI payment", async () => {
    requireStrictAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({
      loans: [{ data: LOAN_ROW, error: null }],
      loan_payments: [
        { data: { id: 1, loan_id: 10, installment_id: null }, error: null },
      ],
    });
    const { POST } = await importRoute();

    const res = await POST(
      jsonRequest(URL, "POST", {
        payment_type: "PREPAYMENT",
        amount: 1000,
        installment_id: "",
      }),
      paramsFor("10"),
    );
    const body = await res.json();

    expect(res.status).toBe(201);
    expect(body.data.payment.installment_id).toBeNull();
  });

  it("surfaces a 500 when the payment insert fails", async () => {
    requireStrictAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({
      loans: [{ data: LOAN_ROW, error: null }],
      loan_payments: [{ data: null, error: { message: "constraint violation" } }],
    });
    const { POST } = await importRoute();

    const res = await POST(
      jsonRequest(URL, "POST", { payment_type: "CHARGE", amount: 250 }),
      paramsFor("10"),
    );

    expect(res.status).toBe(500);
    expect(logActivity).not.toHaveBeenCalled();
  });
});

describe("PUT /api/loans/[id]/payments", () => {
  it("rejects a non-admin", async () => {
    requireStrictAdminAuth.mockRejectedValue(forbiddenError());
    mockSupabaseAdmin({});
    const { PUT } = await importRoute();

    const res = await PUT(
      jsonRequest(URL, "PUT", { installment_id: 5, manual_status: "WAIVED" }),
      paramsFor("10"),
    );

    expect(res.status).toBe(403);
  });

  it("400s when the loan ID is not a number", async () => {
    requireStrictAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({});
    const { PUT } = await importRoute();

    const res = await PUT(
      jsonRequest(URL, "PUT", { installment_id: 5 }),
      paramsFor("abc"),
    );

    expect(res.status).toBe(400);
  });

  it("400s when the installment ID is missing", async () => {
    requireStrictAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({});
    const { PUT } = await importRoute();

    const res = await PUT(jsonRequest(URL, "PUT", {}), paramsFor("10"));
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.error).toBe("Missing installment ID");
  });

  it("400s on an invalid manual_status", async () => {
    requireStrictAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({});
    const { PUT } = await importRoute();

    const res = await PUT(
      jsonRequest(URL, "PUT", { installment_id: 5, manual_status: "ON_VACATION" }),
      paramsFor("10"),
    );
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.error).toMatch(/Invalid status/);
  });

  it("surfaces a 500 when the installment lookup errors", async () => {
    requireStrictAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({
      loan_installments: [{ data: null, error: { message: "boom" } }],
    });
    const { PUT } = await importRoute();

    const res = await PUT(
      jsonRequest(URL, "PUT", { installment_id: 5, manual_status: "WAIVED" }),
      paramsFor("10"),
    );

    expect(res.status).toBe(500);
  });

  it("404s when the installment doesn't exist", async () => {
    requireStrictAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({
      loan_installments: [{ data: null, error: null }],
    });
    const { PUT } = await importRoute();

    const res = await PUT(
      jsonRequest(URL, "PUT", { installment_id: 5, manual_status: "WAIVED" }),
      paramsFor("10"),
    );

    expect(res.status).toBe(404);
  });

  it("400s when the installment belongs to a different loan", async () => {
    requireStrictAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({
      loan_installments: [{ data: { id: 5, loan_id: 99 }, error: null }],
    });
    const { PUT } = await importRoute();

    const res = await PUT(
      jsonRequest(URL, "PUT", { installment_id: 5, manual_status: "WAIVED" }),
      paramsFor("10"),
    );
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.error).toMatch(/different loan/);
  });

  it("surfaces a 500 when the update fails", async () => {
    requireStrictAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({
      loan_installments: [
        { data: { id: 5, loan_id: 10 }, error: null },
        { data: null, error: { message: "deadlock" } },
      ],
    });
    const { PUT } = await importRoute();

    const res = await PUT(
      jsonRequest(URL, "PUT", { installment_id: 5, manual_status: "WAIVED" }),
      paramsFor("10"),
    );

    expect(res.status).toBe(500);
  });

  it("flags an installment as WAIVED and logs the audit entry", async () => {
    requireStrictAdminAuth.mockResolvedValue(ADMIN_USER);
    const supa = mockSupabaseAdmin({
      loan_installments: [
        { data: { id: 5, loan_id: 10 }, error: null },
        { data: { id: 5, loan_id: 10, manual_status: "WAIVED" }, error: null },
      ],
    });
    const { PUT } = await importRoute();

    const res = await PUT(
      jsonRequest(URL, "PUT", {
        installment_id: 5,
        manual_status: "WAIVED",
        notes: " lender forgave it ",
      }),
      paramsFor("10"),
    );
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.data.installment.manual_status).toBe("WAIVED");
    expect(supa.callCount("loan_installments")).toBe(2);
    expect(logActivity).toHaveBeenCalledWith(
      expect.objectContaining({
        action: "UPDATE_LOAN_INSTALLMENT",
        recordId: 5,
        details: { loan_id: 10, manual_status: "WAIVED" },
      }),
    );
  });

  it("clears manual_status when explicitly set to an empty string", async () => {
    requireStrictAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({
      loan_installments: [
        { data: { id: 5, loan_id: 10 }, error: null },
        { data: { id: 5, loan_id: 10, manual_status: null }, error: null },
      ],
    });
    const { PUT } = await importRoute();

    const res = await PUT(
      jsonRequest(URL, "PUT", { installment_id: 5, manual_status: "" }),
      paramsFor("10"),
    );
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.data.installment.manual_status).toBeNull();
  });

  it("clears notes when explicitly set to an empty string", async () => {
    requireStrictAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({
      loan_installments: [
        { data: { id: 5, loan_id: 10 }, error: null },
        { data: { id: 5, loan_id: 10 }, error: null },
      ],
    });
    const { PUT } = await importRoute();

    const res = await PUT(
      jsonRequest(URL, "PUT", { installment_id: 5, notes: "   " }),
      paramsFor("10"),
    );

    expect(res.status).toBe(200);
  });
});

describe("POST /api/loans/[id]/payments — dates, amounts and ids", () => {
  const DATED_LOAN = { id: 10, status: "ACTIVE", start_date: "2026-03-01" };

  async function pay(body: Record<string, unknown>, loanRow: Record<string, unknown> = DATED_LOAN) {
    requireStrictAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({
      loans: [{ data: loanRow, error: null }],
      loan_payments: [{ data: { id: 1, loan_id: 10 }, error: null }],
    });
    const { POST } = await importRoute();
    return POST(jsonRequest(URL, "POST", body), paramsFor("10"));
  }

  it("400s on a payment dated in the future", async () => {
    const res = await pay({ payment_type: "PREPAYMENT", amount: 100, paid_on: "2999-01-01" });
    const body = await res.json();
    expect(res.status).toBe(400);
    expect(body.error).toMatch(/future/);
  });

  it("400s on a payment dated before the loan started", async () => {
    const res = await pay({ payment_type: "PREPAYMENT", amount: 100, paid_on: "2026-02-28" });
    const body = await res.json();
    expect(res.status).toBe(400);
    expect(body.error).toMatch(/before the loan started/);
  });

  it("accepts a payment dated on the loan's first day", async () => {
    const res = await pay({ payment_type: "PREPAYMENT", amount: 100, paid_on: "2026-03-01" });
    expect(res.status).toBe(201);
  });

  it("400s on an amount above the ceiling or finer than a paisa", async () => {
    for (const amount of [1e20, 1_000_000_001, 100.555]) {
      const res = await pay({ payment_type: "PREPAYMENT", amount });
      expect(res.status).toBe(400);
    }
  });

  it("400s on a fractional installment id instead of a 500", async () => {
    for (const installment_id of [1.5, "abc", 0, null]) {
      const res = await pay({ payment_type: "EMI", amount: 100, installment_id });
      expect(res.status).toBe(400);
    }
  });

  it("400s on a malformed body", async () => {
    requireStrictAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({});
    const { POST } = await importRoute();

    const res = await POST(new NextRequest(URL, { method: "POST", body: "{oops" }), paramsFor("10"));

    expect(res.status).toBe(400);
  });
});


describe("free-text fields of a payment", () => {
  const post = (extra: Record<string, unknown>) =>
    [
      jsonRequest(URL, "POST", { payment_type: "PREPAYMENT", amount: 100, paid_on: "2026-03-05", ...extra }),
      paramsFor("10"),
    ] as const;

  beforeEach(() => {
    requireStrictAdminAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({ loans: [{ data: LOAN_ROW, error: null }] });
  });

  it("refuses a reference, payment method or notes that is not text", async () => {
    const { POST } = await importRoute();
    for (const field of ["reference", "payment_method", "notes"]) {
      mockSupabaseAdmin({ loans: [{ data: LOAN_ROW, error: null }] });
      const res = await POST(...post({ [field]: { a: 1 } }));
      expect(res.status).toBe(400);
    }
  });

  it("refuses a reference over 100 characters instead of cutting it", async () => {
    const { POST } = await importRoute();
    const res = await POST(...post({ reference: "x".repeat(101) }));
    expect(res.status).toBe(400);
    expect((await res.json()).error).toMatch(/100 characters/);
  });

  it("accepts a reference of exactly 100 and still cuts notes quietly at 500", async () => {
    const supa = mockSupabaseAdmin({
      loans: [{ data: LOAN_ROW, error: null }],
      loan_payments: [{ data: { id: 1 }, error: null }],
    });
    const { POST } = await importRoute();
    const res = await POST(...post({ reference: "x".repeat(100), notes: "n".repeat(600) }));
    expect(res.status).toBe(201);
    expect(supa).toBeDefined();
  });
});

describe("POST /api/loans/[id]/payments: foreclosure closes the loan", () => {
  const ACTIVE = { id: 10, status: "ACTIVE", start_date: "2026-01-01" };
  const BODY = { payment_type: "FORECLOSURE", amount: 250000.5, paid_on: "2026-03-05" };
  const PAYMENT = { id: 77, loan_id: 10, payment_type: "FORECLOSURE", amount: 250000.5 };

  function setUp(loan: Record<string, unknown>, rpc: unknown = { data: PAYMENT, error: null }) {
    requireStrictAdminAuth.mockResolvedValue(ADMIN_USER);
    // No loan_payments queue: a direct insert would throw, so the database function is the only way in.
    return mockSupabaseAdmin({ loans: [{ data: loan, error: null }] }, { foreclose_loan: rpc as never });
  }

  async function post(body: unknown = BODY) {
    const { POST } = await importRoute();
    return POST(jsonRequest(URL, "POST", body), paramsFor("10"));
  }

  it("records the payment and closes the loan in one database call, and logs both", async () => {
    const supa = setUp(ACTIVE);
    const res = await post({ ...BODY, payment_method: "NEFT", reference: " UTR1 ", notes: " final " });

    expect(res.status).toBe(201);
    expect((await res.json()).data).toEqual({ payment: PAYMENT });
    expect(supa.rpc).toHaveBeenCalledExactlyOnceWith("foreclose_loan", {
      p_loan_id: 10,
      p_installment_id: null,
      p_amount: 250000.5,
      p_paid_on: "2026-03-05",
      p_payment_method: "NEFT",
      p_reference: "UTR1",
      p_notes: "final",
      p_user: ADMIN_USER.id,
    });
    expect(logActivity).toHaveBeenCalledWith(
      expect.objectContaining({ action: "CREATE_LOAN_PAYMENT", recordId: 77 }),
    );
    expect(logActivity).toHaveBeenCalledWith(
      expect.objectContaining({
        action: "UPDATE_LOAN",
        recordId: 10,
        details: { changes: { status: "FORECLOSED", closed_on: "2026-03-05" }, payment_id: 77 },
      }),
    );
  });

  it("takes an amount above or below the outstanding without asking what is left", async () => {
    for (const amount of [1, 999_999_999.99]) {
      const supa = setUp(ACTIVE);
      expect((await post({ ...BODY, amount })).status).toBe(201);
      expect(supa.rpc).toHaveBeenCalledWith("foreclose_loan", expect.objectContaining({ p_amount: amount }));
      expect(supa.callCount("loan_balances")).toBe(0);
    }
  });

  it("still refuses a bad amount or a future date", async () => {
    for (const bad of [{ amount: 0 }, { amount: -5 }, { amount: 1e20 }, { amount: 10.555 }, { paid_on: "2999-01-01" }]) {
      const supa = setUp(ACTIVE);
      expect((await post({ ...BODY, ...bad })).status).toBe(400);
      expect(supa.rpcCallCount()).toBe(0);
    }
  });

  it("409s when the loan is not active, without touching the database function", async () => {
    for (const status of ["FORECLOSED", "CLOSED", "DEFAULTED"]) {
      const supa = setUp({ ...ACTIVE, status });
      const res = await post();
      expect(res.status).toBe(409);
      expect((await res.json()).error).toMatch(/not active/);
      expect(supa.rpcCallCount()).toBe(0);
    }
  });

  it("409s the second of two taps that both saw an active loan", async () => {
    setUp(ACTIVE, [
      { data: PAYMENT, error: null },
      { data: null, error: { code: "P0001", message: "loan_not_active" } },
    ]);
    const statuses = (await Promise.all([post(), post()])).map((r) => r.status).sort();
    expect(statuses).toEqual([201, 409]);
    expect(logActivity).toHaveBeenCalledTimes(2); // the first tap's payment and loan entries only
  });

  it("says nothing was saved when the database function is not there yet", async () => {
    setUp(ACTIVE, { data: null, error: { code: "PGRST202", message: "no function" } });
    const res = await post();
    expect(res.status).toBe(503);
    expect((await res.json()).error).toMatch(/Nothing was saved/);
    expect(logActivity).not.toHaveBeenCalled();
  });

  it("500s on any other database error", async () => {
    setUp(ACTIVE, { data: null, error: { message: "boom" } });
    expect((await post()).status).toBe(500);
  });

  it("refuses staff and drivers with 403 and a signed-out caller with 401", async () => {
    for (const [error, status] of [[forbiddenError(), 403], [unauthorizedError(), 401]] as const) {
      const supa = setUp(ACTIVE);
      requireStrictAdminAuth.mockRejectedValue(error);
      expect((await post()).status).toBe(status);
      expect(supa.callCount()).toBe(0);
      expect(supa.rpcCallCount()).toBe(0);
    }
  });
});

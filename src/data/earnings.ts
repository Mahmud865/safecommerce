// Earnings data model + aggregation.
//
// This module is intentionally decoupled from any UI. Each payment statement
// (one verified CRM payment CSV) is represented by a `Statement` record. The
// `buildEarningsSummary` helper rolls every statement up into the single
// merchant summary the Earnings page renders:
//
//   1. Total sell amount (grouped by CRM: Pathao, Steadfast, ...)
//   2. − Delivery charge (DC)
//   3. = Subtotal
//   4. − COD charge, − Packing charge, − Product cost, − Extra charge
//      = Net bill        (Extra charge is always carried into the next bill.)
//
// To wire this to real data later, replace `sampleStatements` with statements
// fetched from Supabase (or the CRM APIs) — the summary math stays the same.

export type Crm = "pathao" | "steadfast" | "redx" | "paperfly";

export interface Statement {
  /** Source file / statement identifier, e.g. "paid_invoice_2026-09-24 (8).csv". */
  id: string;
  /** Human label shown in lists. */
  name: string;
  /** Which CRM / courier this statement was paid by. */
  crm: Crm;
  /** ISO date the statement was verified. */
  date: string;
  /** Number of parcels in the statement. */
  parcels: number;
  /** Total cash collected from customers (the sell amount). */
  collected: number;
  /** Delivery charge billed by the CRM (a.k.a. delivery bill / DC). */
  deliveryCharge: number;
  /** COD service charge deducted by the CRM. */
  codCharge: number;
  /** Packaging charge the merchant is billed (e.g. ৳8 / order). */
  packingCharge: number;
  /** Cost of goods for the parcels in this statement. */
  productCost: number;
  /** Extra/adjustment charge that is always carried into the next bill. */
  extraCharge: number;
}

export interface CrmSell {
  crm: Crm;
  label: string;
  collected: number;
  parcels: number;
  statements: number;
}

export interface EarningsSummary {
  /** Section 1 — total sell amount, broken down by CRM. */
  sellByCrm: CrmSell[];
  totalSell: number;
  /** Section 2 — delivery charge across all statements. */
  deliveryCharge: number;
  /** Section 3 — subtotal = totalSell − deliveryCharge. */
  subtotal: number;
  /** Section 4 — the individual charges. */
  codCharge: number;
  packingCharge: number;
  productCost: number;
  /** Extra charge — always added into the next bill. */
  extraCharge: number;
  /** Net bill = subtotal − codCharge − packingCharge − productCost − extraCharge. */
  netBill: number;
  /** Totals for context. */
  statementCount: number;
  parcelCount: number;
}

const CRM_LABELS: Record<Crm, string> = {
  pathao: "Pathao",
  steadfast: "Steadfast",
  redx: "RedX",
  paperfly: "Paperfly",
};

export function crmLabel(crm: Crm): string {
  return CRM_LABELS[crm] ?? crm;
}

/**
 * Roll every statement up into the single merchant earnings summary.
 * Pure function — no side effects, easy to unit test.
 */
export function buildEarningsSummary(statements: Statement[]): EarningsSummary {
  const byCrm = new Map<Crm, CrmSell>();

  let totalSell = 0;
  let deliveryCharge = 0;
  let codCharge = 0;
  let packingCharge = 0;
  let productCost = 0;
  let extraCharge = 0;
  let parcelCount = 0;

  for (const s of statements) {
    totalSell += s.collected;
    deliveryCharge += s.deliveryCharge;
    codCharge += s.codCharge;
    packingCharge += s.packingCharge;
    productCost += s.productCost;
    extraCharge += s.extraCharge;
    parcelCount += s.parcels;

    const existing = byCrm.get(s.crm);
    if (existing) {
      existing.collected += s.collected;
      existing.parcels += s.parcels;
      existing.statements += 1;
    } else {
      byCrm.set(s.crm, {
        crm: s.crm,
        label: crmLabel(s.crm),
        collected: s.collected,
        parcels: s.parcels,
        statements: 1,
      });
    }
  }

  const subtotal = totalSell - deliveryCharge;
  const netBill = subtotal - codCharge - packingCharge - productCost - extraCharge;

  const sellByCrm = Array.from(byCrm.values()).sort(
    (a, b) => b.collected - a.collected,
  );

  return {
    sellByCrm,
    totalSell,
    deliveryCharge,
    subtotal,
    codCharge,
    packingCharge,
    productCost,
    extraCharge,
    netBill,
    statementCount: statements.length,
    parcelCount,
  };
}

/**
 * Sample statements standing in for verified CRM payment CSVs.
 * Mirrors the shape of the Earnings screen (STM Bazar) and adds a Steadfast
 * statement so the "by CRM" breakdown is demonstrable. Swap this out for real
 * data — the page reads only `buildEarningsSummary(statements)`.
 */
export const sampleStatements: Statement[] = [
  {
    id: "paid_invoice_2026-09-24 (8).csv",
    name: "paid_invoice_2026-09-24 (8).csv",
    crm: "pathao",
    date: "2026-09-26",
    parcels: 27,
    collected: 14429,
    deliveryCharge: 2250,
    codCharge: 0,
    packingCharge: 216,
    productCost: 4900,
    extraCharge: 0,
  },
  {
    id: "paid_invoice_2026-09-24 (7).csv",
    name: "paid_invoice_2026-09-24 (7).csv",
    crm: "pathao",
    date: "2026-09-26",
    parcels: 27,
    collected: 16250,
    deliveryCharge: 2350,
    codCharge: 0,
    packingCharge: 216,
    productCost: 5400,
    extraCharge: 0,
  },
  {
    id: "paid_invoice_2026-09-24 (6).csv",
    name: "paid_invoice_2026-09-24 (6).csv",
    crm: "pathao",
    date: "2026-09-26",
    parcels: 31,
    collected: 22630,
    deliveryCharge: 2630,
    codCharge: 0,
    packingCharge: 248,
    productCost: 7600,
    extraCharge: 0,
  },
  {
    id: "paid_invoice_2026-09-24 (5).csv",
    name: "paid_invoice_2026-09-24 (5).csv",
    crm: "pathao",
    date: "2026-09-26",
    parcels: 73,
    collected: 56450,
    deliveryCharge: 6310,
    codCharge: 0,
    packingCharge: 584,
    productCost: 18800,
    extraCharge: 0,
  },
  {
    id: "paid_invoice_2026-09-24 (4).csv",
    name: "paid_invoice_2026-09-24 (4).csv",
    crm: "pathao",
    date: "2026-09-26",
    parcels: 18,
    collected: 14579,
    deliveryCharge: 1460,
    codCharge: 0,
    packingCharge: 144,
    productCost: 4850,
    extraCharge: 0,
  },
  {
    id: "paid_invoice_2026-09-24 (3).csv",
    name: "paid_invoice_2026-09-24 (3).csv",
    crm: "pathao",
    date: "2026-09-26",
    parcels: 21,
    collected: 18747,
    deliveryCharge: 1810,
    codCharge: 0,
    packingCharge: 168,
    productCost: 6100,
    extraCharge: 0,
  },
  {
    id: "paid_invoice_2026-09-24 (2).csv",
    name: "paid_invoice_2026-09-24 (2).csv",
    crm: "pathao",
    date: "2026-09-26",
    parcels: 9,
    collected: 7600,
    deliveryCharge: 610,
    codCharge: 0,
    packingCharge: 72,
    productCost: 2450,
    extraCharge: 150,
  },
  {
    id: "steadfast_payout_2026-09-25.csv",
    name: "steadfast_payout_2026-09-25.csv",
    crm: "steadfast",
    date: "2026-09-25",
    parcels: 34,
    collected: 28900,
    deliveryCharge: 2720,
    codCharge: 289,
    packingCharge: 272,
    productCost: 9600,
    extraCharge: 0,
  },
];

const BASIS_POINTS_DENOMINATOR = 10_000n;
const BASIS_POINTS_HALF = 5_000n;
const MAX_TAX_RATE_BPS = 10_000;
const MAX_SAFE_BIGINT = BigInt(Number.MAX_SAFE_INTEGER);

export interface SalesOrderLineAmountInput {
  readonly quantity: number;
  readonly unitPriceMinor: number;
}

export interface JournalLineAmountInput {
  readonly debitMinor: number;
  readonly creditMinor: number;
}

export interface SalesOrderTotals {
  readonly subtotalMinor: number;
  readonly discountMinor: number;
  readonly taxableMinor: number;
  readonly taxMinor: number;
  readonly totalMinor: number;
}

function assertPositiveSafeInteger(value: number, fieldName: string): void {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value <= 0) {
    throw new RangeError(`${fieldName} must be a positive safe integer`);
  }
}

function assertNonNegativeSafeInteger(value: number, fieldName: string): void {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < 0) {
    throw new RangeError(`${fieldName} must be a non-negative safe integer`);
  }
}

function assertTaxRateBps(taxRateBps: number): void {
  assertNonNegativeSafeInteger(taxRateBps, 'taxRateBps');
  if (taxRateBps > MAX_TAX_RATE_BPS) {
    throw new RangeError(`taxRateBps must be between 0 and ${MAX_TAX_RATE_BPS}`);
  }
}

function toSafeNumber(value: bigint, fieldName: string): number {
  if (value < 0n || value > MAX_SAFE_BIGINT) {
    throw new RangeError(`${fieldName} exceeds safe integer range`);
  }
  const result = Number(value);
  if (!Number.isSafeInteger(result)) {
    throw new RangeError(`${fieldName} exceeds safe integer range`);
  }
  return result;
}

/**
 * Multiplies a positive integer quantity by a non-negative minor-unit price
 * using BigInt intermediate arithmetic and guards against safe-integer overflow.
 */
export function calculateLineTotalMinor(quantity: number, unitPriceMinor: number): number {
  assertPositiveSafeInteger(quantity, 'quantity');
  assertNonNegativeSafeInteger(unitPriceMinor, 'unitPriceMinor');

  return toSafeNumber(BigInt(quantity) * BigInt(unitPriceMinor), 'lineTotalMinor');
}

/**
 * Calculates tax in integer minor units from basis points (e.g. 15% VAT = 1500 bps)
 * using BigInt intermediate arithmetic and half-up rounding.
 */
export function calculateTaxMinorBasisPoints(taxableMinor: number, taxRateBps: number): number {
  assertNonNegativeSafeInteger(taxableMinor, 'taxableMinor');
  assertTaxRateBps(taxRateBps);

  const numerator = BigInt(taxableMinor) * BigInt(taxRateBps);
  const rounded = (numerator + BASIS_POINTS_HALF) / BASIS_POINTS_DENOMINATOR;
  return toSafeNumber(rounded, 'taxMinor');
}

/**
 * Computes exact sales order totals in integer minor units without floating point arithmetic.
 */
export function calculateSalesOrderTotals(
  lines: readonly SalesOrderLineAmountInput[],
  discountMinor = 0,
  taxRateBps = 0,
): SalesOrderTotals {
  assertNonNegativeSafeInteger(discountMinor, 'discountMinor');
  assertTaxRateBps(taxRateBps);

  let subtotalBig = 0n;
  for (const line of lines) {
    const lineTotal = calculateLineTotalMinor(line.quantity, line.unitPriceMinor);
    subtotalBig += BigInt(lineTotal);
    if (subtotalBig > MAX_SAFE_BIGINT) {
      throw new RangeError('subtotalMinor exceeds safe integer range');
    }
  }

  const subtotalMinor = toSafeNumber(subtotalBig, 'subtotalMinor');
  if (discountMinor > subtotalMinor) {
    throw new RangeError('discountMinor cannot exceed subtotalMinor');
  }

  const taxableMinor = subtotalMinor - discountMinor;
  const taxMinor = calculateTaxMinorBasisPoints(taxableMinor, taxRateBps);
  const totalMinor = toSafeNumber(BigInt(taxableMinor) + BigInt(taxMinor), 'totalMinor');

  return {
    subtotalMinor,
    discountMinor,
    taxableMinor,
    taxMinor,
    totalMinor,
  };
}

/**
 * Checks whether a journal entry's lines are strictly balanced using exact BigInt
 * sums. Returns true only when lines is non-empty, total debits equal total credits,
 * and the total posted amount is strictly positive.
 */
export function isBalancedJournalEntry(lines: readonly JournalLineAmountInput[]): boolean {
  if (lines.length === 0) {
    return false;
  }

  let totalDebit = 0n;
  let totalCredit = 0n;

  for (const line of lines) {
    assertNonNegativeSafeInteger(line.debitMinor, 'debitMinor');
    assertNonNegativeSafeInteger(line.creditMinor, 'creditMinor');
    totalDebit += BigInt(line.debitMinor);
    totalCredit += BigInt(line.creditMinor);
  }

  return totalDebit > 0n && totalDebit === totalCredit;
}

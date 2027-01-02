import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  calculateLineTotalMinor,
  calculateSalesOrderTotals,
  calculateTaxMinorBasisPoints,
  isBalancedJournalEntry,
} from '../src/index.js';

test('calculateLineTotalMinor computes exact BDT paisa totals', () => {
  assert.equal(calculateLineTotalMinor(1, 0), 0);
  assert.equal(calculateLineTotalMinor(1, 12550), 12550);
  assert.equal(calculateLineTotalMinor(3, 12550), 37650);
  assert.equal(calculateLineTotalMinor(100, 9999), 999900);
  // Classic floating-point precision trap: 0.10 BDT * 3 = 0.30 BDT (30 paisa)
  assert.equal(calculateLineTotalMinor(3, 10), 30);
});

test('calculateLineTotalMinor rejects invalid quantities, prices, and overflow', () => {
  for (const invalidQty of [0, -1, -100, 1.5, 0.1, Number.NaN, Number.POSITIVE_INFINITY]) {
    assert.throws(() => calculateLineTotalMinor(invalidQty, 100), RangeError);
  }
  assert.throws(() => calculateLineTotalMinor(Number.MAX_SAFE_INTEGER + 1, 1), RangeError);

  for (const invalidPrice of [-1, -500, 12.5, 0.01, Number.NaN, Number.NEGATIVE_INFINITY]) {
    assert.throws(() => calculateLineTotalMinor(1, invalidPrice), RangeError);
  }
  assert.throws(() => calculateLineTotalMinor(1, Number.MAX_SAFE_INTEGER + 1), RangeError);

  // Overflow: product exceeds Number.MAX_SAFE_INTEGER
  assert.throws(() => calculateLineTotalMinor(2, Number.MAX_SAFE_INTEGER), RangeError);
  assert.throws(
    () => calculateLineTotalMinor(1_000_000, Math.floor(Number.MAX_SAFE_INTEGER / 100_000)),
    RangeError,
  );
});

test('calculateTaxMinorBasisPoints computes exact 15% Bangladesh VAT (1500 bps)', () => {
  assert.equal(calculateTaxMinorBasisPoints(0, 1500), 0);
  assert.equal(calculateTaxMinorBasisPoints(10000, 0), 0);
  assert.equal(calculateTaxMinorBasisPoints(10000, 1500), 1500);
  assert.equal(calculateTaxMinorBasisPoints(100000, 1500), 15000);
  assert.equal(calculateTaxMinorBasisPoints(12550, 1500), 1883);
  assert.equal(calculateTaxMinorBasisPoints(25000, 1500), 3750);
  assert.equal(calculateTaxMinorBasisPoints(10000, 10000), 10000);
});

test('calculateTaxMinorBasisPoints applies exact half-up rounding without float drift', () => {
  // Exact .5 rounds up
  assert.equal(calculateTaxMinorBasisPoints(10, 1500), 2); // 1.5 -> 2
  assert.equal(calculateTaxMinorBasisPoints(1, 5000), 1); // 0.5 -> 1
  assert.equal(calculateTaxMinorBasisPoints(1000, 5), 1); // 0.5 -> 1
  assert.equal(calculateTaxMinorBasisPoints(5, 1000), 1); // 0.5 -> 1

  // Just below .5 rounds down
  assert.equal(calculateTaxMinorBasisPoints(1, 4999), 0); // 0.4999 -> 0
  assert.equal(calculateTaxMinorBasisPoints(3, 1500), 0); // 0.45 -> 0
  assert.equal(calculateTaxMinorBasisPoints(355, 1500), 53); // 53.25 -> 53
  assert.equal(calculateTaxMinorBasisPoints(1005, 100), 10); // 10.05 -> 10

  // Above .5 rounds up
  assert.equal(calculateTaxMinorBasisPoints(1, 5001), 1); // 0.5001 -> 1
  assert.equal(calculateTaxMinorBasisPoints(33, 1500), 5); // 4.95 -> 5
  assert.equal(calculateTaxMinorBasisPoints(1999, 1500), 300); // 299.85 -> 300

  // Large safe integer stays exact via BigInt intermediate arithmetic
  const largeAmount = Number.MAX_SAFE_INTEGER;
  assert.equal(calculateTaxMinorBasisPoints(largeAmount, 10000), largeAmount);
});

test('calculateTaxMinorBasisPoints rejects invalid inputs', () => {
  for (const invalidAmount of [-1, 10.5, Number.NaN, Number.POSITIVE_INFINITY]) {
    assert.throws(() => calculateTaxMinorBasisPoints(invalidAmount, 1500), RangeError);
  }
  assert.throws(() => calculateTaxMinorBasisPoints(Number.MAX_SAFE_INTEGER + 1, 100), RangeError);

  for (const invalidRate of [-1, 150.5, 10001, Number.NaN, Number.POSITIVE_INFINITY]) {
    assert.throws(() => calculateTaxMinorBasisPoints(10000, invalidRate), RangeError);
  }
});

test('calculateSalesOrderTotals computes subtotal, discount, taxable, tax, and total in BDT paisa', () => {
  const result = calculateSalesOrderTotals(
    [
      { quantity: 2, unitPriceMinor: 50000 }, // 1000.00 BDT
      { quantity: 3, unitPriceMinor: 12550 }, // 376.50 BDT
    ],
    7650, // 76.50 BDT discount
    1500, // 15% VAT
  );

  assert.deepEqual(result, {
    subtotalMinor: 137650,
    discountMinor: 7650,
    taxableMinor: 130000,
    taxMinor: 19500,
    totalMinor: 149500,
  });
});

test('calculateSalesOrderTotals handles defaults and empty line lists', () => {
  assert.deepEqual(calculateSalesOrderTotals([]), {
    subtotalMinor: 0,
    discountMinor: 0,
    taxableMinor: 0,
    taxMinor: 0,
    totalMinor: 0,
  });

  assert.deepEqual(calculateSalesOrderTotals([{ quantity: 4, unitPriceMinor: 2500 }]), {
    subtotalMinor: 10000,
    discountMinor: 0,
    taxableMinor: 10000,
    taxMinor: 0,
    totalMinor: 10000,
  });
});

test('calculateSalesOrderTotals rejects discount > subtotal, invalid values, and overflow', () => {
  // Discount greater than subtotal
  assert.throws(
    () => calculateSalesOrderTotals([{ quantity: 1, unitPriceMinor: 1000 }], 1001, 0),
    RangeError,
  );

  // Discount equal to subtotal is allowed and yields zero tax/total
  assert.deepEqual(calculateSalesOrderTotals([{ quantity: 1, unitPriceMinor: 1000 }], 1000, 1500), {
    subtotalMinor: 1000,
    discountMinor: 1000,
    taxableMinor: 0,
    taxMinor: 0,
    totalMinor: 0,
  });

  // Negative or float discount
  assert.throws(
    () => calculateSalesOrderTotals([{ quantity: 1, unitPriceMinor: 1000 }], -1, 0),
    RangeError,
  );
  assert.throws(
    () => calculateSalesOrderTotals([{ quantity: 1, unitPriceMinor: 1000 }], 10.5, 0),
    RangeError,
  );

  // Invalid tax rate
  assert.throws(
    () => calculateSalesOrderTotals([{ quantity: 1, unitPriceMinor: 1000 }], 0, 10001),
    RangeError,
  );

  // Subtotal overflow across multiple valid lines
  assert.throws(
    () =>
      calculateSalesOrderTotals([
        { quantity: 1, unitPriceMinor: Number.MAX_SAFE_INTEGER },
        { quantity: 1, unitPriceMinor: 1 },
      ]),
    RangeError,
  );

  // Total overflow after adding tax
  assert.throws(
    () =>
      calculateSalesOrderTotals(
        [{ quantity: 1, unitPriceMinor: Number.MAX_SAFE_INTEGER }],
        0,
        1500,
      ),
    RangeError,
  );
});

test('isBalancedJournalEntry checks exact BigInt debit and credit equality', () => {
  assert.equal(
    isBalancedJournalEntry([
      { debitMinor: 125000, creditMinor: 0 },
      { debitMinor: 0, creditMinor: 125000 },
    ]),
    true,
  );

  // Multi-line balanced entry
  assert.equal(
    isBalancedJournalEntry([
      { debitMinor: 50000, creditMinor: 0 },
      { debitMinor: 75000, creditMinor: 0 },
      { debitMinor: 0, creditMinor: 100000 },
      { debitMinor: 0, creditMinor: 25000 },
    ]),
    true,
  );

  // Exceeds Number.MAX_SAFE_INTEGER in sum, still exact via BigInt
  assert.equal(
    isBalancedJournalEntry([
      { debitMinor: Number.MAX_SAFE_INTEGER, creditMinor: 0 },
      { debitMinor: 5, creditMinor: 0 },
      { debitMinor: 0, creditMinor: Number.MAX_SAFE_INTEGER },
      { debitMinor: 0, creditMinor: 5 },
    ]),
    true,
  );

  assert.equal(
    isBalancedJournalEntry([
      { debitMinor: Number.MAX_SAFE_INTEGER, creditMinor: 0 },
      { debitMinor: 5, creditMinor: 0 },
      { debitMinor: 0, creditMinor: Number.MAX_SAFE_INTEGER },
      { debitMinor: 0, creditMinor: 4 },
    ]),
    false,
  );

  // Unbalanced entries
  assert.equal(
    isBalancedJournalEntry([
      { debitMinor: 1000, creditMinor: 0 },
      { debitMinor: 0, creditMinor: 999 },
    ]),
    false,
  );

  // Empty or zero-only entries are not balanced postings
  assert.equal(isBalancedJournalEntry([]), false);
  assert.equal(isBalancedJournalEntry([{ debitMinor: 0, creditMinor: 0 }]), false);
});

test('isBalancedJournalEntry rejects negative, fractional, and non-safe integer amounts', () => {
  for (const invalid of [
    -1,
    10.5,
    Number.NaN,
    Number.POSITIVE_INFINITY,
    Number.MAX_SAFE_INTEGER + 1,
  ]) {
    assert.throws(
      () => isBalancedJournalEntry([{ debitMinor: invalid, creditMinor: 0 }]),
      RangeError,
    );
    assert.throws(
      () => isBalancedJournalEntry([{ debitMinor: 0, creditMinor: invalid }]),
      RangeError,
    );
  }
});

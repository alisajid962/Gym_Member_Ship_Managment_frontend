import assert from 'node:assert/strict';
import {
  calculateMembershipFee,
  evaluateMembershipStatus
} from '../src/utils/membershipLogic.js';

/**
 * White-Box Basis Path Test Suite for calculateMembershipFee() (Task 5)
 *
 * Decision Nodes (P = 8 binary predicates -> Cyclomatic Complexity V(G) = P + 1 = 9):
 *   D1: !plan || months < 1 || months > 24
 *   D2: age < 16 || age > 100
 *   D3a: months >= 12
 *   D3b: months >= 6
 *   D4: age >= 65
 *   D5a: normalizedPromo !== ''
 *   D5b: PROMO_CODES[normalizedPromo] exists
 *   D6: addOnIds.length > 0
 */

const testCases = [
  {
    id: 'WB-P1',
    desc: 'Path 1 (D1=True): Invalid duration boundary (0 months)',
    input: { planId: 'starter', durationMonths: 0, age: 25, promoCode: '', addOnIds: [] },
    check: (res) => {
      assert.equal(res.valid, false);
      assert.match(res.error, /1 and 24 months/);
    }
  },
  {
    id: 'WB-P2',
    desc: 'Path 2 (D1=F, D2=True): Underage member boundary (age 15)',
    input: { planId: 'starter', durationMonths: 1, age: 15, promoCode: '', addOnIds: [] },
    check: (res) => {
      assert.equal(res.valid, false);
      assert.match(res.error, /16 and 100/);
    }
  },
  {
    id: 'WB-P3',
    desc: 'Path 3 (D3a=F, D3b=F, D4=F, D5a=F, D6=F): Baseline 1-month adult, no promo, no add-ons',
    input: { planId: 'starter', durationMonths: 1, age: 25, promoCode: '', addOnIds: [] },
    check: (res) => {
      assert.equal(res.valid, true);
      assert.equal(res.baseSubtotal, 29);
      assert.equal(res.appliedDiscount, 0);
      assert.equal(res.taxAmount, 1.45);
      assert.equal(res.grandTotal, 30.45);
    }
  },
  {
    id: 'WB-P4',
    desc: 'Path 4 (D3a=True): 12-month tier (15% duration discount)',
    input: { planId: 'pro', durationMonths: 12, age: 30, promoCode: '', addOnIds: [] },
    check: (res) => {
      assert.equal(res.valid, true);
      assert.equal(res.durationDiscountRate, 0.15);
      assert.equal(res.baseSubtotal, 588);
      assert.equal(res.appliedDiscount, 88.2);
      assert.equal(res.grandTotal, 524.79);
    }
  },
  {
    id: 'WB-P5',
    desc: 'Path 5 (D3a=F, D3b=True): 6-month tier (10% duration discount)',
    input: { planId: 'pro', durationMonths: 6, age: 30, promoCode: '', addOnIds: [] },
    check: (res) => {
      assert.equal(res.valid, true);
      assert.equal(res.durationDiscountRate, 0.1);
      assert.equal(res.baseSubtotal, 294);
      assert.equal(res.appliedDiscount, 29.4);
      assert.equal(res.grandTotal, 277.83);
    }
  },
  {
    id: 'WB-P6',
    desc: 'Path 6 (D4=True): Senior citizen discount (age 65+ -> 15% off)',
    input: { planId: 'starter', durationMonths: 3, age: 65, promoCode: '', addOnIds: [] },
    check: (res) => {
      assert.equal(res.valid, true);
      assert.equal(res.seniorDiscountRate, 0.15);
      assert.equal(res.baseSubtotal, 87);
      assert.equal(res.seniorDiscountAmount, 13.05);
      assert.equal(res.grandTotal, 77.65);
    }
  },
  {
    id: 'WB-P7',
    desc: 'Path 7 (D5a=True, D5b=True): Valid promo code FIT10 (10% off)',
    input: { planId: 'elite', durationMonths: 12, age: 28, promoCode: 'FIT10', addOnIds: [] },
    check: (res) => {
      assert.equal(res.valid, true);
      assert.equal(res.promoStatus, 'applied');
      assert.equal(res.appliedPromoCode, 'FIT10');
      assert.equal(res.baseSubtotal, 948);
      assert.equal(res.appliedDiscount, 237);
      assert.equal(res.grandTotal, 746.55);
    }
  },
  {
    id: 'WB-P8',
    desc: 'Path 8 (D5a=True, D5b=False): Invalid promo code handled safely (0% promo)',
    input: { planId: 'student', durationMonths: 3, age: 20, promoCode: 'INVALID99', addOnIds: [] },
    check: (res) => {
      assert.equal(res.valid, true);
      assert.equal(res.promoStatus, 'invalid');
      assert.equal(res.promoDiscountAmount, 0);
      assert.equal(res.grandTotal, 69.3);
    }
  },
  {
    id: 'WB-P9',
    desc: 'Path 9 (D6=True): Multiple add-ons included + discount cap verification',
    input: {
      planId: 'elite',
      durationMonths: 12,
      age: 68,
      promoCode: 'NEWYEAR20',
      addOnIds: ['pt', 'locker']
    },
    check: (res) => {
      assert.equal(res.valid, true);
      // 15% duration + 15% senior + 20% promo = 50%, capped at 45% of $948 = $426.60
      assert.equal(res.appliedDiscount, 426.6);
      assert.equal(res.addOnsTotal, 684); // (45 + 12) * 12
      assert.equal(res.grandTotal, 1265.67);
    }
  }
];

let passed = 0;
console.log('=== White-Box Basis Path Execution (calculateMembershipFee) ===');
for (const tc of testCases) {
  const actual = calculateMembershipFee(tc.input);
  tc.check(actual);
  passed += 1;
  console.log(`PASS | ${tc.id} | ${tc.desc} | Result: ${actual.valid ? `$${actual.grandTotal.toFixed(2)}` : actual.error}`);
}

// Additional unit verification for expiry evaluator
const activeEval = evaluateMembershipStatus({ expiryDate: '2026-12-30', frozen: false }, '2026-12-17');
assert.equal(activeEval.status, 'Active');
const expSoonEval = evaluateMembershipStatus({ expiryDate: '2026-12-20', frozen: false }, '2026-12-17');
assert.equal(expSoonEval.status, 'Expiring Soon');
const expiredEval = evaluateMembershipStatus({ expiryDate: '2026-12-10', frozen: false }, '2026-12-17');
assert.equal(expiredEval.status, 'Expired');

console.log(`\nPath Coverage: ${passed}/${testCases.length} (${((passed / testCases.length) * 100).toFixed(0)}%)`);
console.log('All White-Box basis path tests and status checks PASSED.');

# Task 5 — White-Box Testing & Control Flow Graph (CFG)

**Selected Source Module:** `src/utils/membershipLogic.js`  
**Selected Function:** `calculateMembershipFee({ planId, durationMonths, age, promoCode, addOnIds })`  
**Automated Test Script:** `tests/whitebox_test.mjs` (`npm run test:whitebox`)

---

## 1. Annotated Source Function Summary

```javascript
export function calculateMembershipFee({ planId, durationMonths, age, promoCode = '', addOnIds = [] }) {
  // N1: Resolve plan, months, memberAge
  const plan = MEMBERSHIP_PLANS.find((p) => p.id === planId);
  const months = Number(durationMonths);
  const memberAge = Number(age);

  // D1: Plan & duration boundary check
  if (!plan || Number.isNaN(months) || months < 1 || months > 24) {
    return { valid: false, error: 'Select a valid plan and duration between 1 and 24 months.' }; // N2
  }

  // D2: Age boundary check
  if (Number.isNaN(memberAge) || memberAge < 16 || memberAge > 100) {
    return { valid: false, error: 'Member age must be between 16 and 100 years.' }; // N3
  }

  // N4: baseSubtotal = plan.monthlyPrice * months
  // D3a / D3b: Duration discount tier
  if (months >= 12) {
    durationDiscountRate = 0.15; // N5
  } else if (months >= 6) {
    durationDiscountRate = 0.10; // N6
  } // else 0 (N7)

  // D4: Senior discount
  if (memberAge >= 65) {
    seniorDiscountRate = 0.15; // N8
  }

  // D5a / D5b: Promo code validation
  if (normalizedPromo !== '') {
    if (PROMO_CODES[normalizedPromo]) {
      promoDiscountRate = PROMO_CODES[normalizedPromo].rate; // N9
      promoStatus = 'applied';
    } else {
      promoStatus = 'invalid'; // N10
    }
  }

  // D6: Add-ons accumulation
  if (Array.isArray(addOnIds) && addOnIds.length > 0) {
    for (const id of addOnIds) { /* sum addOnsMonthly */ } // N11
  }

  // N12: Apply 45% discount cap, compute 5% tax & grandTotal, return result
}
```

---

## 2. Control Flow Graph (CFG)

```mermaid
flowchart TD
    N1["N1: Entry / Parse plan, months, memberAge"] --> D1{"D1: !plan OR months < 1 OR months > 24?"}
    D1 -- True --> N2["N2: Return invalid plan/duration"]
    N2 --> EXIT(["EXIT"])

    D1 -- False --> D2{"D2: age < 16 OR age > 100?"}
    D2 -- True --> N3["N3: Return invalid age"]
    N3 --> EXIT

    D2 -- False --> N4["N4: Compute baseSubtotal"]
    N4 --> D3a{"D3a: months >= 12?"}
    D3a -- True --> N5["N5: durationDiscountRate = 0.15"]
    D3a -- False --> D3b{"D3b: months >= 6?"}
    D3b -- True --> N6["N6: durationDiscountRate = 0.10"]
    D3b -- False --> N7["N7: durationDiscountRate = 0"]

    N5 --> D4{"D4: memberAge >= 65?"}
    N6 --> D4
    N7 --> D4

    D4 -- True --> N8["N8: seniorDiscountRate = 0.15"]
    D4 -- False --> D5a{"D5a: promo != ''?"}
    N8 --> D5a

    D5a -- False --> D6{"D6: addOnIds.length > 0?"}
    D5a -- True --> D5b{"D5b: PROMO_CODES[promo]?"}
    D5b -- True --> N9["N9: promoStatus = 'applied'"]
    D5b -- False --> N10["N10: promoStatus = 'invalid'"]
    N9 --> D6
    N10 --> D6

    D6 -- True --> N11["N11: Sum addOnsMonthly * months"]
    D6 -- False --> N12["N12: Cap discount (45%), add 5% tax, return total"]
    N11 --> N12
    N12 --> EXIT
```

---

## 3. Cyclomatic Complexity Calculation

Count of binary predicate decision nodes:  
`D1`, `D2`, `D3a`, `D3b`, `D4`, `D5a`, `D5b`, `D6` → **$P = 8$**

$$
V(G) = P + 1 = 8 + 1 = 9
$$

Graph verification ($N = 19$ nodes including `EXIT`, $E = 26$ directed edges):
$$
V(G) = E - N + 2 = 26 - 19 + 2 = 9
$$

Thus, **9 independent basis paths** are required for 100% basis path coverage.

---

## 4. Independent Execution Paths & Test Results

| Path ID | Decision Route | Test Input (`planId, months, age, promo, addOnIds`) | Expected Output | Actual Output | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **WB-P1** | `N1 → D1(T) → N2 → EXIT` | `('starter', 0, 25, '', [])` | `valid: false` (duration error) | `valid: false` | **PASS** |
| **WB-P2** | `N1 → D1(F) → D2(T) → N3 → EXIT` | `('starter', 1, 15, '', [])` | `valid: false` (age error) | `valid: false` | **PASS** |
| **WB-P3** | `...D3a(F)→D3b(F)→D4(F)→D5a(F)→D6(F)→N12` | `('starter', 1, 25, '', [])` | `$30.45` | `$30.45` | **PASS** |
| **WB-P4** | `...D3a(T)→N5→D4(F)→D5a(F)→D6(F)→N12` | `('pro', 12, 30, '', [])` | `$524.79` (15% dur off) | `$524.79` | **PASS** |
| **WB-P5** | `...D3a(F)→D3b(T)→N6→D4(F)→D5a(F)→D6(F)→N12` | `('pro', 6, 30, '', [])` | `$277.83` (10% dur off) | `$277.83` | **PASS** |
| **WB-P6** | `...D3b(F)→D4(T)→N8→D5a(F)→D6(F)→N12` | `('starter', 3, 65, '', [])` | `$77.65` (15% senior off) | `$77.65` | **PASS** |
| **WB-P7** | `...D3a(T)→D4(F)→D5a(T)→D5b(T)→N9→D6(F)→N12` | `('elite', 12, 28, 'FIT10', [])` | `$746.55` (25% off) | `$746.55` | **PASS** |
| **WB-P8** | `...D3b(F)→D4(F)→D5a(T)→D5b(F)→N10→D6(F)→N12` | `('student', 3, 20, 'INVALID99', [])` | `$69.30` (0% promo) | `$69.30` | **PASS** |
| **WB-P9** | `...D3a(T)→D4(T)→D5a(T)→D5b(T)→D6(T)→N11→N12` | `('elite', 12, 68, 'NEWYEAR20', ['pt','locker'])` | `$1265.67` (45% cap + add-ons) | `$1265.67` | **PASS** |

---

## 5. Path Coverage Formula & Result

$$
\text{Path Coverage} = \frac{\text{Number of Independent Paths Executed}}{\text{Total Basis Paths } V(G)} \times 100\% = \frac{9}{9} \times 100\% = 100\%
$$

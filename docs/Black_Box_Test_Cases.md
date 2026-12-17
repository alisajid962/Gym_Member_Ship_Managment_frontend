# Task 4 — Black-Box Testing: Equivalence Partitioning (EP) & Boundary Value Analysis (BVA)

**Application:** PulseCore Gym Membership Management System  
**Testing Techniques Applied:** Equivalence Partitioning (EP) & Boundary Value Analysis (BVA)  

---

## 1. Equivalence Partitions & Boundary Values

### A. Member Age (`age`, valid range `16 – 100`)
| Partition ID | Input Range | Partition Type | Discount Rule | BVA Test Points |
| :--- | :--- | :--- | :--- | :--- |
| `EP-AGE-1` | `< 16` | Invalid | Rejected (Underage) | `15` |
| `EP-AGE-2` | `16 – 64` | Valid | Standard (0% age discount) | `16`, `64` |
| `EP-AGE-3` | `65 – 100` | Valid | Senior Citizen (15% off base) | `65`, `100` |
| `EP-AGE-4` | `> 100` | Invalid | Rejected (Out of range) | `101` |

### B. Membership Duration (`durationMonths`, valid range `1 – 24`)
| Partition ID | Input Range | Partition Type | Discount Rule | BVA Test Points |
| :--- | :--- | :--- | :--- | :--- |
| `EP-DUR-1` | `< 1` | Invalid | Rejected | `0` |
| `EP-DUR-2` | `1 – 5` | Valid | 0% duration discount | `1`, `5` |
| `EP-DUR-3` | `6 – 11` | Valid | 10% duration discount | `6`, `11` |
| `EP-DUR-4` | `12 – 24` | Valid | 15% duration discount | `12`, `24` |
| `EP-DUR-5` | `> 24` | Invalid | Rejected | `25` |

### C. Membership Expiry Evaluation (`daysRemaining`)
| Partition ID | Days Remaining | Status Badge | Turnstile Access | BVA Test Points |
| :--- | :--- | :--- | :--- | :--- |
| `EP-EXP-1` | `< 0` | `Expired` | Blocked | `-1` |
| `EP-EXP-2` | `0 – 7` | `Expiring Soon` | Allowed | `0`, `7` |
| `EP-EXP-3` | `> 7` | `Active` | Allowed | `8` |

---

## 2. Black-Box Test Case Execution Log (14 Test Cases)

| TC ID | Objective | Technique | Input / Test Data | Expected Result | Actual Result | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **TC-01** | Register valid adult member with Starter Flex (1 mo) | EP (Valid) | Name: `Sara Khan`, Email: `sara.k@sample.edu`, Phone: `0300-4455661`, Age: `22`, Plan: `starter`, Duration: `1`, Promo: `""` | Member created (`MEM-1007`), Total `$30.45`, Status `Active` | Member created (`MEM-1007`), Total `$30.45`, Status `Active` | **PASS** |
| **TC-02** | Verify minimum valid age boundary (`16`) | BVA | Age: `16`, Plan: `student`, Duration: `1`, valid name/email/phone | Form accepted; no age error; Total `$23.10` | Form accepted; Total `$23.10` | **PASS** |
| **TC-03** | Reject underage boundary (`15`) | BVA (Negative) | Age: `15`, valid other fields | Inline error: `"Age must be between 16 and 100."`; registration blocked | Inline error displayed; registration blocked | **PASS** |
| **TC-04** | Verify senior discount lower boundary (`65`) | BVA | Age: `65`, Plan: `starter` (`$29`), Duration: `3` | 15% senior discount applied (`-$13.05`), Total `$77.65` | Senior discount `-$13.05` shown; Total `$77.65` | **PASS** |
| **TC-05** | Reject upper age boundary (`101`) | BVA (Negative) | Age: `101`, valid other fields | Inline error: `"Age must be between 16 and 100."` | Inline error displayed; registration blocked | **PASS** |
| **TC-06** | Reject duration below minimum (`0`) | BVA (Negative) | Duration: `0`, Plan: `pro`, Age: `24` | Fee panel shows error & inline duration validation error | Error banner & inline error displayed | **PASS** |
| **TC-07** | Verify 6-month duration tier boundary (`6`) | BVA | Duration: `6`, Plan: `pro` (`$49`), Age: `28`, Promo: `""` | 10% duration discount (`-$29.40`), Total `$277.83` | 10% duration discount applied; Total `$277.83` | **PASS** |
| **TC-08** | Verify 12-month duration tier + valid promo `FIT10` | EP + BVA | Duration: `12`, Plan: `elite` (`$79`), Age: `25`, Promo: `FIT10` | 15% duration + 10% promo (`-$237.00`), Total `$746.55` | Total `$746.55` calculated & saved | **PASS** |
| **TC-09** | Reject duration above maximum (`25`) | BVA (Negative) | Duration: `25`, Plan: `starter`, Age: `30` | Inline error: `"Duration must be between 1 and 24 months."` | Inline error displayed; submit prevented | **PASS** |
| **TC-10** | Reject malformed email and short numeric name | EP (Negative) | Name: `"12"`, Email: `"bad-email"`, Phone: `"123"` | Inline errors on Name, Email, and Phone fields | All 3 inline errors displayed; submit blocked | **PASS** |
| **TC-11** | Reject duplicate email registration | EP (Negative) | Email: `amina.tariq@samplemail.edu` (already exists) | Inline error: `"A member with this email address is already registered."` | Duplicate email rejected with inline error | **PASS** |
| **TC-12** | Handle unrecognized promo code gracefully | EP (Negative) | Promo: `INVALID99`, Plan: `student`, Duration: `3`, Age: `20` | Warning `"Unrecognized promo code — 0% promo discount applied"`, Total `$69.30` | Warning shown; 0% promo applied; Total `$69.30` | **PASS** |
| **TC-13** | Block expired member at live turnstile check-in | EP (Negative) | Enter `MEM-1003` (Expired) in Quick Turnstile Check-In | Toast error `"EXPIRED"`, occupancy unchanged, activity logs `"Blocked check-in"` | Error toast shown; occupancy unchanged; logged | **PASS** |
| **TC-14** | Simulate +7 days and filter `Expired` roster | BVA + EP | Click `Simulate +7 Days`, then click `Expired` tab | `MEM-1002` (4d left) & `MEM-1005` (2d left) transition to `Expired` | Expired count increased from `1` to `3`; both visible under `Expired` | **PASS** |

# Software Quality Engineering (SQE) — Final Lab Project Report

| Field | Details |
| :--- | :--- |
| **Group No.** | `[Enter Group No.]` |
| **Section** | `[Enter Section]` |
| **Group Members** | `[Member 1 Name & Roll No.]`, `[Member 2 Name & Roll No.]`, `[Member 3 Name & Roll No.]` |
| **Submission Date** | `[Enter Submission Date]` |
| **Selected Application** | **13. Gym Membership Management System** |
| **Automation Tool** | **Selenium WebDriver (Python)** |

---

## Task 1 — Application Development

### 1.1 Application Overview
**PulseCore Gym** is a frontend-only, real-time **Gym Membership Management System** built with **React 19**, **Vite 6**, **Framer Motion**, and **Lucide Icons** on a crisp, predominantly white editorial theme with scroll-reveal (`whileInView`) and micro-interaction animations. All member records, class schedules, and simulated club dates persist client-side in `localStorage` using strictly fictional sample data.

### 1.2 Functional Requirements
- **FR-1 (Member Registration & Validation):** Register new gym members with full name, email, phone, age (`16–100`), emergency contact, start date, plan, duration (`1–24` months), add-ons, and promo code, rejecting invalid formats or duplicate emails.
- **FR-2 (Plan Selection):** Display four membership tiers (`Student / Off-Peak`, `Starter Flex`, `Pro Performance`, `Elite All-Access`) with monthly, 6-month, and 12-month rate previews that pre-fill the registration calculator.
- **FR-3 (Real-Time Fee Calculation):** Dynamically calculate base fee, duration tier discounts (`10%` for 6–11 months, `15%` for 12–24 months), senior citizen discount (`15%` for age `65+`), promo code discounts (`FIT10`, `NEWYEAR20`, `STUDENT15`), optional monthly add-ons, `45%` max discount cap, and `5%` service tax.
- **FR-4 (Membership Expiry Calculation & Tracking):** Automatically compute expiry dates (`YYYY-MM-DD`) and classify every member as `Active`, `Expiring Soon` (`0–7` days left), `Expired` (`< 0` days left), or `Frozen`, including a `+7 Days` clock simulation control for live expiry demonstration.
- **FR-5 (Real-Time Gym Floor Turnstile & Occupancy):** Track live floor occupancy (`X / 60`), zone load percentages, and a timestamped activity feed; block check-in attempts from `Expired` or `Frozen` members.
- **FR-6 (Member Lifecycle Actions):** Support searching, status/plan filtering, sorting, renewing memberships, freezing/unfreezing passes, editing contact details, viewing/printing digital QR passes, deleting records, and exporting CSV rosters.
- **FR-7 (Group Class Bookings):** Allow active members to reserve or cancel spots in real-time group classes while enforcing class capacity and membership validity.

---

## Task 2 — Software Quality Assessment

### 2.1 Selected Quality Model: **FURPS**
We selected the **FURPS** quality model (**Functionality, Usability, Reliability, Performance, Supportability**) and mapped five core quality characteristics directly into our design:

| FURPS Characteristic | Application Mapping & Implementation Decision |
| :--- | :--- |
| **Functionality** | Covers all core gym workflows: member registration, plan selection, automated fee/discount calculation (`calculateMembershipFee`), expiry tracking (`evaluateMembershipStatus`), live turnstile check-in, renewals, and class bookings. |
| **Usability** | High-contrast white canvas (`#FFFFFF` / `#0F172A`), responsive tables and forms, real-time fee summary beside the form, inline validation feedback, scroll-progress bar, and smooth scroll-view reveal animations. |
| **Reliability** | Pure business logic isolated in `src/utils/membershipLogic.js` with strict boundary checks, `localStorage` persistence with safe JSON fallback, duplicate email prevention, and a one-click `Reset Demo` recovery control. |
| **Performance** | Zero backend round-trip latency; fee calculations and filtered directory searches execute synchronously in `< 5 ms` via React `useMemo`, and Vite builds a compact bundle (`~135 kB` gzipped JS). |
| **Supportability** | Modular separation between UI (`src/components/*`), pure domain logic (`src/utils/membershipLogic.js`), seed data (`src/utils/seedData.js`), and automated tests (`tests/*`) with stable `data-testid` selectors. |

### 2.2 Verification vs. Validation
- **Verification ("Are we building the product right?"):** Performed through static code inspection, pure-function White-Box basis path testing (`tests/whitebox_test.mjs` achieving `100%` path coverage on `calculateMembershipFee`), and Vite production build verification (`npm run build`).
- **Validation ("Are we building the right product?"):** Performed through Black-Box EP/BVA testing (`14` test cases), interactive live demonstration of gym floor and expiry workflows, and automated browser acceptance testing via Selenium WebDriver (`tests/e2e_selenium.py`).

---

## Task 3 — Software Quality Assurance Plan (SQAP)

### 3.1 Purpose, Scope & Application Overview
This SQAP defines quality standards, verification/validation activities, team responsibilities, and defect tracking workflows for **PulseCore Gym**, ensuring all functional requirements work reliably for live demonstration and automated testing.

### 3.2 Quality Objectives
1. **Functional Completeness:** 100% of FR-1 through FR-7 implemented and demonstrable.
2. **White-Box Coverage:** 100% basis path coverage ($9/9$ independent paths) on `calculateMembershipFee`.
3. **Black-Box Coverage:** At least 10 (implemented: 14) EP/BVA positive & negative test cases executed with documented Pass/Fail evidence.
4. **Automation Stability:** At least 3 (implemented: 4) Selenium WebDriver E2E tests (positive & negative) executing reliably against `http://localhost:5173`.
5. **Defect Transparency:** At least 2 genuine defects logged in Jira with reproducible steps and priority assignments.

### 3.3 Verification & Validation Activities
1. **Requirement & Design Review:** Verify functional requirements match SQE project idea #13.
2. **Unit / White-Box Testing:** Execute `npm run test:whitebox` after any change to `membershipLogic.js`.
3. **Black-Box Manual Execution:** Execute all 14 EP/BVA test cases in Chrome.
4. **Automated Regression (Selenium):** Run `tests/e2e_selenium.py` before final demo/submission.

### 3.4 Testing Strategy & Group Member Responsibilities
| Member | Primary Responsibilities |
| :--- | :--- |
| **Member 1 (`[Name]`)** | Frontend UI components (`Navbar`, `HeroOverview`, `LiveFloorMonitor`, `PlansSection`), FURPS quality assessment, and live demo walkthrough. |
| **Member 2 (`[Name]`)** | Core logic (`membershipLogic.js`), `RegistrationForm`, `MemberDirectory`, White-Box CFG & `tests/whitebox_test.mjs`. |
| **Member 3 (`[Name]`)** | `ClassesSchedule`, `Modals`, Black-Box EP/BVA test suite (`14` cases), Jira defect reporting (`GYM-BUG-1`, `GYM-BUG-2`), and Selenium WebDriver suite (`tests/e2e_selenium.py`). |

### 3.5 Defect Reporting & Tracking Procedure
1. Tester reproduces mismatch against functional requirements (`FR-1`..`FR-7`).
2. Defect is logged as a **Bug** in Jira with Summary, Description, Steps to Reproduce, Expected vs. Actual Result, Priority, and Severity.
3. Developer fixes issue on a branch / local copy and links verification evidence.
4. QA re-runs Black-Box and Selenium regression tests before moving Jira status to **Done/Closed**.

---

## Task 4 — Black-Box Testing Summary
See full EP/BVA partition tables and all **14 executed test cases** in [Black_Box_Test_Cases.md](./Black_Box_Test_Cases.md).

---

## Task 5 — White-Box Testing Summary
See full annotated code, Mermaid Control Flow Graph, Cyclomatic Complexity ($V(G) = 9$), and **100% Path Coverage** results in [White_Box_Testing_CFG.md](./White_Box_Testing_CFG.md).

---

## Task 6 — Jira Defect Reporting Summary
See both genuine reproducible defects (`GYM-BUG-1` and `GYM-BUG-2`) in [Jira_Defect_Reports.md](./Jira_Defect_Reports.md).  
*(Note: Create both items in your Jira workspace and insert their screenshots here when converting this report to PDF.)*

---

## Task 7 — Automated Testing with Selenium WebDriver
- **Tool Selected:** Selenium WebDriver (`selenium` Python package driving Google Chrome).
- **Test File:** `tests/e2e_selenium.py`
- **Automated Test Cases (4 Total: 2 Positive, 2 Negative):**
  1. `AT-01` (**Positive**): Fill registration form with `Elite All-Access`, `12` months, promo `FIT10`, assert live fee shows `$746.55`, submit, and verify `"Hamza Mansoor"` appears in `members-table`.
  2. `AT-02` (**Negative**): Submit invalid name (`"12"`), invalid email (`"not-an-email"`), underage (`14`), and out-of-range duration (`30`); assert inline validation errors appear.
  3. `AT-03` (**Negative**): Enter expired member `MEM-1003` at Quick Turnstile Check-In; assert `EXPIRED` toast alert, activity log entry, and unchanged floor occupancy.
  4. `AT-04` (**Positive**): Click `Simulate +7 Days`, verify expired KPI increases from `1` to `3`, filter by `Expired`, and verify `Bilal Hassan` & `Hira Naveed` appear.

---

## Section 6 — Submission Checklist & Contribution Statement

- [x] Complete React + Vite application source code (`src/`)
- [x] Instructions to run app and automated tests (`README.md`)
- [x] 14 Black-Box test cases with EP/BVA & execution results (`docs/Black_Box_Test_Cases.md`)
- [x] White-Box CFG, paths, test inputs, and 100% Path Coverage (`docs/White_Box_Testing_CFG.md`)
- [x] 2 Jira Bug specifications (`docs/Jira_Defect_Reports.md`) — *capture Jira screenshots after logging in your Jira instance*
- [x] Selenium WebDriver automation code (`tests/e2e_selenium.py`) — *capture terminal/browser execution screenshots*
- [ ] Export this report (with Jira & Selenium screenshots + filled group names) to PDF for final submission.

### Contribution Statement Template
- **`[Member 1 Name]`:** Designed and built dashboard layout, scroll-reveal animations, FURPS assessment, and SQAP coordination.
- **`[Member 2 Name]`:** Implemented `calculateMembershipFee` & expiry logic, registration/directory flows, and White-Box CFG + unit tests.
- **`[Member 3 Name]`:** Implemented class booking/modals, executed 14 Black-Box tests, logged Jira defects, and authored Selenium WebDriver automated tests.

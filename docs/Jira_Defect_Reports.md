# Task 6 — Defect Reporting Using Jira

During QA testing of the **PulseCore Gym Membership Management System**, two genuine defects (mismatches between the functional validation specification and actual application behavior) were identified in `src/components/Modals.jsx` (`EditMemberModal`) and documented below for tracking in Jira.

> **Action Required Before Submission:** Create these two Bug work items in your team's Jira project, capture screenshots of both Jira Bug pages, and embed them into your final PDF report.

---

## Defect 1 — `GYM-BUG-1`

- **Work Item Type:** Bug  
- **Summary:** Edit Member modal allows saving a duplicate email address belonging to another registered member  
- **Priority:** High  
- **Severity:** Major  
- **Component / File:** `src/components/Modals.jsx` (`EditMemberModal`)  
- **Environment:** Chrome / Windows 11, Vite Dev Server (`http://localhost:5173`)  

### Description
While the New Member Registration form (`validateMemberInput` in `src/utils/membershipLogic.js`) correctly enforces unique email addresses across all members, the **Edit Member** modal only checks email regex format and fails to check whether the updated email already exists on another member record. This can lead to duplicate emails in the directory.

### Steps to Reproduce
1. Open the PulseCore Gym application at `http://localhost:5173`.
2. Scroll down to the **Member Roster & Pass Controls** table (`#directory`).
3. Click the **Edit Member** (pencil icon) button on `MEM-1002` (Bilal Hassan).
4. Change the **Email** input field to `amina.tariq@samplemail.edu` (which already belongs to `MEM-1001`).
5. Click **Save Changes**.

### Expected Result
The Edit Member modal should reject the duplicate email with an inline validation error (`"A member with this email address is already registered."`) and keep the modal open without saving.

### Actual Result
The modal accepts the duplicate email, closes immediately, and updates `MEM-1002` so that two different member IDs share the same email address.

### Recommended Fix
Pass `members` into `EditMemberModal` and validate uniqueness (`m.email.toLowerCase() === email.toLowerCase() && m.id !== member.id`) before invoking `onSave`.

---

## Defect 2 — `GYM-BUG-2`

- **Work Item Type:** Bug  
- **Summary:** Edit Member modal accepts invalid phone numbers shorter than 10 digits or containing alphabetic characters  
- **Priority:** Medium  
- **Severity:** Minor  
- **Component / File:** `src/components/Modals.jsx` (`EditMemberModal`)  
- **Environment:** Chrome / Windows 11, Vite Dev Server (`http://localhost:5173`)  

### Description
According to the functional validation rules (`FR-2`), member phone numbers must contain between 10 and 15 numeric digits. During registration, invalid phone numbers like `"123"` or `"abc"` are blocked. However, in the **Edit Member** modal, the `handleSave` handler does not validate the phone field at all, allowing blank or malformed phone numbers to be saved.

### Steps to Reproduce
1. Navigate to the **Member Roster & Pass Controls** table (`#directory`).
2. Click the **Edit Member** button for any active member (e.g., `MEM-1001`).
3. Clear the **Phone** field and enter `"123"` (or `"invalid-phone"`).
4. Click **Save Changes**.

### Expected Result
The Edit Member modal should display `"Enter a valid phone number (10 to 15 digits)."` and prevent saving invalid contact details.

### Actual Result
The invalid phone value `"123"` is saved to the member record and displayed in the directory table.

### Recommended Fix
Reuse `validateMemberInput` from `src/utils/membershipLogic.js` inside `EditMemberModal` (for name, email, phone, and age) so Create and Edit flows enforce identical validation rules.

# LOKSETU — Complete Developer Manual Testing Guide (From Scratch)

This document is a step-by-step developer testing playbook for **LOKSETU** covering:
1. Environment Setup & Static/Build Checks
2. Unit Testing (Pure Functions & Logic)
3. White-Box Testing (Branches, Error Paths & State Machine)
4. API / Contract Testing (`/api/ai`)
5. Black-Box Testing (Equivalence Partitioning, Boundary Values & Security/XSS)
6. Integration Testing (Cross-Role End-to-End Workflows)
7. State Persistence & Reset Testing (`localStorage`)
8. Regression, Network, Accessibility & Mobile Testing

---

## 1. Starting From Scratch (Setup & Baseline Verification)

### Step 1.1 — Open Terminal & Navigate to Project
```powershell
cd C:\Users\morep\OneDrive\Desktop\Projects\LOKSETU
```

### Step 1.2 — Clean Install Dependencies
```powershell
npm install
```

### Step 1.3 — Environment Configuration (Optional)
1. Copy `.env.example` to `.env.local` if you want to test live Google Gemini responses:
   ```powershell
   Copy-Item .env.example .env.local
   ```
2. Set `GEMINI_API_KEY=<your-key>` inside `.env.local`.
   - **Note:** Leave `GEMINI_API_KEY` empty to test the built-in local fallback engine (`loksetu-govtech-rules-v2` and `loksetu-screener-v1`).

### Step 1.4 — Static Analysis & Production Build Check
Run these before starting manual functional tests:
```powershell
npx next typegen
npx tsc --noEmit
npm run lint
npm run build
```
**Expected Result:**
- `npx tsc --noEmit` exits with code `0` (no TypeScript errors).
- `npm run lint` passes without errors.
- `npm run build` succeeds and compiles all routes.

### Step 1.5 — Start the Application
For development mode:
```powershell
npm run dev
```
Or for production mode (after `npm run build`):
```powershell
npm run start
```
Open **`http://localhost:3000`** in your browser and open **DevTools (`F12`)** with **Console** and **Network** tabs visible.

---

## 2. Unit Testing (Isolated Functions)

Targets in `src/lib/gemini.ts`:
- `checkDuplicateComplaints`
- `screenComplaintLocally`
- `processCitizenAssistantMessage`

You can test these directly through `/api/ai` payloads (which invoke them directly) or by running a quick Node/TS check.

| Test ID | Function | Input | Expected Output | Status |
| :--- | :--- | :--- | :--- | :--- |
| **UT-01** | `screenComplaintLocally` | `"burst pipe and no drinking water"` | Category: `Water Supply`, Dept: `HMWSSB` (`dept-hmwssb`), Priority: `high` | [ ] |
| **UT-02** | `screenComplaintLocally` | `"garbage dump and mosquito fogging"` | Category: `Sanitation & Solid Waste`, Dept: `GHMC` (`dept-ghmc`), Priority: `medium` | [ ] |
| **UT-03** | `screenComplaintLocally` | `"రోడ్డు గుంతలు ప్రమాదం"` (Telugu) | Category: `Roads & Infrastructure`, Dept: `GHMC`, Priority: `high` | [ ] |
| **UT-04** | `screenComplaintLocally` | `"hospital doctor missing ambulance"` | Category: `Public Health & Hospitals`, Dept: `PHFW` (`dept-health`), Priority: `critical` | [ ] |
| **UT-05** | `screenComplaintLocally` | `"random unrecognized text xyz"` | Returns valid fallback `AIAssessment` object without throwing | [ ] |
| **UT-06** | `checkDuplicateComplaints` | Title/description matching `LKS-2026-7841` | Flags potential duplicate with matching complaint ID | [ ] |
| **UT-07** | `checkDuplicateComplaints` | Completely unique complaint text | Returns empty duplicate list (`[]`) | [ ] |
| **UT-08** | `processCitizenAssistantMessage` | `text: "water leak"`, `language: "te"` | Returns `replyText`, `replyTextTe` (Telugu), and structured `draftComplaint` | [ ] |

---

## 3. API & White-Box Testing (`src/app/api/ai/route.ts`)

Goal: Hit **every branch** (`if/else`, `try/catch`, HTTP `200`/`400`/`500`) in `POST /api/ai`.

### Step 3.1 — Branch 1: `action === 'screen'` (Local Screener)
```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/ai" -Method POST -ContentType "application/json" -Body '{"action":"screen","title":"Water Pipe Leak","description":"Drinking water pipeline burst near main road"}'
```
- **Expected:** HTTP `200`, `success: true`, `engine: "loksetu-screener-v1"`, `assessment` populated.

### Step 3.2 — Branch 2: `action === 'chat'` WITHOUT `GEMINI_API_KEY` (Fallback Branch)
Ensure `GEMINI_API_KEY` is unset/empty in `.env.local`, restart `npm run dev`, and run:
```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/ai" -Method POST -ContentType "application/json" -Body '{"action":"chat","text":"Streetlight not working","language":"en"}'
```
- **Expected:** HTTP `200`, `success: true`, `engine: "loksetu-govtech-rules-v2"`, `replyText` and `draftComplaint` returned.

### Step 3.3 — Branch 3: `action === 'chat'` WITH Valid `GEMINI_API_KEY`
Set a valid `GEMINI_API_KEY` in `.env.local`, restart `npm run dev`, and run the same request.
- **Expected:** HTTP `200`, `success: true`, `engine: "gemini-1.5-flash"`.

### Step 3.4 — Branch 4: `action === 'chat'` WITH Invalid `GEMINI_API_KEY` (`catch` / `!response.ok` Fallback)
Set `GEMINI_API_KEY=invalid_key_test`, restart `npm run dev`, and run the same request.
- **Expected:** Server logs warning and gracefully falls back to `engine: "loksetu-govtech-rules-v2"` (HTTP `200`, no crash).

### Step 3.5 — Branch 5: Invalid `action` (`400 Bad Request`)
```powershell
try {
  Invoke-RestMethod -Uri "http://localhost:3000/api/ai" -Method POST -ContentType "application/json" -Body '{"action":"invalid_action"}'
} catch {
  $_.Exception.Response.StatusCode
}
```
- **Expected:** HTTP `400` with `{ "error": "Invalid action specified" }`.

### Step 3.6 — Branch 6: Malformed JSON Body (`500 Internal Server Error`)
```powershell
try {
  Invoke-RestMethod -Uri "http://localhost:3000/api/ai" -Method POST -ContentType "application/json" -Body '{bad_json'
} catch {
  $_.Exception.Response.StatusCode
}
```
- **Expected:** HTTP `500` with `{ "error": "Internal AI processing error" }`.

---

## 4. White-Box Testing (State Machine in `src/context/AppContext.tsx`)

Test every state mutator and verify its internal side effects (`actionHistory`, `auditLogs`, `notifications`, `slaDeadline`):

| Test ID | Function | Action to Perform | Internal State to Verify | Status |
| :--- | :--- | :--- | :--- | :--- |
| **WB-01** | `submitComplaint` | Submit new grievance at `/complaints/new` | Generates `LKS-2026-XXXX`, sets `slaDeadline`, populates `aiAssessment`, adds `actionHistory` & `auditLogs` | [ ] |
| **WB-02** | `assignComplaint` | As `supervisor`, assign complaint to `Er. Rajesh Kumar` | Updates `assignedOfficerId` & `assignedOfficerName`; appends assignment log | [ ] |
| **WB-03** | `updateComplaintStatus` | As `officer`, change status `submitted` → `in_progress` → `resolved` | Status updates, officer remark added to `actionHistory`, notification generated for citizen | [ ] |
| **WB-04** | `escalateComplaint` | Trigger Level 1 / Level 2 escalation with reason | `escalationLevel` increments (`1` or `2`), escalation recorded in history & notifications | [ ] |
| **WB-05** | `reopenComplaint` | As `citizen`, reopen a `resolved` complaint with reason | Status reverts from `resolved`, `actionHistory` records reopen reason | [ ] |
| **WB-06** | `submitFeedback` | As `citizen`, submit rating/comment on `resolved` complaint | `feedback` object saved on the complaint | [ ] |
| **WB-07** | `markNotificationRead` / `clearAllNotifications` | Click notification bell in Header | `unreadCount` decrements or resets to `0` | [ ] |
| **WB-08** | `resetToDefaultData` | Click Reset Demo Data in Role Switcher | `localStorage` clears/resets to `mockData.ts` defaults | [ ] |

---

## 5. Black-Box Testing (Equivalence Partitioning, Boundary Values & Security)

Test UI inputs and outputs without relying on internal code knowledge.

### 5.1 Services Directory (`/services`)
| Test ID | Scenario | Input | Expected Behavior | Status |
| :--- | :--- | :--- | :--- | :--- |
| **BB-01** | Valid keyword search | `"MeeSeva"` or `"GHMC"` | Matching services shown; counter updates accurately | [ ] |
| **BB-02** | Telugu keyword search | Telugu service name | Matching service(s) returned | [ ] |
| **BB-03** | Empty / whitespace search | `""` or `"   "` | Shows all services in selected category | [ ] |
| **BB-04** | Non-matching search | `"zzzz9999"` | Shows `0` of N services cleanly, no crash | [ ] |
| **BB-05** | Special characters | `"!@#$%^&*()"` | Handled safely as plain text, no regex error | [ ] |
| **BB-06** | Category + Search intersection | Category: `Education & Scholarships` + Search: `"ePASS"` | Only matching intersection shown | [ ] |

### 5.2 Official Government Website Redirects (Home `/` & Services `/services`)
| Test ID | Trigger Location | Action | Expected Behavior | Status |
| :--- | :--- | :--- | :--- | :--- |
| **BB-07** | Home Hero → Quick Government Portals tab | Click any portal card | Opens `officialUrl` in a **new tab** (`target="_blank" rel="noopener noreferrer"`) | [ ] |
| **BB-08** | Home → Featured Services grid | Click **Open Official Website** | Opens `officialUrl` in a **new tab** | [ ] |
| **BB-09** | Services Page → Service Card | Click **Open Official Website** | Opens `officialUrl` in a **new tab** | [ ] |
| **BB-10** | Services Page → View Details Modal | Click **Visit \<Portal Name\>** | Closes modal and opens `officialUrl` in a **new tab** | [ ] |
| **BB-11** | Network Tab Check | Perform BB-07 to BB-10 | **Zero** requests to `/api/portal-proxy`, **zero** `iframe` errors | [ ] |

### 5.3 Grievance Form (`/complaints/new`) & Tracker (`/complaints/track`)
| Test ID | Scenario | Input | Expected Behavior | Status |
| :--- | :--- | :--- | :--- | :--- |
| **BB-12** | Required field validation | Leave title/description blank and submit | Form blocks submission with validation message | [ ] |
| **BB-13** | Boundary length | 1-character title vs 2000-character description | Accepted cleanly without UI overflow or crash | [ ] |
| **BB-14** | XSS / Script Injection | `<script>alert('XSS')</script>` in title/description | Rendered as escaped plain text; no alert popup | [ ] |
| **BB-15** | Valid Tracking ID | `LKS-2026-7841` (up to `LKS-2026-7855`) | Displays full complaint status and timeline | [ ] |
| **BB-16** | Invalid Tracking ID | `LKS-0000-0000` | Displays clean "not found" message | [ ] |

---

## 6. Integration Testing (End-to-End Multi-Role Workflows)

### Flow A: Citizen AI Assistant → Filing → Tracking
1. Select role **Citizen** (`Kavitha Reddy`) in the Header Role Switcher.
2. Go to `/assistant` and send: `"Drainage manhole is overflowing near Ameerpet metro station for 3 days."`
3. Verify AI reply and draft complaint generation.
4. Go to `/complaints/new`, run AI screening, and submit the complaint.
5. Copy the generated `LKS-2026-XXXX` ID.
6. Go to `/complaints/track` and search for the ID → confirm it appears with status `Submitted` (or initial status).
7. Go to `/dashboard/citizen` → confirm the complaint appears in the citizen's list.

### Flow B: Supervisor → Officer → Citizen → Platform Admin
1. Switch role to **Supervisor** (`Suresh Sharma`) → open `/dashboard/supervisor`.
2. Assign the newly created complaint to `Er. Rajesh Kumar`.
3. Switch role to **Officer** (`Er. Rajesh Kumar`) → open `/dashboard/officer`.
4. Update the complaint status to `In Progress` with a remark, then to `Resolved`.
5. Switch role to **Citizen** (`Kavitha Reddy`):
   - Check the **Notification Bell** in the header for status update alerts.
   - Open `/complaints/<your-id>` → submit feedback (or test **Reopen**).
6. Switch role to **Collector** (`/dashboard/collector`) and **State Admin** (`/dashboard/state`) → verify metrics reflect updated counts.
7. Switch role to **Platform Admin** (`/dashboard/platform`) → verify audit logs reflect the full lifecycle.

---

## 7. Persistence & Recovery Testing (`localStorage`)

1. Submit a new complaint and update another complaint's status.
2. Open **DevTools (`F12`) → Application → Local Storage → `http://localhost:3000`**.
3. Verify key `loksetu_platform_state_v1` exists and contains updated JSON.
4. Hard-refresh the browser (`Ctrl+Shift+R`).
   - **Expected:** All changes persist across reload.
5. Open the **Demo Role Switcher** → click **Reset Demo Data**.
   - **Expected:** `loksetu_platform_state_v1` resets to initial mock data (`LKS-2026-7841` through `LKS-2026-7855`).

---

## 8. Regression, Bilingual, Responsive & Mobile Checks

### 8.1 Bilingual Toggle (English ↔ Telugu)
- Click the language toggle in the Header (`EN` / `TE`).
- Verify navigation labels, AI assistant responses, and Telugu service titles render properly without broken characters or layout overflow.

### 8.2 Console & Network Regression
- Visit every route: `/`, `/services`, `/complaints/new`, `/complaints/track`, `/assistant`, `/dashboard/citizen`, `/dashboard/officer`, `/dashboard/supervisor`, `/dashboard/collector`, `/dashboard/state`, `/dashboard/platform`.
- **Pass criteria:** `0` uncaught console errors, `0` React hydration warnings, `0` HTTP `404`/`500` responses.

### 8.3 Responsive & Keyboard Accessibility
- In DevTools Device Toolbar (`Ctrl+Shift+M`), test:
  - Mobile: `375×812` (verify hamburger menu in Header works)
  - Tablet: `768×1024`
  - Desktop: `1280×800`
- Navigate links and buttons using `Tab` / `Enter`.

### 8.4 Mobile App (`mobile/`)
1. Run from project root:
   ```powershell
   npm run mobile:web
   ```
   *(Or `npm run mobile` for Expo Go / `npm run mobile:android` for Android emulator.)*
2. Select a government service and tap its official portal link → verify `Linking.openURL(selectedService.officialUrl)` opens the website in the external browser.

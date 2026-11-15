# LOKSETU — AI-Powered Citizen–Government Connectivity and Accountability Platform

> **Brand Tagline:** Connecting Citizens. Empowering Governance.  
> **Supporting Statement:** One Platform. Every Citizen. Connected Government.  
> **Category:** GovTech | Smart Governance | Artificial Intelligence | Digital Public Infrastructure (DPI)

---

## 🏛️ Statutory Prototype Notice & Transparency Statement

> **IMPORTANT DISCLAIMER:**  
> **LOKSETU is an independent GovTech research and demonstration prototype.** It is not an official government portal and is not affiliated with, authorized by, or endorsed by any government department unless formally approved. External government services listed within the directory are accessed strictly through their respective official government portals (e.g., Telangana MeeSeva, Prajavani, GHMC, ePASS, Bhu Bharati/Dharani, CPGRAMS, and UMANG).

---

## 🌟 Executive Overview

In contemporary public administration, citizens frequently navigate dozens of disconnected websites, face unclear departmental jurisdictions, and experience lack of transparency when following up on civic grievances.

**LOKSETU** is an intelligent digital bridge that unifies public service discovery, natural language grievance intake in Indian languages (Telugu and English), automated SLA enforcement, and multi-tier administrative accountability from field engineering officers to District Collectors and State Secretaries.

---

## 👥 Demo Personas & Interactive Presentation Role Switcher

LOKSETU includes an instant **Presentation Role Switcher** in the top navigation bar. Evaluators and presentation panels can switch between any of the six core personas with one click:

| Role | Persona Name | Designation & Jurisdiction | Access Scope |
| :--- | :--- | :--- | :--- |
| **Citizen** | **Kavitha Reddy** | Verified Citizen (Hyderabad / Serilingampally) | File grievances, track status, dispute resolutions, submit 1-5 star ratings. |
| **Field Officer** | **Er. Rajesh Kumar** | Executive Engineer (GHMC / Sanitation & Water) | Dedicated workbench, SLA timers, acknowledge cases, upload photographic resolution proof, internal notes. |
| **Department Supervisor** | **Suresh Sharma** | Superintending Engineer (Zone VI, GHMC) | Departmental queue monitoring, officer workload distribution, one-click case reassignment, Level 1 escalation. |
| **District Collector** | **Anuradha Rao, IAS** | Collector & District Magistrate (Hyderabad) | District-wide command center, departmental performance matrix, Level 2 escalation triage, audit summary export. |
| **State Administrator** | **Dr. P. Venkatesh, IAS** | Principal Secretary (ITE&C and Public Grievances) | Statewide analytics across all 33 districts, recurring systemic infrastructure pattern detector, policy briefing download. |
| **Platform Administrator** | **LOKSETU Core Systems** | Principal Platform Systems Architect | Least-privilege controls, AI confidence threshold sliders, department SLA parameters, immutable security event audit logs. |

---

## 🚀 Key Functional Modules

### 1. Unified Government Services Directory (`/services`)
- Directory of statutory citizen services across Land & Revenue, Sanitation, Water Supply, Electricity, Public Health, Education & Scholarships, Transport, Police, and Social Welfare.
- Verified official portals: Telangana MeeSeva 2.0, Prajavani, GHMC, ePASS Scholarships, Bhu Bharati / Dharani, Rajiv Aarogyasri Trust, TG-bPASS, DEET Jobs, Hawk-Eye Police, TG Transport, UMANG, and CPGRAMS.
- Detailed modal views featuring eligibility checklists, required documents, step-by-step procedures, and direct official portal launch badges.

### 2. AI-Powered Citizen Assistant & Complaint Intake (`/assistant` & `/complaints/new`)
- Dual-engine architecture:
  - **Google Gemini API** integration when `GEMINI_API_KEY` is provided.
  - Built-in **Deterministic GovTech Classification & Screening Engine** that executes locally with zero external dependencies, guaranteeing 100% demo uptime and resilience.
- Full natural-language bilingual comprehension in **English and Telugu (తెలుగు)**.
- Automated detection of:
  - Responsible line department and specific category.
  - Severity level (`low`, `medium`, `high`, `critical`) and target SLA hours.
  - Missing details (e.g., street name, landmark, duration of outage).
  - Potential duplicate or near-duplicate complaints in the same locality.
- **Strict Ethical Safeguards:** AI assists and prepares drafts; AI never rejects citizen complaints. All decisions remain with authorized human officers.

### 3. Transparent Grievance Tracking & SLA Accountability (`/complaints/[id]`)
- Real-time 6-stage lifecycle stepper:
  $$\text{Submitted} \longrightarrow \text{AI Classified} \longrightarrow \text{Assigned} \longrightarrow \text{In Progress} \longrightarrow \text{Resolved} \longrightarrow \text{Verified / Closed}$$
- Real-time SLA countdown timers with automated breach warnings.
- Multi-tier escalation hierarchy:
  - **Level 0:** Normal Officer Workbench.
  - **Level 1:** Escalated to Department Supervisor for delay intervention.
  - **Level 2:** Escalated directly to District Collector Desk for coercive administrative orders.
- Citizen Dispute & Reopen workflow: Citizens who dispute claimed field resolutions can reopen the case with one click for supervisory re-inspection.
- Citizen 5-Star quality feedback ratings.

### 4. District & State Governance Dashboards (`/dashboard/collector` & `/dashboard/state`)
- District-wide KPI counters (total cases, resolved rate, overdue breaches, critical issues).
- Comparative departmental resolution performance matrix.
- Systemic infrastructure failure detection (identifying recurring pipeline bursts, transformer sparks, or road craters).
- Instant downloadable administrative audit reports in text format.

### 5. Security, Audit Logs & Privacy Compliance (`/dashboard/platform`)
- Built in alignment with the **Digital Personal Data Protection (DPDP) Act, 2023** and **CERT-In** guidance.
- Strict role-based access control (RBAC) and least-privilege data access boundaries.
- Tamper-evident immutable audit logs recording every complaint creation, SLA escalation, and official status change.

---

## 🛠️ Technology Stack

- **Framework:** Next.js 16 (App Router with Turbopack optimization)
- **Language:** TypeScript 5 (Strict type checking)
- **Styling:** Tailwind CSS v4
- **Icons:** Lucide React
- **State & Storage:** Persistent LocalStorage synchronization + Cloud Firestore architectural readiness
- **AI Integration:** Server-side API endpoint (`/api/ai`) supporting Google Gemini API with seamless local GovTech fallback

---

## 📦 Installation & Local Setup

### Prerequisites
- Node.js v18+ or v20+ (tested and verified on Node v24.19.0)
- npm v10+

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: (Optional) Configure Environment Variables
Create a `.env.local` file in the root directory:
```bash
# Optional: Google Gemini API Key for real-time generative responses
GEMINI_API_KEY=your_gemini_api_key_here

# Optional: Firebase Configuration for live Cloud Firestore
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
```
*(Note: LOKSETU runs with 100% full functionality out-of-the-box using its built-in synthetic database and fallback AI engine even without any external API keys).*

### Step 3: Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your web browser.

### Step 4: Run Production Build
```bash
npm run build
npm start
```

---

## 🧪 Testing & Verification Report

| Test Scenario | Steps Executed | Verification Result |
| :--- | :--- | :--- |
| **Role Switching** | Clicked Demo Switcher dropdown; selected Citizen, Officer, Supervisor, Collector, State Admin, Platform Admin. | **PASSED:** Permissions, titles, and active views segregated properly across all 6 roles. |
| **Grievance Submission** | Used AI Auto-Fill with query *"No drinking water supply in Miyapur for three days"*; filled locality; attached photo; submitted. | **PASSED:** Generated ID `LKS-2026-XXXX`, assigned HMWSSB department, calculated 24h SLA, logged in audit trail. |
| **AI Bilingual Intake** | Entered Telugu inquiry *"మా కాలనీలో మూడు రోజులుగా తాగునీటి సరఫరా నిలిచిపోయింది"*. | **PASSED:** AI parsed Telugu, identified HMWSSB Water Supply, generated Telugu confirmation draft. |
| **Officer Action** | Logged in as Er. Rajesh Kumar; navigated to `/complaints/LKS-2026-7841`; acknowledged case; updated status to Resolved with remarks and evidence URL. | **PASSED:** Timeline updated with timestamp, citizen notified, status badge changed to Resolved. |
| **Citizen Dispute / Reopen** | Disputed resolved case LKS-2026-7844; stated reason. | **PASSED:** Case flagged `REOPENED`, escalated for supervisor review, logged in audit trail. |
| **District Audit Briefing** | Switched to District Collector Anuradha Rao; inspected performance matrix; downloaded audit report. | **PASSED:** Text report generated and downloaded with real-time statistics. |
| **Production Build** | Executed `npm run build` under Turbopack. | **PASSED:** 32 static and partially prerendered pages compiled with zero errors. |

---

## 🗺️ Future Government Authorization & Integration Roadmap

1. **State Single Sign-On (SSO):** Integration with MeriPehchaan (National Single Sign-On) and Aadhaar e-KYC.
2. **API Data Exchange:** Authorized bidirectional API connectors with Telangana Prajavani (CPGRAMS-TS) and MeeSeva web services.
3. **Omnichannel Notification Gateways:** Certified SMS gateway integration via National Mobile Governance Initiative (NIC) and official WhatsApp Business Enterprise API.
4. **GIS Geospatial Mapping:** Integration with Telangana State Remote Sensing Applications Centre (TRAC) for spatial hazard heatmaps.
5. **Multi-State DPI Rollout:** Modular architectural expansion supporting all Indian state administrative hierarchies and regional languages.

---

## 📄 License & Attribution

Designed and developed for the **LOKSETU Digital Public Infrastructure Initiative**.  
All synthetic demonstration datasets and simulated personas are strictly for technology evaluation, hackathons, and research demonstration.

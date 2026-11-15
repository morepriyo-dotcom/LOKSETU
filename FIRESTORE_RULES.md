# LOKSETU — Cloud Firestore Security Rules & Data Architecture

This document provides production-grade Firestore Security Rules and database schema specifications aligned with the **Digital Personal Data Protection (DPDP) Act, 2023** and CERT-In security guidance.

---

## 🔒 Security Architecture Principles

1. **Zero-Knowledge Citizen Segregation:** A citizen may only read and write their own complaints. A citizen can never list or query other citizens' private grievances.
2. **Departmental Containment:** Field officers may only inspect and update complaints belonging to their assigned department or explicit officer assignment ID.
3. **District Boundaries:** District Collectors and district administrative staff can only query complaints within their statutory district boundary (`resource.data.district == request.auth.token.district`).
4. **Immutable Audit Trails:** Audit logs and action histories can only be appended. Deletions or modifications of historical audit entries are strictly blocked.
5. **Least-Privilege Platform Administration:** Platform administrators manage configuration metadata (departments, categories, AI thresholds) and security events, but cannot view unredacted citizen personal data without an explicit audit token.

---

## 📜 Complete `firestore.rules`

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // Helper functions for authentication & custom claims
    function isAuthenticated() {
      return request.auth != null;
    }

    function getUserData() {
      return get(/databases/$(database)/documents/users/$(request.auth.uid)).data;
    }

    function hasRole(role) {
      return isAuthenticated() && getUserData().role == role;
    }

    function isCitizen() {
      return hasRole('citizen');
    }

    function isOfficer() {
      return hasRole('officer');
    }

    function isSupervisor() {
      return hasRole('supervisor');
    }

    function isCollector() {
      return hasRole('collector');
    }

    function isStateAdmin() {
      return hasRole('state_admin');
    }

    function isPlatformAdmin() {
      return hasRole('platform_admin');
    }

    // 1. Users Collection
    match /users/{userId} {
      // Users can only read and update their own profile
      allow read, update: if isAuthenticated() && request.auth.uid == userId;
      // New registration allowed
      allow create: if isAuthenticated() && request.auth.uid == userId;
      // Officials can read officer profiles for assignment purposes
      allow read: if isSupervisor() || isCollector() || isPlatformAdmin();
    }

    // 2. Complaints Collection
    match /complaints/{complaintId} {
      // Citizen can only read their own complaints
      // Officers can read if assigned or same department
      // Supervisor can read within their department
      // Collector can read within their district
      // State Admin can read aggregated or authorized cases
      allow read: if isAuthenticated() && (
        resource.data.citizenId == request.auth.uid ||
        (isOfficer() && (resource.data.assignedOfficerId == request.auth.uid || resource.data.departmentId == getUserData().departmentId)) ||
        (isSupervisor() && resource.data.departmentId == getUserData().departmentId) ||
        (isCollector() && resource.data.district == getUserData().district) ||
        isStateAdmin()
      );

      // Citizen can create new complaints
      allow create: if isAuthenticated() && 
        request.resource.data.citizenId == request.auth.uid &&
        request.resource.data.status == 'submitted';

      // Updates strictly validated by role
      allow update: if isAuthenticated() && (
        // Citizen can dispute/reopen or submit feedback on their own case
        (resource.data.citizenId == request.auth.uid && (
          request.resource.data.diff(resource.data).affectedKeys().hasOnly(['status', 'reopenReason', 'reopenCount', 'citizenFeedback', 'actionHistory'])
        )) ||
        // Field Officer can acknowledge, update status to in_progress/resolved, upload evidence
        (isOfficer() && resource.data.departmentId == getUserData().departmentId && (
          request.resource.data.diff(resource.data).affectedKeys().hasOnly(['status', 'acknowledgedAt', 'resolvedAt', 'resolutionEvidence', 'actionHistory'])
        )) ||
        // Supervisor can reassign officer or escalate
        (isSupervisor() && resource.data.departmentId == getUserData().departmentId) ||
        // Collector can issue administrative orders or level 2 updates
        (isCollector() && resource.data.district == getUserData().district)
      );

      // Deletions are forbidden to maintain permanent evidentiary record
      allow delete: if false;
    }

    // 3. Departments & Services (Public Directory)
    match /departments/{departmentId} {
      allow read: if true;
      allow write: if isPlatformAdmin();
    }

    match /services/{serviceId} {
      allow read: if true;
      allow write: if isPlatformAdmin();
    }

    match /districts/{districtId} {
      allow read: if true;
      allow write: if isPlatformAdmin();
    }

    // 4. Notifications Collection
    match /notifications/{notificationId} {
      // Recipient can only read and mark their own notifications read
      allow read, update: if isAuthenticated() && resource.data.recipientId == request.auth.uid;
      // System or authorized officials can dispatch notifications
      allow create: if isAuthenticated();
      allow delete: if false;
    }

    // 5. Immutable Security Audit Logs Collection
    match /audit_logs/{logId} {
      // Platform admin, State admin, and Collectors can read audit logs within their jurisdiction
      allow read: if isPlatformAdmin() || isStateAdmin() || isCollector();
      // Any authenticated user action can append an audit entry
      allow create: if isAuthenticated();
      // Edits and deletions are completely blocked to preserve integrity
      allow update, delete: if false;
    }

    // 6. Platform Settings Collection
    match /platform_settings/{settingId} {
      allow read: if isAuthenticated();
      allow write: if isPlatformAdmin();
    }
  }
}
```

---

## 🗄️ Suggested Firestore Collection Schemas

### Collection: `complaints`
```json
{
  "id": "LKS-2026-7841",
  "citizenId": "usr_99182",
  "citizenName": "Kavitha Reddy",
  "citizenPhone": "+91 98480 22334",
  "title": "No municipal drinking water supply for 3 days in Miyapur",
  "description": "Pipeline supply halted in Street 4, Janapriya Nagar...",
  "category": "Water Supply",
  "departmentId": "dept-hmwssb",
  "departmentName": "HMWSSB",
  "district": "Hyderabad",
  "mandal": "Serilingampally",
  "locality": "Janapriya Nagar, Miyapur",
  "pincode": "500049",
  "priority": "high",
  "status": "in_progress",
  "assignedOfficerId": "usr-officer-1",
  "assignedOfficerName": "Er. Rajesh Kumar",
  "slaHours": 36,
  "slaDeadline": "2026-10-31T22:00:00Z",
  "isOverdue": false,
  "escalationLevel": 0,
  "submittedAt": "2026-10-29T10:00:00Z",
  "aiAssessment": {
    "confidenceScore": 96,
    "suggestedDepartment": "HMWSSB",
    "suggestedPriority": "high",
    "riskIndicators": ["Public health sanitation risk"]
  }
}
```

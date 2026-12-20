export type UserRole =
  | 'citizen'
  | 'officer'
  | 'collector'
  | 'state_admin'
  | 'platform_admin';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  canSupervise?: boolean;
  district: string;
  mandal?: string;
  departmentId?: string;
  departmentName?: string;
  designation?: string;
  avatar?: string;
  badge?: string;
  createdAt: string;
}

export interface AuthSession {
  userId: string;
  role: UserRole;
  identifier: string;
  method: 'email' | 'phone';
  authMode: 'password' | 'otp';
  loggedInAt: string;
}

export type ComplaintCategory =
  | 'Water Supply'
  | 'Roads & Infrastructure'
  | 'Electricity & Power'
  | 'Sanitation & Solid Waste'
  | 'Drainage & Sewerage'
  | 'Public Health & Hospitals'
  | 'Education & Scholarships'
  | 'Land Records & Revenue'
  | 'Public Transport'
  | 'Police & Public Safety'
  | 'Social Welfare & Pensions'
  | 'Housing & Municipal Approvals'
  | 'Other Public Services';

export type ComplaintPriority = 'low' | 'medium' | 'high' | 'critical';

export type ComplaintStatus =
  | 'submitted'
  | 'classified'
  | 'assigned'
  | 'acknowledged'
  | 'in_progress'
  | 'needs_info'
  | 'resolved'
  | 'verified'
  | 'reopened'
  | 'closed';

export interface AIAssessment {
  summary: string;
  riskIndicators: string[];
  missingInformation: string[];
  suggestedDepartment: string;
  suggestedDepartmentId: string;
  suggestedCategory: ComplaintCategory;
  suggestedPriority: ComplaintPriority;
  confidenceScore: number; // 0 to 100
  potentialDuplicateOf?: string; // Reference ID if found
  sentiment: 'calm' | 'frustrated' | 'urgent' | 'emergency';
  languageDetected: string;
  humanReviewRecommended: boolean;
  reviewedByOfficer?: boolean;
}

export interface ActionHistoryEntry {
  id: string;
  timestamp: string;
  actorId: string;
  actorName: string;
  actorRole: UserRole;
  action: string;
  note?: string;
  isInternal?: boolean;
  attachments?: string[];
}

export interface CitizenFeedback {
  rating: number; // 1 to 5
  comment: string;
  submittedAt: string;
  isSatisfied: boolean;
}

export interface Complaint {
  id: string; // e.g., LKS-2026-7841
  citizenId: string;
  citizenName: string;
  citizenPhone: string;
  citizenEmail?: string;
  title: string;
  description: string;
  category: ComplaintCategory;
  departmentId: string;
  departmentName: string;
  district: string;
  mandal: string;
  locality: string;
  address: string;
  pincode: string;
  coordinates?: { lat: number; lng: number };
  attachments: {
    id: string;
    name: string;
    url: string;
    type: 'image' | 'document';
    uploadedAt: string;
  }[];
  priority: ComplaintPriority;
  status: ComplaintStatus;
  assignedOfficerId?: string;
  assignedOfficerName?: string;
  assignedOfficerDesignation?: string;
  supervisorId?: string;
  supervisorName?: string;
  slaHours: number;
  slaDeadline: string; // ISO String
  submittedAt: string;
  acknowledgedAt?: string;
  resolvedAt?: string;
  closedAt?: string;
  isOverdue: boolean;
  escalationLevel: 0 | 1 | 2; // 0: None, 1: Supervisor, 2: District Collector
  aiAssessment: AIAssessment;
  actionHistory: ActionHistoryEntry[];
  citizenFeedback?: CitizenFeedback;
  reopenReason?: string;
  reopenCount?: number;
  resolutionEvidence?: {
    summary: string;
    resolvedBy: string;
    completedAt: string;
    evidenceUrls: string[];
  };
}

export interface GovernmentService {
  id: string;
  name: string;
  nameTe?: string;
  category: ComplaintCategory;
  departmentName: string;
  departmentCode: string;
  description: string;
  eligibility: string[];
  requiredDocuments: string[];
  applicationSteps: string[];
  officialUrl: string;
  portalName: string;
  isExternalVerified: boolean;
  districtAvailability: string; // "All Telangana Districts" or specific
  contactHelpdesk?: string;
  serviceType: 'Online Application' | 'Informational' | 'Grievance' | 'Utility Payment';
  popular?: boolean;
}

export interface Department {
  id: string;
  name: string;
  nameTe?: string;
  code: string;
  category: ComplaintCategory;
  headName: string;
  email: string;
  phone: string;
  activeComplaints: number;
  resolvedComplaints: number;
  avgResolutionHours: number;
  slaHours: number;
  performanceScore: number; // 0 to 100
  officersCount: number;
}

export interface DistrictMetric {
  id: string;
  name: string;
  state: string;
  totalComplaints: number;
  pendingComplaints: number;
  resolvedComplaints: number;
  overdueComplaints: number;
  criticalIssues: number;
  avgResolutionDays: number;
  satisfactionRate: number; // Percentage
  collectorName: string;
  headquarters: string;
  topIssues: { category: string; count: number }[];
}

export interface NotificationItem {
  id: string;
  recipientId: string; // User ID or 'all'
  recipientRole?: UserRole;
  title: string;
  message: string;
  link?: string;
  type: 'assignment' | 'status_change' | 'sla_reminder' | 'escalation' | 'feedback_request' | 'system';
  read: boolean;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  actorId: string;
  actorName: string;
  actorRole: UserRole;
  action: string;
  entityType: 'complaint' | 'user' | 'department' | 'service' | 'ai_config' | 'system';
  entityId: string;
  details: string;
  ipAddress: string;
  severity: 'info' | 'warning' | 'security';
}

export interface PlatformSettings {
  aiScreeningThreshold: number; // e.g. 75%
  autoEscalationHours: number; // default 48h
  enableGeminiRealtime: boolean;
  enableSmsNotifications: boolean;
  enableEmailNotifications: boolean;
  maintenanceMode: boolean;
  enforceMfaForOfficials: boolean;
  activeLanguage: 'en' | 'te';
}

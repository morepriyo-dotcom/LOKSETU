'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  UserProfile,
  UserRole,
  Complaint,
  ComplaintStatus,
  ComplaintPriority,
  Department,
  DistrictMetric,
  GovernmentService,
  NotificationItem,
  AuditLog,
  PlatformSettings,
  CitizenFeedback,
  AuthSession,
} from '@/types';
import {
  initialUsers,
  initialDepartments,
  initialDistricts,
  initialServices,
  initialComplaints,
  initialNotifications,
  initialAuditLogs,
  initialPlatformSettings,
} from '@/data/mockData';
import { screenComplaintLocally } from '@/lib/gemini';

interface AppContextType {
  currentUser: UserProfile;
  allUsers: UserProfile[];
  isAuthenticated: boolean;
  authLoaded: boolean;
  authSession: AuthSession | null;
  loginUser: (user: UserProfile, session: AuthSession) => void;
  updateUserProfile: (
    updates: Partial<
      Pick<UserProfile, 'name' | 'email' | 'phone' | 'district' | 'mandal' | 'avatar' | 'badge'>
    >
  ) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
  switchRole: (role: UserRole) => void;
  setCurrentUserById: (userId: string) => void;
  complaints: Complaint[];
  departments: Department[];
  districts: DistrictMetric[];
  services: GovernmentService[];
  notifications: NotificationItem[];
  auditLogs: AuditLog[];
  platformSettings: PlatformSettings;
  language: 'en' | 'te';
  toggleLanguage: () => void;
  setLanguage: (lang: 'en' | 'te') => void;
  
  // Complaint Actions
  submitComplaint: (data: Omit<Complaint, 'id' | 'submittedAt' | 'isOverdue' | 'escalationLevel' | 'actionHistory' | 'aiAssessment' | 'slaDeadline'>) => Complaint;
  updateComplaintStatus: (
    id: string,
    newStatus: ComplaintStatus,
    note?: string,
    evidenceUrls?: string[],
    isInternal?: boolean
  ) => void;
  assignComplaint: (id: string, officerId: string, officerName: string) => void;
  escalateComplaint: (id: string, level: 1 | 2, reason: string) => void;
  reopenComplaint: (id: string, reason: string) => void;
  submitFeedback: (id: string, feedback: CitizenFeedback) => void;
  
  // Notification Actions
  markNotificationRead: (id: string) => void;
  clearAllNotifications: () => void;

  // Settings & System
  updatePlatformSettings: (newSettings: Partial<PlatformSettings>) => void;
  resetToDefaultData: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY = 'loksetu_platform_state_v1';

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<UserProfile>(initialUsers[0]); // Default guest/citizen profile
  const [allUsers, setAllUsers] = useState<UserProfile[]>(initialUsers);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [authLoaded, setAuthLoaded] = useState<boolean>(false);
  const [authSession, setAuthSession] = useState<AuthSession | null>(null);
  const [complaints, setComplaints] = useState<Complaint[]>(initialComplaints);
  const [departments] = useState<Department[]>(initialDepartments);
  const [districts] = useState<DistrictMetric[]>(initialDistricts);
  const [services] = useState<GovernmentService[]>(initialServices);
  const [notifications, setNotifications] = useState<NotificationItem[]>(initialNotifications);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(initialAuditLogs);
  const [platformSettings, setPlatformSettings] = useState<PlatformSettings>(initialPlatformSettings);
  const [language, setLanguageState] = useState<'en' | 'te'>('en');

  // Load persisted state from localStorage and hydrate from PostgreSQL API on client mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.complaints) setComplaints(parsed.complaints);
        if (parsed.notifications) setNotifications(parsed.notifications);
        if (parsed.auditLogs) setAuditLogs(parsed.auditLogs);
        if (parsed.platformSettings) setPlatformSettings(parsed.platformSettings);
        if (parsed.authSession) {
          setAuthSession(parsed.authSession);
          setIsAuthenticated(true);
          if (parsed.customUser && parsed.customUser.id === parsed.authSession.userId) {
            setCurrentUser(parsed.customUser);
          } else {
            const matched = initialUsers.find((u) => u.id === parsed.authSession.userId);
            if (matched) setCurrentUser(matched);
          }
        } else if (parsed.currentUserId) {
          const user = initialUsers.find((u) => u.id === parsed.currentUserId);
          if (user) setCurrentUser(user);
        }
        if (parsed.language) setLanguageState(parsed.language);
      }
    } catch (e) {
      console.warn('Failed to load state from localStorage:', e);
    }

    fetch('/api/bootstrap')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.configured && !data.error) {
          if (Array.isArray(data.users) && data.users.length > 0) setAllUsers(data.users);
          if (Array.isArray(data.complaints)) setComplaints(data.complaints);
          if (Array.isArray(data.notifications)) setNotifications(data.notifications);
          if (Array.isArray(data.auditLogs)) setAuditLogs(data.auditLogs);
          if (data.platformSettings) setPlatformSettings(data.platformSettings);
          if (data.session?.userId) {
            setAuthSession(data.session);
            setIsAuthenticated(true);
            const matched = (data.users as UserProfile[] | undefined)?.find(
              (u) => u.id === data.session.userId
            );
            if (matched) setCurrentUser(matched);
          }
        }
      })
      .catch((err) => {
        console.warn('Backend bootstrap unavailable, using local state:', err);
      })
      .finally(() => {
        setAuthLoaded(true);
      });
  }, []);

  // Save changes to localStorage
  const persistState = (
    newComplaints: Complaint[],
    newNotifs: NotificationItem[],
    newLogs: AuditLog[],
    user: UserProfile,
    lang: 'en' | 'te',
    settings: PlatformSettings,
    session: AuthSession | null = authSession
  ) => {
    try {
      localStorage.setItem(
        LOCAL_STORAGE_KEY,
        JSON.stringify({
          complaints: newComplaints,
          notifications: newNotifs,
          auditLogs: newLogs,
          currentUserId: user.id,
          customUser: user,
          authSession: session,
          language: lang,
          platformSettings: settings,
        })
      );
    } catch (e) {
      console.warn('Failed to save state to localStorage:', e);
    }
  };

  const loginUser = (user: UserProfile, session: AuthSession) => {
    const loginAudit: AuditLog = {
      id: `log-${Date.now()}`,
      timestamp: session.loggedInAt,
      actorId: user.id,
      actorName: user.name,
      actorRole: user.role,
      action: 'AUTH_SESSION_STARTED',
      entityType: 'user',
      entityId: user.id,
      details: `Authenticated via ${session.method} (${session.authMode}) as ${user.role}.`,
      ipAddress: '127.0.0.1 (Verified Session)',
      severity: 'info',
    };
    const updatedLogs = [loginAudit, ...auditLogs];
    setCurrentUser(user);
    setAuthSession(session);
    setIsAuthenticated(true);
    setAuditLogs(updatedLogs);
    persistState(complaints, notifications, updatedLogs, user, language, platformSettings, session);
    fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user, session }),
    }).catch(() => {});
  };

  const logout = () => {
    setAuthSession(null);
    setIsAuthenticated(false);
    setCurrentUser(initialUsers[0]);
    persistState(complaints, notifications, auditLogs, initialUsers[0], language, platformSettings, null);
    fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
  };

  const switchRole = (role: UserRole) => {
    const target = allUsers.find((u) => u.role === role) || allUsers[0];
    setCurrentUser(target);
    persistState(complaints, notifications, auditLogs, target, language, platformSettings, authSession);
  };

  const setCurrentUserById = (userId: string) => {
    const target = allUsers.find((u) => u.id === userId);
    if (target) {
      setCurrentUser(target);
      persistState(complaints, notifications, auditLogs, target, language, platformSettings);
    }
  };

  const updateUserProfile = async (
    updates: Partial<
      Pick<UserProfile, 'name' | 'email' | 'phone' | 'district' | 'mandal' | 'avatar' | 'badge'>
    >
  ): Promise<{ ok: boolean; error?: string }> => {
    const updatedUser: UserProfile = {
      ...currentUser,
      ...updates,
      name: (updates.name ?? currentUser.name).trim() || currentUser.name,
      email: (updates.email ?? currentUser.email).trim() || currentUser.email,
      phone: (updates.phone ?? currentUser.phone).trim() || currentUser.phone,
      district: (updates.district ?? currentUser.district).trim() || currentUser.district,
      mandal: updates.mandal !== undefined ? updates.mandal.trim() || undefined : currentUser.mandal,
      avatar: updates.avatar !== undefined ? updates.avatar.trim() || undefined : currentUser.avatar,
      badge: updates.badge !== undefined ? updates.badge.trim() || undefined : currentUser.badge,
    };

    try {
      const response = await fetch('/api/users/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedUser),
      });
      const payload = (await response.json().catch(() => ({}))) as {
        user?: UserProfile;
        error?: string;
      };
      if (!response.ok) {
        return { ok: false, error: payload.error || 'Failed to save profile changes.' };
      }
      const savedUser = payload.user || updatedUser;
      const profileLog: AuditLog = {
        id: `log-profile-${Date.now()}`,
        timestamp: new Date().toISOString(),
        actorId: savedUser.id,
        actorName: savedUser.name,
        actorRole: savedUser.role,
        action: 'PROFILE_UPDATED',
        entityType: 'user',
        entityId: savedUser.id,
        details: `Updated citizen profile (${savedUser.district}${savedUser.mandal ? `, ${savedUser.mandal}` : ''}).`,
        ipAddress: '127.0.0.1 (Verified Session)',
        severity: 'info',
      };
      const updatedLogs = [profileLog, ...auditLogs];
      setCurrentUser(savedUser);
      setAllUsers((prev) =>
        prev.some((u) => u.id === savedUser.id)
          ? prev.map((u) => (u.id === savedUser.id ? savedUser : u))
          : [savedUser, ...prev]
      );
      setAuditLogs(updatedLogs);
      persistState(complaints, notifications, updatedLogs, savedUser, language, platformSettings, authSession);
      return { ok: true };
    } catch {
      setCurrentUser(updatedUser);
      setAllUsers((prev) =>
        prev.some((u) => u.id === updatedUser.id)
          ? prev.map((u) => (u.id === updatedUser.id ? updatedUser : u))
          : [updatedUser, ...prev]
      );
      persistState(complaints, notifications, auditLogs, updatedUser, language, platformSettings, authSession);
      return { ok: true };
    }
  };

  const toggleLanguage = () => {
    const newLang = language === 'en' ? 'te' : 'en';
    setLanguageState(newLang);
    persistState(complaints, notifications, auditLogs, currentUser, newLang, platformSettings);
  };

  const setLanguage = (lang: 'en' | 'te') => {
    setLanguageState(lang);
    persistState(complaints, notifications, auditLogs, currentUser, lang, platformSettings);
  };

  const submitComplaint = (data: Omit<Complaint, 'id' | 'submittedAt' | 'isOverdue' | 'escalationLevel' | 'actionHistory' | 'aiAssessment' | 'slaDeadline'>): Complaint => {
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const newId = `LKS-2026-${randomNum}`;
    const now = new Date().toISOString();
    
    // SLA calculation based on priority and department
    const slaHours = data.priority === 'critical' ? 12 : data.priority === 'high' ? 24 : 48;
    const deadlineDate = new Date(Date.now() + slaHours * 60 * 60 * 1000).toISOString();

    // Run AI Screen
    const assessment = screenComplaintLocally(data.title, data.description, complaints);

    // Initial action entry
    const initialAction = {
      id: `act-${Date.now()}-1`,
      timestamp: now,
      actorId: currentUser.id,
      actorName: currentUser.name,
      actorRole: currentUser.role,
      action: 'Complaint Registered',
      note: 'Grievance submitted via citizen portal.',
    };

    const aiAction = {
      id: `act-${Date.now()}-2`,
      timestamp: new Date(Date.now() + 1000).toISOString(),
      actorId: 'system-ai',
      actorName: 'LOKSETU AI Screening Node',
      actorRole: 'platform_admin' as UserRole,
      action: 'AI Classified & Scored',
      note: `Classified as ${assessment.suggestedCategory} with ${assessment.confidenceScore}% confidence. Priority set to ${data.priority.toUpperCase()}.`,
    };

    const newComplaint: Complaint = {
      ...data,
      id: newId,
      submittedAt: now,
      slaHours,
      slaDeadline: deadlineDate,
      isOverdue: false,
      escalationLevel: 0,
      aiAssessment: assessment,
      actionHistory: [initialAction, aiAction],
    };

    const updatedComplaints = [newComplaint, ...complaints];
    
    // New notification for the user
    const userNotif: NotificationItem = {
      id: `notif-${Date.now()}`,
      recipientId: currentUser.id,
      recipientRole: 'citizen',
      title: 'Grievance Registered Successfully',
      message: `Your grievance ${newId} has been filed under ${data.departmentName}. Track real-time progress anytime.`,
      link: `/complaints/${newId}`,
      type: 'status_change',
      read: false,
      createdAt: now,
    };

    const updatedNotifs = [userNotif, ...notifications];

    // Audit log
    const audit: AuditLog = {
      id: `log-${Date.now()}`,
      timestamp: now,
      actorId: currentUser.id,
      actorName: currentUser.name,
      actorRole: currentUser.role,
      action: 'SUBMIT_COMPLAINT',
      entityType: 'complaint',
      entityId: newId,
      details: `Complaint submitted in ${data.district} under ${data.category}. Priority: ${data.priority}.`,
      ipAddress: '127.0.0.1 (Authenticated Session)',
      severity: 'info',
    };

    const updatedLogs = [audit, ...auditLogs];

    setComplaints(updatedComplaints);
    setNotifications(updatedNotifs);
    setAuditLogs(updatedLogs);
    persistState(updatedComplaints, updatedNotifs, updatedLogs, currentUser, language, platformSettings);

    fetch('/api/complaints', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newComplaint),
    }).catch(() => {});

    return newComplaint;
  };

  const updateComplaintStatus = (
    id: string,
    newStatus: ComplaintStatus,
    note?: string,
    evidenceUrls?: string[],
    isInternal: boolean = false
  ) => {
    const now = new Date().toISOString();
    let updatedComplaintItem: Complaint | null = null;

    const updatedComplaints = complaints.map((c) => {
      if (c.id === id) {
        const historyEntry = {
          id: `act-${Date.now()}`,
          timestamp: now,
          actorId: currentUser.id,
          actorName: currentUser.name,
          actorRole: currentUser.role,
          action: `Status Updated: ${newStatus.replace('_', ' ').toUpperCase()}`,
          note: note || `Complaint marked as ${newStatus}.`,
          isInternal,
          attachments: evidenceUrls,
        };

        const updated: Complaint = {
          ...c,
          status: newStatus,
          acknowledgedAt: newStatus === 'acknowledged' && !c.acknowledgedAt ? now : c.acknowledgedAt,
          resolvedAt: newStatus === 'resolved' ? now : c.resolvedAt,
          closedAt: newStatus === 'closed' ? now : c.closedAt,
          actionHistory: [historyEntry, ...c.actionHistory],
          resolutionEvidence:
            newStatus === 'resolved'
              ? {
                  summary: note || 'Field resolution completed.',
                  resolvedBy: `${currentUser.name} (${currentUser.designation || 'Officer'})`,
                  completedAt: now,
                  evidenceUrls: evidenceUrls || [],
                }
              : c.resolutionEvidence,
        };
        updatedComplaintItem = updated;
        return updated;
      }
      return c;
    });

    if (!updatedComplaintItem) return;

    // Notification for citizen
    const targetComp = updatedComplaintItem as Complaint;
    const notif: NotificationItem = {
      id: `notif-${Date.now()}`,
      recipientId: targetComp.citizenId,
      recipientRole: 'citizen',
      title: `Grievance Status: ${newStatus.replace('_', ' ').toUpperCase()}`,
      message: `Your grievance ${id} status has been updated to "${newStatus}". Officer remarks: ${note || 'Status updated.'}`,
      link: `/complaints/${id}`,
      type: newStatus === 'resolved' ? 'feedback_request' : 'status_change',
      read: false,
      createdAt: now,
    };

    const updatedNotifs = [notif, ...notifications];

    const audit: AuditLog = {
      id: `log-${Date.now()}`,
      timestamp: now,
      actorId: currentUser.id,
      actorName: currentUser.name,
      actorRole: currentUser.role,
      action: `STATUS_CHANGE_${newStatus.toUpperCase()}`,
      entityType: 'complaint',
      entityId: id,
      details: `Status set to ${newStatus}. Internal: ${isInternal}. Note: ${note || 'None'}.`,
      ipAddress: '127.0.0.1 (Official Portal)',
      severity: 'info',
    };

    const updatedLogs = [audit, ...auditLogs];

    setComplaints(updatedComplaints);
    setNotifications(updatedNotifs);
    setAuditLogs(updatedLogs);
    persistState(updatedComplaints, updatedNotifs, updatedLogs, currentUser, language, platformSettings);

    fetch(`/api/complaints/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'status',
        newStatus,
        note,
        evidenceUrls,
        isInternal,
        actorId: currentUser.id,
        actorName: currentUser.name,
        actorRole: currentUser.role,
      }),
    }).catch(() => {});
  };

  const assignComplaint = (id: string, officerId: string, officerName: string) => {
    const now = new Date().toISOString();
    const updatedComplaints = complaints.map((c) => {
      if (c.id === id) {
        return {
          ...c,
          assignedOfficerId: officerId,
          assignedOfficerName: officerName,
          status: 'assigned' as ComplaintStatus,
          actionHistory: [
            {
              id: `act-${Date.now()}`,
              timestamp: now,
              actorId: currentUser.id,
              actorName: currentUser.name,
              actorRole: currentUser.role,
              action: `Reassigned to Officer`,
              note: `Grievance reassigned to ${officerName} by Supervisor ${currentUser.name}.`,
            },
            ...c.actionHistory,
          ],
        };
      }
      return c;
    });

    const notif: NotificationItem = {
      id: `notif-${Date.now()}`,
      recipientId: officerId,
      recipientRole: 'officer',
      title: 'New Grievance Case Assigned',
      message: `Grievance ${id} has been assigned to your workbench by ${currentUser.name}.`,
      link: `/complaints/${id}`,
      type: 'assignment',
      read: false,
      createdAt: now,
    };

    const updatedNotifs = [notif, ...notifications];

    const audit: AuditLog = {
      id: `log-${Date.now()}`,
      timestamp: now,
      actorId: currentUser.id,
      actorName: currentUser.name,
      actorRole: currentUser.role,
      action: 'REASSIGN_OFFICER',
      entityType: 'complaint',
      entityId: id,
      details: `Assigned to ${officerName} (${officerId}).`,
      ipAddress: '127.0.0.1 (Supervisor Workbench)',
      severity: 'info',
    };

    const updatedLogs = [audit, ...auditLogs];

    setComplaints(updatedComplaints);
    setNotifications(updatedNotifs);
    setAuditLogs(updatedLogs);
    persistState(updatedComplaints, updatedNotifs, updatedLogs, currentUser, language, platformSettings);

    fetch(`/api/complaints/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'assign',
        officerId,
        officerName,
        actorId: currentUser.id,
        actorName: currentUser.name,
        actorRole: currentUser.role,
      }),
    }).catch(() => {});
  };

  const escalateComplaint = (id: string, level: 1 | 2, reason: string) => {
    const now = new Date().toISOString();
    const levelTitle = level === 1 ? 'Superintending Engineer / Supervisor' : 'District Collector / Magistrate';

    const updatedComplaints = complaints.map((c) => {
      if (c.id === id) {
        return {
          ...c,
          escalationLevel: level,
          priority: (level === 2 ? 'critical' : 'high') as ComplaintPriority,
          actionHistory: [
            {
              id: `act-${Date.now()}`,
              timestamp: now,
              actorId: currentUser.id,
              actorName: currentUser.name,
              actorRole: currentUser.role,
              action: `Escalated to Level ${level} (${levelTitle})`,
              note: `Reason for escalation: ${reason}`,
            },
            ...c.actionHistory,
          ],
        };
      }
      return c;
    });

    const notif: NotificationItem = {
      id: `notif-${Date.now()}`,
      recipientId: level === 1 ? 'usr-supervisor-1' : 'usr-collector-1',
      recipientRole: level === 1 ? 'officer' : 'collector',
      title: `Emergency Case Escalated: Level ${level}`,
      message: `Case ${id} has been escalated to your high-priority queue. Reason: ${reason}`,
      link: `/complaints/${id}`,
      type: 'escalation',
      read: false,
      createdAt: now,
    };

    const updatedNotifs = [notif, ...notifications];

    const audit: AuditLog = {
      id: `log-${Date.now()}`,
      timestamp: now,
      actorId: currentUser.id,
      actorName: currentUser.name,
      actorRole: currentUser.role,
      action: `ESCALATE_LEVEL_${level}`,
      entityType: 'complaint',
      entityId: id,
      details: `Escalated to Level ${level}. Reason: ${reason}`,
      ipAddress: '127.0.0.1',
      severity: 'warning',
    };

    const updatedLogs = [audit, ...auditLogs];

    setComplaints(updatedComplaints);
    setNotifications(updatedNotifs);
    setAuditLogs(updatedLogs);
    persistState(updatedComplaints, updatedNotifs, updatedLogs, currentUser, language, platformSettings);

    fetch(`/api/complaints/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'escalate',
        level,
        reason,
        actorId: currentUser.id,
        actorName: currentUser.name,
        actorRole: currentUser.role,
      }),
    }).catch(() => {});
  };

  const reopenComplaint = (id: string, reason: string) => {
    const now = new Date().toISOString();
    const updatedComplaints = complaints.map((c) => {
      if (c.id === id) {
        return {
          ...c,
          status: 'reopened' as ComplaintStatus,
          reopenReason: reason,
          reopenCount: (c.reopenCount || 0) + 1,
          priority: 'high' as ComplaintPriority,
          actionHistory: [
            {
              id: `act-${Date.now()}`,
              timestamp: now,
              actorId: currentUser.id,
              actorName: currentUser.name,
              actorRole: currentUser.role,
              action: 'Grievance Reopened by Citizen',
              note: `Citizen disputed previous resolution: "${reason}". Escalated for supervisor review.`,
            },
            ...c.actionHistory,
          ],
        };
      }
      return c;
    });

    const notif: NotificationItem = {
      id: `notif-${Date.now()}`,
      recipientId: 'usr-supervisor-1',
      recipientRole: 'officer',
      title: 'Grievance Reopened by Citizen',
      message: `Case ${id} was marked resolved but citizen disputed: "${reason}". Requires officer supervisory review.`,
      link: `/complaints/${id}`,
      type: 'escalation',
      read: false,
      createdAt: now,
    };

    const updatedNotifs = [notif, ...notifications];

    const audit: AuditLog = {
      id: `log-${Date.now()}`,
      timestamp: now,
      actorId: currentUser.id,
      actorName: currentUser.name,
      actorRole: currentUser.role,
      action: 'REOPEN_COMPLAINT',
      entityType: 'complaint',
      entityId: id,
      details: `Citizen reopened case. Reason: ${reason}`,
      ipAddress: '127.0.0.1',
      severity: 'warning',
    };

    const updatedLogs = [audit, ...auditLogs];

    setComplaints(updatedComplaints);
    setNotifications(updatedNotifs);
    setAuditLogs(updatedLogs);
    persistState(updatedComplaints, updatedNotifs, updatedLogs, currentUser, language, platformSettings);

    fetch(`/api/complaints/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'reopen',
        reason,
        actorId: currentUser.id,
        actorName: currentUser.name,
        actorRole: currentUser.role,
      }),
    }).catch(() => {});
  };

  const submitFeedback = (id: string, feedback: CitizenFeedback) => {
    const now = new Date().toISOString();
    const updatedComplaints = complaints.map((c) => {
      if (c.id === id) {
        return {
          ...c,
          citizenFeedback: feedback,
          status: 'closed' as ComplaintStatus,
          closedAt: now,
          actionHistory: [
            {
              id: `act-${Date.now()}`,
              timestamp: now,
              actorId: currentUser.id,
              actorName: currentUser.name,
              actorRole: currentUser.role,
              action: `Citizen Feedback Received: ${feedback.rating}/5 Stars`,
              note: feedback.comment || 'Citizen confirmed resolution quality.',
            },
            ...c.actionHistory,
          ],
        };
      }
      return c;
    });

    const audit: AuditLog = {
      id: `log-${Date.now()}`,
      timestamp: now,
      actorId: currentUser.id,
      actorName: currentUser.name,
      actorRole: currentUser.role,
      action: 'CITIZEN_FEEDBACK_SUBMITTED',
      entityType: 'complaint',
      entityId: id,
      details: `Rating: ${feedback.rating}/5. Satisfied: ${feedback.isSatisfied}.`,
      ipAddress: '127.0.0.1',
      severity: 'info',
    };

    const updatedLogs = [audit, ...auditLogs];

    setComplaints(updatedComplaints);
    setAuditLogs(updatedLogs);
    persistState(updatedComplaints, notifications, updatedLogs, currentUser, language, platformSettings);

    fetch(`/api/complaints/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'feedback',
        feedback,
        actorId: currentUser.id,
        actorName: currentUser.name,
        actorRole: currentUser.role,
      }),
    }).catch(() => {});
  };

  const markNotificationRead = (id: string) => {
    const updated = notifications.map((n) => (n.id === id ? { ...n, read: true } : n));
    setNotifications(updated);
    persistState(complaints, updated, auditLogs, currentUser, language, platformSettings);
    fetch('/api/notifications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    }).catch(() => {});
  };

  const clearAllNotifications = () => {
    const updated = notifications.map((n) => ({ ...n, read: true }));
    setNotifications(updated);
    persistState(complaints, updated, auditLogs, currentUser, language, platformSettings);
    fetch('/api/notifications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ markAll: true }),
    }).catch(() => {});
  };

  const updatePlatformSettings = (newSettings: Partial<PlatformSettings>) => {
    const updated = { ...platformSettings, ...newSettings };
    setPlatformSettings(updated);
    persistState(complaints, notifications, auditLogs, currentUser, language, updated);
    fetch('/api/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        settings: newSettings,
        actorId: currentUser.id,
        actorName: currentUser.name,
        actorRole: currentUser.role,
      }),
    }).catch(() => {});
  };

  const resetToDefaultData = () => {
    try {
      localStorage.removeItem(LOCAL_STORAGE_KEY);
    } catch (e) {
      console.warn('Failed clearing localStorage:', e);
    }
    setComplaints(initialComplaints);
    setNotifications(initialNotifications);
    setAuditLogs(initialAuditLogs);
    setPlatformSettings(initialPlatformSettings);
    setCurrentUser(initialUsers[0]);
    setAuthSession(null);
    setIsAuthenticated(false);
    setLanguageState('en');
    fetch('/api/reset', { method: 'POST' }).catch(() => {});
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        allUsers,
        isAuthenticated,
        authLoaded,
        authSession,
        loginUser,
        updateUserProfile,
        logout,
        switchRole,
        setCurrentUserById,
        complaints,
        departments,
        districts,
        services,
        notifications,
        auditLogs,
        platformSettings,
        language,
        toggleLanguage,
        setLanguage,
        submitComplaint,
        updateComplaintStatus,
        assignComplaint,
        escalateComplaint,
        reopenComplaint,
        submitFeedback,
        markNotificationRead,
        clearAllNotifications,
        updatePlatformSettings,
        resetToDefaultData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

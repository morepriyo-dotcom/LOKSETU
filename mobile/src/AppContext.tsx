import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  UserProfile,
  UserRole,
  Complaint,
  ComplaintStatus,
  ComplaintPriority,
  Department,
  GovernmentService,
  NotificationItem,
  CitizenFeedback,
} from './types';
import {
  initialUsers,
  initialDepartments,
  initialDistricts,
  initialServices,
  initialComplaints,
  initialNotifications,
} from './mockData';
import { screenComplaintLocally } from './aiEngine';

interface AppContextType {
  currentUser: UserProfile;
  allUsers: UserProfile[];
  switchRole: (role: UserRole) => void;
  complaints: Complaint[];
  departments: Department[];
  services: GovernmentService[];
  notifications: NotificationItem[];
  language: 'en' | 'te';
  toggleLanguage: () => void;
  submitComplaint: (data: Partial<Complaint>) => Complaint;
  updateComplaintStatus: (id: string, newStatus: ComplaintStatus, note?: string, evidenceUrls?: string[]) => void;
  reopenComplaint: (id: string, reason: string) => void;
  submitFeedback: (id: string, feedback: CitizenFeedback) => void;
  resetToDefaultData: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const STORAGE_KEY = '@loksetu_mobile_v1';

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<UserProfile>(initialUsers[0]);
  const [complaints, setComplaints] = useState<Complaint[]>(initialComplaints);
  const [departments] = useState<Department[]>(initialDepartments);
  const [services] = useState<GovernmentService[]>(initialServices);
  const [notifications, setNotifications] = useState<NotificationItem[]>(initialNotifications);
  const [language, setLanguage] = useState<'en' | 'te'>('en');

  useEffect(() => {
    (async () => {
      try {
        const saved = await AsyncStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed.complaints) setComplaints(parsed.complaints);
          if (parsed.currentUserId) {
            const u = initialUsers.find((user) => user.id === parsed.currentUserId);
            if (u) setCurrentUser(u);
          }
          if (parsed.language) setLanguage(parsed.language);
        }
      } catch (e) {
        console.warn('Failed loading AsyncStorage data', e);
      }
    })();
  }, []);

  const persist = async (comps: Complaint[], user: UserProfile, lang: 'en' | 'te') => {
    try {
      await AsyncStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ complaints: comps, currentUserId: user.id, language: lang })
      );
    } catch (e) {
      console.warn('AsyncStorage save error', e);
    }
  };

  const switchRole = (role: UserRole) => {
    const target = initialUsers.find((u) => u.role === role) || initialUsers[0];
    setCurrentUser(target);
    persist(complaints, target, language);
  };

  const toggleLanguage = () => {
    const next = language === 'en' ? 'te' : 'en';
    setLanguage(next);
    persist(complaints, currentUser, next);
  };

  const submitComplaint = (data: Partial<Complaint>): Complaint => {
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const newId = `LKS-2026-${randomNum}`;
    const now = new Date().toISOString();
    const prio: ComplaintPriority = data.priority || 'medium';
    const slaHours = prio === 'critical' ? 12 : prio === 'high' ? 24 : 48;
    const deadline = new Date(Date.now() + slaHours * 3600 * 1000).toISOString();

    const assessment = screenComplaintLocally(data.title || '', data.description || '', complaints);

    const newComp: Complaint = {
      id: newId,
      citizenId: currentUser.id,
      citizenName: currentUser.name,
      citizenPhone: currentUser.phone,
      title: data.title || 'Civic Issue Reported',
      description: data.description || 'Details reported via LOKSETU mobile app.',
      category: data.category || assessment.suggestedCategory,
      departmentId: data.departmentId || assessment.suggestedDepartmentId,
      departmentName: data.departmentName || assessment.suggestedDepartment,
      district: data.district || currentUser.district || 'Hyderabad',
      mandal: data.mandal || currentUser.mandal || 'Serilingampally',
      locality: data.locality || 'Locality',
      address: data.address || `${data.locality || 'Locality'}, ${data.district || 'Hyderabad'}`,
      pincode: data.pincode || '500001',
      coordinates: data.coordinates,
      attachments: data.attachments || [],
      priority: prio,
      status: 'submitted',
      slaHours,
      slaDeadline: deadline,
      submittedAt: now,
      isOverdue: false,
      escalationLevel: 0,
      aiAssessment: assessment,
      actionHistory: [
        {
          id: `act-${Date.now()}`,
          timestamp: now,
          actorId: currentUser.id,
          actorName: currentUser.name,
          actorRole: currentUser.role,
          action: 'Complaint Registered via Mobile App',
          note: 'Submitted with device GPS coordinates and photos.',
        },
      ],
    };

    const updated = [newComp, ...complaints];
    setComplaints(updated);
    persist(updated, currentUser, language);
    return newComp;
  };

  const updateComplaintStatus = (
    id: string,
    newStatus: ComplaintStatus,
    note?: string,
    evidenceUrls?: string[]
  ) => {
    const now = new Date().toISOString();
    const updated = complaints.map((c) => {
      if (c.id === id) {
        return {
          ...c,
          status: newStatus,
          resolvedAt: newStatus === 'resolved' ? now : c.resolvedAt,
          resolutionEvidence:
            newStatus === 'resolved'
              ? {
                  summary: note || 'Resolved by field engineering crew.',
                  resolvedBy: `${currentUser.name} (${currentUser.designation || 'Officer'})`,
                  completedAt: now,
                  evidenceUrls: evidenceUrls || [],
                }
              : c.resolutionEvidence,
          actionHistory: [
            {
              id: `act-${Date.now()}`,
              timestamp: now,
              actorId: currentUser.id,
              actorName: currentUser.name,
              actorRole: currentUser.role,
              action: `Status Updated: ${newStatus.replace('_', ' ').toUpperCase()}`,
              note: note || 'Status milestone updated.',
              attachments: evidenceUrls,
            },
            ...c.actionHistory,
          ],
        };
      }
      return c;
    });

    setComplaints(updated);
    persist(updated, currentUser, language);
  };

  const reopenComplaint = (id: string, reason: string) => {
    const now = new Date().toISOString();
    const updated = complaints.map((c) => {
      if (c.id === id) {
        return {
          ...c,
          status: 'reopened' as ComplaintStatus,
          reopenReason: reason,
          priority: 'high' as ComplaintPriority,
          actionHistory: [
            {
              id: `act-${Date.now()}`,
              timestamp: now,
              actorId: currentUser.id,
              actorName: currentUser.name,
              actorRole: currentUser.role,
              action: 'Disputed & Reopened by Citizen',
              note: reason,
            },
            ...c.actionHistory,
          ],
        };
      }
      return c;
    });

    setComplaints(updated);
    persist(updated, currentUser, language);
  };

  const submitFeedback = (id: string, feedback: CitizenFeedback) => {
    const now = new Date().toISOString();
    const updated = complaints.map((c) => {
      if (c.id === id) {
        return {
          ...c,
          citizenFeedback: feedback,
          status: 'closed' as ComplaintStatus,
          closedAt: now,
        };
      }
      return c;
    });

    setComplaints(updated);
    persist(updated, currentUser, language);
  };

  const resetToDefaultData = async () => {
    await AsyncStorage.removeItem(STORAGE_KEY);
    setComplaints(initialComplaints);
    setCurrentUser(initialUsers[0]);
    setLanguage('en');
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        allUsers: initialUsers,
        switchRole,
        complaints,
        departments,
        services,
        notifications,
        language,
        toggleLanguage,
        submitComplaint,
        updateComplaintStatus,
        reopenComplaint,
        submitFeedback,
        resetToDefaultData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};

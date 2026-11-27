'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { ChatMessage, processCitizenAssistantMessage } from '@/lib/gemini';
import { UserRole } from '@/types';
import {
  Bot,
  X,
  Send,
  Languages,
  Maximize2,
  ArrowRight,
  User,
} from 'lucide-react';

const ROLE_LABELS: Record<UserRole, string> = {
  citizen: 'Citizen',
  officer: 'Field Officer',
  supervisor: 'Supervisor',
  collector: 'District Collector',
  state_admin: 'State Admin',
  platform_admin: 'Platform Admin',
};

function getQuickPromptsForRole(role: UserRole): string[] {
  switch (role) {
    case 'citizen':
      return [
        'Water pipe leaking in Madhapur',
        'Streetlights not working on Road 12',
        'How to track my complaint?',
      ];
    case 'officer':
      return [
        'Summarize my overdue SLAs',
        'Show my critical priority cases',
        'How many active cases do I have?',
      ];
    case 'supervisor':
      return [
        'Show disputed or reopened cases',
        'Summarize overdue SLA breaches',
        'Active escalations summary',
      ];
    case 'collector':
      return [
        'Show Level 2 Collector Desk cases',
        'District resolution rate summary',
        'Overdue SLA count in district',
      ];
    case 'state_admin':
      return [
        'Top recurring civic issues',
        'Statewide overdue & resolved stats',
        'Lowest satisfaction district',
      ];
    case 'platform_admin':
      return [
        'Show security & audit log summary',
        'Current AI & SLA thresholds',
        'Connected departments count',
      ];
  }
}

export const FloatingAssistantBot: React.FC = () => {
  const router = useRouter();
  const {
    currentUser,
    complaints,
    departments,
    districts,
    auditLogs,
    platformSettings,
    submitComplaint,
    language,
  } = useApp();

  const [isOpen, setIsOpen] = useState(false);
  const [chatLanguage, setChatLanguage] = useState<'en' | 'te'>(language);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setChatLanguage(language);
  }, [language]);

  useEffect(() => {
    const roleLabel = ROLE_LABELS[currentUser.role];
    const greeting =
      currentUser.role === 'citizen'
        ? `Hello ${currentUser.name}. Describe a civic issue in English or తెలుగు and I can draft your grievance.`
        : `Hello ${currentUser.name} (${roleLabel}). Ask me for live case counts, SLA breaches, or escalations for your workspace.`;

    setMessages([
      {
        id: `bot-init-${currentUser.id}`,
        sender: 'assistant',
        content: greeting,
        timestamp: new Date().toISOString(),
      },
    ]);
  }, [currentUser.id, currentUser.name, currentUser.role]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const buildRoleInsightReply = (query: string): string => {
    const q = query.toLowerCase();
    const overdue = complaints.filter((c) => c.isOverdue);
    const active = complaints.filter((c) => c.status !== 'resolved' && c.status !== 'closed');
    const resolved = complaints.filter((c) => c.status === 'resolved' || c.status === 'closed');
    const reopened = complaints.filter((c) => c.status === 'reopened');
    const critical = complaints.filter(
      (c) => c.priority === 'critical' && c.status !== 'resolved' && c.status !== 'closed'
    );

    if (currentUser.role === 'officer') {
      if (q.includes('overdue')) {
        return `You have ${overdue.length} overdue SLA case(s) in queue. Top item: ${overdue[0]?.id ?? 'None'} — ${overdue[0]?.title ?? 'All SLAs on track.'}`;
      }
      if (q.includes('critical')) {
        return `There are ${critical.length} active critical-priority case(s). ${critical[0] ? `Highest urgency: ${critical[0].id} (${critical[0].locality}).` : ''}`;
      }
      return `Officer Queue: ${active.length} active cases, ${overdue.length} overdue SLAs, and ${resolved.length} resolved.`;
    }

    if (currentUser.role === 'supervisor') {
      const escalated = complaints.filter((c) => c.escalationLevel > 0);
      if (q.includes('dispute') || q.includes('reopen')) {
        return `${reopened.length} citizen-disputed / reopened case(s) require supervisory review.${reopened[0] ? ` Latest: ${reopened[0].id}.` : ''}`;
      }
      return `Supervisor Overview: ${overdue.length} overdue SLAs, ${reopened.length} disputed cases, and ${escalated.length} escalated items.`;
    }

    if (currentUser.role === 'collector') {
      const districtCases = complaints.filter(
        (c) => c.district.toLowerCase() === (currentUser.district || 'Hyderabad').toLowerCase()
      );
      const lvl2 = districtCases.filter((c) => c.escalationLevel === 2);
      const distOverdue = districtCases.filter((c) => c.isOverdue);
      if (q.includes('level 2') || q.includes('desk')) {
        return `${lvl2.length} Level 2 Collector Desk escalation(s) in ${currentUser.district || 'Hyderabad'}.${lvl2[0] ? ` Priority: ${lvl2[0].id} — ${lvl2[0].title}` : ''}`;
      }
      return `${currentUser.district || 'Hyderabad'} District: ${districtCases.length} total cases, ${distOverdue.length} overdue SLAs, ${lvl2.length} Collector Desk escalations.`;
    }

    if (currentUser.role === 'state_admin') {
      const counts: Record<string, number> = {};
      complaints.forEach((c) => {
        counts[c.category] = (counts[c.category] || 0) + 1;
      });
      const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
      const lowestDist = [...districts].sort((a, b) => a.satisfactionRate - b.satisfactionRate)[0];
      if (q.includes('satisfaction') || q.includes('district')) {
        return `Lowest satisfaction district: ${lowestDist?.name ?? 'N/A'} (${lowestDist?.satisfactionRate ?? 0}%). Statewide total: ${complaints.length} cases.`;
      }
      return `Statewide Summary: ${complaints.length} cases (${resolved.length} resolved, ${overdue.length} overdue). Top recurring category: ${top?.[0] ?? 'N/A'} (${top?.[1] ?? 0} incidents).`;
    }

    // platform_admin
    const securityLogs = auditLogs.filter((l) => l.severity === 'security');
    return `Platform Admin: ${departments.length} departments connected, ${auditLogs.length} audit entries (${securityLogs.length} security), AI threshold ${platformSettings.aiScreeningThreshold}%, auto-escalation ${platformSettings.autoEscalationHours}h.`;
  };

  const handleSend = async (textOverride?: string) => {
    const text = (textOverride ?? input).trim();
    if (!text || isSending) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      content: text,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    if (!textOverride) setInput('');
    setIsSending(true);

    try {
      if (currentUser.role !== 'citizen') {
        const reply = buildRoleInsightReply(text);
        setMessages((prev) => [
          ...prev,
          {
            id: `bot-${Date.now()}`,
            sender: 'assistant',
            content: reply,
            timestamp: new Date().toISOString(),
          },
        ]);
        return;
      }

      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'assistant',
          text,
          language: chatLanguage,
          existingComplaints: complaints,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setMessages((prev) => [
          ...prev,
          {
            id: `bot-${Date.now()}`,
            sender: 'assistant',
            content: data.replyText,
            contentTe: data.replyTextTe,
            timestamp: new Date().toISOString(),
            draftComplaint: data.draftComplaint,
          },
        ]);
        return;
      }
      throw new Error('AI API fallback');
    } catch {
      const result = processCitizenAssistantMessage(text, chatLanguage, complaints);
      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}`,
          sender: 'assistant',
          content: result.replyText,
          contentTe: result.replyTextTe,
          timestamp: new Date().toISOString(),
          draftComplaint: result.draftComplaint,
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  const handleQuickSubmitDraft = (draft: NonNullable<ChatMessage['draftComplaint']>) => {
    const created = submitComplaint({
      citizenId: currentUser.id,
      citizenName: currentUser.name,
      citizenPhone: currentUser.phone,
      title: draft.title || 'Citizen Grievance via AI Assistant',
      description: draft.description || 'Submitted via LOKSETU side assistant.',
      category: draft.category || 'Other Public Services',
      priority: draft.priority || 'medium',
      status: 'submitted',
      slaHours: 48,
      district: currentUser.district || 'Hyderabad',
      mandal: currentUser.mandal || 'Serilingampally',
      locality: draft.locality || 'Local Ward',
      address: draft.locality || 'Reported via AI Assistant',
      pincode: '500049',
      departmentId: draft.departmentId || 'dept-ghmc',
      departmentName: draft.departmentName || 'GHMC',
      attachments: [],
    });
    setIsOpen(false);
    router.push(`/complaints/${created.id}`);
  };

  const quickPrompts = getQuickPromptsForRole(currentUser.role);
  const roleLabel = ROLE_LABELS[currentUser.role];

  return (
    <>
      {/* Floating Side Chat Panel */}
      {isOpen && (
        <div className="fixed bottom-20 right-3 sm:right-5 z-50 w-[calc(100vw-1.5rem)] sm:w-96 max-h-[75dvh] bg-white rounded-2xl border border-slate-200 shadow-2xl flex flex-col overflow-hidden">
          {/* Panel Header */}
          <div className="p-3.5 bg-slate-900 text-white flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center flex-shrink-0">
                <Bot className="w-4 h-4 text-teal-400" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-bold text-white truncate">LOKSETU AI Assistant</p>
                <p className="text-[10px] text-slate-300 truncate flex items-center gap-1">
                  <User className="w-2.5 h-2.5 flex-shrink-0" />
                  {currentUser.name} • {roleLabel}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 flex-shrink-0">
              <button
                type="button"
                onClick={() => setChatLanguage(chatLanguage === 'en' ? 'te' : 'en')}
                className="px-2 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-[10px] font-semibold text-slate-200 flex items-center gap-1 cursor-pointer"
                title="Switch Language"
              >
                <Languages className="w-3 h-3" />
                {chatLanguage === 'en' ? 'తె' : 'EN'}
              </button>
              <Link
                href="/assistant"
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white"
                title="Open full assistant page"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </Link>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close AI Assistant"
                className="p-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-slate-50">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] px-3 py-2 rounded-xl text-xs leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-slate-900 text-white'
                      : 'bg-white text-slate-800 border border-slate-200'
                  }`}
                >
                  <p className="whitespace-pre-line">
                    {chatLanguage === 'te' && msg.contentTe ? msg.contentTe : msg.content}
                  </p>
                </div>

                {msg.draftComplaint && (
                  <div className="mt-2 w-[85%] p-2.5 rounded-xl bg-white border border-slate-200 space-y-2 text-[11px]">
                    <p className="font-bold text-slate-900 truncate">
                      Draft: {msg.draftComplaint.title}
                    </p>
                    <p className="text-slate-500">
                      {msg.draftComplaint.category} • {msg.draftComplaint.departmentName}
                    </p>
                    <button
                      type="button"
                      onClick={() => handleQuickSubmitDraft(msg.draftComplaint!)}
                      className="w-full py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold flex items-center justify-center gap-1 cursor-pointer"
                    >
                      Submit Grievance
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Prompts */}
          <div className="px-3 py-2 bg-white border-t border-slate-100 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {quickPrompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => handleSend(prompt)}
                className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-medium whitespace-nowrap flex-shrink-0 cursor-pointer"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-2.5 bg-white border-t border-slate-200 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Ask as ${roleLabel}...`}
              className="flex-1 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-slate-300"
            />
            <button
              type="submit"
              disabled={!input.trim() || isSending}
              aria-label="Send message"
              className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white transition-colors cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Floating Side Bot Trigger with Actor Hover Pill */}
      <div className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-40 group flex items-center gap-2">
        {/* Hover Pill showing active actor */}
        {!isOpen && (
          <div className="pointer-events-none opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-150 hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900 text-white text-xs font-medium shadow-lg border border-slate-700">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span>
              {currentUser.name} ({roleLabel})
            </span>
          </div>
        )}

        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-label="Toggle AI Assistant Bot"
          className="h-12 px-4 rounded-full bg-slate-900 hover:bg-slate-800 text-white shadow-xl border border-slate-700 flex items-center gap-2 transition-transform hover:scale-[1.03] active:scale-[0.98] cursor-pointer"
        >
          {isOpen ? (
            <X className="w-5 h-5" />
          ) : (
            <>
              <Bot className="w-5 h-5 text-teal-400" />
              <span className="text-xs font-semibold hidden sm:inline">AI Bot</span>
            </>
          )}
        </button>
      </div>
    </>
  );
};

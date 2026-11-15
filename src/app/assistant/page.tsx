'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { ChatMessage, processCitizenAssistantMessage } from '@/lib/gemini';
import {
  Sparkles,
  Send,
  Languages,
  ArrowRight,
  ShieldAlert,
  Bot,
  User,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Building2,
  ExternalLink,
} from 'lucide-react';

export default function AssistantPage() {
  const router = useRouter();
  const { complaints, submitComplaint, currentUser, language, toggleLanguage } = useApp();

  const [inputMessage, setInputMessage] = useState('');
  const [chatLanguage, setChatLanguage] = useState<'en' | 'te'>(language);
  const [isProcessing, setIsProcessing] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const initialGreetingEn = `Namaste! I am the **LOKSETU Citizen Assistant**. 
I can help you:
1. Identify the right government department for your problem
2. Understand eligibility for schemes like MeeSeva certificates, ePASS, or Aarogyasri
3. Draft and structure an official civic grievance in Telugu or English

What civic issue or service can I assist you with today?`;

  const initialGreetingTe = `నమస్కారం! నేను **లోక్‌సేతు సిటిజన్ అసిస్టెంట్**.
నేను మీకు సహాయం చేయగలను:
1. మీ సమస్యకు సరైన ప్రభుత్వ విభాగాన్ని గుర్తించడం
2. మీసేవ సర్టిఫికెట్లు, ఈపాస్ లేదా ఆరోగ్యశ్రీ వంటి పథకాల అర్హతలను వివరించడం
3. మీ ప్రజా సమస్యపై అధికారిక ఫిర్యాదు ముసాయిదాను రూపొందించడం

ఈరోజు నేను మీకు ఏ సమస్యలో సహాయపడగలను?`;

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-init',
      sender: 'assistant',
      content: chatLanguage === 'te' ? initialGreetingTe : initialGreetingEn,
      timestamp: '2026-10-31T10:00:00Z',
    },
  ]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (textToSend?: string) => {
    const text = textToSend || inputMessage;
    if (!text.trim() || isProcessing) return;

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}-user`,
      sender: 'user',
      content: text.trim(),
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputMessage('');
    setIsProcessing(true);

    try {
      // Call server endpoint or fallback to local processor
      const response = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'chat',
          text: text.trim(),
          language: chatLanguage,
          existingComplaints: complaints,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        const assistantMsg: ChatMessage = {
          id: `msg-${Date.now()}-ai`,
          sender: 'assistant',
          content: data.replyText,
          contentTe: data.replyTextTe,
          timestamp: new Date().toISOString(),
          draftComplaint: data.draftComplaint,
        };
        setMessages((prev) => [...prev, assistantMsg]);
      } else {
        throw new Error('Server AI error');
      }
    } catch (e) {
      // Direct local engine fallback
      const result = processCitizenAssistantMessage(text.trim(), chatLanguage, messages, complaints);
      const assistantMsg: ChatMessage = {
        id: `msg-${Date.now()}-ai`,
        sender: 'assistant',
        content: result.replyText,
        contentTe: result.replyTextTe,
        timestamp: new Date().toISOString(),
        draftComplaint: result.draftComplaint,
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleApplyDraft = (draft: any) => {
    const newComp = submitComplaint({
      citizenId: currentUser.id,
      citizenName: currentUser.name,
      citizenPhone: currentUser.phone,
      citizenEmail: currentUser.email,
      title: draft.title || 'Civic Issue Reported via AI Assistant',
      description: draft.description || 'Reported via conversational interface.',
      category: draft.category || 'Water Supply',
      departmentId: draft.departmentId || 'dept-hmwssb',
      departmentName: draft.departmentName || 'Hyderabad Metropolitan Water Supply & Sewerage Board',
      district: currentUser.district || 'Hyderabad',
      mandal: currentUser.mandal || 'Serilingampally',
      locality: 'Reported Area (Pending Verification)',
      address: `${currentUser.district || 'Hyderabad'}, Telangana`,
      pincode: '500001',
      priority: draft.priority || 'high',
      status: 'submitted',
      attachments: [],
      slaHours: draft.priority === 'critical' ? 12 : 24,
    });

    router.push(`/complaints/${newComp.id}`);
  };

  const samplePrompts = [
    {
      en: 'There is no drinking water supply in our area for three days',
      te: 'మా కాలనీలో మూడు రోజులుగా తాగునీటి సరఫరా నిలిచిపోయింది',
    },
    {
      en: 'Deep road potholes near the flyover are causing two-wheeler accidents',
      te: 'ఫ్లైఓవర్ వద్ద రోడ్డుపై పెద్ద గుంతల వల్ల ప్రమాదాలు జరుగుతున్నాయి',
    },
    {
      en: 'How do I apply for an Income Certificate on MeeSeva?',
      te: 'మీసేవలో ఆదాయ ధ్రువీకరణ పత్రం ఎలా దరఖాస్తు చేసుకోవాలి?',
    },
    {
      en: 'Garbage dump has not been collected for 4 days and smells bad',
      te: 'నాలుగు రోజులుగా చెత్త తీసుకెళ్లకపోవడం వల్ల తీవ్ర దుర్వాసన వస్తోంది',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-5 rounded-3xl border border-slate-200 shadow-xs">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-teal-500 to-blue-600 flex items-center justify-center text-white shadow-xs">
                <Sparkles className="w-4 h-4" />
              </span>
              <h1 className="text-xl font-black text-slate-900 tracking-tight">
                LOKSETU AI Assistant
              </h1>
            </div>
            <p className="text-xs text-slate-500">
              Natural Language Citizen Support • English & Telugu (తెలుగు) • Ethical GovTech Safeguards
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                const next = chatLanguage === 'en' ? 'te' : 'en';
                setChatLanguage(next);
              }}
              className="px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-800 flex items-center gap-1.5 transition-colors"
            >
              <Languages className="w-3.5 h-3.5 text-teal-600" />
              <span>Language: {chatLanguage === 'en' ? 'తెలుగు' : 'English'}</span>
            </button>

            <button
              onClick={() => {
                setMessages([
                  {
                    id: `msg-${Date.now()}`,
                    sender: 'assistant',
                    content: chatLanguage === 'te' ? initialGreetingTe : initialGreetingEn,
                    timestamp: new Date().toISOString(),
                  },
                ]);
              }}
              className="p-2 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-400 hover:text-slate-700"
              title="Reset Chat"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Ethical Safeguard Notice */}
        <div className="px-4 py-2.5 rounded-2xl bg-teal-50/70 border border-teal-200 text-[11px] text-teal-900 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-teal-600 flex-shrink-0" />
          <span>
            <strong>AI Safeguards:</strong> AI provides drafts and recommendations. All grievances are submitted with your consent and reviewed by official human officers.
          </span>
        </div>

        {/* Chat Thread Window */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-4 sm:p-6 space-y-4 min-h-[420px] max-h-[550px] overflow-y-auto">
          {messages.map((msg) => {
            const isUser = msg.sender === 'user';
            return (
              <div
                key={msg.id}
                className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                {!isUser && (
                  <div className="w-8 h-8 rounded-full bg-slate-900 text-teal-400 flex items-center justify-center flex-shrink-0 shadow-xs mt-1">
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div
                  className={`p-4 rounded-2xl text-xs sm:text-sm max-w-[85%] sm:max-w-[75%] space-y-3 leading-relaxed ${
                    isUser
                      ? 'bg-slate-900 text-white rounded-tr-xs shadow-xs'
                      : 'bg-slate-50 border border-slate-200 text-slate-800 rounded-tl-xs shadow-2xs'
                  }`}
                >
                  <div className="whitespace-pre-line">{msg.content}</div>

                  {/* AI Grievance Draft Card if generated */}
                  {msg.draftComplaint && (
                    <div className="p-3.5 rounded-xl bg-white border border-teal-300 shadow-xs space-y-2.5 text-xs text-slate-800">
                      <div className="flex items-center justify-between border-b border-slate-100 pb-1.5 font-bold text-teal-800">
                        <span className="flex items-center gap-1">
                          <Building2 className="w-3.5 h-3.5 text-teal-600" />
                          Prepared Official Draft
                        </span>
                        <span className="text-[10px] uppercase px-2 py-0.5 rounded bg-teal-100 text-teal-800">
                          {msg.draftComplaint.priority} Priority
                        </span>
                      </div>
                      <div>
                        <p className="font-bold text-slate-900">{msg.draftComplaint.title}</p>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          Target Authority: {msg.draftComplaint.departmentName}
                        </p>
                      </div>
                      <button
                        onClick={() => handleApplyDraft(msg.draftComplaint)}
                        className="w-full py-2 px-3 rounded-lg bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs transition-colors"
                      >
                        Register This Grievance Directly
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                {isUser && (
                  <div className="w-8 h-8 rounded-full bg-teal-600 text-white flex items-center justify-center flex-shrink-0 shadow-xs mt-1">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            );
          })}

          {isProcessing && (
            <div className="flex gap-3 justify-start items-center text-xs text-slate-500 animate-pulse">
              <div className="w-8 h-8 rounded-full bg-slate-900 text-teal-400 flex items-center justify-center">
                <Bot className="w-4 h-4" />
              </div>
              <div className="p-3 rounded-2xl bg-slate-100 border border-slate-200">
                LOKSETU AI is analyzing your civic request...
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Sample Query Prompts */}
        <div className="space-y-1.5">
          <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
            Quick Inquiries (Click to Ask):
          </p>
          <div className="flex flex-wrap gap-1.5">
            {samplePrompts.map((p, idx) => {
              const text = chatLanguage === 'te' ? p.te : p.en;
              return (
                <button
                  key={idx}
                  onClick={() => handleSendMessage(text)}
                  className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:border-teal-400 hover:bg-teal-50/50 text-[11px] text-slate-700 transition-colors text-left"
                >
                  &quot;{text}&quot;
                </button>
              );
            })}
          </div>
        </div>

        {/* Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="bg-white p-2 sm:p-2.5 rounded-2xl border border-slate-300 shadow-md flex items-center gap-2"
        >
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            placeholder={
              chatLanguage === 'te'
                ? 'మీ ప్రజా సమస్యను ఇక్కడ టైప్ చేయండి (ఉదా: 3 రోజులుగా నీరు రావడం లేదు)...'
                : 'Type your grievance or question in English or Telugu...'
            }
            className="flex-1 bg-transparent border-none text-xs sm:text-sm text-slate-900 placeholder-slate-400 px-3 py-1.5 focus:outline-hidden"
          />
          <button
            type="submit"
            disabled={!inputMessage.trim() || isProcessing}
            className="px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-40 text-white font-bold text-xs flex items-center gap-1.5 transition-colors shadow-xs"
          >
            <span>Send</span>
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>
    </div>
  );
}

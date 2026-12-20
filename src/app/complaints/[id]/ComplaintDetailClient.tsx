'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { ComplaintStatus } from '@/types';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowLeft,
  Clock,
  AlertTriangle,
  Calendar,
  Sparkles,
  ShieldAlert,
  Star,
  RotateCcw,
  Paperclip,
  Check,
  Image as ImageIcon,
  Lock,
} from 'lucide-react';

interface Props {
  complaintId: string;
}

export const ComplaintDetailClient: React.FC<Props> = ({ complaintId }) => {
  const {
    complaints,
    currentUser,
    updateComplaintStatus,
    escalateComplaint,
    reopenComplaint,
    submitFeedback,
  } = useApp();

  const complaint = complaints.find(
    (c) => c.id.toUpperCase() === complaintId.toUpperCase()
  );

  // Officer Workbench State
  const [officerNote, setOfficerNote] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<ComplaintStatus>('in_progress');
  const [isInternalNote, setIsInternalNote] = useState(false);
  const [evidenceUrl, setEvidenceUrl] = useState('');
  const [showEscalateModal, setShowEscalateModal] = useState(false);
  const [escalateReasonText, setEscalateReasonText] = useState('');

  // Citizen Reopen / Feedback State
  const [reopenReasonText, setReopenReasonText] = useState('');
  const [showReopenModal, setShowReopenModal] = useState(false);
  const [feedbackRating, setFeedbackRating] = useState<number>(5);
  const [feedbackComment, setFeedbackComment] = useState('');

  if (!complaint) {
    return (
      <div className="min-h-screen bg-slate-50 py-16 px-4 text-center">
        <div className="max-w-md mx-auto bg-white p-8 rounded-3xl border border-slate-200 space-y-4">
          <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto" />
          <h2 className="text-xl font-bold text-slate-900">Grievance Not Found</h2>
          <p className="text-xs text-slate-500">
            No record found for reference token <strong className="font-mono">{complaintId}</strong>.
          </p>
          <Link
            href="/complaints/track"
            className="inline-flex items-center gap-2 px-4 py-2 bg-teal-600 text-white rounded-xl text-xs font-bold"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Tracker
          </Link>
        </div>
      </div>
    );
  }

  // Stepper milestones
  const steps: { label: string; status: ComplaintStatus }[] = [
    { label: 'Submitted', status: 'submitted' },
    { label: 'AI Classified', status: 'classified' },
    { label: 'Assigned', status: 'assigned' },
    { label: 'In Progress', status: 'in_progress' },
    { label: 'Resolved', status: 'resolved' },
    { label: 'Verified / Closed', status: 'closed' },
  ];

  const getStepState = (targetStatus: ComplaintStatus) => {
    const order: ComplaintStatus[] = [
      'submitted',
      'classified',
      'assigned',
      'acknowledged',
      'in_progress',
      'needs_info',
      'resolved',
      'verified',
      'closed',
    ];

    if (complaint.status === 'reopened') {
      if (targetStatus === 'in_progress') return 'current';
      return 'completed';
    }

    const currentIndex = order.indexOf(complaint.status);
    const targetIndex = order.indexOf(targetStatus);

    if (currentIndex >= targetIndex) return 'completed';
    if (currentIndex === targetIndex - 1) return 'current';
    return 'upcoming';
  };

  const isOfficial =
    currentUser.role === 'officer' ||
    currentUser.role === 'collector' ||
    currentUser.role === 'state_admin' ||
    currentUser.role === 'platform_admin';

  const handleOfficerUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!officerNote.trim()) {
      alert('Please add a status note or resolution summary.');
      return;
    }

    updateComplaintStatus(
      complaint.id,
      selectedStatus,
      officerNote.trim(),
      evidenceUrl ? [evidenceUrl] : undefined,
      isInternalNote
    );

    setOfficerNote('');
    setEvidenceUrl('');
  };

  const handleReopenSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reopenReasonText.trim()) return;
    reopenComplaint(complaint.id, reopenReasonText.trim());
    setShowReopenModal(false);
    setReopenReasonText('');
  };

  const handleFeedbackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitFeedback(complaint.id, {
      rating: feedbackRating,
      comment: feedbackComment.trim(),
      submittedAt: new Date().toISOString(),
      isSatisfied: feedbackRating >= 3,
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 py-10">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Top Back Link & Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <Link
            href="/complaints/track"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Case Directory
          </Link>

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-500">Active Viewing Role:</span>
            <span className="text-xs font-bold text-teal-800 bg-teal-100 px-2.5 py-0.5 rounded-md border border-teal-200">
              {currentUser.name} ({currentUser.role})
            </span>
          </div>
        </div>

        {/* Case Title Banner */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2">
              <span className="font-mono text-base font-black text-teal-700 bg-teal-50 px-3 py-1 rounded-xl border border-teal-200">
                {complaint.id}
              </span>
              <span
                className={`text-xs font-bold px-3 py-1 rounded-full uppercase ${
                  complaint.status === 'resolved' || complaint.status === 'closed'
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                    : complaint.status === 'reopened'
                    ? 'bg-rose-100 text-rose-800 border border-rose-200 animate-pulse'
                    : 'bg-amber-100 text-amber-800 border border-amber-200'
                }`}
              >
                {complaint.status.replace('_', ' ')}
              </span>
              {complaint.isOverdue && (
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 border border-rose-200 flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  SLA BREACHED
                </span>
              )}
            </div>

            <div className="text-xs text-slate-500 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-slate-400" />
              <span>Filed: {complaint.submittedAt.slice(0, 10)}</span>
            </div>
          </div>

          <div className="space-y-2">
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 leading-tight">
              {complaint.title}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {complaint.description}
            </p>
          </div>

          {/* Metadata Cards */}
          <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-slate-100 text-xs">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 min-w-0">
              <p className="text-[10px] uppercase font-bold text-slate-400">Department</p>
              <p className="font-bold text-slate-900 mt-0.5 truncate">{complaint.departmentName}</p>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 min-w-0">
              <p className="text-[10px] uppercase font-bold text-slate-400">Category &amp; Priority</p>
              <p className="font-bold text-slate-900 mt-0.5 truncate">
                {complaint.category} • <span className="uppercase text-amber-600">{complaint.priority}</span>
              </p>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 min-w-0">
              <p className="text-[10px] uppercase font-bold text-slate-400">Location</p>
              <p className="font-bold text-slate-900 mt-0.5 truncate">
                {complaint.locality}, {complaint.district}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 min-w-0">
              <p className="text-[10px] uppercase font-bold text-slate-400">SLA Countdown</p>
              <p className="font-bold text-teal-700 mt-0.5 flex items-center gap-1 truncate">
                <Clock className="w-3.5 h-3.5 flex-shrink-0" />
                <span className="truncate">Target: {complaint.slaHours}h ({complaint.slaDeadline.slice(0, 10)})</span>
              </p>
            </div>
          </div>

          {/* Assigned Officer Strip */}
          <div className="p-4 rounded-xl bg-teal-50/70 border border-teal-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-teal-200 text-teal-900 font-bold flex items-center justify-center text-xs">
                {complaint.assignedOfficerName ? complaint.assignedOfficerName[0] : 'O'}
              </div>
              <div>
                <p className="font-bold text-slate-900">
                  Assigned Officer: {complaint.assignedOfficerName || 'Under Departmental Assignment'}
                </p>
                <p className="text-[11px] text-slate-600">
                  {complaint.assignedOfficerDesignation || complaint.departmentName}
                </p>
              </div>
            </div>

            {complaint.escalationLevel > 0 && (
              <span className="text-[11px] font-bold px-2.5 py-1 rounded bg-purple-100 text-purple-800 border border-purple-200 flex items-center gap-1">
                <ShieldAlert className="w-3.5 h-3.5" />
                Escalated to Level {complaint.escalationLevel}
              </span>
            )}
          </div>
        </div>

        {/* Live Milestone Stepper */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
            Lifecycle Progress Stepper
          </h3>

          <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
            {steps.map((step, idx) => {
              const state = getStepState(step.status);
              return (
                <div
                  key={step.status}
                  className={`p-3 rounded-2xl border text-center transition-all ${
                    state === 'completed'
                      ? 'bg-teal-50 border-teal-300 text-teal-900 font-bold'
                      : state === 'current'
                      ? 'bg-blue-50 border-blue-400 text-blue-900 font-bold shadow-xs'
                      : 'bg-slate-50 border-slate-200 text-slate-400'
                  }`}
                >
                  <div className="text-[10px] uppercase tracking-wider mb-1">Step {idx + 1}</div>
                  <div className="text-xs flex items-center justify-center gap-1">
                    {state === 'completed' && <Check className="w-3.5 h-3.5 text-teal-600" />}
                    <span>{step.label}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Evidence & Citizen Photo Gallery */}
        {(complaint.attachments.length > 0 || complaint.resolutionEvidence) && (
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
              <ImageIcon className="w-4 h-4 text-blue-600" />
              Verified Evidence & Photo Records
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {complaint.attachments.map((att) => (
                <div key={att.id} className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                  <p className="text-[10px] font-bold uppercase text-slate-400">Citizen Submission Proof</p>
                  <div className="relative w-full h-44 rounded-xl overflow-hidden border border-slate-200">
                    <Image
                      src={att.url}
                      alt={att.name}
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  </div>
                  <p className="text-[11px] text-slate-600 truncate">{att.name}</p>
                </div>
              ))}

              {complaint.resolutionEvidence && (
                <div className="p-3 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] font-bold uppercase text-emerald-800">
                      Officer Resolution Evidence
                    </p>
                    <span className="text-[10px] text-emerald-700 font-semibold">
                      Verified Completion
                    </span>
                  </div>
                  {complaint.resolutionEvidence.evidenceUrls.length > 0 ? (
                    <div className="relative w-full h-44 rounded-xl overflow-hidden border border-emerald-300">
                      <Image
                        src={complaint.resolutionEvidence.evidenceUrls[0]}
                        alt="Resolution"
                        fill
                        unoptimized
                        className="object-cover"
                      />
                    </div>
                  ) : (
                    <div className="w-full h-44 bg-emerald-100/50 rounded-xl flex items-center justify-center text-xs text-emerald-800 font-semibold">
                      Field work inspection verified
                    </div>
                  )}
                  <p className="text-[11px] text-emerald-900 font-medium">
                    {complaint.resolutionEvidence.summary}
                  </p>
                  <p className="text-[10px] text-emerald-700">
                    By: {complaint.resolutionEvidence.resolvedBy}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* AI Screening Assessment Insights */}
        {complaint.aiAssessment && (
          <div className="p-6 rounded-3xl bg-slate-900 text-white border border-slate-800 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-teal-400" />
                <h3 className="font-bold text-sm text-white">
                  LOKSETU AI Screening Node Assessment
                </h3>
              </div>
              <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-teal-500/20 text-teal-300 font-mono font-bold">
                {complaint.aiAssessment.confidenceScore}% Confidence
              </span>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              {complaint.aiAssessment.summary}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs">
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                <p className="text-[10px] uppercase font-bold text-teal-400">Detected Risk Indicators</p>
                <ul className="list-disc pl-4 text-slate-300 text-[11px] space-y-0.5">
                  {complaint.aiAssessment.riskIndicators.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                <p className="text-[10px] uppercase font-bold text-amber-400">Missing Information & Safeguards</p>
                <p className="text-[11px] text-slate-300">
                  {complaint.aiAssessment.missingInformation.length > 0
                    ? complaint.aiAssessment.missingInformation.join(' • ')
                    : 'All critical parameters verified for field dispatch.'}
                </p>
                <p className="text-[10px] text-slate-500 pt-1">
                  Language: {complaint.aiAssessment.languageDetected} • Human review required: {complaint.aiAssessment.humanReviewRecommended ? 'Yes' : 'No'}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* CITIZEN RESOLUTION VERIFICATION & REOPEN / FEEDBACK */}
        {(complaint.status === 'resolved' || complaint.status === 'closed') && (
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Citizen Resolution Audit & Quality Rating
                </h3>
                <p className="text-xs text-slate-500">
                  Confirm whether your civic problem has been satisfactorily solved
                </p>
              </div>
              <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded">
                Action Required by Citizen
              </span>
            </div>

            {complaint.citizenFeedback ? (
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center gap-1 text-amber-500">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < complaint.citizenFeedback!.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                      }`}
                    />
                  ))}
                  <span className="text-xs font-bold text-slate-800 ml-2">
                    {complaint.citizenFeedback.rating} / 5 Stars
                  </span>
                </div>
                <p className="text-xs text-slate-700 italic">
                  &quot;{complaint.citizenFeedback.comment}&quot;
                </p>
                <p className="text-[10px] text-slate-400">
                  Submitted: {complaint.citizenFeedback.submittedAt.slice(0, 10)}
                </p>
              </div>
            ) : (
              <form onSubmit={handleFeedbackSubmit} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Quality of Work Rating</label>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        type="button"
                        key={star}
                        onClick={() => setFeedbackRating(star)}
                        className="p-1 hover:scale-110 transition-transform"
                      >
                        <Star
                          className={`w-6 h-6 ${
                            star <= feedbackRating
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-slate-300'
                          }`}
                        />
                      </button>
                    ))}
                    <span className="text-xs font-bold text-slate-700 ml-2">
                      {feedbackRating} Star{feedbackRating > 1 ? 's' : ''}
                    </span>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Citizen Feedback Remarks</label>
                  <textarea
                    rows={2}
                    value={feedbackComment}
                    onChange={(e) => setFeedbackComment(e.target.value)}
                    placeholder="Describe whether tap water resumed, pothole was smoothed properly, etc..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-teal-500"
                  />
                </div>

                <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowReopenModal(true)}
                    className="w-full sm:w-auto px-4 py-2.5 text-xs font-bold text-rose-600 hover:bg-rose-50 rounded-xl border border-rose-200 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Problem Not Solved? Reopen Case
                  </button>

                  <button
                    type="submit"
                    className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs shadow-xs transition-colors cursor-pointer"
                  >
                    Confirm Resolution &amp; Close Case
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* Modal: Dispute & Reopen Grievance */}
        {showReopenModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
            <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-slate-200">
              <div className="flex items-center gap-2 text-rose-600">
                <AlertTriangle className="w-5 h-5" />
                <h3 className="font-bold text-base text-slate-900">Dispute Resolution & Reopen</h3>
              </div>
              <p className="text-xs text-slate-600">
                If the field team claimed resolution but the issue persists on the ground, state your reason. The case will be flagged for Officer Supervision re-inspection.
              </p>

              <form onSubmit={handleReopenSubmit} className="space-y-3">
                <textarea
                  required
                  rows={3}
                  value={reopenReasonText}
                  onChange={(e) => setReopenReasonText(e.target.value)}
                  placeholder="e.g. Water came for only 10 minutes and stopped again, or pothole gravel washed away..."
                  className="w-full p-3 rounded-xl border border-slate-300 text-sm sm:text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-rose-500"
                />

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowReopenModal(false)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-xs"
                  >
                    Confirm Dispute & Escalate
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* OFFICIAL ACTION WORKBENCH (Visible to Officer & Supervision, Collector, Admins) */}
        {isOfficial && (
          <div className="bg-white p-5 sm:p-8 rounded-3xl border-2 border-teal-500/40 shadow-md space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-teal-600" />
                <h3 className="font-bold text-base text-slate-900">
                  Officer Action &amp; Supervision Workbench
                </h3>
              </div>
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200">
                Official Access Active
              </span>
            </div>

            <form onSubmit={handleOfficerUpdate} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Update Status To</label>
                  <select
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value as ComplaintStatus)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm sm:text-xs font-semibold text-slate-900"
                  >
                    <option value="acknowledged">Acknowledged (Dispatching Team)</option>
                    <option value="in_progress">In Progress (Work Underway)</option>
                    <option value="needs_info">Needs Citizen Clarification</option>
                    <option value="resolved">Resolved (Work Completed)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">
                    Resolution Photo / Evidence URL (Optional)
                  </label>
                  <input
                    type="text"
                    value={evidenceUrl}
                    onChange={(e) => setEvidenceUrl(e.target.value)}
                    placeholder="https://... (photo of patched road / cleared waste)"
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm sm:text-xs text-slate-900"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">
                  Official Remarks / Action Notes *
                </label>
                <textarea
                  required
                  rows={2}
                  value={officerNote}
                  onChange={(e) => setOfficerNote(e.target.value)}
                  placeholder="Detail field observations, deployed equipment, or repair sleeve applied..."
                  className="w-full p-3 rounded-xl border border-slate-200 text-sm sm:text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-2">
                <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isInternalNote}
                    onChange={(e) => setIsInternalNote(e.target.checked)}
                    className="rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                  />
                  <span>Mark as Internal Departmental Note (Hidden from Citizen)</span>
                </label>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
                  {currentUser.role === 'officer' && complaint.escalationLevel < 2 && (
                    <button
                      type="button"
                      onClick={() => setShowEscalateModal(true)}
                      className="px-3.5 py-2.5 rounded-xl bg-indigo-50 text-indigo-700 hover:bg-indigo-100 font-bold text-xs border border-indigo-200 cursor-pointer text-center"
                    >
                      Escalate to Collector (Lvl 2)
                    </button>
                  )}

                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs shadow-xs cursor-pointer"
                  >
                    Submit Officer Action
                  </button>
                </div>
              </div>
            </form>
          </div>
        )}

        {/* Modal: Escalate to District Collector */}
        {showEscalateModal && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/70 backdrop-blur-xs">
            <div className="bg-white rounded-t-3xl sm:rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-slate-200">
              <div className="flex items-center gap-2 text-indigo-600">
                <ShieldAlert className="w-5 h-5" />
                <h3 className="font-bold text-base text-slate-900">Escalate to District Collector (Level 2)</h3>
              </div>
              <p className="text-xs text-slate-600">
                Provide a supervisory note explaining why this grievance requires District Collector intervention.
              </p>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  escalateComplaint(complaint.id, 2, escalateReasonText.trim() || 'SLA Delay / Administrative Escalation');
                  setShowEscalateModal(false);
                  setEscalateReasonText('');
                }}
                className="space-y-3"
              >
                <textarea
                  required
                  rows={3}
                  value={escalateReasonText}
                  onChange={(e) => setEscalateReasonText(e.target.value)}
                  placeholder="e.g. Repeated SLA breach, inter-departmental clearance required..."
                  className="w-full p-3 rounded-xl border border-slate-300 text-sm sm:text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                />
                <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowEscalateModal(false)}
                    className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs cursor-pointer"
                  >
                    Confirm Escalation
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Action History & Immutable Audit Timeline */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Action History & SLA Audit Trail
              </h3>
              <p className="text-xs text-slate-500">
                Chronological record of every system event, AI classification, and officer update
              </p>
            </div>
            <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
              {complaint.actionHistory.length} Milestones
            </span>
          </div>

          <div className="relative border-l-2 border-slate-200 ml-4 pl-6 space-y-6">
            {complaint.actionHistory.map((item, idx) => {
              // Hide internal notes from citizens unless viewing as official
              if (item.isInternal && currentUser.role === 'citizen') return null;

              return (
                <div key={item.id || idx} className="relative group">
                  {/* Timeline node icon */}
                  <span className="absolute -left-[31px] top-1 w-4 h-4 rounded-full bg-white border-2 border-teal-500 group-hover:scale-125 transition-transform" />

                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-xs text-slate-900">{item.action}</span>
                      <span className="text-[10px] uppercase font-semibold px-2 py-0.2 rounded bg-slate-100 text-slate-600">
                        {item.actorRole}
                      </span>
                      {item.isInternal && (
                        <span className="text-[10px] font-bold px-2 py-0.2 rounded bg-amber-100 text-amber-800 border border-amber-200 flex items-center gap-1">
                          <Lock className="w-2.5 h-2.5" /> Internal Only
                        </span>
                      )}
                      <span className="text-[11px] text-slate-400">
                        {item.timestamp.slice(0, 16).replace('T', ' ')}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600">
                      <strong>{item.actorName}:</strong> {item.note || 'Recorded update.'}
                    </p>

                    {item.attachments && item.attachments.length > 0 && (
                      <div className="pt-1">
                        <a
                          href={item.attachments[0]}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[11px] text-teal-600 hover:underline flex items-center gap-1"
                        >
                          <Paperclip className="w-3 h-3" />
                          View attached field evidence
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

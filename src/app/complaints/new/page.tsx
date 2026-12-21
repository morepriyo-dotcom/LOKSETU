'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { DashboardAuthGuard } from '@/components/DashboardAuthGuard';
import { ComplaintCategory, ComplaintPriority } from '@/types';
import { screenComplaintLocally } from '@/lib/gemini';
import {
  FilePlus,
  Sparkles,
  Upload,
  MapPin,
  AlertTriangle,
  Clock,
  ArrowRight,
  Image as ImageIcon,
  X,
} from 'lucide-react';

export default function NewComplaintPage() {
  const router = useRouter();
  const { currentUser, isAuthenticated, submitComplaint, departments, complaints } = useApp();

  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<ComplaintCategory>('Water Supply');
  const [district, setDistrict] = useState(isAuthenticated ? currentUser.district || 'Hyderabad' : 'Hyderabad');
  const [mandal, setMandal] = useState(isAuthenticated ? currentUser.mandal || '' : '');
  const [locality, setLocality] = useState('');
  const [address, setAddress] = useState('');
  const [pincode, setPincode] = useState('');
  const [priority, setPriority] = useState<ComplaintPriority>('medium');
  const [attachedFiles, setAttachedFiles] = useState<{ id: string; name: string; url: string; type: 'image' | 'document'; uploadedAt: string }[]>([]);

  // AI Intake Assistance modal/state
  const [aiPromptInput, setAiPromptInput] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState<any | null>(null);

  const categories: ComplaintCategory[] = [
    'Water Supply',
    'Roads & Infrastructure',
    'Electricity & Power',
    'Sanitation & Solid Waste',
    'Drainage & Sewerage',
    'Public Health & Hospitals',
    'Education & Scholarships',
    'Land Records & Revenue',
    'Public Transport',
    'Police & Public Safety',
    'Social Welfare & Pensions',
    'Housing & Municipal Approvals',
    'Other Public Services',
  ];

  const districtsList = [
    'Hyderabad',
    'Ranga Reddy',
    'Medchal-Malkajgiri',
    'Warangal',
    'Nizamabad',
    'Karimnagar',
    'Khammam',
    'Mahabubnagar',
    'Nalgonda',
    'Adilabad',
  ];

  // Run AI assistance on prompt
  const handleAiAssist = () => {
    if (!aiPromptInput.trim()) return;
    setIsAiLoading(true);

    setTimeout(() => {
      const assessment = screenComplaintLocally(aiPromptInput, aiPromptInput, complaints);
      setAiSuggestion(assessment);
      setTitle(aiPromptInput.length > 70 ? aiPromptInput.slice(0, 67) + '...' : aiPromptInput);
      setDescription(aiPromptInput);
      setCategory(assessment.suggestedCategory);
      setPriority(assessment.suggestedPriority);
      setIsAiLoading(false);
    }, 400);
  };

  const handleSimulatedFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files[0]) {
      const file = files[0];
      const newAttachment = {
        id: `att-${Date.now()}`,
        name: file.name,
        url: URL.createObjectURL(file),
        type: (file.type.includes('image') ? 'image' : 'document') as 'image' | 'document',
        uploadedAt: new Date().toISOString(),
      };
      setAttachedFiles([...attachedFiles, newAttachment]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim() || !description.trim() || !locality.trim()) {
      alert('Please fill in title, description, and locality.');
      return;
    }

    if (!isAuthenticated && (!guestName.trim() || !guestPhone.trim())) {
      alert('Please enter your name and mobile number.');
      return;
    }

    // Match department
    const matchedDept =
      departments.find((d) => d.category === category) || departments[0];

    const newComp = submitComplaint({
      citizenId: isAuthenticated ? currentUser.id : `guest-${Date.now()}`,
      citizenName: isAuthenticated ? currentUser.name : guestName.trim(),
      citizenPhone: isAuthenticated ? currentUser.phone : guestPhone.trim(),
      citizenEmail: isAuthenticated ? currentUser.email : guestEmail.trim() || 'citizen@telangana.gov.in',
      title: title.trim(),
      description: description.trim(),
      category,
      departmentId: matchedDept.id,
      departmentName: matchedDept.name,
      district,
      mandal,
      locality: locality.trim(),
      address: address.trim() || `${locality}, ${mandal}, ${district}`,
      pincode: pincode.trim(),
      priority,
      status: 'submitted',
      attachments: attachedFiles,
      slaHours: priority === 'critical' ? 12 : priority === 'high' ? 24 : priority === 'medium' ? 36 : 48,
    });

    router.push(`/complaints/${newComp.id}`);
  };

  return (
    <DashboardAuthGuard requiredRole="citizen">
      <div className="min-h-screen bg-slate-50 py-10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header */}
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-teal-50 border border-teal-200 text-teal-800 text-xs font-bold">
            <FilePlus className="w-3.5 h-3.5 text-teal-600" />
            OFFICIAL GRIEVANCE REGISTRATION
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">
            Submit a Public Grievance
          </h1>
          <p className="text-xs sm:text-sm text-slate-600">
            Describe the civic problem affecting your area. The system will categorize, route to the responsible authority, and assign an SLA tracking deadline.
          </p>
        </div>

        {/* AI Quick Intake Assistant Card */}
        <div className="p-5 rounded-2xl bg-slate-900 text-white border border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-teal-400" />
              <h3 className="text-sm font-bold text-white">AI Assistance (Telugu & English)</h3>
            </div>
            <span className="text-[11px] text-teal-300 font-mono">Instant Auto-Fill</span>
          </div>
          <p className="text-xs text-slate-300">
            Describe the issue in your own words. The AI will recommend the department, category, and priority for you.
          </p>

          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={aiPromptInput}
              onChange={(e) => setAiPromptInput(e.target.value)}
              placeholder="e.g., 'Three days no drinking water in Miyapur'..."
              className="flex-1 bg-slate-950/80 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm sm:text-xs text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-teal-400"
            />
            <button
              type="button"
              onClick={handleAiAssist}
              disabled={isAiLoading || !aiPromptInput.trim()}
              className="px-4 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 disabled:bg-slate-700 disabled:text-slate-300 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors flex-shrink-0 cursor-pointer disabled:cursor-not-allowed"
            >
              {isAiLoading ? 'Analyzing...' : 'Auto-Fill Form'}
              <Sparkles className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* AI Pre-Screening Findings */}
          {aiSuggestion && (
            <div className="p-3.5 rounded-xl bg-slate-950/90 border border-teal-500/30 text-xs space-y-2 animate-in fade-in duration-150">
              <div className="flex items-center justify-between text-teal-300 font-bold">
                <span>AI Screening Assessment ({aiSuggestion.confidenceScore}% Confidence)</span>
                <span className="text-[10px] uppercase px-2 py-0.5 rounded bg-teal-500/20 text-teal-300">
                  {aiSuggestion.suggestedPriority} Priority
                </span>
              </div>
              <p className="text-slate-300 text-[11px]">{aiSuggestion.summary}</p>
              {aiSuggestion.missingInformation?.length > 0 && (
                <div className="text-[11px] text-amber-300 flex items-start gap-1">
                  <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                  <span>
                    Suggested missing detail: {aiSuggestion.missingInformation.join(', ')}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Grievance Submission Form */}
        <form onSubmit={handleSubmit} className="bg-white p-5 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
          {/* Title */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center justify-between">
              <span>Grievance Subject / Title *</span>
              <span className="text-[11px] text-slate-400 font-normal">Concise summary</span>
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Major drinking water pipeline leak and pressure loss..."
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
            />
          </div>

          {/* Category & Priority Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ComplaintCategory)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Priority Level *
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as ComplaintPriority)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
              >
                <option value="low">Low (Standard civic query / 48h SLA)</option>
                <option value="medium">Medium (Routine maintenance / 36h SLA)</option>
                <option value="high">High (Community disruption / 24h SLA)</option>
                <option value="critical">Critical (Safety emergency / 12h SLA)</option>
              </select>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-900 uppercase tracking-wider flex flex-col sm:flex-row sm:items-center justify-between gap-0.5">
              <span>Detailed Description *</span>
              <span className="text-[11px] text-slate-400 font-normal normal-case">Mention duration &amp; impact</span>
            </label>
            <textarea
              required
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide specific details regarding the problem, how many days it has persisted, and affected residents..."
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
            />
          </div>

          {/* Location Breakdown */}
          <div className="space-y-4 pt-2 border-t border-slate-100">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-teal-600" />
              Incident Location Details
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-700">District *</label>
                <select
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg border border-slate-200 bg-white text-sm sm:text-xs text-slate-900"
                >
                  {districtsList.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-700">Mandal / Sub-Division *</label>
                <input
                  type="text"
                  required
                  value={mandal}
                  onChange={(e) => setMandal(e.target.value)}
                  placeholder="e.g. Serilingampally, Khairatabad"
                  className="w-full px-3 py-2.5 rounded-lg border border-slate-200 text-sm sm:text-xs text-slate-900"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-700">Locality / Colony *</label>
                <input
                  type="text"
                  required
                  value={locality}
                  onChange={(e) => setLocality(e.target.value)}
                  placeholder="e.g. Janapriya Nagar, Street 4"
                  className="w-full px-3 py-2.5 rounded-lg border border-slate-200 text-sm sm:text-xs text-slate-900"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div className="sm:col-span-3 space-y-1">
                <label className="text-[11px] font-semibold text-slate-700">Specific Street Address &amp; Landmark</label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House No., Opposite Water Tank, Near Community Hall"
                  className="w-full px-3 py-2.5 rounded-lg border border-slate-200 text-sm sm:text-xs text-slate-900"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-700">Pincode</label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  placeholder="500049"
                  className="w-full px-3 py-2.5 rounded-lg border border-slate-200 text-sm sm:text-xs text-slate-900"
                />
              </div>
            </div>
          </div>

          {/* File & Photo Attachment */}
          <div className="space-y-3 pt-2 border-t border-slate-100">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
              <ImageIcon className="w-4 h-4 text-blue-600" />
              Upload Photographic or Document Evidence
            </h4>

            <div className="border-2 border-dashed border-slate-200 rounded-2xl p-6 text-center hover:bg-slate-50 transition-colors">
              <input
                type="file"
                id="file-upload"
                accept="image/*,.pdf,.doc,.docx"
                onChange={handleSimulatedFileUpload}
                className="hidden"
              />
              <label
                htmlFor="file-upload"
                className="cursor-pointer flex flex-col items-center justify-center space-y-2"
              >
                <div className="w-10 h-10 rounded-full bg-teal-50 text-teal-600 flex items-center justify-center">
                  <Upload className="w-5 h-5" />
                </div>
                <p className="text-xs font-bold text-slate-800">
                  Click to upload photograph or evidence
                </p>
                <p className="text-[11px] text-slate-400">
                  PNG, JPG, PDF up to 10MB • Geo-tagged photos assist rapid verification
                </p>
              </label>
            </div>

            {/* Attached file previews */}
            {attachedFiles.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-2">
                {attachedFiles.map((f) => (
                  <div
                    key={f.id}
                    className="flex items-center gap-2 p-2 rounded-xl bg-slate-100 border border-slate-200 text-xs text-slate-700"
                  >
                    <ImageIcon className="w-3.5 h-3.5 text-teal-600" />
                    <span className="truncate max-w-[150px]">{f.name}</span>
                    <button
                      type="button"
                      onClick={() => setAttachedFiles(attachedFiles.filter((item) => item.id !== f.id))}
                      className="text-slate-400 hover:text-rose-500"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Citizen Details Info Strip */}
          {isAuthenticated ? (
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
              <div>
                <p className="font-bold text-slate-900">Submitting as: {currentUser.name}</p>
                <p className="text-slate-500 text-[11px]">{currentUser.phone} &bull; {currentUser.email}</p>
              </div>
              <div className="flex items-center gap-1.5 text-teal-700 font-semibold text-[11px] bg-teal-50 px-2.5 py-1 rounded border border-teal-200">
                <Clock className="w-3.5 h-3.5 text-teal-600" />
                SLA Target: {priority === 'critical' ? '12 Hours' : priority === 'high' ? '24 Hours' : priority === 'medium' ? '36 Hours' : '48 Hours'}
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-bold text-slate-900">Citizen Contact Details</p>
                <span className="inline-flex items-center gap-1.5 text-teal-700 font-semibold text-[11px] bg-teal-50 px-2.5 py-1 rounded border border-teal-200">
                  <Clock className="w-3.5 h-3.5 text-teal-600" />
                  SLA Target: {priority === 'critical' ? '12 Hours' : priority === 'high' ? '24 Hours' : priority === 'medium' ? '36 Hours' : '48 Hours'}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  required
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="Your Full Name *"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs text-slate-900"
                />
                <input
                  type="tel"
                  required
                  value={guestPhone}
                  onChange={(e) => setGuestPhone(e.target.value)}
                  placeholder="Mobile Number *"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs text-slate-900"
                />
                <input
                  type="email"
                  value={guestEmail}
                  onChange={(e) => setGuestEmail(e.target.value)}
                  placeholder="Email Address (optional)"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs text-slate-900"
                />
              </div>
            </div>
          )}

          {/* Submit CTA */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
            <p className="text-[11px] text-slate-400">
              By submitting, your grievance will be assigned a permanent reference token (e.g. LKS-2026-XXXX).
            </p>
            <button
              type="submit"
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm shadow-md transition-colors flex items-center justify-center gap-2"
            >
              Submit Grievance
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
    </DashboardAuthGuard>
  );
}

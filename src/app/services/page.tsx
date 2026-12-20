'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { GovernmentService } from '@/types';
import {
  ServiceAssistantModal,
  SavedServiceApplication,
  loadSavedServiceApplications,
} from '@/components/ServiceAssistantModal';
import {
  Search,
  ExternalLink,
  CheckCircle2,
  ClipboardList,
  MapPin,
  X,
  Building2,
  BookmarkCheck,
} from 'lucide-react';

export default function ServicesPage() {
  const { services } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedService, setSelectedService] = useState<GovernmentService | null>(null);
  const [savedApps, setSavedApps] = useState<SavedServiceApplication[]>([]);

  useEffect(() => {
    setSavedApps(loadSavedServiceApplications());
  }, []);

  const categories: string[] = [
    'All',
    'Land Records & Revenue',
    'Sanitation & Solid Waste',
    'Water Supply',
    'Electricity & Power',
    'Public Health & Hospitals',
    'Education & Scholarships',
    'Public Transport',
    'Police & Public Safety',
    'Social Welfare & Pensions',
    'Housing & Municipal Approvals',
    'Other Public Services',
  ];

  const filteredServices = services.filter((s) => {
    const matchesCategory = selectedCategory === 'All' || s.category === selectedCategory;
    const matchesSearch =
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.departmentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (s.nameTe && s.nameTe.includes(searchQuery));
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-slate-50 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Page Header */}
        <div className="space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-teal-50 border border-teal-200 text-teal-800 text-xs font-bold">
            <Building2 className="w-3.5 h-3.5 text-teal-600" />
            UNIFIED SERVICES REPOSITORY
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">
            Government Services & Verified Schemes Directory
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            Search verified government services, eligibility criteria, required documents, and directly access authenticated official portals across Telangana and Central Government.
          </p>
        </div>

        {/* Search & Filter Toolbar */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <div className="relative w-full sm:flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by scheme name, certificate, department (e.g. MeeSeva, ePASS, GHMC)..."
                className="w-full pl-9 pr-9 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="text-xs text-slate-500 flex-shrink-0">
              Showing <strong>{filteredServices.length}</strong> of {services.length} services
            </div>
          </div>

          {/* Category Chips Scroll */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs no-scrollbar">
            {categories.map((cat) => {
              const isActive = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-colors ${
                    isActive
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredServices.map((service) => (
            <div
              key={service.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 hover:border-teal-400 hover:shadow-md transition-all flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-md bg-teal-50 text-teal-800 border border-teal-200">
                    {service.category}
                  </span>
                  <span className="text-xs font-medium text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-md border border-emerald-200 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    Verified Official
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-bold text-slate-900 leading-snug">{service.name}</h3>
                  {service.nameTe && (
                    <p className="text-xs text-slate-500 font-medium mt-0.5">{service.nameTe}</p>
                  )}
                </div>

                <p className="text-xs sm:text-sm text-slate-600 line-clamp-3 leading-relaxed">
                  {service.description}
                </p>

                <div className="space-y-1.5 text-xs text-slate-500 pt-3 border-t border-slate-100">
                  <p className="flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-slate-400 flex-shrink-0" />
                    <span className="truncate">{service.departmentName}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-slate-400 flex-shrink-0" />
                    <span>{service.districtAvailability}</span>
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedService(service)}
                  className="px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <ClipboardList className="w-3.5 h-3.5 text-teal-600" />
                  Prepare &amp; Apply
                  {savedApps.some((a) => a.serviceId === service.id) && (
                    <BookmarkCheck className="w-3.5 h-3.5 text-emerald-600" />
                  )}
                </button>

                <a
                  href={service.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs transition-colors flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Open Official Portal
                </a>
              </div>
            </div>
          ))}
        </div>

        <ServiceAssistantModal
          service={selectedService}
          onClose={() => setSelectedService(null)}
          onApplicationsChange={setSavedApps}
        />
      </div>
    </div>
  );
}

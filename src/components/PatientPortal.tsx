import React, { useMemo, useState } from 'react';
import {
  Activity,
  Bot,
  CalendarClock,
  CalendarPlus,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  FileStack,
  FileText,
  FolderOpen,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  Pill,
  Search,
  Settings,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Upload,
  UserCheck,
  X,
} from 'lucide-react';
import {
  AppointmentItem,
  ClinicalSummaryData,
  DoctorAuthorization,
  DoctorProfile,
  MedicalRecord,
  PatientProfile,
  PrescriptionItem,
} from '../types/medical';
import { BrandMark } from './BrandMark';
import { BiomarkerTrendChart, TrendPoint } from './Charts';
import { ClinicalSummaryView } from './ClinicalSummaryView';
import { MedicalAssistant } from './MedicalAssistant';
import { MedicalTimeline } from './MedicalTimeline';
import { ReportAnalysisView } from './ReportAnalysisView';
import { UploadInterface } from './UploadInterface';

export type PatientTab =
  | 'overview'
  | 'records'
  | 'upload'
  | 'timeline'
  | 'assistant'
  | 'trends'
  | 'prescriptions'
  | 'share'
  | 'settings'
  | 'report-detail'
  | 'summary';

interface PatientPortalProps {
  patient: PatientProfile;
  doctors: DoctorProfile[];
  records: MedicalRecord[];
  prescriptions: PrescriptionItem[];
  appointments: AppointmentItem[];
  authorizations: DoctorAuthorization[];
  clinicalSummary: ClinicalSummaryData;
  onAddRecord: (record: MedicalRecord) => void;
  onUpdateRecord: (record: MedicalRecord) => void;
  onUpdateAuthorization: (authId: string, patch: Partial<DoctorAuthorization>) => void;
  onUpdatePatient: (updated: PatientProfile) => void;
  onUpdateSummary: (summary: ClinicalSummaryData) => void;
  onOpenBookAppointment: (doctorId?: string) => void;
  onLogout: () => void;
  onSwitchToDoctorDemo: () => void;
  onNotify: (title: string, description: string, variant?: 'success' | 'info' | 'error') => void;
}

export const PatientPortal: React.FC<PatientPortalProps> = ({
  patient,
  doctors,
  records,
  prescriptions,
  appointments,
  authorizations,
  clinicalSummary,
  onAddRecord,
  onUpdateRecord,
  onUpdateAuthorization,
  onUpdatePatient,
  onUpdateSummary,
  onOpenBookAppointment,
  onLogout,
  onSwitchToDoctorDemo,
  onNotify,
}) => {
  const [activeTab, setActiveTab] = useState<PatientTab>('overview');
  const [selectedRecordId, setSelectedRecordId] = useState<string | null>(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Records filters
  const [recordSearch, setRecordSearch] = useState('');
  const [recordTypeFilter, setRecordTypeFilter] = useState('All');

  // Settings form state
  const [profileForm, setProfileForm] = useState<PatientProfile>(patient);
  const [allergiesText, setAllergiesText] = useState(patient.allergies.join(', '));
  const [conditionsText, setConditionsText] = useState(patient.chronicConditions.join(', '));
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const navItems: { id: PatientTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'records', label: 'My Medical Records', icon: FolderOpen },
    { id: 'upload', label: 'Upload Reports', icon: Upload },
    { id: 'timeline', label: 'Health Timeline', icon: History },
    { id: 'assistant', label: 'AI Medical Assistant', icon: Bot },
    { id: 'trends', label: 'Health Trends', icon: TrendingUp },
    { id: 'prescriptions', label: 'Prescriptions', icon: Pill },
    { id: 'share', label: 'Share With Doctor', icon: Share2 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const sortedRecords = useMemo(
    () => [...records].sort((a, b) => b.testDate.localeCompare(a.testDate)),
    [records]
  );

  const recentUploadsCount = useMemo(() => {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - 45);
    return records.filter((r) => new Date(r.uploadDate) >= cutoff).length || Math.min(3, records.length);
  }, [records]);

  const filteredRecords = useMemo(() => {
    return sortedRecords.filter((r) => {
      if (recordTypeFilter !== 'All' && r.documentType !== recordTypeFilter) return false;
      if (recordSearch.trim()) {
        const q = recordSearch.toLowerCase();
        return (
          r.title.toLowerCase().includes(q) ||
          r.hospitalOrLab.toLowerCase().includes(q) ||
          r.category.toLowerCase().includes(q) ||
          r.keyFindingsSummary.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [sortedRecords, recordTypeFilter, recordSearch]);

  const openRecord = (recordId: string) => {
    setSelectedRecordId(recordId);
    setActiveTab('report-detail');
  };

  // Extract biomarker series across chronological records for Health Trends
  const extractTrendSeries = (paramName: string): TrendPoint[] => {
    return [...records]
      .sort((a, b) => a.testDate.localeCompare(b.testDate))
      .flatMap((r) => {
        const match = r.extractedValues.find(
          (v) => v.parameter.toLowerCase() === paramName.toLowerCase() && v.numericValue !== undefined
        );
        if (!match || match.numericValue === undefined) return [];
        const label = new Date(r.testDate + 'T00:00:00').toLocaleDateString('en-US', {
          month: 'short',
          year: '2-digit',
        });
        return [
          {
            date: r.testDate,
            label,
            value: match.numericValue,
            status: match.status,
            source: r.hospitalOrLab,
          },
        ];
      });
  };

  const selectedRecord = records.find((r) => r.id === selectedRecordId) ?? sortedRecords[0];

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: PatientProfile = {
      ...profileForm,
      allergies: allergiesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      chronicConditions: conditionsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    };
    onUpdatePatient(updated);
    onNotify('Profile Saved', 'Your health profile and clinical alerts are updated.', 'success');
  };

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full justify-between py-5 px-3.5">
      <div className="space-y-6">
        <div className="px-2.5">
          <BrandMark onClick={() => setActiveTab('overview')} />
        </div>

        <nav aria-label="Patient portal navigation" className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              activeTab === item.id ||
              (activeTab === 'report-detail' && item.id === 'records') ||
              (activeTab === 'summary' && item.id === 'overview');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileNavOpen(false);
                }}
                className={`w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-[#102A43] text-white'
                    : 'text-[#243B53] hover:bg-slate-100 hover:text-[#102A43]'
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-[#19B6A4]' : 'text-[#8293A5]'}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-slate-200 pt-4 px-1">
        <button
          type="button"
          onClick={onSwitchToDoctorDemo}
          className="w-full rounded-xl border border-slate-200 bg-[#F7FAFC] px-3.5 py-2 text-xs font-semibold text-[#102A43] hover:border-[#19B6A4] transition-colors cursor-pointer text-left"
        >
          Switch to Doctor View
        </button>
        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs font-medium text-[#8293A5] hover:bg-red-50 hover:text-red-700 transition-colors cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen spatial-canvas flex relative">
      {/* Ambient Spatial Light Fields */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden -z-0">
        <div className="absolute -top-24 left-1/4 h-96 w-96 rounded-full bg-[#19B6A4]/12 blur-3xl" />
        <div className="absolute bottom-0 right-12 h-[420px] w-[420px] rounded-full bg-[#102A43]/8 blur-3xl" />
      </div>

      {/* Floating Spatial Desktop Sidebar Rail */}
      <aside className="hidden lg:block w-68 shrink-0 p-4 pr-0 relative z-20">
        <div className="spatial-glass-elevated rounded-3xl h-[calc(100vh-2rem)] sticky top-4 overflow-y-auto">
          {renderSidebarContent()}
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex p-3">
          <div
            className="fixed inset-0 bg-[#102A43]/35 backdrop-blur-md"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] spatial-glass-elevated rounded-3xl h-full overflow-y-auto">
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              aria-label="Close navigation"
              className="absolute right-3 top-4 rounded-xl p-1.5 text-slate-400 hover:bg-white/70"
            >
              <X className="h-5 w-5" />
            </button>
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col relative z-10">
        {/* Floating Spatial Top Bar */}
        <div className="sticky top-3 sm:top-4 z-30 px-4 sm:px-6 pt-3 sm:pt-4">
          <header className="spatial-glass-elevated rounded-2xl px-5 sm:px-6 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open menu"
              className="lg:hidden rounded-lg p-2 text-[#102A43] hover:bg-slate-100"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-display text-[18px] sm:text-[20px] font-semibold text-[#102A43] truncate">
                Good Morning, {patient.name}
              </h1>
              <p className="text-[13px] text-[#8293A5] truncate tabular-nums">
                Blood Group {patient.bloodGroup} · {patient.allergies.length} Allergy Flagged ·{' '}
                {records.length} Archived Records
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('upload')}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-[#102A43] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1A365D] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Upload className="h-3.5 w-3.5 text-[#19B6A4]" />
              <span>Upload Report</span>
            </button>
            {patient.avatarUrl ? (
              <img
                src={patient.avatarUrl}
                alt={patient.name}
                className="h-9 w-9 rounded-full object-cover border border-slate-200"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="h-9 w-9 rounded-full bg-[#DFF7F4] text-[#102A43] flex items-center justify-center text-xs font-bold">
                {patient.name
                  .split(' ')
                  .map((p) => p[0])
                  .join('')
                  .slice(0, 2)}
              </div>
            )}
          </div>
          </header>
        </div>

        {/* Viewport Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* 4 Health Overview Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {[
                  {
                    label: 'Total Medical Reports',
                    value: String(records.length),
                    sub: 'Across 2023–2026',
                    icon: FileStack,
                    onClick: () => setActiveTab('records'),
                  },
                  {
                    label: 'Active Medical Records',
                    value: String(records.filter((r) => !r.isArchived).length),
                    sub: `${records.filter((r) => r.doctorReviewStatus === 'Reviewed').length} physician reviewed`,
                    icon: Activity,
                    onClick: () => setActiveTab('timeline'),
                  },
                  {
                    label: 'Recent Uploads',
                    value: String(recentUploadsCount),
                    sub: 'Last 45 days',
                    icon: Upload,
                    onClick: () => setActiveTab('upload'),
                  },
                  {
                    label: 'Upcoming Appointments',
                    value: String(appointments.length),
                    sub: appointments[0] ? `Next: ${appointments[0].date}` : 'None scheduled',
                    icon: CalendarClock,
                    onClick: () => setActiveTab('share'),
                  },
                ].map((card) => {
                  const Icon = card.icon;
                  return (
                    <button
                      key={card.label}
                      type="button"
                      onClick={card.onClick}
                      className="spatial-glass spatial-hover-lift rounded-3xl p-5 text-left cursor-pointer"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-[#8293A5]">{card.label}</span>
                        <div className="rounded-xl bg-[#DFF7F4] p-2 text-[#102A43]">
                          <Icon className="h-4 w-4 text-[#149A8A]" />
                        </div>
                      </div>
                      <p className="mt-3 font-mono text-[28px] font-semibold text-[#102A43] tabular-nums">
                        {card.value}
                      </p>
                      <p className="mt-1 text-xs text-[#8293A5] tabular-nums">{card.sub}</p>
                    </button>
                  );
                })}
              </div>

              {/* Quick Actions Bar */}
              <div className="spatial-glass rounded-3xl p-5">
                <h2 className="font-display text-[14px] font-semibold text-[#102A43] mb-3.5">
                  Quick Actions
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveTab('upload')}
                    className="spatial-well flex items-center gap-3 rounded-2xl p-3.5 text-left hover:border-[#19B6A4] hover:bg-[#DFF7F4]/40 transition-colors cursor-pointer"
                  >
                    <Upload className="h-4 w-4 text-[#19B6A4] shrink-0" />
                    <span className="text-xs font-semibold text-[#102A43]">Upload New Report</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('timeline')}
                    className="spatial-well flex items-center gap-3 rounded-2xl p-3.5 text-left hover:border-[#19B6A4] hover:bg-[#DFF7F4]/40 transition-colors cursor-pointer"
                  >
                    <History className="h-4 w-4 text-[#19B6A4] shrink-0" />
                    <span className="text-xs font-semibold text-[#102A43]">
                      View Medical History
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('summary')}
                    className="spatial-well flex items-center gap-3 rounded-2xl p-3.5 text-left hover:border-[#19B6A4] hover:bg-[#DFF7F4]/40 transition-colors cursor-pointer"
                  >
                    <FileText className="h-4 w-4 text-[#19B6A4] shrink-0" />
                    <span className="text-xs font-semibold text-[#102A43]">
                      Generate Health Summary
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('share')}
                    className="spatial-well flex items-center gap-3 rounded-2xl p-3.5 text-left hover:border-[#19B6A4] hover:bg-[#DFF7F4]/40 transition-colors cursor-pointer"
                  >
                    <Share2 className="h-4 w-4 text-[#19B6A4] shrink-0" />
                    <span className="text-xs font-semibold text-[#102A43]">Share Records</span>
                  </button>
                </div>
              </div>

              {/* Main 2-Column Split: Recent Activity + AI Insights */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Recent Medical Activity */}
                <div className="lg:col-span-7 spatial-glass rounded-3xl overflow-hidden">
                  <div className="border-b border-slate-200/60 px-6 py-4 flex items-center justify-between">
                    <h2 className="font-display text-[16px] font-semibold text-[#102A43]">
                      Recent Medical Activity
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('records')}
                      className="text-xs font-semibold text-[#19B6A4] hover:underline cursor-pointer"
                    >
                      View all records
                    </button>
                  </div>
                  <div className="divide-y divide-slate-200/50">
                    {sortedRecords.slice(0, 5).map((rec) => (
                      <button
                        key={rec.id}
                        type="button"
                        onClick={() => openRecord(rec.id)}
                        className="w-full px-6 py-4 text-left hover:bg-white/60 transition-colors flex items-center justify-between gap-4 cursor-pointer"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#102A43] truncate">
                            {rec.title}
                          </p>
                          <p className="text-xs text-[#8293A5] mt-0.5 tabular-nums">
                            {rec.documentType} · {rec.hospitalOrLab} · Uploaded {rec.uploadDate}
                          </p>
                        </div>
                        <div className="shrink-0 text-right">
                          <span
                            className={`inline-flex items-center gap-1 text-xs font-medium ${
                              rec.analysisStatus === 'Analyzed'
                                ? 'text-[#149A8A]'
                                : 'text-amber-700'
                            }`}
                          >
                            {rec.analysisStatus === 'Analyzed' ? (
                              <CheckCircle2 className="h-3.5 w-3.5" />
                            ) : (
                              <Clock className="h-3.5 w-3.5" />
                            )}
                            {rec.analysisStatus}
                          </span>
                          <p className="text-[12px] text-[#8293A5] font-mono tabular-nums">
                            {rec.testDate}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* AI Health Insights Card */}
                <div className="lg:col-span-5 space-y-5">
                  <div className="spatial-glass-elevated rounded-3xl p-6 space-y-4">
                    <div className="flex items-center gap-2.5">
                      <div className="rounded-xl bg-[#DFF7F4] p-2 text-[#102A43]">
                        <Sparkles className="h-4 w-4 text-[#19B6A4]" />
                      </div>
                      <div>
                        <h2 className="font-display text-[16px] font-semibold text-[#102A43]">
                          AI Health Insights
                        </h2>
                        <p className="text-xs text-[#8293A5]">
                          Synthesized across your analyzed records
                        </p>
                      </div>
                    </div>

                    <ul className="space-y-3 text-sm text-[#243B53]">
                      <li className="spatial-well rounded-2xl p-3.5">
                        <strong className="text-[#102A43]">Lipid Trajectory:</strong> LDL
                        Cholesterol decreased from <span className="font-mono">142</span> to{' '}
                        <span className="font-mono font-semibold text-[#149A8A]">118 mg/dL</span>{' '}
                        between Feb 2026 and Nov 2026.
                      </li>
                      <li className="spatial-well rounded-2xl p-3.5">
                        <strong className="text-[#102A43]">Vitamin D Sufficiency:</strong>{' '}
                        Rebounded from <span className="font-mono">22 ng/mL</span> (Feb 2026) to{' '}
                        <span className="font-mono font-semibold text-[#149A8A]">34 ng/mL</span>{' '}
                        (Nov 2026).
                      </li>
                      <li className="spatial-well rounded-2xl p-3.5">
                        <strong className="text-[#102A43]">Glycemic Stability:</strong> HbA1c
                        remained steady at <span className="font-mono">5.4%</span> (Nov 2026).
                      </li>
                    </ul>

                    <div className="rounded-2xl border border-[#19B6A4]/25 bg-[#DFF7F4]/45 p-3.5 flex items-start gap-2.5 text-xs text-[#243B53]">
                      <ShieldAlert className="h-4 w-4 text-[#102A43] shrink-0 mt-0.5" />
                      <span>
                        Informational insights only — these summaries are not a medical diagnosis
                        and require physician review.
                      </span>
                    </div>
                  </div>

                  {/* Upcoming Appointments Preview */}
                  <div className="spatial-glass rounded-3xl p-6 space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <h2 className="font-display text-[16px] font-semibold text-[#102A43]">
                        Upcoming Appointments
                      </h2>
                      <button
                        type="button"
                        onClick={() => onOpenBookAppointment()}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#102A43] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1A365D] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <CalendarPlus className="h-3.5 w-3.5 text-[#19B6A4]" />
                        <span>Book Appointment</span>
                      </button>
                    </div>
                    {appointments.map((apt) => (
                      <div
                        key={apt.id}
                        className="spatial-well rounded-2xl p-3.5 flex items-start justify-between gap-3"
                      >
                        <div>
                          <p className="text-sm font-semibold text-[#102A43]">{apt.doctorName}</p>
                          <p className="text-xs text-[#8293A5]">
                            {apt.specialty} · {apt.facility}
                          </p>
                          <p className="text-xs text-[#243B53] mt-1">{apt.reason}</p>
                        </div>
                        <div className="text-right font-mono text-xs text-[#102A43] shrink-0 tabular-nums">
                          <div className="font-semibold">{apt.date}</div>
                          <div className="text-[#8293A5]">{apt.time}</div>
                          <div className="font-sans text-[11px] font-medium text-[#149A8A] mt-0.5">
                            {apt.visitType}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Compact Chronological Health Timeline Preview */}
              <div className="spatial-glass rounded-3xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="font-display text-[16px] font-semibold text-[#102A43]">
                      Health Timeline Snapshot
                    </h2>
                    <p className="text-xs text-[#8293A5]">
                      Most recent investigations across years
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('timeline')}
                    className="text-xs font-semibold text-[#19B6A4] hover:underline cursor-pointer"
                  >
                    Explore full timeline &amp; compare
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {sortedRecords.slice(0, 3).map((rec) => (
                    <button
                      key={rec.id}
                      type="button"
                      onClick={() => openRecord(rec.id)}
                      className="spatial-well spatial-hover-lift rounded-2xl p-4 text-left hover:border-[#19B6A4] cursor-pointer"
                    >
                      <div className="flex items-center justify-between text-xs text-[#8293A5] font-mono tabular-nums">
                        <span>{rec.testDate}</span>
                        <span className="font-sans font-semibold text-[#149A8A]">
                          {rec.documentType}
                        </span>
                      </div>
                      <p className="mt-2 font-display text-[14px] font-semibold text-[#102A43] line-clamp-1">
                        {rec.title}
                      </p>
                      <p className="mt-1 text-xs text-[#8293A5] line-clamp-2">
                        {rec.keyFindingsSummary}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'records' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-[22px] font-semibold text-[#102A43]">
                    My Medical Records
                  </h2>
                  <p className="text-sm text-[#8293A5] mt-1">
                    Click any report to open side-by-side document preview and AI extraction.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('upload')}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#102A43] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1A365D] cursor-pointer"
                >
                  <Upload className="h-3.5 w-3.5 text-[#19B6A4]" />
                  <span>Upload Report</span>
                </button>
              </div>

              <div className="spatial-glass rounded-2xl p-4 flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8293A5]" />
                  <input
                    type="text"
                    value={recordSearch}
                    onChange={(e) => setRecordSearch(e.target.value)}
                    placeholder="Search reports by title, facility, or findings..."
                    className="w-full rounded-xl border border-slate-200/80 bg-white/80 pl-9 pr-3 py-2 text-sm text-[#102A43] focus:border-[#19B6A4] focus:outline-none"
                  />
                </div>
                <select
                  value={recordTypeFilter}
                  onChange={(e) => setRecordTypeFilter(e.target.value)}
                  className="rounded-xl border border-slate-200/80 bg-white/80 px-3 py-2 text-sm text-[#102A43] focus:border-[#19B6A4] focus:outline-none"
                >
                  {[
                    'All',
                    'Blood Test',
                    'X-Ray',
                    'MRI',
                    'ECG',
                    'Prescription',
                    'Discharge Summary',
                  ].map((t) => (
                    <option key={t} value={t}>
                      {t === 'All' ? 'All Document Types' : t}
                    </option>
                  ))}
                </select>
              </div>

              {filteredRecords.length === 0 ? (
                <div className="spatial-glass rounded-3xl p-12 text-center">
                  <FolderOpen className="mx-auto h-9 w-9 text-[#8293A5]" />
                  <h3 className="mt-3 font-display text-base font-semibold text-[#102A43]">
                    No medical records match your filter
                  </h3>
                  <p className="mt-1 text-xs text-[#8293A5]">
                    Clear search terms or upload a new medical document.
                  </p>
                </div>
              ) : (
                <div className="spatial-glass rounded-3xl overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200/60 bg-white/50 text-xs font-semibold text-[#8293A5]">
                          <th className="py-3 px-6">Document</th>
                          <th className="py-3 px-4">Type · Category</th>
                          <th className="py-3 px-4">Facility</th>
                          <th className="py-3 px-4">Test Date</th>
                          <th className="py-3 px-4">AI Status</th>
                          <th className="py-3 px-6 text-right">Physician Review</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200/40 text-sm">
                        {filteredRecords.map((rec) => (
                          <tr
                            key={rec.id}
                            onClick={() => openRecord(rec.id)}
                            className="hover:bg-white/60 cursor-pointer transition-colors"
                          >
                            <td className="py-3.5 px-6">
                              <div className="font-semibold text-[#102A43]">{rec.title}</div>
                              <div className="text-xs text-[#8293A5] truncate max-w-md">
                                {rec.keyFindingsSummary}
                              </div>
                            </td>
                            <td className="py-3.5 px-4 text-xs text-[#243B53] whitespace-nowrap">
                              {rec.documentType} · {rec.category}
                            </td>
                            <td className="py-3.5 px-4 text-xs text-[#8293A5]">
                              {rec.hospitalOrLab}
                            </td>
                            <td className="py-3.5 px-4 font-mono text-xs text-[#102A43] tabular-nums whitespace-nowrap">
                              {rec.testDate}
                            </td>
                            <td className="py-3.5 px-4 text-xs whitespace-nowrap">
                              <span
                                className={`inline-flex items-center gap-1 font-medium ${
                                  rec.analysisStatus === 'Analyzed'
                                    ? 'text-[#149A8A]'
                                    : 'text-amber-700'
                                }`}
                              >
                                {rec.analysisStatus === 'Analyzed' ? (
                                  <CheckCircle2 className="h-3.5 w-3.5" />
                                ) : (
                                  <Clock className="h-3.5 w-3.5" />
                                )}
                                {rec.analysisStatus}
                              </span>
                            </td>
                            <td className="py-3.5 px-6 text-right text-xs text-[#243B53] whitespace-nowrap">
                              {rec.doctorReviewStatus}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'upload' && (
            <UploadInterface
              patientId={patient.id}
              onAddRecord={onAddRecord}
              onOpenRecord={openRecord}
              onNotify={onNotify}
            />
          )}

          {activeTab === 'timeline' && (
            <MedicalTimeline records={records} onSelectRecord={openRecord} />
          )}

          {activeTab === 'assistant' && <MedicalAssistant patient={patient} records={records} />}

          {activeTab === 'trends' && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-[22px] font-semibold text-[#102A43]">
                  Biomarker Health Trends
                </h2>
                <p className="text-sm text-[#8293A5] mt-1">
                  Longitudinal measurements plotted against standard adult reference intervals
                  (shaded teal band).
                </p>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <BiomarkerTrendChart
                  title="LDL Cholesterol"
                  unit="mg/dL"
                  referenceText="< 100"
                  minNormal={40}
                  maxNormal={100}
                  points={extractTrendSeries('LDL Cholesterol')}
                />
                <BiomarkerTrendChart
                  title="Total Cholesterol"
                  unit="mg/dL"
                  referenceText="< 200"
                  minNormal={120}
                  maxNormal={200}
                  points={extractTrendSeries('Total Cholesterol')}
                />
                <BiomarkerTrendChart
                  title="25-Hydroxy Vitamin D"
                  unit="ng/mL"
                  referenceText="30 - 100"
                  minNormal={30}
                  maxNormal={100}
                  points={extractTrendSeries('Vitamin D (25-OH)')}
                />
                <BiomarkerTrendChart
                  title="HbA1c"
                  unit="%"
                  referenceText="4.0 - 5.6"
                  minNormal={4.0}
                  maxNormal={5.6}
                  points={extractTrendSeries('HbA1c')}
                />
              </div>
            </div>
          )}

          {activeTab === 'prescriptions' && (
            <div className="space-y-5 max-w-5xl">
              <div>
                <h2 className="font-display text-[22px] font-semibold text-[#102A43]">Prescriptions</h2>
                <p className="text-sm text-[#8293A5] mt-1">
                  Active medications, supplements, and historical prescriptions linked to consults.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {prescriptions.map((rx) => (
                  <div
                    key={rx.id}
                    className="spatial-glass spatial-hover-lift rounded-3xl p-5 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-display text-[16px] font-semibold text-[#102A43]">
                          {rx.medicationName}
                        </h3>
                        <p className="text-xs font-mono text-[#149A8A] mt-0.5 tabular-nums">
                          {rx.dosage} · {rx.frequency}
                        </p>
                      </div>
                      <span
                        className={`text-xs font-semibold ${
                          rx.status === 'Active' ? 'text-[#149A8A]' : 'text-[#8293A5]'
                        }`}
                      >
                        {rx.status}
                      </span>
                    </div>
                    <p className="text-xs text-[#243B53] leading-relaxed">{rx.instructions}</p>
                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-[#8293A5]">
                      <span>
                        {rx.prescribedBy} · Started {rx.startDate}
                      </span>
                      {rx.linkedRecordId && (
                        <button
                          type="button"
                          onClick={() => openRecord(rx.linkedRecordId!)}
                          className="font-semibold text-[#102A43] hover:text-[#19B6A4] cursor-pointer"
                        >
                          View Source Rx
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'share' && (
            <div className="space-y-6 max-w-4xl">
              <div>
                <h2 className="font-display text-[22px] font-semibold text-[#102A43]">
                  Share With Doctor
                </h2>
                <p className="text-sm text-[#8293A5] mt-1">
                  Manage physician access permissions. Revoking access immediately locks the record
                  in the Doctor Portal.
                </p>
              </div>

              <div className="space-y-4">
                {authorizations.map((auth) => (
                  <div
                    key={auth.id}
                    className="spatial-glass spatial-hover-lift rounded-3xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5"
                  >
                    <div className="flex items-start gap-4">
                      {auth.avatarUrl ? (
                        <img
                          src={auth.avatarUrl}
                          alt={auth.doctorName}
                          className="h-12 w-12 rounded-full object-cover border border-slate-200 shrink-0"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div className="h-12 w-12 rounded-full bg-[#DFF7F4] text-[#102A43] flex items-center justify-center font-bold text-sm shrink-0">
                          MD
                        </div>
                      )}
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-display text-[16px] font-semibold text-[#102A43]">
                            {auth.doctorName}
                          </h3>
                          {auth.accessGranted ? (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#149A8A]">
                              <ShieldCheck className="h-3.5 w-3.5" />
                              Authorized
                            </span>
                          ) : (
                            <span className="text-xs font-medium text-[#8293A5]">
                              Access Inactive
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#8293A5] mt-0.5">
                          {auth.specialty} · {auth.hospital}
                        </p>
                        <div className="mt-2.5 flex flex-wrap items-center gap-3">
                          <select
                            value={auth.accessScope}
                            onChange={(e) =>
                              onUpdateAuthorization(auth.id, {
                                accessScope: e.target.value as DoctorAuthorization['accessScope'],
                              })
                            }
                            aria-label={`Access scope for ${auth.doctorName}`}
                            className="rounded-lg border border-slate-200 bg-[#F7FAFC] px-2.5 py-1.5 text-xs text-[#102A43]"
                          >
                            <option value="Full Medical History">Full Medical History</option>
                            <option value="Lab & Diagnostic Reports">
                              Lab &amp; Diagnostic Reports
                            </option>
                            <option value="Imaging Only">Imaging Only</option>
                          </select>

                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard?.writeText(auth.shareCode);
                              setCopiedCode(auth.id);
                              setTimeout(() => setCopiedCode(null), 1800);
                            }}
                            className="inline-flex items-center gap-1.5 text-xs font-mono text-[#243B53] hover:text-[#19B6A4] cursor-pointer"
                          >
                            {copiedCode === auth.id ? (
                              <Check className="h-3.5 w-3.5 text-[#19B6A4]" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                            <span>Code: {auth.shareCode}</span>
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          const nextGranted = !auth.accessGranted;
                          onUpdateAuthorization(auth.id, {
                            accessGranted: nextGranted,
                            accessRequested: false,
                            grantedDate: nextGranted
                              ? new Date().toISOString().split('T')[0]
                              : undefined,
                          });
                          onNotify(
                            nextGranted ? 'Physician Access Granted' : 'Physician Access Revoked',
                            `${auth.doctorName} ${
                              nextGranted
                                ? 'can now review your authorized history.'
                                : 'no longer has access to your vault.'
                            }`,
                            nextGranted ? 'success' : 'info'
                          );
                        }}
                        className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                          auth.accessGranted
                            ? 'border border-red-200 bg-red-50 text-red-700 hover:bg-red-100'
                            : 'bg-[#102A43] text-white hover:bg-[#1A365D]'
                        }`}
                      >
                        {auth.accessGranted ? 'Revoke Access' : 'Grant Access'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Demo Physician Directory for Easy Appointment Scheduling */}
              <div className="spatial-glass rounded-3xl p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200/60">
                  <div>
                    <p className="text-[12px] font-semibold text-[#149A8A]">
                      Demo Only · Physician Scheduling
                    </p>
                    <h3 className="font-display text-[17px] font-semibold text-[#102A43]">
                      Book an Appointment with a Demo Doctor
                    </h3>
                  </div>
                  <span className="text-xs text-[#8293A5]">
                    {appointments.length} scheduled
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {doctors.map((doc) => {
                    const initials = doc.name
                      .replace(/^Dr\.\s*/i, '')
                      .replace(/,\s*MD$/i, '')
                      .split(' ')
                      .map((part) => part[0])
                      .join('')
                      .slice(0, 2);

                    return (
                      <div
                        key={doc.id}
                        className="spatial-well rounded-2xl p-4 flex items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {doc.avatarUrl ? (
                            <img
                              src={doc.avatarUrl}
                              alt={doc.name}
                              className="h-11 w-11 rounded-full object-cover border border-white shrink-0"
                              referrerPolicy="no-referrer"
                            />
                          ) : (
                            <div className="h-11 w-11 rounded-full bg-[#DFF7F4] text-[#102A43] flex items-center justify-center font-display text-xs font-semibold shrink-0">
                              {initials}
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-[#102A43] truncate">
                              {doc.name}
                            </p>
                            <p className="text-xs text-[#149A8A] truncate">{doc.specialty}</p>
                            <p className="text-[11px] font-mono text-[#8293A5] mt-0.5 tabular-nums">
                              Next: {doc.nextAvailable || 'Tomorrow · 10:00 AM'}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onOpenBookAppointment(doc.id)}
                          className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-[#102A43] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1A365D] transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <CalendarPlus className="h-3.5 w-3.5 text-[#19B6A4]" />
                          <span>Book</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="max-w-3xl space-y-6">
              <div>
                <h2 className="font-display text-[22px] font-semibold text-[#102A43]">
                  Patient Profile &amp; Vault Settings
                </h2>
                <p className="text-sm text-[#8293A5] mt-1">
                  Keep demographics, allergies, and emergency contacts current for clinician
                  summaries.
                </p>
              </div>

              <form
                onSubmit={handleSaveProfile}
                className="spatial-glass rounded-3xl p-6 space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#243B53] mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={profileForm.name}
                      onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                      className="w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-[#102A43]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#243B53] mb-1">Email</label>
                    <input
                      type="email"
                      value={profileForm.email}
                      onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                      className="w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-[#102A43]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#243B53] mb-1">Age</label>
                    <input
                      type="number"
                      value={profileForm.age}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, age: Number(e.target.value) || 0 })
                      }
                      className="w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-[#102A43] font-mono tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#243B53] mb-1">
                      Blood Group
                    </label>
                    <input
                      type="text"
                      value={profileForm.bloodGroup}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, bloodGroup: e.target.value })
                      }
                      className="w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-[#102A43]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#243B53] mb-1">
                    Documented Allergies (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={allergiesText}
                    onChange={(e) => setAllergiesText(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-[#102A43]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#243B53] mb-1">
                    Chronic / Monitored Conditions (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={conditionsText}
                    onChange={(e) => setConditionsText(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-[#102A43]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#243B53] mb-1">
                    Emergency Contact
                  </label>
                  <input
                    type="text"
                    value={profileForm.emergencyContact}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, emergencyContact: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-[#102A43]"
                  />
                </div>

                <div className="pt-2 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs text-[#8293A5]">
                    <UserCheck className="h-4 w-4 text-[#19B6A4]" />
                    Synced with authorized clinician dossiers
                  </span>
                  <button
                    type="submit"
                    className="rounded-lg bg-[#102A43] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#1A365D] transition-colors cursor-pointer"
                  >
                    Save Profile
                  </button>
                </div>
              </form>
            </div>
          )}

          {activeTab === 'report-detail' && selectedRecord && (
            <ReportAnalysisView
              record={selectedRecord}
              onBack={() => setActiveTab('records')}
              onUpdateRecord={onUpdateRecord}
              onNotify={onNotify}
            />
          )}

          {activeTab === 'summary' && (
            <ClinicalSummaryView
              patient={patient}
              records={records}
              prescriptions={prescriptions}
              summary={clinicalSummary}
              onUpdateSummary={onUpdateSummary}
              onSelectRecord={openRecord}
              onNotify={onNotify}
            />
          )}
        </main>
      </div>
    </div>
  );
};

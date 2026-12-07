import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  Clock,
  FileSearch,
  FileText,
  History,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  Settings,
  Share2,
  ShieldCheck,
  Stethoscope,
  Users,
  X,
} from 'lucide-react';
import {
  ClinicalSummaryData,
  DoctorAuthorization,
  DoctorProfile,
  MedicalRecord,
  PatientProfile,
  PrescriptionItem,
} from '../types/medical';
import { BrandMark } from './BrandMark';
import { ClinicalSummaryView } from './ClinicalSummaryView';
import { MedicalTimeline } from './MedicalTimeline';
import { ReportAnalysisView } from './ReportAnalysisView';

export type DoctorTab =
  | 'dashboard'
  | 'patients'
  | 'history'
  | 'reports'
  | 'summary'
  | 'shared'
  | 'settings'
  | 'report-detail';

interface DoctorPortalProps {
  doctor: DoctorProfile;
  patients: PatientProfile[];
  records: MedicalRecord[];
  prescriptions: PrescriptionItem[];
  authorizations: DoctorAuthorization[];
  clinicalSummaries: Record<string, ClinicalSummaryData>;
  onUpdateRecord: (record: MedicalRecord) => void;
  onUpdateAuthorization: (authId: string, patch: Partial<DoctorAuthorization>) => void;
  onUpdateSummary: (patientId: string, summary: ClinicalSummaryData) => void;
  onUpdateDoctor: (updated: DoctorProfile) => void;
  onLogout: () => void;
  onSwitchToPatientDemo: () => void;
  onNotify: (title: string, description: string, variant?: 'success' | 'info' | 'error') => void;
}

export const DoctorPortal: React.FC<DoctorPortalProps> = ({
  doctor,
  patients,
  records,
  prescriptions,
  authorizations,
  clinicalSummaries,
  onUpdateRecord,
  onUpdateAuthorization,
  onUpdateSummary,
  onUpdateDoctor,
  onLogout,
  onSwitchToPatientDemo,
  onNotify,
}) => {
  const [activeTab, setActiveTab] = useState<DoctorTab>('dashboard');
  const [selectedPatientId, setSelectedPatientId] = useState<string>(patients[0]?.id ?? 'pat-1');
  const [selectedRecordId, setSelectedRecordId] = useState<string | null>(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [docForm, setDocForm] = useState<DoctorProfile>(doctor);

  const navItems: {
    id: DoctorTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'patients', label: 'My Patients', icon: Users },
    { id: 'history', label: 'Patient Medical History', icon: History },
    { id: 'reports', label: 'Medical Reports', icon: FileText },
    { id: 'summary', label: 'AI Clinical Summary', icon: ClipboardList },
    { id: 'shared', label: 'Shared Records', icon: Share2 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const activePatient =
    patients.find((p) => p.id === selectedPatientId) ?? patients[0];

  const getAuthorizationForPatient = (patientId: string) =>
    authorizations.find(
      (a) => a.patientId === patientId && a.doctorId === doctor.id
    );

  const activeAuth = getAuthorizationForPatient(activePatient.id);
  const isAuthorized = Boolean(activeAuth?.accessGranted);

  const patientRecords = useMemo(() => {
    if (!isAuthorized) return [];
    const list = records.filter((r) => r.patientId === activePatient.id);
    if (activeAuth?.accessScope === 'Imaging Only') {
      return list.filter((r) => ['X-Ray', 'MRI', 'CT Scan'].includes(r.documentType));
    }
    if (activeAuth?.accessScope === 'Lab & Diagnostic Reports') {
      return list.filter((r) =>
        ['Blood Test', 'ECG', 'X-Ray', 'MRI', 'CT Scan'].includes(r.documentType)
      );
    }
    return list;
  }, [records, activePatient.id, isAuthorized, activeAuth]);

  const allAuthorizedRecordsCount = useMemo(() => {
    return authorizations
      .filter((a) => a.doctorId === doctor.id && a.accessGranted)
      .reduce(
        (sum, auth) => sum + records.filter((r) => r.patientId === auth.patientId).length,
        0
      );
  }, [authorizations, doctor.id, records]);

  const pendingReviewRecords = useMemo(
    () => patientRecords.filter((r) => r.doctorReviewStatus !== 'Reviewed'),
    [patientRecords]
  );

  const openReport = (recordId: string) => {
    setSelectedRecordId(recordId);
    setActiveTab('report-detail');
  };

  const selectedRecord =
    patientRecords.find((r) => r.id === selectedRecordId) ?? patientRecords[0];

  const handleRequestAccess = (patient: PatientProfile) => {
    const auth = getAuthorizationForPatient(patient.id);
    if (auth) {
      onUpdateAuthorization(auth.id, { accessRequested: true });
      onNotify(
        'Access Request Sent',
        `Authorization request sent to ${patient.name}. They can approve from "Share With Doctor".`,
        'info'
      );
    }
  };

  const renderAuthorizationGate = () => (
    <div className="spatial-glass-elevated rounded-3xl p-10 text-center max-w-2xl mx-auto my-8">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#DFF7F4] text-[#102A43]">
        <Lock className="h-6 w-6" />
      </div>
      <h3 className="mt-4 font-display text-xl font-bold text-[#102A43]">
        Patient Authorization Required
      </h3>
      <p className="mt-2 text-sm text-[#8293A5] leading-relaxed">
        You currently do not have active authorization to inspect{' '}
        <strong className="text-[#102A43]">{activePatient.name}</strong>&apos;s medical records or
        AI clinical summary. Access is strictly controlled by the patient.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => handleRequestAccess(activePatient)}
          disabled={Boolean(activeAuth?.accessRequested)}
          className="rounded-lg bg-[#102A43] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#1A365D] disabled:opacity-60 transition-colors cursor-pointer"
        >
          {activeAuth?.accessRequested
            ? 'Authorization Request Pending'
            : 'Request Patient Authorization'}
        </button>
        <button
          type="button"
          onClick={onSwitchToPatientDemo}
          className="rounded-lg border border-slate-200 px-4 py-2.5 text-xs font-semibold text-[#102A43] hover:border-[#19B6A4] transition-colors cursor-pointer"
        >
          Manage Consent in Patient View
        </button>
      </div>
    </div>
  );

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full justify-between py-5 px-3.5">
      <div className="space-y-6">
        <div className="px-2.5">
          <BrandMark inverted onClick={() => setActiveTab('dashboard')} />
          <p className="mt-1.5 text-[12px] text-slate-400">Physician Clinical Portal</p>
        </div>

        <nav aria-label="Doctor portal navigation" className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              activeTab === item.id ||
              (activeTab === 'report-detail' && item.id === 'reports');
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
                    ? 'bg-[#19B6A4] text-[#102A43] font-semibold'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${isActive ? 'text-[#102A43]' : 'text-slate-400'}`}
                />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-white/10 pt-4 px-1">
        <button
          type="button"
          onClick={onSwitchToPatientDemo}
          className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/10 transition-colors cursor-pointer text-left"
        >
          Switch to Patient View
        </button>
        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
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
        <div className="absolute -top-24 right-1/4 h-96 w-96 rounded-full bg-[#19B6A4]/12 blur-3xl" />
        <div className="absolute bottom-0 left-12 h-[420px] w-[420px] rounded-full bg-[#102A43]/10 blur-3xl" />
      </div>

      {/* Floating Deep Navy Spatial Sidebar Rail */}
      <aside className="hidden lg:block w-68 shrink-0 p-4 pr-0 relative z-20">
        <div className="spatial-glass-navy text-white rounded-3xl h-[calc(100vh-2rem)] sticky top-4 overflow-y-auto">
          {renderSidebarContent()}
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex p-3">
          <div
            className="fixed inset-0 bg-[#102A43]/50 backdrop-blur-md"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] spatial-glass-navy text-white rounded-3xl h-full overflow-y-auto">
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              aria-label="Close navigation"
              className="absolute right-3 top-4 rounded-xl p-1.5 text-slate-300 hover:bg-white/10"
            >
              <X className="h-5 w-5" />
            </button>
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col relative z-10">
        {/* Floating Spatial Top Bar */}
        <div className="sticky top-3 sm:top-4 z-30 px-4 sm:px-6 pt-3 sm:pt-4">
          <header className="spatial-glass-elevated rounded-2xl px-5 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-4">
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
                {doctor.name}
              </h1>
              <p className="text-[13px] text-[#8293A5] truncate">
                {doctor.specialty} · {doctor.hospital}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="flex items-center gap-2 text-xs">
              <span className="text-[#8293A5] hidden sm:inline">Active Patient:</span>
              <select
                value={activePatient.id}
                onChange={(e) => {
                  setSelectedPatientId(e.target.value);
                  if (activeTab === 'report-detail') setActiveTab('reports');
                }}
                aria-label="Select active patient"
                className="rounded-lg border border-slate-200 bg-[#F7FAFC] px-3 py-1.5 text-xs font-semibold text-[#102A43] focus:border-[#19B6A4] focus:outline-none"
              >
                {patients.map((p) => {
                  const auth = getAuthorizationForPatient(p.id);
                  return (
                    <option key={p.id} value={p.id}>
                      {p.name} ({auth?.accessGranted ? 'Authorized' : 'Locked'})
                    </option>
                  );
                })}
              </select>
            </div>
            {doctor.avatarUrl && (
              <img
                src={doctor.avatarUrl}
                alt={doctor.name}
                className="h-9 w-9 rounded-full object-cover border border-slate-200"
                referrerPolicy="no-referrer"
              />
            )}
          </div>
          </header>
        </div>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              {/* KPI Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="spatial-glass spatial-hover-lift rounded-3xl p-5">
                  <span className="text-xs text-[#8293A5]">Authorized Patients</span>
                  <p className="mt-2 font-mono text-[28px] font-semibold text-[#102A43] tabular-nums">
                    {authorizations.filter((a) => a.doctorId === doctor.id && a.accessGranted).length}
                  </p>
                  <p className="mt-1 text-xs text-[#149A8A]">Active consent granted</p>
                </div>
                <div className="spatial-glass spatial-hover-lift rounded-3xl p-5">
                  <span className="text-xs text-[#8293A5]">Accessible Records</span>
                  <p className="mt-2 font-mono text-[28px] font-semibold text-[#102A43] tabular-nums">
                    {allAuthorizedRecordsCount}
                  </p>
                  <p className="mt-1 text-xs text-[#8293A5]">Labs, scans &amp; summaries</p>
                </div>
                <div className="spatial-glass spatial-hover-lift rounded-3xl p-5">
                  <span className="text-xs text-[#8293A5]">Awaiting Doctor Review</span>
                  <p className="mt-2 font-mono text-[28px] font-semibold text-amber-700 tabular-nums">
                    {pendingReviewRecords.length}
                  </p>
                  <p className="mt-1 text-xs text-[#8293A5]">
                    For {activePatient.name}
                  </p>
                </div>
                <div className="spatial-glass spatial-hover-lift rounded-3xl p-5">
                  <span className="text-xs text-[#8293A5]">Clinical Access Scope</span>
                  <p className="mt-2 font-display text-[16px] font-semibold text-[#102A43]">
                    {isAuthorized ? activeAuth?.accessScope : 'Authorization Required'}
                  </p>
                  <p className="mt-1 text-xs text-[#8293A5]">
                    {isAuthorized ? `Granted ${activeAuth?.grantedDate}` : 'Locked by patient'}
                  </p>
                </div>
              </div>

              {/* Active Patient Clinical Snapshot */}
              {!isAuthorized ? (
                renderAuthorizationGate()
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-7 spatial-glass rounded-3xl overflow-hidden">
                    <div className="border-b border-slate-200/60 px-6 py-4 flex items-center justify-between">
                      <div>
                        <h2 className="font-display text-[16px] font-semibold text-[#102A43]">
                          {activePatient.name} — Recent Authorized Reports
                        </h2>
                        <p className="text-xs text-[#8293A5]">
                          Click any report to inspect original file, add notes, or sign off
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveTab('summary')}
                        className="rounded-xl bg-[#102A43] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1A365D] cursor-pointer whitespace-nowrap"
                      >
                        Open AI Clinical Summary
                      </button>
                    </div>
                    <div className="divide-y divide-slate-200/50">
                      {patientRecords.slice(0, 5).map((rec) => (
                        <button
                          key={rec.id}
                          type="button"
                          onClick={() => openReport(rec.id)}
                          className="w-full px-6 py-4 text-left hover:bg-white/60 transition-colors flex items-center justify-between gap-4 cursor-pointer"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-[#102A43] truncate">
                              {rec.title}
                            </p>
                            <p className="text-xs text-[#8293A5] truncate mt-0.5">
                              {rec.keyFindingsSummary}
                            </p>
                          </div>
                          <div className="text-right shrink-0">
                            <span
                              className={`text-xs font-semibold ${
                                rec.doctorReviewStatus === 'Reviewed'
                                  ? 'text-[#149A8A]'
                                  : 'text-amber-700'
                              }`}
                            >
                              {rec.doctorReviewStatus}
                            </span>
                            <p className="text-[12px] font-mono text-[#8293A5] tabular-nums">
                              {rec.testDate}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="lg:col-span-5 space-y-4">
                    <div className="spatial-glass rounded-3xl p-6 space-y-3">
                      <div className="flex items-center gap-2">
                        <Stethoscope className="h-4 w-4 text-[#19B6A4]" />
                        <h3 className="font-display text-[16px] font-semibold text-[#102A43]">
                          Patient Clinical Alerts
                        </h3>
                      </div>
                      <div className="text-xs space-y-2 text-[#243B53]">
                        <div className="rounded-xl bg-amber-50/70 border border-amber-200 p-3">
                          <strong className="text-[#102A43]">Allergies:</strong>{' '}
                          {activePatient.allergies.join(', ') || 'None'}
                        </div>
                        <div className="rounded-xl bg-[#F7FAFC] border border-slate-200 p-3">
                          <strong className="text-[#102A43]">Conditions:</strong>{' '}
                          {activePatient.chronicConditions.join(', ') || 'None'}
                        </div>
                        <div className="rounded-xl bg-[#F7FAFC] border border-slate-200 p-3">
                          <strong className="text-[#102A43]">Biometrics:</strong>{' '}
                          {activePatient.age}y {activePatient.gender} · Blood Group{' '}
                          {activePatient.bloodGroup} · {activePatient.height},{' '}
                          {activePatient.weight}
                        </div>
                      </div>
                    </div>

                    <div className="spatial-glass rounded-3xl p-6 space-y-3">
                      <h3 className="font-display text-[16px] font-semibold text-[#102A43]">
                        Records Requiring Review
                      </h3>
                      {pendingReviewRecords.length === 0 ? (
                        <p className="text-xs text-[#149A8A]">
                          All records for {activePatient.name} have been reviewed.
                        </p>
                      ) : (
                        pendingReviewRecords.map((rec) => (
                          <button
                            key={rec.id}
                            type="button"
                            onClick={() => openReport(rec.id)}
                            className="w-full rounded-xl border border-amber-200 bg-amber-50/40 p-3 text-left hover:bg-amber-50 transition-colors flex items-center justify-between gap-2 cursor-pointer"
                          >
                            <div>
                              <p className="text-xs font-semibold text-[#102A43]">{rec.title}</p>
                              <p className="text-[12px] font-mono text-[#8293A5] tabular-nums">
                                {rec.testDate} · {rec.hospitalOrLab}
                              </p>
                            </div>
                            <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'patients' && (
            <div className="space-y-5 max-w-5xl">
              <div>
                <h2 className="font-display text-[22px] font-semibold text-[#102A43]">My Patients</h2>
                <p className="text-sm text-[#8293A5] mt-1">
                  Select a patient roster entry to inspect authorized history or request access.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {patients.map((pat) => {
                  const auth = getAuthorizationForPatient(pat.id);
                  const granted = Boolean(auth?.accessGranted);
                  const count = records.filter((r) => r.patientId === pat.id).length;
                  return (
                    <div
                      key={pat.id}
                      className="spatial-glass spatial-hover-lift rounded-3xl p-6 space-y-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="font-display text-[17px] font-semibold text-[#102A43]">
                            {pat.name}
                          </h3>
                          <p className="text-xs text-[#8293A5] tabular-nums">
                            {pat.age}y · {pat.gender} · Blood Group {pat.bloodGroup}
                          </p>
                        </div>
                        {granted ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#149A8A]">
                            <ShieldCheck className="h-4 w-4" />
                            Authorized
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-[#8293A5]">
                            <Lock className="h-3.5 w-3.5" />
                            Locked
                          </span>
                        )}
                      </div>

                      <div className="text-xs text-[#243B53] space-y-1">
                        <p>
                          <strong className="text-[#102A43]">Conditions:</strong>{' '}
                          {pat.chronicConditions.join(', ')}
                        </p>
                        <p>
                          <strong className="text-[#102A43]">Scope:</strong>{' '}
                          {granted ? `${auth?.accessScope} (${count} records)` : 'Awaiting consent'}
                        </p>
                      </div>

                      <div className="flex gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedPatientId(pat.id);
                            setActiveTab(granted ? 'summary' : 'history');
                          }}
                          className="rounded-lg bg-[#102A43] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1A365D] transition-colors cursor-pointer"
                        >
                          {granted ? 'Open Clinical Dossier' : 'View Access Status'}
                        </button>
                        {!granted && (
                          <button
                            type="button"
                            onClick={() => handleRequestAccess(pat)}
                            className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-[#102A43] hover:border-[#19B6A4] cursor-pointer"
                          >
                            Request Access
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'history' &&
            (isAuthorized ? (
              <MedicalTimeline records={patientRecords} onSelectRecord={openReport} />
            ) : (
              renderAuthorizationGate()
            ))}

          {activeTab === 'reports' &&
            (isAuthorized ? (
              <div className="space-y-5">
                <div>
                  <h2 className="font-display text-[22px] font-semibold text-[#102A43]">
                    Medical Reports — {activePatient.name}
                  </h2>
                  <p className="text-sm text-[#8293A5] mt-1">
                    Review original documents, verify AI extractions, and attach clinical notes.
                  </p>
                </div>

                <div className="spatial-glass rounded-3xl overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200/60 bg-white/50 text-xs font-semibold text-[#8293A5]">
                          <th className="py-3 px-6">Report</th>
                          <th className="py-3 px-4">Type</th>
                          <th className="py-3 px-4">Facility</th>
                          <th className="py-3 px-4">Date</th>
                          <th className="py-3 px-4">Review Status</th>
                          <th className="py-3 px-6 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-sm">
                        {patientRecords.map((rec) => (
                          <tr key={rec.id} className="hover:bg-[#F7FAFC]">
                            <td className="py-3.5 px-6 font-semibold text-[#102A43]">
                              {rec.title}
                            </td>
                            <td className="py-3.5 px-4 text-xs text-[#243B53]">
                              {rec.documentType}
                            </td>
                            <td className="py-3.5 px-4 text-xs text-[#8293A5]">
                              {rec.hospitalOrLab}
                            </td>
                            <td className="py-3.5 px-4 font-mono text-xs tabular-nums">
                              {rec.testDate}
                            </td>
                            <td className="py-3.5 px-4 text-xs">
                              <span
                                className={`inline-flex items-center gap-1 font-medium ${
                                  rec.doctorReviewStatus === 'Reviewed'
                                    ? 'text-[#149A8A]'
                                    : 'text-amber-700'
                                }`}
                              >
                                {rec.doctorReviewStatus === 'Reviewed' ? (
                                  <CheckCircle2 className="h-3.5 w-3.5" />
                                ) : (
                                  <Clock className="h-3.5 w-3.5" />
                                )}
                                {rec.doctorReviewStatus}
                              </span>
                            </td>
                            <td className="py-3.5 px-6 text-right">
                              <button
                                type="button"
                                onClick={() => openReport(rec.id)}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#102A43] hover:border-[#19B6A4] cursor-pointer"
                              >
                                <FileSearch className="h-3.5 w-3.5" />
                                <span>Inspect</span>
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            ) : (
              renderAuthorizationGate()
            ))}

          {activeTab === 'summary' &&
            (isAuthorized ? (
              <ClinicalSummaryView
                patient={activePatient}
                records={patientRecords}
                prescriptions={prescriptions.filter((p) => p.patientId === activePatient.id)}
                summary={
                  clinicalSummaries[activePatient.id] ?? {
                    patientId: activePatient.id,
                    generatedAt: new Date().toISOString().split('T')[0],
                    generatedBy: 'Baseline Clinical Synthesis',
                    documentedMedicalHistory: [],
                    previousInvestigations: [],
                    historicalAbnormalFindings: [],
                    medicationHistory: [],
                    changesInResults: [],
                    importantObservations: ['Click "Generate Summary" to synthesize records.'],
                    recordsRequiringReview: [],
                  }
                }
                isDoctorView
                doctorName={doctor.name}
                onUpdateSummary={(s) => onUpdateSummary(activePatient.id, s)}
                onSelectRecord={openReport}
                onNotify={onNotify}
              />
            ) : (
              renderAuthorizationGate()
            ))}

          {activeTab === 'shared' && (
            <div className="space-y-5 max-w-4xl">
              <div>
                <h2 className="font-display text-[22px] font-semibold text-[#102A43]">
                  Shared Records &amp; Consent Log
                </h2>
                <p className="text-sm text-[#8293A5] mt-1">
                  Overview of patient-granted permissions and share tokens for your practice.
                </p>
              </div>
              <div className="space-y-3">
                {authorizations
                  .filter((a) => a.doctorId === doctor.id)
                  .map((auth) => {
                    const pat = patients.find((p) => p.id === auth.patientId);
                    if (!pat) return null;
                    return (
                      <div
                        key={auth.id}
                        className="spatial-glass spatial-hover-lift rounded-3xl p-5 flex flex-wrap items-center justify-between gap-4"
                      >
                        <div>
                          <p className="font-display text-[16px] font-semibold text-[#102A43]">
                            {pat.name}
                          </p>
                          <p className="text-xs text-[#8293A5] mt-0.5 tabular-nums">
                            Token: {auth.shareCode} · Scope: {auth.accessScope}
                            {auth.grantedDate ? ` · Granted ${auth.grantedDate}` : ''}
                          </p>
                        </div>
                        {auth.accessGranted ? (
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedPatientId(pat.id);
                              setActiveTab('reports');
                            }}
                            className="rounded-lg bg-[#102A43] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1A365D] cursor-pointer"
                          >
                            Open Shared Vault
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleRequestAccess(pat)}
                            className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-[#102A43] hover:border-[#19B6A4] cursor-pointer"
                          >
                            {auth.accessRequested ? 'Request Sent' : 'Request Authorization'}
                          </button>
                        )}
                      </div>
                    );
                  })}
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="max-w-2xl space-y-5">
              <div>
                <h2 className="font-display text-[22px] font-semibold text-[#102A43]">
                  Clinician Profile Settings
                </h2>
                <p className="text-sm text-[#8293A5] mt-1">
                  Displayed on signed clinical notes and exported PDF summaries.
                </p>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  onUpdateDoctor(docForm);
                  onNotify('Physician Profile Saved', 'Clinician signature details updated.', 'success');
                }}
                className="spatial-glass rounded-3xl p-6 space-y-4"
              >
                <div>
                  <label className="block text-xs font-medium text-[#243B53] mb-1">
                    Physician Name &amp; Credentials
                  </label>
                  <input
                    type="text"
                    value={docForm.name}
                    onChange={(e) => setDocForm({ ...docForm, name: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-[#102A43]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#243B53] mb-1">Specialty</label>
                  <input
                    type="text"
                    value={docForm.specialty}
                    onChange={(e) => setDocForm({ ...docForm, specialty: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-[#102A43]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#243B53] mb-1">
                    Hospital / Clinic
                  </label>
                  <input
                    type="text"
                    value={docForm.hospital}
                    onChange={(e) => setDocForm({ ...docForm, hospital: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-[#102A43]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#243B53] mb-1">
                    Medical License ID
                  </label>
                  <input
                    type="text"
                    value={docForm.licenseNumber}
                    onChange={(e) => setDocForm({ ...docForm, licenseNumber: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm font-mono text-[#102A43]"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-lg bg-[#102A43] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#1A365D] cursor-pointer"
                >
                  Save Clinician Settings
                </button>
              </form>
            </div>
          )}

          {activeTab === 'report-detail' &&
            (isAuthorized && selectedRecord ? (
              <ReportAnalysisView
                record={selectedRecord}
                isDoctorView
                doctorName={doctor.name}
                doctorSpecialty={doctor.specialty}
                onBack={() => setActiveTab('reports')}
                onUpdateRecord={onUpdateRecord}
                onNotify={onNotify}
              />
            ) : (
              renderAuthorizationGate()
            ))}
        </main>
      </div>
    </div>
  );
};

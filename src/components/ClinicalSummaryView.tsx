import React, { useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  Download,
  FileCheck2,
  Loader2,
  ShieldAlert,
  Sparkles,
  Stethoscope,
} from 'lucide-react';
import {
  ClinicalNote,
  ClinicalSummaryData,
  ClinicalSummarySectionItem,
  MedicalRecord,
  PatientProfile,
  PrescriptionItem,
} from '../types/medical';
import { exportClinicalSummaryPdf } from '../utils/pdfExport';

interface ClinicalSummaryViewProps {
  patient: PatientProfile;
  records: MedicalRecord[];
  prescriptions: PrescriptionItem[];
  summary: ClinicalSummaryData;
  isDoctorView?: boolean;
  doctorName?: string;
  onUpdateSummary: (summary: ClinicalSummaryData) => void;
  onSelectRecord: (recordId: string) => void;
  onNotify: (title: string, description: string, variant?: 'success' | 'info' | 'error') => void;
}

export const ClinicalSummaryView: React.FC<ClinicalSummaryViewProps> = ({
  patient,
  records,
  prescriptions,
  summary,
  isDoctorView = false,
  doctorName = 'Dr. Elena Vance, MD',
  onUpdateSummary,
  onSelectRecord,
  onNotify,
}) => {
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');

  const allDoctorNotes: ClinicalNote[] = records.flatMap((r) => r.clinicalNotes);

  const handleGenerateSummary = async () => {
    setGenerating(true);
    setError('');
    try {
      const response = await fetch('/api/clinical-summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientProfile: patient,
          records,
          prescriptions,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to synthesize clinical summary.');
      }
      onUpdateSummary(data.summary);
      onNotify(
        'AI Clinical Summary Generated',
        `Synthesized across ${records.length} authorized records with date citations.`,
        'success'
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to generate summary.';
      setError(msg);
      onNotify('Summary Synthesis Error', msg, 'error');
    } finally {
      setGenerating(false);
    }
  };

  const handleDownloadPdf = () => {
    exportClinicalSummaryPdf(patient, summary, doctorName, allDoctorNotes);
    onNotify(
      'Clinical PDF Downloaded',
      `Exported MediVault summary dossier for ${patient.name}.`,
      'success'
    );
  };

  const renderSection = (
    number: string,
    title: string,
    items: ClinicalSummarySectionItem[],
    accentWarning = false
  ) => (
    <section className="py-6 border-b border-slate-200 last:border-b-0">
      <h3 className="font-display text-[15px] font-semibold text-[#102A43] flex items-center gap-2 mb-3.5">
        <span className="font-mono text-xs text-[#19B6A4]">{number}</span>
        <span>{title}</span>
      </h3>
      {items.length === 0 ? (
        <p className="text-xs text-[#8293A5]">No items documented in authorized records.</p>
      ) : (
        <ul className="space-y-3">
          {items.map((item, idx) => {
            const linked = records.find(
              (r) => r.title === item.sourceDocument || r.testDate === item.sourceDate
            );
            return (
              <li
                key={idx}
                className={`rounded-xl p-3.5 text-sm ${
                  accentWarning
                    ? 'bg-amber-50/60 border border-amber-200/80'
                    : 'bg-[#F7FAFC] border border-slate-200/70'
                }`}
              >
                <p className="text-[#243B53] leading-relaxed">{item.statement}</p>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[#8293A5]">
                  <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                    <Calendar className="h-3 w-3 text-[#19B6A4]" />
                    Source: {item.sourceDocument} · {item.sourceDate}
                  </span>
                  {linked && (
                    <button
                      type="button"
                      onClick={() => onSelectRecord(linked.id)}
                      className="text-xs font-semibold text-[#102A43] hover:text-[#19B6A4] cursor-pointer"
                    >
                      Open Source Report
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );

  return (
    <div className="max-w-5xl space-y-5">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-[22px] font-semibold text-[#102A43]">
            AI Clinical Summary Dossier
          </h2>
          <p className="text-sm text-[#8293A5] mt-1">
            Consolidated longitudinal overview with source dates for every clinical finding.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={generating}
            onClick={handleGenerateSummary}
            className="inline-flex items-center gap-2 rounded-lg bg-[#102A43] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#1A365D] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
          >
            {generating ? (
              <Loader2 className="h-4 w-4 animate-spin text-[#19B6A4]" />
            ) : (
              <Sparkles className="h-4 w-4 text-[#19B6A4]" />
            )}
            <span>Generate Summary</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-[#102A43] hover:border-[#19B6A4] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="h-4 w-4 text-[#19B6A4]" />
            <span>Download PDF</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-700">
          {error}
        </div>
      )}

      {/* Document-Style Clinical Sheet */}
      <article className="spatial-glass-elevated rounded-3xl overflow-hidden">
        {/* Document Masthead */}
        <div className="spatial-glass-navy px-6 sm:px-8 py-6 text-white">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-[#19B6A4]">
                MediVault AI · Structured Clinical Synthesis
              </p>
              <h3 className="mt-1 font-display text-[22px] font-semibold">{patient.name}</h3>
              <p className="mt-1 text-xs text-slate-300 tabular-nums">
                {patient.age} yrs · {patient.gender} · Blood Group {patient.bloodGroup} ·{' '}
                {patient.height} / {patient.weight}
              </p>
            </div>
            <div className="text-left sm:text-right text-xs text-slate-300 space-y-1 font-mono tabular-nums">
              <div>Generated: {summary.generatedAt}</div>
              <div>Mode: {summary.generatedBy}</div>
              <div>Records Cited: {records.length}</div>
            </div>
          </div>
        </div>

        {/* 1. Patient Profile Bar */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-b border-slate-200 bg-[#F7FAFC] px-6 sm:px-8 py-4 text-xs">
          <div>
            <span className="text-[#8293A5] block">Documented Allergies</span>
            <span className="font-semibold text-[#102A43]">
              {patient.allergies.join(', ') || 'None reported'}
            </span>
          </div>
          <div>
            <span className="text-[#8293A5] block">Chronic Conditions</span>
            <span className="font-semibold text-[#102A43]">
              {patient.chronicConditions.join(', ') || 'None'}
            </span>
          </div>
          <div>
            <span className="text-[#8293A5] block">Primary / Reviewing Physician</span>
            <span className="font-semibold text-[#102A43]">
              {isDoctorView ? doctorName : patient.primaryPhysician}
            </span>
          </div>
        </div>

        {/* Body Sections */}
        <div className="px-6 sm:px-8 py-2">
          {renderSection('01.', 'Documented Medical History', summary.documentedMedicalHistory)}
          {renderSection('02.', 'Previous Investigations', summary.previousInvestigations)}
          {renderSection(
            '03.',
            'Historical Abnormal Findings',
            summary.historicalAbnormalFindings,
            true
          )}
          {renderSection('04.', 'Medication History', summary.medicationHistory)}
          {renderSection('05.', 'Changes in Available Test Results', summary.changesInResults)}

          {/* 06. Important Observations */}
          <section className="py-6 border-b border-slate-200">
            <h3 className="font-display text-[15px] font-semibold text-[#102A43] flex items-center gap-2 mb-3.5">
              <span className="font-mono text-xs text-[#19B6A4]">06.</span>
              <span>Important Observations</span>
            </h3>
            <ul className="space-y-2">
              {summary.importantObservations.map((obs, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 text-sm text-[#243B53] leading-relaxed"
                >
                  <FileCheck2 className="h-4 w-4 text-[#19B6A4] shrink-0 mt-0.5" />
                  <span>{obs}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* 07. Records Requiring Doctor Review */}
          <section className="py-6 border-b border-slate-200">
            <h3 className="font-display text-[15px] font-semibold text-[#102A43] flex items-center gap-2 mb-3.5">
              <span className="font-mono text-xs text-[#19B6A4]">07.</span>
              <span>Records Requiring Doctor Review</span>
            </h3>
            {summary.recordsRequiringReview.length === 0 ? (
              <p className="text-xs text-[#149A8A] font-medium">
                All uploaded records have been reviewed by an authorized clinician.
              </p>
            ) : (
              <ul className="space-y-2.5">
                {summary.recordsRequiringReview.map((item, idx) => (
                  <li
                    key={idx}
                    className="rounded-xl border border-amber-200 bg-amber-50/50 p-3.5 text-sm flex items-start justify-between gap-4"
                  >
                    <div className="flex items-start gap-2.5">
                      <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-[#102A43] font-medium">{item.statement}</p>
                        <p className="text-xs font-mono text-[#8293A5] mt-1 tabular-nums">
                          {item.sourceDocument} · {item.sourceDate}
                        </p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* 08. Attached Physician Notes */}
          {allDoctorNotes.length > 0 && (
            <section className="py-6 border-b border-slate-200">
              <h3 className="font-display text-[15px] font-semibold text-[#102A43] flex items-center gap-2 mb-3.5">
                <Stethoscope className="h-4 w-4 text-[#19B6A4]" />
                <span>Physician Clinical Notes</span>
              </h3>
              <div className="space-y-2.5">
                {allDoctorNotes.map((cn) => (
                  <div
                    key={cn.id}
                    className="rounded-xl border border-slate-200 bg-[#F7FAFC] p-3.5 text-xs space-y-1"
                  >
                    <div className="flex justify-between font-semibold text-[#102A43]">
                      <span>
                        {cn.doctorName} · {cn.specialty}
                      </span>
                      <span className="font-mono text-[#8293A5] tabular-nums">{cn.date}</span>
                    </div>
                    <p className="text-sm text-[#243B53]">{cn.note}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Clinical Disclaimer */}
          <div className="py-5 flex items-start gap-2.5 text-xs text-[#8293A5]">
            <ShieldAlert className="h-4 w-4 text-[#102A43] shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              This clinical dossier aggregates patient-uploaded records for physician decision
              support. Automated synthesis does not constitute an independent medical diagnosis.
            </p>
          </div>
        </div>
      </article>
    </div>
  );
};

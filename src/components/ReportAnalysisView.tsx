import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  FileText,
  Info,
  Loader2,
  ShieldAlert,
  Sparkles,
  Stethoscope,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { DoctorReviewStatus, MedicalRecord } from '../types/medical';

interface ReportAnalysisViewProps {
  record: MedicalRecord;
  isDoctorView?: boolean;
  doctorName?: string;
  doctorSpecialty?: string;
  onBack: () => void;
  onUpdateRecord: (updated: MedicalRecord) => void;
  onNotify: (title: string, description: string, variant?: 'success' | 'info' | 'error') => void;
}

export const ReportAnalysisView: React.FC<ReportAnalysisViewProps> = ({
  record,
  isDoctorView = false,
  doctorName = 'Dr. Elena Vance, MD',
  doctorSpecialty = 'Internal Medicine',
  onBack,
  onUpdateRecord,
  onNotify,
}) => {
  const [zoom, setZoom] = useState(1);
  const [runningAi, setRunningAi] = useState(false);
  const [aiError, setAiError] = useState('');
  const [noteInput, setNoteInput] = useState('');

  const abnormalValues = record.extractedValues.filter((v) => v.status !== 'normal');

  const handleRunAiAnalysis = async () => {
    setRunningAi(true);
    setAiError('');
    try {
      const response = await fetch('/api/analyze-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: record.title,
          documentType: record.documentType,
          category: record.category,
          testDate: record.testDate,
          hospitalOrLab: record.hospitalOrLab,
          rawDocumentText:
            record.rawDocumentText ||
            `${record.title} (${record.documentType}) performed on ${record.testDate} at ${record.hospitalOrLab}.`,
          fileBase64: record.previewImageUrl?.startsWith('data:')
            ? record.previewImageUrl
            : undefined,
          mimeType: record.previewImageUrl?.startsWith('data:image/png')
            ? 'image/png'
            : record.previewImageUrl?.startsWith('data:image/jpeg')
              ? 'image/jpeg'
              : undefined,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'AI analysis failed.');
      }

      onUpdateRecord({
        ...record,
        analysisStatus: 'Analyzed',
        analysisSource: 'Gemini AI',
        keyFindingsSummary:
          data.analysis?.keyFindingsSummary || record.keyFindingsSummary,
        extractedValues: Array.isArray(data.analysis?.extractedValues)
          ? data.analysis.extractedValues.map((item: Record<string, unknown>, idx: number) => ({
              id: `ai-${Date.now()}-${idx}`,
              parameter: String(item.parameter ?? 'Parameter'),
              value: String(item.value ?? ''),
              numericValue: typeof item.numericValue === 'number' ? item.numericValue : undefined,
              unit: String(item.unit ?? ''),
              referenceRange: String(item.referenceRange ?? 'N/A'),
              status:
                item.status === 'high' ||
                item.status === 'low' ||
                item.status === 'borderline'
                  ? item.status
                  : 'normal',
            }))
          : record.extractedValues,
        importantObservations: Array.isArray(data.analysis?.importantObservations)
          ? data.analysis.importantObservations
          : record.importantObservations,
        simpleExplanation: data.analysis?.simpleExplanation || record.simpleExplanation,
      });

      onNotify('Gemini AI Analysis Updated', `${record.title} analyzed.`, 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not run AI analysis.';
      setAiError(msg);
      onNotify('Analysis Error', msg, 'error');
    } finally {
      setRunningAi(false);
    }
  };

  const handleStatusChange = (status: DoctorReviewStatus) => {
    onUpdateRecord({
      ...record,
      doctorReviewStatus: status,
      reviewedBy: doctorName,
      reviewedDate: new Date().toISOString().split('T')[0],
    });
    onNotify('Review Status Updated', `Marked as "${status}" by ${doctorName}.`, 'success');
  };

  const handleAddClinicalNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteInput.trim()) return;
    const newNote = {
      id: `cn-${Date.now()}`,
      doctorName,
      specialty: doctorSpecialty,
      date: new Date().toISOString().split('T')[0],
      note: noteInput.trim(),
    };
    onUpdateRecord({
      ...record,
      doctorReviewStatus: 'Reviewed',
      reviewedBy: doctorName,
      reviewedDate: newNote.date,
      clinicalNotes: [newNote, ...record.clinicalNotes],
    });
    setNoteInput('');
    onNotify('Clinical Note Saved', 'Signed physician note attached to report.', 'success');
  };

  const renderStatusLabel = (status: string) => {
    if (status === 'normal') {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-medium text-[#149A8A]">
          <CheckCircle2 className="h-3.5 w-3.5" />
          Normal
        </span>
      );
    }
    if (status === 'borderline') {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-700">
          <AlertTriangle className="h-3.5 w-3.5" />
          Borderline
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-red-700">
        <AlertTriangle className="h-3.5 w-3.5" />
        {status === 'high' ? 'Elevated (High)' : 'Below Range (Low)'}
      </span>
    );
  };

  return (
    <div className="space-y-5">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#102A43] hover:text-[#19B6A4] transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Records</span>
        </button>

        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="text-[#8293A5]">
            Doctor Review:{' '}
            <strong className="text-[#102A43]">{record.doctorReviewStatus}</strong>
            {record.reviewedBy ? ` · ${record.reviewedBy}` : ''}
          </span>
          {isDoctorView && (
            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
              {(['Reviewed', 'Follow-up Recommended'] as DoctorReviewStatus[]).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => handleStatusChange(st)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    record.doctorReviewStatus === st
                      ? 'bg-[#102A43] text-white'
                      : 'text-[#243B53] hover:bg-white'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Main Split Pane */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT PANE: Original Uploaded Document Preview */}
        <div className="lg:col-span-5 spatial-glass-elevated rounded-3xl overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-200/60 px-5 py-3.5 bg-white/50">
            <div className="min-w-0">
              <p className="text-[13px] font-semibold text-[#102A43] truncate">{record.fileName}</p>
              <p className="text-[12px] text-[#8293A5] tabular-nums">
                Original {record.fileFormat} · {record.fileSize} · Uploaded {record.uploadDate}
              </p>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.8, Number((z - 0.15).toFixed(2))))}
                aria-label="Zoom out document"
                className="rounded-md p-1.5 text-[#243B53] hover:bg-slate-200/70"
              >
                <ZoomOut className="h-4 w-4" />
              </button>
              <span className="font-mono text-[12px] text-[#8293A5] w-11 text-center tabular-nums">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(1.6, Number((z + 0.15).toFixed(2))))}
                aria-label="Zoom in document"
                className="rounded-md p-1.5 text-[#243B53] hover:bg-slate-200/70"
              >
                <ZoomIn className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="p-5 bg-slate-100/70 max-h-[680px] overflow-auto">
            {record.previewImageUrl ? (
              <div
                className="rounded-xl overflow-hidden bg-slate-950 border border-slate-800 shadow-inner transition-transform origin-top"
                style={{ transform: `scale(${zoom})` }}
              >
                <img
                  src={record.previewImageUrl}
                  alt={`${record.title} original imaging`}
                  className="w-full h-auto object-contain"
                  referrerPolicy="no-referrer"
                />
                {record.rawDocumentText && (
                  <div className="border-t border-slate-800 bg-slate-900 p-4 text-xs font-mono text-slate-300 whitespace-pre-wrap leading-relaxed">
                    {record.rawDocumentText}
                  </div>
                )}
              </div>
            ) : (
              /* Structured Clinical Document Facsimile Sheet */
              <div
                className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition-transform origin-top"
                style={{ transform: `scale(${zoom})` }}
              >
                <div className="flex items-start justify-between border-b border-slate-200 pb-4 mb-4">
                  <div>
                    <p className="font-display text-sm font-bold text-[#102A43]">
                      {record.hospitalOrLab}
                    </p>
                    <p className="text-xs text-[#8293A5] mt-0.5">
                      {record.documentType} · {record.category}
                    </p>
                  </div>
                  <div className="text-right font-mono text-xs text-[#243B53] tabular-nums">
                    <div>Date: {record.testDate}</div>
                    <div className="text-[11px] text-[#8293A5]">{record.fileFormat}</div>
                  </div>
                </div>

                <pre className="whitespace-pre-wrap font-mono text-xs text-[#243B53] leading-relaxed">
                  {record.rawDocumentText ||
                    `Document Title: ${record.title}\nFacility: ${record.hospitalOrLab}\nDate: ${record.testDate}\n\n[Original ${record.fileFormat} document archived in MediVault]`}
                </pre>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT PANE: Extracted Facts vs AI Informational Analysis */}
        <div className="lg:col-span-7 space-y-5">
          {/* Header Card */}
          <div className="spatial-glass-elevated rounded-3xl p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#8293A5] mb-1.5">
                  <span className="font-semibold text-[#19B6A4]">{record.documentType}</span>
                  <span aria-hidden="true">·</span>
                  <span>{record.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{record.testDate}</span>
                </div>
                <h2 className="font-display text-[22px] font-semibold text-[#102A43]">{record.title}</h2>
                <p className="text-sm text-[#8293A5] mt-1">{record.hospitalOrLab}</p>
              </div>

              <div className="text-right">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#102A43]">
                  {record.analysisStatus === 'Analyzed' ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 text-[#19B6A4]" />
                      <span>{record.analysisSource || 'Analyzed'}</span>
                    </>
                  ) : (
                    <>
                      <Clock className="h-4 w-4 text-amber-600" />
                      <span>Pending AI Analysis</span>
                    </>
                  )}
                </div>
                <div className="mt-2">
                  <button
                    type="button"
                    disabled={runningAi}
                    onClick={handleRunAiAnalysis}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-[#F7FAFC] px-3 py-1.5 text-xs font-semibold text-[#102A43] hover:border-[#19B6A4] transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {runningAi ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-[#19B6A4]" />
                    ) : (
                      <Sparkles className="h-3.5 w-3.5 text-[#19B6A4]" />
                    )}
                    <span>
                      {record.analysisStatus === 'Analyzed'
                        ? 'Re-run Gemini Extraction'
                        : 'Run Gemini AI Analysis'}
                    </span>
                  </button>
                </div>
              </div>
            </div>

            {aiError && (
              <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                {aiError}
              </div>
            )}
          </div>

          {/* Honest Pending State when AI hasn't analyzed yet */}
          {record.analysisStatus !== 'Analyzed' ? (
            <div className="spatial-glass rounded-3xl p-8 text-center">
              <FileText className="mx-auto h-9 w-9 text-[#8293A5]" />
              <h3 className="mt-3 font-display text-lg font-bold text-[#102A43]">
                AI Analysis Not Yet Performed
              </h3>
              <p className="mt-1.5 text-sm text-[#8293A5] max-w-md mx-auto">
                This document is securely stored in your vault, but automated extraction has not
                been run yet. MediVault never fabricates findings for unanalyzed files.
              </p>
              <button
                type="button"
                disabled={runningAi}
                onClick={handleRunAiAnalysis}
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#102A43] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1A365D] transition-colors cursor-pointer"
              >
                {runningAi ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4 text-[#19B6A4]" />
                )}
                <span>Analyze Report with Gemini AI</span>
              </button>
            </div>
          ) : (
            <>
              {/* Section A: Extracted Factual Report Values */}
              <div className="spatial-glass rounded-3xl overflow-hidden">
                <div className="border-b border-slate-200/60 px-6 py-4 flex items-center justify-between">
                  <div>
                    <h3 className="font-display text-[16px] font-semibold text-[#102A43]">
                      Extracted Report Facts
                    </h3>
                    <p className="text-xs text-[#8293A5]">
                      Direct measurements parsed from the original clinical document
                    </p>
                  </div>
                  <span className="text-xs font-mono text-[#8293A5] tabular-nums">
                    {record.extractedValues.length} parameters
                  </span>
                </div>

                {record.extractedValues.length === 0 ? (
                  <div className="p-6 text-sm text-[#8293A5]">
                    No discrete numeric table values were present in this document.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-100 bg-[#F7FAFC] text-[12px] font-semibold text-[#8293A5]">
                          <th className="py-2.5 px-6">Parameter</th>
                          <th className="py-2.5 px-4 text-right">Observed Value</th>
                          <th className="py-2.5 px-4">Reference Range</th>
                          <th className="py-2.5 px-6 text-right">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-sm">
                        {record.extractedValues.map((item) => (
                          <tr
                            key={item.id}
                            className={`transition-colors hover:bg-[#F7FAFC] ${
                              item.status !== 'normal' ? 'bg-amber-50/35' : ''
                            }`}
                          >
                            <td className="py-3 px-6 font-medium text-[#102A43]">
                              {item.parameter}
                            </td>
                            <td className="py-3 px-4 text-right font-mono font-semibold text-[#102A43] tabular-nums">
                              {item.value}{' '}
                              <span className="text-xs font-normal text-[#8293A5]">
                                {item.unit}
                              </span>
                            </td>
                            <td className="py-3 px-4 font-mono text-xs text-[#8293A5] tabular-nums">
                              {item.referenceRange} {item.unit !== 'Observation' ? item.unit : ''}
                            </td>
                            <td className="py-3 px-6 text-right">
                              {renderStatusLabel(item.status)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Section B: Values Outside Reference Ranges */}
              {abnormalValues.length > 0 && (
                <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-5">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#102A43]">
                    <AlertTriangle className="h-4 w-4 text-amber-600" />
                    <span>Values Outside Reference Ranges ({abnormalValues.length})</span>
                  </div>
                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {abnormalValues.map((val) => (
                      <div
                        key={val.id}
                        className="rounded-xl border border-amber-200/80 bg-white p-3.5 flex items-center justify-between"
                      >
                        <div>
                          <p className="text-[13px] font-semibold text-[#102A43]">{val.parameter}</p>
                          <p className="text-[12px] text-[#8293A5] font-mono tabular-nums">
                            Ref: {val.referenceRange} {val.unit}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-mono text-sm font-semibold text-amber-800 tabular-nums">
                            {val.value} {val.unit}
                          </p>
                          <p className="text-[12px] font-medium text-amber-700 capitalize">
                            {val.status}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Section C: AI-Generated Informational Explanation */}
              <div className="spatial-glass rounded-3xl p-6 space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <div className="rounded-lg bg-[#DFF7F4] p-2 text-[#102A43]">
                      <Sparkles className="h-4 w-4 text-[#19B6A4]" />
                    </div>
                    <div>
                      <h3 className="font-display text-[16px] font-semibold text-[#102A43]">
                        AI-Generated Plain-Language Explanation
                      </h3>
                      <p className="text-xs text-[#8293A5]">
                        Informational synthesis — clearly separated from lab measurements above
                      </p>
                    </div>
                  </div>
                </div>

                <p className="text-sm text-[#243B53] leading-relaxed">{record.simpleExplanation}</p>

                {record.importantObservations.length > 0 && (
                  <div className="pt-3 border-t border-slate-100">
                    <h4 className="text-xs font-semibold text-[#102A43] mb-2">
                      Key Informational Observations
                    </h4>
                    <ul className="space-y-2">
                      {record.importantObservations.map((obs, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2.5 text-sm text-[#243B53] leading-relaxed"
                        >
                          <Info className="h-4 w-4 text-[#19B6A4] shrink-0 mt-0.5" />
                          <span>{obs}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="rounded-xl bg-[#F7FAFC] border border-slate-200/80 p-3.5 flex items-start gap-2.5 text-xs text-[#8293A5]">
                  <ShieldAlert className="h-4 w-4 text-[#102A43] shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-[#102A43]">Not a Medical Diagnosis:</strong> AI
                    explanations translate clinical terminology for educational clarity and do not
                    constitute medical advice. Always review findings with your physician.
                  </span>
                </div>
              </div>
            </>
          )}

          {/* Section D: Physician Clinical Notes (Editable in Doctor Portal, Read-only in Patient Portal) */}
          <div className="spatial-glass rounded-3xl p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Stethoscope className="h-4 w-4 text-[#19B6A4]" />
              <h3 className="font-display text-[16px] font-semibold text-[#102A43]">
                Physician Clinical Notes
              </h3>
            </div>

            {record.clinicalNotes.length === 0 ? (
              <p className="text-xs text-[#8293A5]">
                No physician clinical notes added to this report yet.
              </p>
            ) : (
              <div className="space-y-3">
                {record.clinicalNotes.map((cn) => (
                  <div
                    key={cn.id}
                    className="rounded-xl border border-slate-200 bg-[#F7FAFC] p-4 space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#102A43]">
                        {cn.doctorName} · {cn.specialty}
                      </span>
                      <span className="font-mono text-[#8293A5] tabular-nums">{cn.date}</span>
                    </div>
                    <p className="text-sm text-[#243B53] leading-relaxed">{cn.note}</p>
                  </div>
                ))}
              </div>
            )}

            {isDoctorView && (
              <form onSubmit={handleAddClinicalNote} className="pt-2 space-y-2.5">
                <label className="block text-xs font-semibold text-[#102A43]">
                  Add Signed Clinical Note
                </label>
                <textarea
                  rows={3}
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder="Enter clinical assessment, follow-up plan, or patient guidance..."
                  className="w-full rounded-lg border border-slate-200 p-3 text-sm text-[#102A43] focus:border-[#19B6A4] focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-[#102A43] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1A365D] transition-colors cursor-pointer"
                >
                  Save Clinical Note &amp; Mark Reviewed
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

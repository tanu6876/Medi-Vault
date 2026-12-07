import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FileImage,
  FileText,
  Loader2,
  Sparkles,
  UploadCloud,
  X,
} from 'lucide-react';
import { DocumentType, MedicalCategory, MedicalRecord } from '../types/medical';

interface UploadInterfaceProps {
  patientId: string;
  onAddRecord: (record: MedicalRecord) => void;
  onOpenRecord: (recordId: string) => void;
  onNotify: (title: string, description: string, variant?: 'success' | 'info' | 'error') => void;
}

const DOC_TYPES: DocumentType[] = [
  'Blood Test',
  'X-Ray',
  'MRI',
  'CT Scan',
  'ECG',
  'Prescription',
  'Discharge Summary',
];

const CATEGORIES: MedicalCategory[] = [
  'Cardiology',
  'Hematology',
  'Endocrinology',
  'Radiology',
  'Pulmonology',
  'Neurology',
  'General Medicine',
  'Surgery',
];

const SAMPLE_PRESETS = [
  {
    label: 'Load Sample Blood Report Text',
    title: 'Comprehensive Metabolic & Thyroid Check',
    documentType: 'Blood Test' as DocumentType,
    category: 'Endocrinology' as MedicalCategory,
    hospitalOrLab: 'Quest Clinical Diagnostics',
    testDate: '2026-12-02',
    text: `QUEST CLINICAL DIAGNOSTICS — ENDOCRINE & METABOLIC REPORT
Date: 2026-12-02
TSH: 2.35 mIU/L (Reference: 0.40 - 4.50)
Free T4: 1.24 ng/dL (Reference: 0.80 - 1.80)
Fasting Glucose: 91 mg/dL (Reference: 70 - 99)
Potassium: 4.3 mmol/L (Reference: 3.5 - 5.1)
ALT (SGPT): 28 U/L (Reference: 7 - 56)
Ferritin: 26 ng/mL (Reference: 30 - 400) [LOW]`,
  },
];

export const UploadInterface: React.FC<UploadInterfaceProps> = ({
  patientId,
  onAddRecord,
  onOpenRecord,
  onNotify,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const [selectedFile, setSelectedFile] = useState<{
    name: string;
    size: string;
    format: 'PDF' | 'JPG' | 'JPEG' | 'PNG';
    mimeType: string;
    dataUrl: string;
  } | null>(null);

  const [title, setTitle] = useState('');
  const [documentType, setDocumentType] = useState<DocumentType>('Blood Test');
  const [category, setCategory] = useState<MedicalCategory>('Cardiology');
  const [testDate, setTestDate] = useState(new Date().toISOString().split('T')[0]);
  const [hospitalOrLab, setHospitalOrLab] = useState('');
  const [rawText, setRawText] = useState('');

  const [uploadProgress, setUploadProgress] = useState(0);
  const [processingState, setProcessingState] = useState<
    'idle' | 'uploading' | 'analyzing' | 'error'
  >('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const handleFilePicked = (file: File) => {
    const ext = file.name.split('.').pop()?.toUpperCase() ?? '';
    const validFormats = ['PDF', 'JPG', 'JPEG', 'PNG'];
    if (!validFormats.includes(ext)) {
      setErrorMessage('Unsupported file type. Please upload PDF, JPG, JPEG, or PNG.');
      return;
    }

    setErrorMessage('');
    const sizeLabel =
      file.size > 1024 * 1024
        ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
        : `${Math.max(1, Math.round(file.size / 1024))} KB`;

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      setSelectedFile({
        name: file.name,
        size: sizeLabel,
        format: ext as 'PDF' | 'JPG' | 'JPEG' | 'PNG',
        mimeType: file.type || (ext === 'PDF' ? 'application/pdf' : 'image/jpeg'),
        dataUrl,
      });
      if (!title.trim()) {
        const cleanName = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ');
        setTitle(cleanName);
      }
      // Auto-infer document type if keyword appears in filename
      const lower = file.name.toLowerCase();
      if (lower.includes('xray') || lower.includes('x-ray') || lower.includes('chest')) {
        setDocumentType('X-Ray');
        setCategory('Radiology');
      } else if (lower.includes('mri')) {
        setDocumentType('MRI');
        setCategory('Neurology');
      } else if (lower.includes('ecg') || lower.includes('ekg')) {
        setDocumentType('ECG');
        setCategory('Cardiology');
      } else if (lower.includes('rx') || lower.includes('prescrip')) {
        setDocumentType('Prescription');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFilePicked(file);
  };

  const simulateProgress = async () => {
    setUploadProgress(18);
    await new Promise((r) => setTimeout(r, 140));
    setUploadProgress(56);
    await new Promise((r) => setTimeout(r, 140));
    setUploadProgress(100);
  };

  const handleSubmit = async (runAiAnalysis: boolean) => {
    setErrorMessage('');
    if (!selectedFile && !rawText.trim()) {
      setErrorMessage('Please attach a medical file (PDF/Image) or paste report text.');
      return;
    }
    if (!title.trim()) {
      setErrorMessage('Please enter a descriptive report title.');
      return;
    }

    setProcessingState('uploading');
    await simulateProgress();

    const newId = `rec-${Date.now()}`;
    const today = new Date().toISOString().split('T')[0];

    const baseRecord: MedicalRecord = {
      id: newId,
      patientId,
      title: title.trim(),
      documentType,
      category,
      testDate,
      uploadDate: today,
      hospitalOrLab: hospitalOrLab.trim() || 'Uploaded Patient Document',
      fileName: selectedFile?.name ?? `${title.trim().replace(/\s+/g, '_')}.txt`,
      fileFormat: selectedFile?.format ?? 'PDF',
      fileSize: selectedFile?.size ?? `${Math.max(2, Math.ceil(rawText.length / 512))} KB`,
      previewImageUrl:
        selectedFile && selectedFile.format !== 'PDF' ? selectedFile.dataUrl : undefined,
      rawDocumentText: rawText.trim() || undefined,
      analysisStatus: 'Pending Analysis',
      analysisSource: 'Unanalyzed',
      doctorReviewStatus: 'Pending Review',
      extractedValues: [],
      importantObservations: [],
      simpleExplanation: '',
      keyFindingsSummary: 'Document stored in vault. AI analysis has not been run yet.',
      clinicalNotes: [],
    };

    if (!runAiAnalysis) {
      onAddRecord(baseRecord);
      onNotify(
        'Document stored in MediVault',
        `${baseRecord.title} saved without running AI analysis.`,
        'info'
      );
      setProcessingState('idle');
      setUploadProgress(0);
      onOpenRecord(newId);
      return;
    }

    // Run live Gemini AI extraction on /api/analyze-report
    setProcessingState('analyzing');
    try {
      const response = await fetch('/api/analyze-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: baseRecord.title,
          documentType: baseRecord.documentType,
          category: baseRecord.category,
          testDate: baseRecord.testDate,
          hospitalOrLab: baseRecord.hospitalOrLab,
          rawDocumentText: baseRecord.rawDocumentText,
          fileBase64: selectedFile?.dataUrl,
          mimeType: selectedFile?.mimeType,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'AI analysis failed.');
      }

      const analyzedRecord: MedicalRecord = {
        ...baseRecord,
        analysisStatus: 'Analyzed',
        analysisSource: 'Gemini AI',
        keyFindingsSummary:
          data.analysis?.keyFindingsSummary || 'Structured extraction completed.',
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
          : [],
        importantObservations: Array.isArray(data.analysis?.importantObservations)
          ? data.analysis.importantObservations
          : [],
        simpleExplanation:
          data.analysis?.simpleExplanation ||
          'Review these extracted findings with your licensed physician.',
      };

      onAddRecord(analyzedRecord);
      onNotify(
        'AI Analysis Complete',
        `${analyzedRecord.title} analyzed and added to your timeline.`,
        'success'
      );
      setProcessingState('idle');
      setUploadProgress(0);
      onOpenRecord(newId);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to complete AI analysis.';
      // Still allow user to save raw document honestly as Pending Analysis or see error
      setProcessingState('error');
      setErrorMessage(msg);
      onNotify('AI Analysis Unavailable', msg, 'error');
    }
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h2 className="font-display text-[22px] font-semibold text-[#102A43]">
          Upload Medical Reports &amp; Scans
        </h2>
        <p className="text-sm text-[#8293A5] mt-1">
          Drag and drop PDFs, lab reports, X-rays, MRI/CT scans, ECGs, prescriptions, or discharge
          summaries.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Dropzone & Preview */}
        <div className="lg:col-span-6 space-y-4">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click();
            }}
            className={`rounded-3xl border-2 border-dashed p-8 text-center transition-all cursor-pointer ${
              isDragging
                ? 'border-[#19B6A4] bg-[#DFF7F4]/60 backdrop-blur-xl shadow-lg'
                : 'spatial-glass hover:border-[#19B6A4]/70'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFilePicked(file);
              }}
            />
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#DFF7F4] text-[#102A43]">
              <UploadCloud className="h-6 w-6" />
            </div>
            <p className="mt-4 font-display text-base font-semibold text-[#102A43]">
              Drop medical document here, or browse files
            </p>
            <p className="mt-1.5 text-xs text-[#8293A5]">
              Supported: PDF, JPG, JPEG, PNG · X-Ray, MRI, CT Scan, Blood Report, ECG, Prescription
            </p>
          </div>

          {/* File Preview Box */}
          {selectedFile && (
            <div className="spatial-glass rounded-2xl p-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="rounded-lg bg-[#F7FAFC] p-2.5 text-[#102A43] border border-slate-200 shrink-0">
                    {selectedFile.format === 'PDF' ? (
                      <FileText className="h-5 w-5 text-[#19B6A4]" />
                    ) : (
                      <FileImage className="h-5 w-5 text-[#19B6A4]" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#102A43] truncate">
                      {selectedFile.name}
                    </p>
                    <p className="text-xs text-[#8293A5] tabular-nums">
                      {selectedFile.format} · {selectedFile.size}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedFile(null)}
                  aria-label="Remove selected file"
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {selectedFile.format !== 'PDF' && (
                <div className="mt-3 overflow-hidden rounded-lg border border-slate-200 bg-slate-950">
                  <img
                    src={selectedFile.dataUrl}
                    alt="Uploaded medical scan preview"
                    className="max-h-56 w-full object-contain mx-auto"
                    referrerPolicy="no-referrer"
                  />
                </div>
              )}
            </div>
          )}

          {/* Optional Text / Paste Report Box */}
          <div className="spatial-glass rounded-2xl p-4">
            <div className="flex items-center justify-between gap-2 mb-2">
              <label className="text-xs font-semibold text-[#102A43]">
                Report Text / Lab Notes (Optional if file attached)
              </label>
              <button
                type="button"
                onClick={() => {
                  const preset = SAMPLE_PRESETS[0];
                  setTitle(preset.title);
                  setDocumentType(preset.documentType);
                  setCategory(preset.category);
                  setHospitalOrLab(preset.hospitalOrLab);
                  setTestDate(preset.testDate);
                  setRawText(preset.text);
                }}
                className="text-[11px] font-semibold text-[#149A8A] hover:underline cursor-pointer"
              >
                {SAMPLE_PRESETS[0].label}
              </button>
            </div>
            <textarea
              rows={5}
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder="Paste lab values, radiology impression, or discharge summary text here for immediate AI extraction..."
              className="w-full rounded-lg border border-slate-200 bg-[#F7FAFC] p-3 text-xs font-mono text-[#243B53] focus:border-[#19B6A4] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {/* Metadata & Processing Controls */}
        <div className="lg:col-span-6 spatial-glass-elevated rounded-3xl p-6 space-y-4">
          <h3 className="font-display text-[16px] font-semibold text-[#102A43]">
            Document Details &amp; Categorization
          </h3>

          <div>
            <label className="block text-xs font-medium text-[#243B53] mb-1">
              Report Title *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Comprehensive Lipid & Thyroid Panel"
              className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-[#102A43] focus:border-[#19B6A4] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-[#243B53] mb-1">
                Document Type
              </label>
              <select
                value={documentType}
                onChange={(e) => setDocumentType(e.target.value as DocumentType)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-[#102A43] focus:border-[#19B6A4] focus:outline-none"
              >
                {DOC_TYPES.map((dt) => (
                  <option key={dt} value={dt}>
                    {dt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#243B53] mb-1">
                Medical Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as MedicalCategory)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-[#102A43] focus:border-[#19B6A4] focus:outline-none"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-[#243B53] mb-1">
                Test / Examination Date
              </label>
              <input
                type="date"
                value={testDate}
                onChange={(e) => setTestDate(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-[#102A43] font-mono tabular-nums focus:border-[#19B6A4] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#243B53] mb-1">
                Hospital or Laboratory
              </label>
              <input
                type="text"
                value={hospitalOrLab}
                onChange={(e) => setHospitalOrLab(e.target.value)}
                placeholder="e.g. Quest Diagnostics"
                className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-[#102A43] focus:border-[#19B6A4] focus:outline-none"
              />
            </div>
          </div>

          {/* Progress / Processing Status */}
          {processingState !== 'idle' && (
            <div className="rounded-xl border border-slate-200 bg-[#F7FAFC] p-4 space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-[#102A43]">
                <span className="flex items-center gap-2">
                  {processingState === 'error' ? (
                    <AlertCircle className="h-4 w-4 text-red-600" />
                  ) : processingState === 'analyzing' ? (
                    <Loader2 className="h-4 w-4 animate-spin text-[#19B6A4]" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4 text-[#19B6A4]" />
                  )}
                  {processingState === 'uploading' && 'Encrypting & storing document...'}
                  {processingState === 'analyzing' && 'Running Gemini AI clinical extraction...'}
                  {processingState === 'error' && 'AI analysis could not complete'}
                </span>
                <span className="font-mono tabular-nums">{uploadProgress}%</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className={`h-full transition-all duration-200 ${
                    processingState === 'error' ? 'bg-red-500' : 'bg-[#19B6A4]'
                  }`}
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}

          {errorMessage && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700 flex items-start gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          <div className="pt-2 flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              disabled={processingState === 'uploading' || processingState === 'analyzing'}
              onClick={() => handleSubmit(true)}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-[#102A43] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1A365D] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Sparkles className="h-4 w-4 text-[#19B6A4]" />
              <span>Upload &amp; Analyze with AI</span>
            </button>
            <button
              type="button"
              disabled={processingState === 'uploading' || processingState === 'analyzing'}
              onClick={() => handleSubmit(false)}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#102A43] hover:border-[#19B6A4] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Save Only (Pending Analysis)</span>
            </button>
          </div>

          <p className="text-[12px] text-[#8293A5] leading-relaxed">
            AI extraction translates report text into structured values and plain-language notes
            for informational review only. It never serves as a medical diagnosis.
          </p>
        </div>
      </div>
    </div>
  );
};

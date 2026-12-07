export type UserRole = 'patient' | 'doctor';

export type DocumentType =
  | 'Blood Test'
  | 'X-Ray'
  | 'MRI'
  | 'CT Scan'
  | 'ECG'
  | 'Prescription'
  | 'Discharge Summary';

export type MedicalCategory =
  | 'Cardiology'
  | 'Hematology'
  | 'Endocrinology'
  | 'Radiology'
  | 'Pulmonology'
  | 'Neurology'
  | 'General Medicine'
  | 'Surgery';

export type ParameterStatus = 'normal' | 'high' | 'low' | 'borderline';

export type AnalysisStatus = 'Analyzed' | 'Pending Analysis' | 'Analyzing' | 'Error';

export type DoctorReviewStatus = 'Reviewed' | 'Pending Review' | 'Follow-up Recommended';

export interface LabParameter {
  id: string;
  parameter: string;
  value: string;
  numericValue?: number;
  unit: string;
  referenceRange: string;
  minNormal?: number;
  maxNormal?: number;
  status: ParameterStatus;
}

export interface ClinicalNote {
  id: string;
  doctorName: string;
  specialty: string;
  date: string;
  note: string;
}

export interface MedicalRecord {
  id: string;
  patientId: string;
  title: string;
  documentType: DocumentType;
  category: MedicalCategory;
  testDate: string; // YYYY-MM-DD
  uploadDate: string; // YYYY-MM-DD
  hospitalOrLab: string;
  fileName: string;
  fileFormat: 'PDF' | 'JPG' | 'JPEG' | 'PNG';
  fileSize: string;
  previewImageUrl?: string;
  rawDocumentText?: string;
  analysisStatus: AnalysisStatus;
  analysisSource?: 'Sample Baseline' | 'Gemini AI' | 'Unanalyzed';
  doctorReviewStatus: DoctorReviewStatus;
  reviewedBy?: string;
  reviewedDate?: string;
  extractedValues: LabParameter[];
  importantObservations: string[];
  simpleExplanation: string;
  keyFindingsSummary: string;
  clinicalNotes: ClinicalNote[];
  isArchived?: boolean;
}

export interface PrescriptionItem {
  id: string;
  patientId: string;
  medicationName: string;
  dosage: string;
  frequency: string;
  prescribedBy: string;
  specialty: string;
  startDate: string;
  duration: string;
  status: 'Active' | 'Completed';
  instructions: string;
  linkedRecordId?: string;
}

export interface AppointmentItem {
  id: string;
  patientId: string;
  doctorName: string;
  specialty: string;
  facility: string;
  date: string;
  time: string;
  visitType: 'In-Person' | 'Telehealth';
  reason: string;
}

export interface DoctorAuthorization {
  id: string;
  patientId: string;
  doctorId: string;
  doctorName: string;
  specialty: string;
  hospital: string;
  avatarUrl?: string;
  accessGranted: boolean;
  accessScope: 'Full Medical History' | 'Lab & Diagnostic Reports' | 'Imaging Only';
  grantedDate?: string;
  expiresDate?: string;
  accessRequested?: boolean;
  shareCode: string;
}

export interface PatientProfile {
  id: string;
  name: string;
  email: string;
  age: number;
  gender: string;
  bloodGroup: string;
  height: string;
  weight: string;
  allergies: string[];
  chronicConditions: string[];
  emergencyContact: string;
  avatarUrl?: string;
  primaryPhysician: string;
}

export interface DoctorProfile {
  id: string;
  name: string;
  email: string;
  specialty: string;
  hospital: string;
  licenseNumber: string;
  avatarUrl?: string;
  nextAvailable?: string;
}

export interface ClinicalSummarySectionItem {
  statement: string;
  sourceDate: string;
  sourceDocument: string;
}

export interface ClinicalSummaryData {
  patientId: string;
  generatedAt: string;
  generatedBy: 'Baseline Clinical Synthesis' | 'Gemini AI';
  documentedMedicalHistory: ClinicalSummarySectionItem[];
  previousInvestigations: ClinicalSummarySectionItem[];
  historicalAbnormalFindings: ClinicalSummarySectionItem[];
  medicationHistory: ClinicalSummarySectionItem[];
  changesInResults: ClinicalSummarySectionItem[];
  importantObservations: string[];
  recordsRequiringReview: ClinicalSummarySectionItem[];
}

export interface AssistantMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  citedReports?: string[];
}

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'info' | 'error';
}

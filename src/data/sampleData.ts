import {
  AppointmentItem,
  ClinicalSummaryData,
  DoctorAuthorization,
  DoctorProfile,
  MedicalRecord,
  PatientProfile,
  PrescriptionItem,
} from '../types/medical';

export const SAMPLE_PATIENTS: PatientProfile[] = [
  {
    id: 'pat-1',
    name: 'Aarav Mehta',
    email: 'aarav.mehta@medivault.health',
    age: 34,
    gender: 'Male',
    bloodGroup: 'O+',
    height: '178 cm',
    weight: '76.4 kg',
    allergies: ['Penicillin (Rash)', 'Dust Mites'],
    chronicConditions: ['Mild Dyslipidemia (Monitored)', 'Seasonal Allergic Rhinitis'],
    emergencyContact: 'Priya Mehta · +1 (415) 890-3214',
    avatarUrl: '/src/assets/images/patient_avatar_aarav_1796568926413.jpg',
    primaryPhysician: 'Dr. Elena Vance, MD',
  },
  {
    id: 'pat-2',
    name: 'Maya Lin',
    email: 'maya.lin@medivault.health',
    age: 47,
    gender: 'Female',
    bloodGroup: 'A-',
    height: '165 cm',
    weight: '63.0 kg',
    allergies: ['Sulfa Drugs'],
    chronicConditions: ['Subclinical Hypothyroidism', 'Prediabetes Monitoring'],
    emergencyContact: 'David Lin · +1 (415) 742-9810',
    primaryPhysician: 'Dr. Elena Vance, MD',
  },
];

export const SAMPLE_DOCTORS: DoctorProfile[] = [
  {
    id: 'doc-1',
    name: 'Dr. Elena Vance, MD',
    email: 'elena.vance@mountsinai.org',
    specialty: 'Internal Medicine & Preventive Cardiology',
    hospital: 'Mount Sinai Heart & Clinical Diagnostics',
    licenseNumber: 'NY-MD-482910',
    avatarUrl: '/src/assets/images/doctor_avatar_elena_1796568926653.jpg',
    nextAvailable: 'Dec 18 · 10:00 AM',
  },
  {
    id: 'doc-2',
    name: 'Dr. Marcus Sterling, MD',
    email: 'm.sterling@pacificradiology.org',
    specialty: 'Diagnostic Radiology',
    hospital: 'Pacific Medical Imaging Center',
    licenseNumber: 'CA-MD-319044',
    nextAvailable: 'Dec 19 · 02:30 PM',
  },
  {
    id: 'doc-3',
    name: 'Dr. Priya Nair, MD',
    email: 'priya.nair@bayareaendocrine.org',
    specialty: 'Endocrinology & Metabolic Care',
    hospital: 'Bay Area Endocrine Institute',
    licenseNumber: 'CA-MD-550182',
    nextAvailable: 'Dec 21 · 11:15 AM',
  },
  {
    id: 'doc-4',
    name: 'Dr. Julian Brooks, MD',
    email: 'j.brooks@stanfordclinical.org',
    specialty: 'Pulmonology & Respiratory Medicine',
    hospital: 'Stanford Clinical Partners',
    licenseNumber: 'CA-MD-618309',
    nextAvailable: 'Dec 22 · 04:00 PM',
  },
];

export const SAMPLE_AUTHORIZATIONS: DoctorAuthorization[] = [
  {
    id: 'auth-1',
    patientId: 'pat-1',
    doctorId: 'doc-1',
    doctorName: 'Dr. Elena Vance, MD',
    specialty: 'Internal Medicine & Preventive Cardiology',
    hospital: 'Mount Sinai Heart & Clinical Diagnostics',
    avatarUrl: '/src/assets/images/doctor_avatar_elena_1796568926653.jpg',
    accessGranted: true,
    accessScope: 'Full Medical History',
    grantedDate: '2026-09-12',
    expiresDate: '2027-09-12',
    shareCode: 'MV-8492-EV',
  },
  {
    id: 'auth-2',
    patientId: 'pat-1',
    doctorId: 'doc-2',
    doctorName: 'Dr. Marcus Sterling, MD',
    specialty: 'Diagnostic Radiology',
    hospital: 'Pacific Medical Imaging Center',
    accessGranted: false,
    accessScope: 'Imaging Only',
    accessRequested: false,
    shareCode: 'MV-3019-MS',
  },
  {
    id: 'auth-3',
    patientId: 'pat-2',
    doctorId: 'doc-1',
    doctorName: 'Dr. Elena Vance, MD',
    specialty: 'Internal Medicine & Preventive Cardiology',
    hospital: 'Mount Sinai Heart & Clinical Diagnostics',
    avatarUrl: '/src/assets/images/doctor_avatar_elena_1796568926653.jpg',
    accessGranted: false,
    accessScope: 'Lab & Diagnostic Reports',
    accessRequested: true,
    shareCode: 'MV-7710-ML',
  },
];

export const SAMPLE_RECORDS: MedicalRecord[] = [
  {
    id: 'rec-2026-lipid',
    patientId: 'pat-1',
    title: 'Comprehensive Lipid & Metabolic Panel',
    documentType: 'Blood Test',
    category: 'Cardiology',
    testDate: '2026-11-18',
    uploadDate: '2026-11-19',
    hospitalOrLab: 'Quest Clinical Diagnostics',
    fileName: 'Quest_Lipid_Metabolic_Nov2026.pdf',
    fileFormat: 'PDF',
    fileSize: '1.4 MB',
    analysisStatus: 'Analyzed',
    analysisSource: 'Sample Baseline',
    doctorReviewStatus: 'Reviewed',
    reviewedBy: 'Dr. Elena Vance, MD',
    reviewedDate: '2026-11-20',
    keyFindingsSummary: 'LDL Cholesterol improved to 118 mg/dL (down from 142 mg/dL); Vitamin D normalized at 34 ng/mL.',
    rawDocumentText: `QUEST CLINICAL DIAGNOSTICS — LABORATORY REPORT
Patient: Aarav Mehta (34M) | Specimen Collected: 2026-11-18 | Fasting: 11 hours
Total Cholesterol: 194 mg/dL (Ref: <200)
LDL Cholesterol (Calculated): 118 mg/dL (Optimal <100; Borderline 100-129)
HDL Cholesterol: 54 mg/dL (Ref: >=40)
Triglycerides: 110 mg/dL (Ref: <150)
Fasting Glucose: 92 mg/dL (Ref: 70-99)
HbA1c: 5.4% (Ref: <5.7%)
25-Hydroxy Vitamin D: 34 ng/mL (Ref: 30-100)`,
    extractedValues: [
      { id: 'v1', parameter: 'Total Cholesterol', value: '194', numericValue: 194, unit: 'mg/dL', referenceRange: '< 200', minNormal: 120, maxNormal: 200, status: 'normal' },
      { id: 'v2', parameter: 'LDL Cholesterol', value: '118', numericValue: 118, unit: 'mg/dL', referenceRange: '< 100', minNormal: 0, maxNormal: 100, status: 'borderline' },
      { id: 'v3', parameter: 'HDL Cholesterol', value: '54', numericValue: 54, unit: 'mg/dL', referenceRange: '>= 40', minNormal: 40, maxNormal: 90, status: 'normal' },
      { id: 'v4', parameter: 'Triglycerides', value: '110', numericValue: 110, unit: 'mg/dL', referenceRange: '< 150', minNormal: 30, maxNormal: 150, status: 'normal' },
      { id: 'v5', parameter: 'Fasting Glucose', value: '92', numericValue: 92, unit: 'mg/dL', referenceRange: '70 - 99', minNormal: 70, maxNormal: 99, status: 'normal' },
      { id: 'v6', parameter: 'HbA1c', value: '5.4', numericValue: 5.4, unit: '%', referenceRange: '4.0 - 5.6', minNormal: 4.0, maxNormal: 5.6, status: 'normal' },
      { id: 'v7', parameter: 'Vitamin D (25-OH)', value: '34', numericValue: 34, unit: 'ng/mL', referenceRange: '30 - 100', minNormal: 30, maxNormal: 100, status: 'normal' },
    ],
    importantObservations: [
      'LDL Cholesterol (118 mg/dL) remains mildly above the <100 mg/dL optimal target, though substantially improved compared to 142 mg/dL in February 2026.',
      'Total Cholesterol, HDL, Triglycerides, Fasting Glucose, and HbA1c all fall within standard adult reference intervals.',
      'Vitamin D levels have entered the sufficient range (34 ng/mL) following prior supplementation.',
    ],
    simpleExplanation:
      'Your November 2026 metabolic and cholesterol panel shows clear positive momentum. Your overall cholesterol, blood sugar (HbA1c and fasting glucose), and Vitamin D are all within standard ranges. Your LDL ("bad") cholesterol is slightly above the ideal <100 target at 118 mg/dL, but it has dropped meaningfully from earlier this year. Continue reviewing these lipid trends with Dr. Vance.',
    clinicalNotes: [
      {
        id: 'cn-1',
        doctorName: 'Dr. Elena Vance, MD',
        specialty: 'Internal Medicine & Preventive Cardiology',
        date: '2026-11-20',
        note: 'Encouraging 16.9% reduction in LDL-C over 9 months with lifestyle optimization and low-dose rosuvastatin. Continue current regimen and repeat fasting lipids in 6 months.',
      },
    ],
  },
  {
    id: 'rec-2026-cxr',
    patientId: 'pat-1',
    title: 'Chest Radiograph (PA & Lateral View)',
    documentType: 'X-Ray',
    category: 'Radiology',
    testDate: '2026-10-04',
    uploadDate: '2026-10-05',
    hospitalOrLab: 'Pacific Medical Imaging Center',
    fileName: 'Chest_XRay_PA_Oct2026.jpg',
    fileFormat: 'JPG',
    fileSize: '3.8 MB',
    previewImageUrl: '/src/assets/images/sample_chest_xray_1796568924878.jpg',
    analysisStatus: 'Analyzed',
    analysisSource: 'Sample Baseline',
    doctorReviewStatus: 'Reviewed',
    reviewedBy: 'Dr. Elena Vance, MD',
    reviewedDate: '2026-10-06',
    keyFindingsSummary: 'Clear bilateral lung fields, normal cardiomediastinal silhouette, no acute cardiopulmonary findings.',
    rawDocumentText: `PACIFIC MEDICAL IMAGING CENTER — RADIOLOGY REPORT
Examination: Chest X-Ray, 2 Views (PA and Lateral) | Date: 2026-10-04
Clinical Indication: Persistent post-viral cough evaluation.
Findings: Lungs are well-expanded and clear without focal consolidation, pleural effusion, or pneumothorax. Cardiomediastinal silhouette is normal in size and contour. Visualized osseous structures are intact.
Impression: Normal chest radiograph. No acute cardiopulmonary abnormality.`,
    extractedValues: [
      { id: 'x1', parameter: 'Lung Parenchyma', value: 'Clear bilaterally', unit: 'Observation', referenceRange: 'Clear / No infiltrate', status: 'normal' },
      { id: 'x2', parameter: 'Cardiothoracic Ratio', value: '0.45', numericValue: 0.45, unit: 'Ratio', referenceRange: '< 0.50', minNormal: 0.35, maxNormal: 0.5, status: 'normal' },
      { id: 'x3', parameter: 'Pleural Spaces', value: 'No effusion', unit: 'Observation', referenceRange: 'Clear angles', status: 'normal' },
      { id: 'x4', parameter: 'Osseous Structures', value: 'Intact', unit: 'Observation', referenceRange: 'No acute fracture', status: 'normal' },
    ],
    importantObservations: [
      'No focal consolidation, pulmonary edema, or pleural effusion identified in the radiologist report.',
      'Heart size and mediastinal contours appear within normal anatomical bounds (cardiothoracic ratio 0.45).',
    ],
    simpleExplanation:
      'This chest X-ray was ordered to check on a lingering cough after a viral cold. According to the imaging report, both lungs look clear with no fluid, pneumonia, or structural concerns, and the heart shadow is a normal size.',
    clinicalNotes: [
      {
        id: 'cn-2',
        doctorName: 'Dr. Elena Vance, MD',
        specialty: 'Internal Medicine',
        date: '2026-10-06',
        note: 'Normal PA chest radiograph. Post-viral airway hyperreactivity resolved without parenchymal involvement.',
      },
    ],
  },
  {
    id: 'rec-2026-ecg',
    patientId: 'pat-1',
    title: '12-Lead Resting Electrocardiogram (ECG)',
    documentType: 'ECG',
    category: 'Cardiology',
    testDate: '2026-08-22',
    uploadDate: '2026-08-22',
    hospitalOrLab: 'Mount Sinai Heart & Clinical Diagnostics',
    fileName: 'Resting_12Lead_ECG_Aug2026.pdf',
    fileFormat: 'PDF',
    fileSize: '890 KB',
    analysisStatus: 'Analyzed',
    analysisSource: 'Sample Baseline',
    doctorReviewStatus: 'Reviewed',
    reviewedBy: 'Dr. Elena Vance, MD',
    reviewedDate: '2026-08-23',
    keyFindingsSummary: 'Normal sinus rhythm at 66 bpm; normal PR, QRS, and QTc intervals; no ST-T abnormalities.',
    rawDocumentText: `MOUNT SINAI HEART DIAGNOSTICS — 12-LEAD ECG
Date: 2026-08-22 | Ventricular Rate: 66 BPM
PR Interval: 158 ms (Ref: 120-200 ms)
QRS Duration: 88 ms (Ref: 70-100 ms)
QT / QTc Bazett: 392 / 411 ms (Ref QTc: <450 ms)
Axis: Normal (+48 deg)
Interpretation: Normal sinus rhythm. No acute ischemic ST-segment or T-wave changes.`,
    extractedValues: [
      { id: 'e1', parameter: 'Resting Heart Rate', value: '66', numericValue: 66, unit: 'bpm', referenceRange: '60 - 100', minNormal: 60, maxNormal: 100, status: 'normal' },
      { id: 'e2', parameter: 'PR Interval', value: '158', numericValue: 158, unit: 'ms', referenceRange: '120 - 200', minNormal: 120, maxNormal: 200, status: 'normal' },
      { id: 'e3', parameter: 'QRS Duration', value: '88', numericValue: 88, unit: 'ms', referenceRange: '70 - 100', minNormal: 70, maxNormal: 100, status: 'normal' },
      { id: 'e4', parameter: 'QTc Interval', value: '411', numericValue: 411, unit: 'ms', referenceRange: '< 450', minNormal: 340, maxNormal: 450, status: 'normal' },
    ],
    importantObservations: [
      'Regular sinus rhythm recorded at 66 beats per minute during rest.',
      'All electrical conduction intervals (PR, QRS, QTc) fall well within standard physiologic limits.',
    ],
    simpleExplanation:
      'Your resting heart tracing (ECG) shows a steady, healthy heartbeat of 66 beats per minute. The electrical timing signals across the upper and lower chambers of your heart are completely normal.',
    clinicalNotes: [],
  },
  {
    id: 'rec-2026-cbc-feb',
    patientId: 'pat-1',
    title: 'Complete Blood Count & Lipid Baseline',
    documentType: 'Blood Test',
    category: 'Hematology',
    testDate: '2026-02-14',
    uploadDate: '2026-02-15',
    hospitalOrLab: 'LabCorp Metropolitan',
    fileName: 'LabCorp_CBC_Lipids_Feb2026.pdf',
    fileFormat: 'PDF',
    fileSize: '1.1 MB',
    analysisStatus: 'Analyzed',
    analysisSource: 'Sample Baseline',
    doctorReviewStatus: 'Reviewed',
    reviewedBy: 'Dr. Elena Vance, MD',
    reviewedDate: '2026-02-17',
    keyFindingsSummary: 'Elevated LDL Cholesterol (142 mg/dL) and Low Vitamin D (22 ng/mL); CBC indices normal.',
    rawDocumentText: `LABCORP METROPOLITAN — HEMATOLOGY & LIPID PANEL
Date: 2026-02-14
Hemoglobin: 14.8 g/dL (Ref: 13.5-17.5)
WBC Count: 6.4 x10^3/uL (Ref: 4.5-11.0)
Platelets: 248 x10^3/uL (Ref: 150-400)
Total Cholesterol: 218 mg/dL (Ref: <200) [HIGH]
LDL Cholesterol: 142 mg/dL (Ref: <100) [HIGH]
HDL Cholesterol: 49 mg/dL (Ref: >=40)
Triglycerides: 136 mg/dL (Ref: <150)
Vitamin D (25-OH): 22 ng/mL (Ref: 30-100) [LOW]`,
    extractedValues: [
      { id: 'f1', parameter: 'Hemoglobin', value: '14.8', numericValue: 14.8, unit: 'g/dL', referenceRange: '13.5 - 17.5', minNormal: 13.5, maxNormal: 17.5, status: 'normal' },
      { id: 'f2', parameter: 'WBC Count', value: '6.4', numericValue: 6.4, unit: 'K/uL', referenceRange: '4.5 - 11.0', minNormal: 4.5, maxNormal: 11.0, status: 'normal' },
      { id: 'f3', parameter: 'Platelets', value: '248', numericValue: 248, unit: 'K/uL', referenceRange: '150 - 400', minNormal: 150, maxNormal: 400, status: 'normal' },
      { id: 'f4', parameter: 'Total Cholesterol', value: '218', numericValue: 218, unit: 'mg/dL', referenceRange: '< 200', minNormal: 120, maxNormal: 200, status: 'high' },
      { id: 'f5', parameter: 'LDL Cholesterol', value: '142', numericValue: 142, unit: 'mg/dL', referenceRange: '< 100', minNormal: 0, maxNormal: 100, status: 'high' },
      { id: 'f6', parameter: 'HDL Cholesterol', value: '49', numericValue: 49, unit: 'mg/dL', referenceRange: '>= 40', minNormal: 40, maxNormal: 90, status: 'normal' },
      { id: 'f7', parameter: 'Vitamin D (25-OH)', value: '22', numericValue: 22, unit: 'ng/mL', referenceRange: '30 - 100', minNormal: 30, maxNormal: 100, status: 'low' },
    ],
    importantObservations: [
      'Total Cholesterol (218 mg/dL) and LDL Cholesterol (142 mg/dL) exceeded standard reference limits.',
      '25-Hydroxy Vitamin D measured below sufficiency at 22 ng/mL.',
      'Red blood cell, white blood cell, and platelet counts were entirely normal.',
    ],
    simpleExplanation:
      'In February 2026, your blood cell counts were healthy, but your cholesterol (particularly LDL at 142 mg/dL) was elevated and your Vitamin D was low at 22 ng/mL. This prompted your preventive lipid management and Vitamin D supplementation plan.',
    clinicalNotes: [
      {
        id: 'cn-3',
        doctorName: 'Dr. Elena Vance, MD',
        specialty: 'Internal Medicine',
        date: '2026-02-17',
        note: 'Initiated Cholecalciferol 2000 IU daily and Rosuvastatin 5 mg nightly alongside Mediterranean dietary counseling.',
      },
    ],
  },
  {
    id: 'rec-2025-mri',
    patientId: 'pat-1',
    title: 'Brain MRI (Non-Contrast T1/T2 Protocol)',
    documentType: 'MRI',
    category: 'Neurology',
    testDate: '2025-07-11',
    uploadDate: '2025-07-12',
    hospitalOrLab: 'Pacific Medical Imaging Center',
    fileName: 'Brain_MRI_Axial_Jul2025.jpg',
    fileFormat: 'JPG',
    fileSize: '5.2 MB',
    previewImageUrl: '/src/assets/images/sample_brain_mri_1796568925237.jpg',
    analysisStatus: 'Analyzed',
    analysisSource: 'Sample Baseline',
    doctorReviewStatus: 'Reviewed',
    reviewedBy: 'Dr. Marcus Sterling, MD',
    reviewedDate: '2025-07-12',
    keyFindingsSummary: 'Normal brain parenchyma, symmetric ventricles, no acute intracranial mass or ischemia.',
    rawDocumentText: `PACIFIC MEDICAL IMAGING CENTER — NEURORADIOLOGY REPORT
Study: MRI Brain without IV contrast | Date: 2025-07-11
Indication: Episodic tension-type headaches evaluation.
Findings: Normal gray-white matter differentiation. Ventricular system and sulci are symmetric and normal in caliber for age. No restricted diffusion, acute hemorrhage, or space-occupying lesion.
Impression: Unremarkable MRI of the brain.`,
    extractedValues: [
      { id: 'm1', parameter: 'Brain Parenchyma', value: 'Normal signal', unit: 'Observation', referenceRange: 'No focal lesion', status: 'normal' },
      { id: 'm2', parameter: 'Ventricular Symmetry', value: 'Symmetric', unit: 'Observation', referenceRange: 'Symmetric, normal caliber', status: 'normal' },
      { id: 'm3', parameter: 'Midline Shift', value: 'None (0 mm)', unit: 'mm', referenceRange: '0 mm', status: 'normal' },
    ],
    importantObservations: [
      'No structural lesions, hemorrhage, or acute ischemic changes observed.',
      'Ventricular caliber and cortical sulci are age-appropriate and symmetric.',
    ],
    simpleExplanation:
      'Your July 2025 brain MRI performed to evaluate headaches showed completely normal brain tissue and fluid spaces, ruling out structural causes.',
    clinicalNotes: [],
  },
  {
    id: 'rec-2025-lipid',
    patientId: 'pat-1',
    title: 'Annual Preventive Blood Panel',
    documentType: 'Blood Test',
    category: 'Endocrinology',
    testDate: '2025-01-24',
    uploadDate: '2025-01-25',
    hospitalOrLab: 'Quest Clinical Diagnostics',
    fileName: 'Quest_Annual_Panel_Jan2025.pdf',
    fileFormat: 'PDF',
    fileSize: '1.0 MB',
    analysisStatus: 'Analyzed',
    analysisSource: 'Sample Baseline',
    doctorReviewStatus: 'Reviewed',
    reviewedBy: 'Dr. Elena Vance, MD',
    reviewedDate: '2025-01-27',
    keyFindingsSummary: 'Baseline LDL 131 mg/dL, HbA1c 5.5%, Hemoglobin 14.5 g/dL, Vitamin D 25 ng/mL.',
    rawDocumentText: `QUEST CLINICAL DIAGNOSTICS — ANNUAL PREVENTIVE PANEL
Date: 2025-01-24
Total Cholesterol: 209 mg/dL (Ref: <200) [HIGH]
LDL Cholesterol: 131 mg/dL (Ref: <100) [HIGH]
HDL Cholesterol: 47 mg/dL (Ref: >=40)
Triglycerides: 155 mg/dL (Ref: <150) [BORDERLINE]
Fasting Glucose: 96 mg/dL (Ref: 70-99)
HbA1c: 5.5% (Ref: <5.7%)
Hemoglobin: 14.5 g/dL (Ref: 13.5-17.5)
Vitamin D (25-OH): 25 ng/mL (Ref: 30-100) [LOW]`,
    extractedValues: [
      { id: 'a1', parameter: 'Total Cholesterol', value: '209', numericValue: 209, unit: 'mg/dL', referenceRange: '< 200', minNormal: 120, maxNormal: 200, status: 'high' },
      { id: 'a2', parameter: 'LDL Cholesterol', value: '131', numericValue: 131, unit: 'mg/dL', referenceRange: '< 100', minNormal: 0, maxNormal: 100, status: 'high' },
      { id: 'a3', parameter: 'HDL Cholesterol', value: '47', numericValue: 47, unit: 'mg/dL', referenceRange: '>= 40', minNormal: 40, maxNormal: 90, status: 'normal' },
      { id: 'a4', parameter: 'Triglycerides', value: '155', numericValue: 155, unit: 'mg/dL', referenceRange: '< 150', minNormal: 30, maxNormal: 150, status: 'borderline' },
      { id: 'a5', parameter: 'Fasting Glucose', value: '96', numericValue: 96, unit: 'mg/dL', referenceRange: '70 - 99', minNormal: 70, maxNormal: 99, status: 'normal' },
      { id: 'a6', parameter: 'HbA1c', value: '5.5', numericValue: 5.5, unit: '%', referenceRange: '4.0 - 5.6', minNormal: 4.0, maxNormal: 5.6, status: 'normal' },
      { id: 'a7', parameter: 'Hemoglobin', value: '14.5', numericValue: 14.5, unit: 'g/dL', referenceRange: '13.5 - 17.5', minNormal: 13.5, maxNormal: 17.5, status: 'normal' },
      { id: 'a8', parameter: 'Vitamin D (25-OH)', value: '25', numericValue: 25, unit: 'ng/mL', referenceRange: '30 - 100', minNormal: 30, maxNormal: 100, status: 'low' },
    ],
    importantObservations: [
      'Mildly elevated Total Cholesterol (209 mg/dL), LDL (131 mg/dL), and borderline Triglycerides (155 mg/dL).',
      'Vitamin D insufficiency recorded at 25 ng/mL.',
    ],
    simpleExplanation:
      'Your January 2025 checkup established your baseline cholesterol and blood sugar readings. Blood sugar was healthy, while cholesterol and Vitamin D were mildly out of range.',
    clinicalNotes: [],
  },
  {
    id: 'rec-2024-rx',
    patientId: 'pat-1',
    title: 'Preventive Cardiology Consultation & Rx',
    documentType: 'Prescription',
    category: 'Cardiology',
    testDate: '2026-02-18',
    uploadDate: '2026-02-18',
    hospitalOrLab: 'Mount Sinai Heart & Clinical Diagnostics',
    fileName: 'Vance_Cardiology_Rx_Feb2026.pdf',
    fileFormat: 'PDF',
    fileSize: '420 KB',
    analysisStatus: 'Analyzed',
    analysisSource: 'Sample Baseline',
    doctorReviewStatus: 'Reviewed',
    reviewedBy: 'Dr. Elena Vance, MD',
    reviewedDate: '2026-02-18',
    keyFindingsSummary: 'Prescribed Rosuvastatin 5 mg nightly and Cholecalciferol 2000 IU daily; follow-up lipid panel in 6–9 months.',
    rawDocumentText: `MOUNT SINAI HEART & CLINICAL DIAGNOSTICS — PRESCRIPTION
Patient: Aarav Mehta | Date: 2026-02-18
1. Rosuvastatin Calcium 5 mg — Take 1 tablet orally once daily at bedtime.
2. Cholecalciferol (Vitamin D3) 2000 IU — Take 1 softgel daily with a meal.
Allergy Check: Penicillin allergy documented.`,
    extractedValues: [
      { id: 'r1', parameter: 'Rosuvastatin', value: '5 mg', unit: 'Once nightly', referenceRange: 'Lipid management', status: 'normal' },
      { id: 'r2', parameter: 'Vitamin D3', value: '2000 IU', unit: 'Once daily', referenceRange: 'Supplementation', status: 'normal' },
    ],
    importantObservations: [
      'Low-intensity statin therapy initiated for LDL lowering alongside Vitamin D3 repletion.',
    ],
    simpleExplanation:
      'This prescription from Dr. Vance outlines a low-dose cholesterol medication taken at bedtime and a daily Vitamin D3 supplement.',
    clinicalNotes: [],
  },
  {
    id: 'rec-2023-discharge',
    patientId: 'pat-1',
    title: 'Laparoscopic Appendectomy Discharge Summary',
    documentType: 'Discharge Summary',
    category: 'Surgery',
    testDate: '2023-09-08',
    uploadDate: '2023-09-10',
    hospitalOrLab: 'Stanford Health Care',
    fileName: 'Stanford_Discharge_Summary_Sep2023.pdf',
    fileFormat: 'PDF',
    fileSize: '2.1 MB',
    analysisStatus: 'Analyzed',
    analysisSource: 'Sample Baseline',
    doctorReviewStatus: 'Pending Review',
    keyFindingsSummary: 'Uncomplicated laparoscopic appendectomy; discharged on Day 1 in stable condition with clear post-op recovery.',
    rawDocumentText: `STANFORD HEALTH CARE — SURGICAL DISCHARGE SUMMARY
Admission: 2023-09-07 | Discharge: 2023-09-08
Procedure: Laparoscopic Appendectomy (Uncomplicated acute appendicitis)
Course: Procedure tolerated well without intraoperative complications. Afebrile, tolerating regular diet at discharge.
Discharge Meds: Acetaminophen 500 mg PRN, Ibuprofen 400 mg PRN with food.`,
    extractedValues: [
      { id: 's1', parameter: 'Hospital Stay', value: '1 Day', unit: 'Inpatient', referenceRange: 'Uncomplicated', status: 'normal' },
      { id: 's2', parameter: 'Discharge Temp', value: '36.8', numericValue: 36.8, unit: '°C', referenceRange: '36.1 - 37.2', status: 'normal' },
    ],
    importantObservations: [
      'Uncomplicated surgical recovery following laparoscopic appendectomy in September 2023.',
      'Documented Penicillin allergy noted in surgical chart (non-beta-lactam prophylaxis used).',
    ],
    simpleExplanation:
      'This discharge summary documents your straightforward appendix removal surgery in September 2023. You recovered smoothly and were discharged the next day.',
    clinicalNotes: [],
  },
  // Patient 2 records (shown in Doctor Portal once Maya Lin authorizes)
  {
    id: 'rec-maya-thyroid',
    patientId: 'pat-2',
    title: 'Thyroid & Metabolic Monitoring Panel',
    documentType: 'Blood Test',
    category: 'Endocrinology',
    testDate: '2026-10-14',
    uploadDate: '2026-10-15',
    hospitalOrLab: 'Quest Clinical Diagnostics',
    fileName: 'MayaLin_Thyroid_HbA1c_Oct2026.pdf',
    fileFormat: 'PDF',
    fileSize: '980 KB',
    analysisStatus: 'Analyzed',
    analysisSource: 'Sample Baseline',
    doctorReviewStatus: 'Pending Review',
    keyFindingsSummary: 'TSH mildly elevated at 5.1 mIU/L; HbA1c stable at 5.9%.',
    rawDocumentText: `QUEST CLINICAL DIAGNOSTICS
Patient: Maya Lin (47F) | Date: 2026-10-14
TSH: 5.1 mIU/L (Ref: 0.4-4.5) [HIGH]
Free T4: 1.1 ng/dL (Ref: 0.8-1.8)
HbA1c: 5.9% (Ref: <5.7% normal; 5.7-6.4% prediabetes) [BORDERLINE]`,
    extractedValues: [
      { id: 'mt1', parameter: 'TSH', value: '5.1', numericValue: 5.1, unit: 'mIU/L', referenceRange: '0.4 - 4.5', status: 'high' },
      { id: 'mt2', parameter: 'Free T4', value: '1.1', numericValue: 1.1, unit: 'ng/dL', referenceRange: '0.8 - 1.8', status: 'normal' },
      { id: 'mt3', parameter: 'HbA1c', value: '5.9', numericValue: 5.9, unit: '%', referenceRange: '< 5.7', status: 'borderline' },
    ],
    importantObservations: [
      'TSH remains slightly above reference range with normal Free T4, consistent with subclinical hypothyroidism.',
      'HbA1c at 5.9% remains in the prediabetes monitoring range.',
    ],
    simpleExplanation:
      'Your thyroid-stimulating hormone (TSH) is slightly elevated while Free T4 is normal, and your 3-month blood sugar average (HbA1c) sits at 5.9%.',
    clinicalNotes: [],
  },
];

export const SAMPLE_PRESCRIPTIONS: PrescriptionItem[] = [
  {
    id: 'rx-1',
    patientId: 'pat-1',
    medicationName: 'Rosuvastatin Calcium',
    dosage: '5 mg',
    frequency: 'Once daily at bedtime',
    prescribedBy: 'Dr. Elena Vance, MD',
    specialty: 'Preventive Cardiology',
    startDate: '2026-02-18',
    duration: 'Ongoing · 6-month review',
    status: 'Active',
    instructions: 'Take at night; avoid grapefruit excess; notify clinic if muscle soreness occurs.',
    linkedRecordId: 'rec-2024-rx',
  },
  {
    id: 'rx-2',
    patientId: 'pat-1',
    medicationName: 'Cholecalciferol (Vitamin D3)',
    dosage: '2000 IU',
    frequency: 'Once daily with meal',
    prescribedBy: 'Dr. Elena Vance, MD',
    specialty: 'Internal Medicine',
    startDate: '2026-02-18',
    duration: 'Maintenance',
    status: 'Active',
    instructions: 'Take with largest meal of the day for optimal absorption.',
    linkedRecordId: 'rec-2024-rx',
  },
  {
    id: 'rx-3',
    patientId: 'pat-1',
    medicationName: 'Fluticasone Propionate Nasal Spray',
    dosage: '50 mcg / spray',
    frequency: '1 spray per nostril daily (PRN)',
    prescribedBy: 'Dr. Elena Vance, MD',
    specialty: 'Internal Medicine',
    startDate: '2026-04-02',
    duration: 'Seasonal (Spring/Fall)',
    status: 'Active',
    instructions: 'Use during high-pollen weeks for allergic rhinitis relief.',
  },
  {
    id: 'rx-4',
    patientId: 'pat-1',
    medicationName: 'Acetaminophen',
    dosage: '500 mg',
    frequency: 'Every 6 hours PRN pain',
    prescribedBy: 'Stanford Surgical Team',
    specialty: 'General Surgery',
    startDate: '2023-09-08',
    duration: '7 days post-op',
    status: 'Completed',
    instructions: 'Post-operative pain control following laparoscopic appendectomy.',
    linkedRecordId: 'rec-2023-discharge',
  },
];

export const SAMPLE_APPOINTMENTS: AppointmentItem[] = [
  {
    id: 'apt-1',
    patientId: 'pat-1',
    doctorName: 'Dr. Elena Vance, MD',
    specialty: 'Preventive Cardiology Follow-Up',
    facility: 'Mount Sinai Heart & Clinical Diagnostics',
    date: '2026-12-18',
    time: '09:30 AM',
    visitType: 'In-Person',
    reason: 'Review November Lipid Panel & ongoing statin plan',
  },
  {
    id: 'apt-2',
    patientId: 'pat-1',
    doctorName: 'Dr. Priya Nair, OD',
    specialty: 'Annual Ophthalmic Check',
    facility: 'Bay Area Vision Clinic',
    date: '2027-01-14',
    time: '02:15 PM',
    visitType: 'In-Person',
    reason: 'Routine preventive retinal & vision screening',
  },
];

export const BASELINE_CLINICAL_SUMMARY: ClinicalSummaryData = {
  patientId: 'pat-1',
  generatedAt: '2026-11-20',
  generatedBy: 'Baseline Clinical Synthesis',
  documentedMedicalHistory: [
    {
      statement: 'Mild Dyslipidemia under active pharmacologic & lifestyle management; Penicillin allergy (rash).',
      sourceDate: '2026-02-18',
      sourceDocument: 'Preventive Cardiology Consultation & Rx',
    },
    {
      statement: 'History of uncomplicated laparoscopic appendectomy with full recovery.',
      sourceDate: '2023-09-08',
      sourceDocument: 'Laparoscopic Appendectomy Discharge Summary',
    },
  ],
  previousInvestigations: [
    {
      statement: 'Comprehensive Lipid & Metabolic Panel: Total Chol 194 mg/dL, LDL 118 mg/dL, HbA1c 5.4%, Vitamin D 34 ng/mL.',
      sourceDate: '2026-11-18',
      sourceDocument: 'Comprehensive Lipid & Metabolic Panel',
    },
    {
      statement: 'Chest Radiograph (PA & Lateral): Normal lung fields and cardiothoracic ratio (0.45).',
      sourceDate: '2026-10-04',
      sourceDocument: 'Chest Radiograph (PA & Lateral View)',
    },
    {
      statement: '12-Lead Resting ECG: Normal sinus rhythm at 66 bpm, QTc 411 ms.',
      sourceDate: '2026-08-22',
      sourceDocument: '12-Lead Resting Electrocardiogram (ECG)',
    },
    {
      statement: 'Brain MRI without contrast: Normal parenchyma, symmetric ventricles, no acute intracranial findings.',
      sourceDate: '2025-07-11',
      sourceDocument: 'Brain MRI (Non-Contrast T1/T2 Protocol)',
    },
  ],
  historicalAbnormalFindings: [
    {
      statement: 'Peak LDL Cholesterol 142 mg/dL and Total Cholesterol 218 mg/dL prior to statin initiation.',
      sourceDate: '2026-02-14',
      sourceDocument: 'Complete Blood Count & Lipid Baseline',
    },
    {
      statement: 'Vitamin D insufficiency at 22 ng/mL (Feb 2026) and 25 ng/mL (Jan 2025).',
      sourceDate: '2026-02-14',
      sourceDocument: 'Complete Blood Count & Lipid Baseline',
    },
    {
      statement: 'Borderline hypertriglyceridemia (155 mg/dL) noted on 2025 preventive screen.',
      sourceDate: '2025-01-24',
      sourceDocument: 'Annual Preventive Blood Panel',
    },
  ],
  medicationHistory: [
    {
      statement: 'Active: Rosuvastatin Calcium 5 mg PO once nightly; Cholecalciferol 2000 IU PO daily.',
      sourceDate: '2026-02-18',
      sourceDocument: 'Preventive Cardiology Consultation & Rx',
    },
    {
      statement: 'Completed: Post-operative Acetaminophen 500 mg PRN (Sep 2023).',
      sourceDate: '2023-09-08',
      sourceDocument: 'Laparoscopic Appendectomy Discharge Summary',
    },
  ],
  changesInResults: [
    {
      statement: 'LDL Cholesterol decreased from 131 mg/dL (Jan 2025) → peak 142 mg/dL (Feb 2026) → 118 mg/dL (Nov 2026), representing a 16.9% post-therapy reduction.',
      sourceDate: '2026-11-18',
      sourceDocument: 'Comprehensive Lipid & Metabolic Panel',
    },
    {
      statement: '25-OH Vitamin D increased from 22 ng/mL (Feb 2026) to 34 ng/mL (Nov 2026), restoring sufficiency.',
      sourceDate: '2026-11-18',
      sourceDocument: 'Comprehensive Lipid & Metabolic Panel',
    },
    {
      statement: 'Triglycerides improved from 155 mg/dL (Jan 2025) to 110 mg/dL (Nov 2026).',
      sourceDate: '2026-11-18',
      sourceDocument: 'Comprehensive Lipid & Metabolic Panel',
    },
  ],
  importantObservations: [
    'Glycemic control remains stable across 2025–2026 (HbA1c 5.5% → 5.4%).',
    'Cardiopulmonary and neurological imaging studies (Chest X-Ray Oct 2026, Brain MRI Jul 2025, ECG Aug 2026) are all unremarkable.',
    'Penicillin allergy must remain flagged prior to any future antibiotic prescribing.',
  ],
  recordsRequiringReview: [
    {
      statement: 'Laparoscopic Appendectomy Discharge Summary (2023) imported into vault and awaiting physician sign-off.',
      sourceDate: '2023-09-08',
      sourceDocument: 'Laparoscopic Appendectomy Discharge Summary',
    },
  ],
};

import { useCallback, useState } from 'react';
import { AuthModal } from './components/AuthModal';
import { BookAppointmentModal } from './components/BookAppointmentModal';
import { DoctorPortal } from './components/DoctorPortal';
import { LandingPage } from './components/LandingPage';
import { PatientPortal } from './components/PatientPortal';
import { ToastContainer } from './components/ToastContainer';
import {
  BASELINE_CLINICAL_SUMMARY,
  SAMPLE_APPOINTMENTS,
  SAMPLE_AUTHORIZATIONS,
  SAMPLE_DOCTORS,
  SAMPLE_PATIENTS,
  SAMPLE_PRESCRIPTIONS,
  SAMPLE_RECORDS,
} from './data/sampleData';
import {
  AppointmentItem,
  ClinicalSummaryData,
  DoctorAuthorization,
  DoctorProfile,
  MedicalRecord,
  PatientProfile,
  PrescriptionItem,
  ToastItem,
  UserRole,
} from './types/medical';

export default function App() {
  const [view, setView] = useState<'landing' | 'patient' | 'doctor'>('landing');
  const [authModal, setAuthModal] = useState<{
    open: boolean;
    mode: 'login' | 'register';
    role: UserRole;
  }>({ open: false, mode: 'login', role: 'patient' });

  const [patients, setPatients] = useState<PatientProfile[]>(SAMPLE_PATIENTS);
  const [activePatientId, setActivePatientId] = useState<string>(SAMPLE_PATIENTS[0].id);

  const [doctors, setDoctors] = useState<DoctorProfile[]>(SAMPLE_DOCTORS);
  const [activeDoctorId, setActiveDoctorId] = useState<string>(SAMPLE_DOCTORS[0].id);

  const [records, setRecords] = useState<MedicalRecord[]>(SAMPLE_RECORDS);
  const [prescriptions] = useState<PrescriptionItem[]>(SAMPLE_PRESCRIPTIONS);
  const [appointments, setAppointments] = useState<AppointmentItem[]>(SAMPLE_APPOINTMENTS);
  const [bookingModal, setBookingModal] = useState<{ open: boolean; doctorId?: string }>({
    open: false,
  });
  const [authorizations, setAuthorizations] = useState<DoctorAuthorization[]>(SAMPLE_AUTHORIZATIONS);
  const [clinicalSummaries, setClinicalSummaries] = useState<
    Record<string, ClinicalSummaryData>
  >({
    [SAMPLE_PATIENTS[0].id]: BASELINE_CLINICAL_SUMMARY,
  });

  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const notify = useCallback(
    (title: string, description?: string, variant: ToastItem['variant'] = 'info') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, title, description, variant }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const handleAuthenticate = (payload: {
    mode: 'login' | 'register';
    role: UserRole;
    name: string;
    email: string;
    specialty?: string;
    hospital?: string;
  }) => {
    if (payload.role === 'patient') {
      const existing = patients.find(
        (p) => p.email.toLowerCase() === payload.email.toLowerCase()
      );
      if (existing) {
        setActivePatientId(existing.id);
      } else if (payload.mode === 'register') {
        const newPat: PatientProfile = {
          id: `pat-${Date.now()}`,
          name: payload.name,
          email: payload.email,
          age: 30,
          gender: 'Unspecified',
          bloodGroup: 'O+',
          height: '172 cm',
          weight: '70 kg',
          allergies: [],
          chronicConditions: [],
          emergencyContact: 'Not configured',
          primaryPhysician: 'Dr. Elena Vance, MD',
        };
        setPatients((prev) => [newPat, ...prev]);
        setActivePatientId(newPat.id);
      } else {
        setActivePatientId(patients[0].id);
      }
      setView('patient');
      notify('Signed in to Patient Vault', `Welcome back, ${payload.name}.`, 'success');
    } else {
      const existing = doctors.find(
        (d) => d.email.toLowerCase() === payload.email.toLowerCase()
      );
      if (existing) {
        setActiveDoctorId(existing.id);
      } else if (payload.mode === 'register') {
        const newDoc: DoctorProfile = {
          id: `doc-${Date.now()}`,
          name: payload.name,
          email: payload.email,
          specialty: payload.specialty || 'Internal Medicine',
          hospital: payload.hospital || 'MediVault Clinical Partner',
          licenseNumber: 'MD-PENDING-VERIFY',
        };
        setDoctors((prev) => [newDoc, ...prev]);
        setActiveDoctorId(newDoc.id);
      } else {
        setActiveDoctorId(doctors[0].id);
      }
      setView('doctor');
      notify('Signed in to Physician Portal', `Active clinician: ${payload.name}`, 'success');
    }

    setAuthModal((prev) => ({ ...prev, open: false }));
  };

  const handleQuickDemo = (role: UserRole) => {
    if (role === 'patient') {
      setActivePatientId(patients[0].id);
      setView('patient');
      notify('Patient Vault Opened', `Viewing ${patients[0].name}'s medical vault.`, 'info');
    } else {
      setActiveDoctorId(doctors[0].id);
      setView('doctor');
      notify('Doctor Portal Opened', `Signed in as ${doctors[0].name}.`, 'info');
    }
  };

  const activePatient = patients.find((p) => p.id === activePatientId) ?? patients[0];
  const activeDoctor = doctors.find((d) => d.id === activeDoctorId) ?? doctors[0];

  const handleAddRecord = (record: MedicalRecord) => {
    setRecords((prev) => [record, ...prev]);
  };

  const handleUpdateRecord = (updated: MedicalRecord) => {
    setRecords((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
  };

  const handleUpdateAuthorization = (authId: string, patch: Partial<DoctorAuthorization>) => {
    setAuthorizations((prev) =>
      prev.map((a) => (a.id === authId ? { ...a, ...patch } : a))
    );
  };

  const handleUpdatePatient = (updated: PatientProfile) => {
    setPatients((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
  };

  const handleUpdateDoctor = (updated: DoctorProfile) => {
    setDoctors((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
  };

  const handleUpdateSummary = (patientId: string, summary: ClinicalSummaryData) => {
    setClinicalSummaries((prev) => ({ ...prev, [patientId]: summary }));
  };

  const handleConfirmAppointment = (appointment: AppointmentItem) => {
    setAppointments((prev) => [appointment, ...prev]);
    setBookingModal({ open: false });
    notify(
      'Appointment Confirmed (Demo)',
      `${appointment.doctorName} · ${appointment.date} at ${appointment.time} (${appointment.visitType})`,
      'success'
    );
  };

  return (
    <>
      {view === 'landing' && (
        <LandingPage
          doctors={doctors}
          onOpenAuth={(mode, role = 'patient') => setAuthModal({ open: true, mode, role })}
          onQuickDemo={handleQuickDemo}
          onBookAppointment={(doctorId) => setBookingModal({ open: true, doctorId })}
        />
      )}

      {view === 'patient' && (
        <PatientPortal
          patient={activePatient}
          doctors={doctors}
          records={records.filter((r) => r.patientId === activePatient.id)}
          prescriptions={prescriptions.filter((p) => p.patientId === activePatient.id)}
          appointments={appointments.filter((a) => a.patientId === activePatient.id)}
          authorizations={authorizations.filter((a) => a.patientId === activePatient.id)}
          clinicalSummary={
            clinicalSummaries[activePatient.id] ?? {
              patientId: activePatient.id,
              generatedAt: new Date().toISOString().split('T')[0],
              generatedBy: 'Baseline Clinical Synthesis',
              documentedMedicalHistory: [],
              previousInvestigations: [],
              historicalAbnormalFindings: [],
              medicationHistory: [],
              changesInResults: [],
              importantObservations: [
                'Click "Generate Summary" to synthesize your uploaded medical records.',
              ],
              recordsRequiringReview: [],
            }
          }
          onAddRecord={handleAddRecord}
          onUpdateRecord={handleUpdateRecord}
          onUpdateAuthorization={handleUpdateAuthorization}
          onUpdatePatient={handleUpdatePatient}
          onUpdateSummary={(summary) => handleUpdateSummary(activePatient.id, summary)}
          onOpenBookAppointment={(doctorId) => setBookingModal({ open: true, doctorId })}
          onLogout={() => {
            setView('landing');
            notify('Signed Out', 'Returned to MediVault AI home.', 'info');
          }}
          onSwitchToDoctorDemo={() => handleQuickDemo('doctor')}
          onNotify={notify}
        />
      )}

      {view === 'doctor' && (
        <DoctorPortal
          doctor={activeDoctor}
          patients={patients}
          records={records}
          prescriptions={prescriptions}
          authorizations={authorizations}
          clinicalSummaries={clinicalSummaries}
          onUpdateRecord={handleUpdateRecord}
          onUpdateAuthorization={handleUpdateAuthorization}
          onUpdateSummary={handleUpdateSummary}
          onUpdateDoctor={handleUpdateDoctor}
          onLogout={() => {
            setView('landing');
            notify('Signed Out', 'Returned to MediVault AI home.', 'info');
          }}
          onSwitchToPatientDemo={() => handleQuickDemo('patient')}
          onNotify={notify}
        />
      )}

      {authModal.open && (
        <AuthModal
          initialMode={authModal.mode}
          initialRole={authModal.role}
          onClose={() => setAuthModal((prev) => ({ ...prev, open: false }))}
          onAuthenticate={handleAuthenticate}
        />
      )}

      {bookingModal.open && (
        <BookAppointmentModal
          doctors={doctors}
          initialDoctorId={bookingModal.doctorId}
          patientId={activePatient.id}
          onClose={() => setBookingModal({ open: false })}
          onConfirm={handleConfirmAppointment}
        />
      )}

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </>
  );
}

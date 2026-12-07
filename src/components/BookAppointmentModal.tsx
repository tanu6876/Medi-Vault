import React, { useState } from 'react';
import { Calendar, CheckCircle2, Clock, MapPin, Stethoscope, Video, X } from 'lucide-react';
import { AppointmentItem, DoctorProfile } from '../types/medical';

interface BookAppointmentModalProps {
  doctors: DoctorProfile[];
  initialDoctorId?: string;
  patientId: string;
  onClose: () => void;
  onConfirm: (appointment: AppointmentItem) => void;
}

const TIME_SLOTS = ['09:30 AM', '11:00 AM', '02:00 PM', '03:30 PM', '04:45 PM'];

export const BookAppointmentModal: React.FC<BookAppointmentModalProps> = ({
  doctors,
  initialDoctorId,
  patientId,
  onClose,
  onConfirm,
}) => {
  const [selectedDoctorId, setSelectedDoctorId] = useState(
    initialDoctorId || doctors[0]?.id || 'doc-1'
  );
  const [date, setDate] = useState('2026-12-20');
  const [time, setTime] = useState('11:00 AM');
  const [visitType, setVisitType] = useState<'In-Person' | 'Telehealth'>('In-Person');
  const [reason, setReason] = useState('Review recent lab reports & longitudinal trends');
  const [error, setError] = useState('');

  const selectedDoctor = doctors.find((d) => d.id === selectedDoctorId) ?? doctors[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!date) {
      setError('Please select an appointment date.');
      return;
    }
    if (!reason.trim()) {
      setError('Please enter a brief consultation reason.');
      return;
    }

    const newAppointment: AppointmentItem = {
      id: `apt-${Date.now()}`,
      patientId,
      doctorName: selectedDoctor.name,
      specialty: selectedDoctor.specialty,
      facility: selectedDoctor.hospital,
      date,
      time,
      visitType,
      reason: reason.trim(),
    };

    onConfirm(newAppointment);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#102A43]/35 backdrop-blur-md p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="book-apt-title"
    >
      <div className="spatial-glass-elevated relative w-full max-w-lg rounded-3xl p-6 sm:p-8">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close appointment modal"
          className="absolute right-5 top-5 rounded-xl p-1.5 text-slate-400 hover:bg-white/70 hover:text-slate-700 transition-colors cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-5">
          <div className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#149A8A]">
            <Stethoscope className="h-3.5 w-3.5" />
            <span>Demo Physician Scheduling</span>
          </div>
          <h2 id="book-apt-title" className="mt-1 font-display text-[21px] font-semibold text-[#102A43]">
            Book a Consultation
          </h2>
          <p className="mt-1 text-[13px] text-[#8293A5]">
            Schedule a demo appointment and share your MediVault timeline ahead of the visit.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#243B53] mb-1.5">
              Select Demo Physician
            </label>
            <select
              value={selectedDoctorId}
              onChange={(e) => setSelectedDoctorId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white/85 px-3.5 py-2.5 text-sm text-[#102A43] focus:border-[#19B6A4] focus:outline-none"
            >
              {doctors.map((doc) => (
                <option key={doc.id} value={doc.id}>
                  {doc.name} — {doc.specialty}
                </option>
              ))}
            </select>
            {selectedDoctor && (
              <p className="mt-1.5 flex items-center gap-1.5 text-[12px] text-[#8293A5]">
                <MapPin className="h-3.5 w-3.5 text-[#19B6A4] shrink-0" />
                <span>{selectedDoctor.hospital}</span>
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-[#243B53] mb-1.5">
                Preferred Date
              </label>
              <div className="relative">
                <Calendar className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8293A5]" />
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white/85 pl-9 pr-3 py-2.5 text-sm font-mono text-[#102A43] tabular-nums focus:border-[#19B6A4] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#243B53] mb-1.5">
                Visit Format
              </label>
              <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100/90 p-1">
                <button
                  type="button"
                  onClick={() => setVisitType('In-Person')}
                  className={`py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                    visitType === 'In-Person'
                      ? 'bg-white text-[#102A43] shadow-xs'
                      : 'text-[#8293A5] hover:text-[#243B53]'
                  }`}
                >
                  In-Person
                </button>
                <button
                  type="button"
                  onClick={() => setVisitType('Telehealth')}
                  className={`inline-flex items-center justify-center gap-1 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                    visitType === 'Telehealth'
                      ? 'bg-white text-[#102A43] shadow-xs'
                      : 'text-[#8293A5] hover:text-[#243B53]'
                  }`}
                >
                  <Video className="h-3 w-3" />
                  <span>Video</span>
                </button>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#243B53] mb-1.5">
              Available Time Slots
            </label>
            <div className="flex flex-wrap gap-2">
              {TIME_SLOTS.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setTime(slot)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-mono tabular-nums transition-colors cursor-pointer ${
                    time === slot
                      ? 'bg-[#102A43] text-white'
                      : 'border border-slate-200 bg-white/80 text-[#243B53] hover:border-[#19B6A4]'
                  }`}
                >
                  <Clock className="h-3 w-3" />
                  <span>{slot}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#243B53] mb-1.5">
              Reason for Visit
            </label>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Lipid panel review, chest X-ray follow-up"
              className="w-full rounded-xl border border-slate-200 bg-white/85 px-3.5 py-2.5 text-sm text-[#102A43] focus:border-[#19B6A4] focus:outline-none"
            />
          </div>

          {error && <p className="text-xs font-medium text-red-600">{error}</p>}

          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white/80 px-4 py-2.5 text-xs font-semibold text-[#243B53] hover:border-slate-300 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-[#102A43] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#1A365D] transition-colors cursor-pointer"
            >
              <CheckCircle2 className="h-4 w-4 text-[#19B6A4]" />
              <span>Confirm Demo Appointment</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

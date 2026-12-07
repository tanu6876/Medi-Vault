import React, { useState } from 'react';
import { X, ShieldCheck, Stethoscope, User, ArrowRight } from 'lucide-react';
import { UserRole } from '../types/medical';
import { BrandMark } from './BrandMark';

interface AuthModalProps {
  initialMode: 'login' | 'register';
  initialRole?: UserRole;
  onClose: () => void;
  onAuthenticate: (payload: {
    mode: 'login' | 'register';
    role: UserRole;
    name: string;
    email: string;
    specialty?: string;
    hospital?: string;
  }) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  initialMode,
  initialRole = 'patient',
  onClose,
  onAuthenticate,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [role, setRole] = useState<UserRole>(initialRole);
  const [name, setName] = useState(initialRole === 'patient' ? 'Aarav Mehta' : 'Dr. Elena Vance, MD');
  const [email, setEmail] = useState(
    initialRole === 'patient' ? 'aarav.mehta@medivault.health' : 'elena.vance@mountsinai.org'
  );
  const [password, setPassword] = useState('••••••••••••');
  const [specialty, setSpecialty] = useState('Internal Medicine & Preventive Cardiology');
  const [hospital, setHospital] = useState('Mount Sinai Heart & Clinical Diagnostics');
  const [error, setError] = useState('');

  const handleRoleSwitch = (nextRole: UserRole) => {
    setRole(nextRole);
    setError('');
    if (mode === 'login') {
      setName(nextRole === 'patient' ? 'Aarav Mehta' : 'Dr. Elena Vance, MD');
      setEmail(
        nextRole === 'patient' ? 'aarav.mehta@medivault.health' : 'elena.vance@mountsinai.org'
      );
    } else {
      setName('');
      setEmail('');
    }
  };

  const handleModeSwitch = (nextMode: 'login' | 'register') => {
    setMode(nextMode);
    setError('');
    if (nextMode === 'login') {
      setName(role === 'patient' ? 'Aarav Mehta' : 'Dr. Elena Vance, MD');
      setEmail(role === 'patient' ? 'aarav.mehta@medivault.health' : 'elena.vance@mountsinai.org');
    } else {
      setName('');
      setEmail('');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (mode === 'register' && !name.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!password.trim()) {
      setError('Please enter your password.');
      return;
    }
    onAuthenticate({
      mode,
      role,
      name: name.trim() || (role === 'patient' ? 'Aarav Mehta' : 'Dr. Elena Vance, MD'),
      email: email.trim(),
      specialty: role === 'doctor' ? specialty.trim() : undefined,
      hospital: role === 'doctor' ? hospital.trim() : undefined,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#102A43]/35 backdrop-blur-md p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="spatial-glass-elevated relative w-full max-w-md rounded-3xl p-6 sm:p-8">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close authentication modal"
          className="absolute right-5 top-5 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-6">
          <BrandMark />
          <h2 id="auth-modal-title" className="mt-4 font-display text-[22px] font-semibold text-[#102A43]">
            {mode === 'login' ? 'Sign in to your vault' : 'Create your MediVault account'}
          </h2>
          <p className="mt-1 text-[14px] text-[#8293A5] leading-relaxed">
            {mode === 'login'
              ? 'Access longitudinal medical records or authorized clinical reviews.'
              : 'Organize reports, lab history, and physician-ready summaries.'}
          </p>
        </div>

        {/* Auth Mode Tabs */}
        <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1 mb-5">
          <button
            type="button"
            onClick={() => handleModeSwitch('login')}
            className={`py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              mode === 'login'
                ? 'bg-white text-[#102A43] shadow-sm'
                : 'text-[#8293A5] hover:text-[#243B53]'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => handleModeSwitch('register')}
            className={`py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              mode === 'register'
                ? 'bg-white text-[#102A43] shadow-sm'
                : 'text-[#8293A5] hover:text-[#243B53]'
            }`}
          >
            Create Account
          </button>
        </div>

        {/* Role Selector */}
        <div className="mb-5">
          <label className="block text-xs font-medium text-[#243B53] mb-2">Portal Role</label>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => handleRoleSwitch('patient')}
              className={`flex items-center gap-2.5 rounded-xl border p-3 text-left transition-all ${
                role === 'patient'
                  ? 'border-[#19B6A4] bg-[#DFF7F4]/40 text-[#102A43]'
                  : 'border-slate-200 bg-white text-[#8293A5] hover:border-slate-300'
              }`}
            >
              <User className={`h-4 w-4 shrink-0 ${role === 'patient' ? 'text-[#19B6A4]' : ''}`} />
              <div>
                <div className="text-xs font-semibold text-[#102A43]">Patient</div>
                <div className="text-[11px] text-[#8293A5]">Personal Vault</div>
              </div>
            </button>
            <button
              type="button"
              onClick={() => handleRoleSwitch('doctor')}
              className={`flex items-center gap-2.5 rounded-xl border p-3 text-left transition-all ${
                role === 'doctor'
                  ? 'border-[#19B6A4] bg-[#DFF7F4]/40 text-[#102A43]'
                  : 'border-slate-200 bg-white text-[#8293A5] hover:border-slate-300'
              }`}
            >
              <Stethoscope
                className={`h-4 w-4 shrink-0 ${role === 'doctor' ? 'text-[#19B6A4]' : ''}`}
              />
              <div>
                <div className="text-xs font-semibold text-[#102A43]">Doctor</div>
                <div className="text-[11px] text-[#8293A5]">Clinical Portal</div>
              </div>
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === 'register' && (
            <div>
              <label className="block text-xs font-medium text-[#243B53] mb-1">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={role === 'patient' ? 'e.g. Jordan Taylor' : 'e.g. Dr. Jordan Taylor, MD'}
                className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-[#102A43] focus:border-[#19B6A4] focus:outline-none focus:ring-2 focus:ring-[#19B6A4]/20"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-[#243B53] mb-1">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-[#102A43] focus:border-[#19B6A4] focus:outline-none focus:ring-2 focus:ring-[#19B6A4]/20"
            />
          </div>

          {mode === 'register' && role === 'doctor' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#243B53] mb-1">Specialty</label>
                <input
                  type="text"
                  value={specialty}
                  onChange={(e) => setSpecialty(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-[#102A43] focus:border-[#19B6A4] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#243B53] mb-1">Hospital / Clinic</label>
                <input
                  type="text"
                  value={hospital}
                  onChange={(e) => setHospital(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-[#102A43] focus:border-[#19B6A4] focus:outline-none"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-[#243B53] mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-[#102A43] focus:border-[#19B6A4] focus:outline-none focus:ring-2 focus:ring-[#19B6A4]/20"
            />
          </div>

          {error && <p className="text-xs text-red-600 font-medium">{error}</p>}

          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2 rounded-lg bg-[#102A43] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1A365D] transition-colors cursor-pointer"
          >
            <span>
              {mode === 'login'
                ? `Continue as ${role === 'patient' ? 'Patient' : 'Physician'}`
                : 'Create Vault Account'}
            </span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        {/* Quick Demo Access */}
        <div className="mt-5 pt-4 border-t border-slate-100">
          <p className="text-[11px] font-medium text-[#8293A5] mb-2.5">
            Instant Interactive Preview Accounts
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() =>
                onAuthenticate({
                  mode: 'login',
                  role: 'patient',
                  name: 'Aarav Mehta',
                  email: 'aarav.mehta@medivault.health',
                })
              }
              className="rounded-lg border border-slate-200 bg-[#F7FAFC] px-3 py-2 text-left hover:border-[#19B6A4] transition-colors cursor-pointer"
            >
              <div className="text-xs font-semibold text-[#102A43]">Aarav Mehta</div>
              <div className="text-[11px] text-[#8293A5]">Patient Demo</div>
            </button>
            <button
              type="button"
              onClick={() =>
                onAuthenticate({
                  mode: 'login',
                  role: 'doctor',
                  name: 'Dr. Elena Vance, MD',
                  email: 'elena.vance@mountsinai.org',
                  specialty: 'Internal Medicine & Preventive Cardiology',
                  hospital: 'Mount Sinai Heart & Clinical Diagnostics',
                })
              }
              className="rounded-lg border border-slate-200 bg-[#F7FAFC] px-3 py-2 text-left hover:border-[#19B6A4] transition-colors cursor-pointer"
            >
              <div className="text-xs font-semibold text-[#102A43]">Dr. Elena Vance</div>
              <div className="text-[11px] text-[#8293A5]">Doctor Demo</div>
            </button>
          </div>
          <div className="mt-3 flex items-center gap-1.5 text-[11px] text-[#8293A5]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#19B6A4] shrink-0" />
            <span>Patient-controlled physician authorization enforced across portals.</span>
          </div>
        </div>
      </div>
    </div>
  );
};

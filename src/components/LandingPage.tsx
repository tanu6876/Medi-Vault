import React, { useRef, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  ChevronDown,
  FileText,
  GitCompare,
  Lock,
  Menu,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  TrendingDown,
  Upload,
  X,
} from 'lucide-react';
import { DoctorProfile, UserRole } from '../types/medical';
import { BrandMark } from './BrandMark';

interface LandingPageProps {
  doctors: DoctorProfile[];
  onOpenAuth: (mode: 'login' | 'register', role?: UserRole) => void;
  onQuickDemo: (role: UserRole) => void;
  onBookAppointment: (doctorId?: string) => void;
}

type NavMenuKey = 'features' | 'how-it-works' | 'for-doctors' | 'security';

export const LandingPage: React.FC<LandingPageProps> = ({
  doctors,
  onOpenAuth,
  onQuickDemo,
  onBookAppointment,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeNavMenu, setActiveNavMenu] = useState<NavMenuKey | null>(null);
  const closeMenuTimerRef = useRef<number | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const navItems: { label: string; href: string; menuKey?: NavMenuKey }[] = [
    { label: 'Home', href: '#home' },
    { label: 'Features', href: '#features', menuKey: 'features' },
    { label: 'How It Works', href: '#how-it-works', menuKey: 'how-it-works' },
    { label: 'For Doctors', href: '#for-doctors', menuKey: 'for-doctors' },
    { label: 'Security', href: '#security', menuKey: 'security' },
  ];

  const featureMenuItems = [
    {
      icon: FileText,
      title: 'Dual-Pane AI Report Analysis',
      desc: 'Side-by-side PDF or imaging preview with structured biomarker extractions.',
    },
    {
      icon: GitCompare,
      title: 'Longitudinal Compare Mode',
      desc: 'Compare LDL, HbA1c, Hemoglobin, and Vitamin D across any two dates.',
    },
    {
      icon: Upload,
      title: 'Drag-and-Drop Medical Vault',
      desc: 'Upload PDFs, X-rays, MRIs, ECGs, and prescriptions with instant tagging.',
    },
    {
      icon: Sparkles,
      title: 'Chronological Health Timeline',
      desc: 'Filterable multi-year medical history across clinics and laboratories.',
    },
  ];

  const workflowSteps = [
    {
      num: '01.',
      title: 'Upload Any Medical Document',
      desc: 'Drop blood tests, X-rays, MRIs, ECGs, or discharge summaries.',
    },
    {
      num: '02.',
      title: 'Extract Structured Facts',
      desc: 'AI separates factual report values from plain-language context.',
    },
    {
      num: '03.',
      title: 'Authorize Your Physician',
      desc: 'Grant time-bound access and export PDF clinical dossiers.',
    },
  ];

  const securityItems = [
    {
      icon: ShieldCheck,
      title: 'Consent-Gated Physician Access',
      desc: 'Doctors can view records only after your explicit authorization.',
    },
    {
      icon: Lock,
      title: 'Instant Revocation & Share Codes',
      desc: 'Choose Full History, Labs, or Imaging scope and revoke anytime.',
    },
    {
      icon: Sparkles,
      title: 'Informational AI Boundaries',
      desc: 'AI observations never replace licensed physician evaluation.',
    },
  ];

  const openNavMenu = (key: NavMenuKey) => {
    if (closeMenuTimerRef.current !== null) {
      window.clearTimeout(closeMenuTimerRef.current);
      closeMenuTimerRef.current = null;
    }
    setActiveNavMenu(key);
  };

  const scheduleCloseNavMenu = () => {
    if (closeMenuTimerRef.current !== null) {
      window.clearTimeout(closeMenuTimerRef.current);
    }
    closeMenuTimerRef.current = window.setTimeout(() => {
      setActiveNavMenu(null);
    }, 140);
  };

  const handleHeroPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Number((-ny * 5).toFixed(2)),
      ry: Number((nx * 6).toFixed(2)),
    });
  };

  return (
    <div className="min-h-screen spatial-canvas text-[#243B53] relative overflow-x-clip">
      {/* Ambient Spatial Depth Light Orbs */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden -z-0"
      >
        <div className="absolute -top-32 -left-24 h-[460px] w-[460px] rounded-full bg-[#19B6A4]/15 blur-3xl" />
        <div className="absolute top-36 -right-32 h-[520px] w-[520px] rounded-full bg-[#102A43]/10 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-[420px] w-[620px] rounded-full bg-[#DFF7F4]/80 blur-3xl" />
      </div>

      {/* Floating Spatial Glass Navigation Island */}
      <div className="sticky top-3 sm:top-4 z-40 px-4 sm:px-6">
        <header className="spatial-glass-elevated mx-auto max-w-7xl rounded-2xl px-5 py-3 flex items-center justify-between gap-8">
          <BrandMark onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} />

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-5 lg:gap-7 text-sm font-medium text-[#243B53]"
          >
            {navItems.map((item) => {
              const menuKey = item.menuKey;
              if (!menuKey) {
                return (
                  <a
                    key={item.href}
                    href={item.href}
                    className="whitespace-nowrap shrink-0 hover:text-[#19B6A4] transition-colors py-1"
                  >
                    {item.label}
                  </a>
                );
              }

              const isOpen = activeNavMenu === menuKey;
              const panelPositionClass =
                menuKey === 'security'
                  ? 'right-0 w-[390px]'
                  : menuKey === 'for-doctors'
                    ? 'left-1/2 -translate-x-1/2 w-[430px]'
                    : 'left-1/2 -translate-x-1/2 w-[400px]';

              return (
                <div
                  key={item.href}
                  className="relative"
                  onMouseEnter={() => openNavMenu(menuKey)}
                  onMouseLeave={scheduleCloseNavMenu}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') setActiveNavMenu(null);
                  }}
                >
                  <a
                    href={item.href}
                    aria-expanded={isOpen}
                    aria-haspopup="true"
                    onFocus={() => openNavMenu(menuKey)}
                    onClick={() => setActiveNavMenu(null)}
                    className={`inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors py-1 ${
                      isOpen ? 'text-[#149A8A]' : 'hover:text-[#19B6A4]'
                    }`}
                  >
                    <span>{item.label}</span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition-transform duration-150 ${
                        isOpen ? 'rotate-180 text-[#149A8A]' : 'text-[#8293A5]'
                      }`}
                    />
                  </a>

                  {isOpen && (
                    <div className={`absolute top-full pt-3 z-50 ${panelPositionClass}`}>
                      <div className="spatial-glass-elevated rounded-2xl p-4 shadow-2xl">
                        {menuKey === 'features' && (
                          <>
                            <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-200/70">
                              <span className="font-display text-[13px] font-semibold text-[#102A43]">
                                Platform Capabilities
                              </span>
                              <span className="text-[11px] font-medium text-[#149A8A]">
                                Patient Vault
                              </span>
                            </div>
                            <div className="mt-2.5 divide-y divide-slate-200/50">
                              {featureMenuItems.map((feat) => {
                                const Icon = feat.icon;
                                return (
                                  <button
                                    key={feat.title}
                                    type="button"
                                    onClick={() => {
                                      setActiveNavMenu(null);
                                      onQuickDemo('patient');
                                    }}
                                    className="w-full py-2.5 first:pt-1 last:pb-1 flex items-start gap-3 text-left hover:opacity-85 transition-opacity cursor-pointer"
                                  >
                                    <div className="rounded-lg bg-[#DFF7F4] p-2 text-[#149A8A] shrink-0 mt-0.5">
                                      <Icon className="h-3.5 w-3.5" />
                                    </div>
                                    <div className="min-w-0">
                                      <p className="text-[13px] font-semibold text-[#102A43]">
                                        {feat.title}
                                      </p>
                                      <p className="text-[11.5px] text-[#8293A5] leading-snug">
                                        {feat.desc}
                                      </p>
                                    </div>
                                  </button>
                                );
                              })}
                            </div>
                            <div className="mt-2.5 pt-2.5 border-t border-slate-200/70 flex items-center justify-between gap-3 text-[12px]">
                              <button
                                type="button"
                                onClick={() => {
                                  setActiveNavMenu(null);
                                  onQuickDemo('patient');
                                }}
                                className="inline-flex items-center gap-1.5 font-semibold text-[#102A43] hover:text-[#19B6A4] transition-colors cursor-pointer whitespace-nowrap"
                              >
                                <Sparkles className="h-3.5 w-3.5 text-[#149A8A]" />
                                <span>Open Patient Vault</span>
                              </button>
                              <a
                                href="#features"
                                onClick={() => setActiveNavMenu(null)}
                                className="inline-flex items-center gap-1 font-medium text-[#8293A5] hover:text-[#102A43] transition-colors whitespace-nowrap"
                              >
                                <span>Explore Section</span>
                                <ArrowRight className="h-3 w-3" />
                              </a>
                            </div>
                          </>
                        )}

                        {menuKey === 'how-it-works' && (
                          <>
                            <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-200/70">
                              <span className="font-display text-[13px] font-semibold text-[#102A43]">
                                Clinical Workflow
                              </span>
                              <span className="text-[11px] font-medium text-[#149A8A]">
                                3 Steps
                              </span>
                            </div>
                            <div className="mt-2.5 divide-y divide-slate-200/50">
                              {workflowSteps.map((step) => (
                                <a
                                  key={step.num}
                                  href="#how-it-works"
                                  onClick={() => setActiveNavMenu(null)}
                                  className="py-2.5 first:pt-1 last:pb-1 flex items-start gap-2.5 hover:opacity-85 transition-opacity"
                                >
                                  <span className="font-mono text-[12px] font-semibold text-[#19B6A4] shrink-0 pt-0.5 tabular-nums">
                                    {step.num}
                                  </span>
                                  <div className="min-w-0">
                                    <p className="text-[13px] font-semibold text-[#102A43]">
                                      {step.title}
                                    </p>
                                    <p className="text-[11.5px] text-[#8293A5] leading-snug">
                                      {step.desc}
                                    </p>
                                  </div>
                                </a>
                              ))}
                            </div>
                            <div className="mt-2.5 pt-2.5 border-t border-slate-200/70 flex items-center justify-between gap-3 text-[12px]">
                              <button
                                type="button"
                                onClick={() => {
                                  setActiveNavMenu(null);
                                  onQuickDemo('patient');
                                }}
                                className="inline-flex items-center gap-1.5 font-semibold text-[#102A43] hover:text-[#19B6A4] transition-colors cursor-pointer whitespace-nowrap"
                              >
                                <Upload className="h-3.5 w-3.5 text-[#149A8A]" />
                                <span>Try Upload Demo</span>
                              </button>
                              <a
                                href="#how-it-works"
                                onClick={() => setActiveNavMenu(null)}
                                className="inline-flex items-center gap-1 font-medium text-[#8293A5] hover:text-[#102A43] transition-colors whitespace-nowrap"
                              >
                                <span>View Workflow</span>
                                <ArrowRight className="h-3 w-3" />
                              </a>
                            </div>
                          </>
                        )}

                        {menuKey === 'for-doctors' && (
                          <>
                            <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-200/70">
                              <span className="font-display text-[13px] font-semibold text-[#102A43]">
                                Demo Physicians · Schedule Consult
                              </span>
                              <span className="text-[11px] font-medium text-[#149A8A]">
                                Demo Only
                              </span>
                            </div>

                            <div className="mt-2.5 divide-y divide-slate-200/50">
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
                                    className="py-2.5 flex items-center justify-between gap-3 first:pt-1 last:pb-1"
                                  >
                                    <div className="flex items-center gap-2.5 min-w-0">
                                      {doc.avatarUrl ? (
                                        <img
                                          src={doc.avatarUrl}
                                          alt={doc.name}
                                          className="h-9 w-9 rounded-full object-cover border border-white shadow-xs shrink-0"
                                          referrerPolicy="no-referrer"
                                        />
                                      ) : (
                                        <div className="h-9 w-9 rounded-full bg-[#DFF7F4] text-[#102A43] flex items-center justify-center font-display text-[11px] font-semibold shrink-0">
                                          {initials}
                                        </div>
                                      )}
                                      <div className="min-w-0">
                                        <p className="text-[13px] font-semibold text-[#102A43] truncate">
                                          {doc.name}
                                        </p>
                                        <p className="text-[11.5px] text-[#8293A5] truncate">
                                          {doc.specialty}
                                        </p>
                                        <p className="text-[11px] font-mono text-[#149A8A] tabular-nums">
                                          Next: {doc.nextAvailable || 'Tomorrow · 10:00 AM'}
                                        </p>
                                      </div>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setActiveNavMenu(null);
                                        onBookAppointment(doc.id);
                                      }}
                                      className="shrink-0 inline-flex items-center gap-1 rounded-xl bg-[#102A43] px-3 py-1.5 text-[11.5px] font-semibold text-white hover:bg-[#1A365D] transition-colors cursor-pointer whitespace-nowrap"
                                    >
                                      <Calendar className="h-3 w-3 text-[#19B6A4]" />
                                      <span>Book</span>
                                    </button>
                                  </div>
                                );
                              })}
                            </div>

                            <div className="mt-2.5 pt-2.5 border-t border-slate-200/70 flex items-center justify-between gap-3 text-[12px]">
                              <button
                                type="button"
                                onClick={() => {
                                  setActiveNavMenu(null);
                                  onQuickDemo('doctor');
                                }}
                                className="inline-flex items-center gap-1.5 font-semibold text-[#102A43] hover:text-[#19B6A4] transition-colors cursor-pointer whitespace-nowrap"
                              >
                                <Stethoscope className="h-3.5 w-3.5 text-[#149A8A]" />
                                <span>Launch Doctor Portal</span>
                              </button>
                              <a
                                href="#for-doctors"
                                onClick={() => setActiveNavMenu(null)}
                                className="inline-flex items-center gap-1 font-medium text-[#8293A5] hover:text-[#102A43] transition-colors whitespace-nowrap"
                              >
                                <span>View Directory</span>
                                <ArrowRight className="h-3 w-3" />
                              </a>
                            </div>
                          </>
                        )}

                        {menuKey === 'security' && (
                          <>
                            <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-200/70">
                              <span className="font-display text-[13px] font-semibold text-[#102A43]">
                                Clinical Privacy &amp; Governance
                              </span>
                              <span className="text-[11px] font-medium text-[#149A8A]">
                                Patient-Controlled
                              </span>
                            </div>
                            <div className="mt-2.5 divide-y divide-slate-200/50">
                              {securityItems.map((sec) => {
                                const Icon = sec.icon;
                                return (
                                  <a
                                    key={sec.title}
                                    href="#security"
                                    onClick={() => setActiveNavMenu(null)}
                                    className="py-2.5 first:pt-1 last:pb-1 flex items-start gap-3 hover:opacity-85 transition-opacity"
                                  >
                                    <div className="rounded-lg bg-[#DFF7F4] p-2 text-[#149A8A] shrink-0 mt-0.5">
                                      <Icon className="h-3.5 w-3.5" />
                                    </div>
                                    <div className="min-w-0">
                                      <p className="text-[13px] font-semibold text-[#102A43]">
                                        {sec.title}
                                      </p>
                                      <p className="text-[11.5px] text-[#8293A5] leading-snug">
                                        {sec.desc}
                                      </p>
                                    </div>
                                  </a>
                                );
                              })}
                            </div>
                            <div className="mt-2.5 pt-2.5 border-t border-slate-200/70 flex items-center justify-between gap-3 text-[12px]">
                              <button
                                type="button"
                                onClick={() => {
                                  setActiveNavMenu(null);
                                  onOpenAuth('register', 'patient');
                                }}
                                className="inline-flex items-center gap-1.5 font-semibold text-[#102A43] hover:text-[#19B6A4] transition-colors cursor-pointer whitespace-nowrap"
                              >
                                <Lock className="h-3.5 w-3.5 text-[#149A8A]" />
                                <span>Create Your Vault</span>
                              </button>
                              <a
                                href="#security"
                                onClick={() => setActiveNavMenu(null)}
                                className="inline-flex items-center gap-1 font-medium text-[#8293A5] hover:text-[#102A43] transition-colors whitespace-nowrap"
                              >
                                <span>Privacy Details</span>
                                <ArrowRight className="h-3 w-3" />
                              </a>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          <div className="hidden md:flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onOpenAuth('login', 'patient')}
              className="whitespace-nowrap shrink-0 text-sm font-semibold text-[#102A43] hover:text-[#19B6A4] transition-colors px-3 py-2 cursor-pointer"
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth('register', 'patient')}
              className="whitespace-nowrap shrink-0 rounded-xl bg-[#102A43] px-4 py-2 text-sm font-semibold text-white shadow-md shadow-[#102A43]/15 hover:bg-[#1A365D] transition-all cursor-pointer"
            >
              Get Started
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="md:hidden rounded-xl p-2 text-[#102A43] hover:bg-white/60"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </header>

        {/* Mobile Floating Glass Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden spatial-glass-elevated mx-auto max-w-7xl mt-2 rounded-2xl px-6 py-4 space-y-3">
            <div className="flex flex-col space-y-2.5">
              {navItems.map((item) => (
                <div key={item.href}>
                  <a
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="block text-sm font-medium text-[#243B53] hover:text-[#19B6A4] py-1"
                  >
                    {item.label}
                  </a>
                  {item.menuKey === 'features' && (
                    <div className="mt-1 pl-4 space-y-1 text-xs text-[#8293A5]">
                      {featureMenuItems.map((f) => (
                        <button
                          key={f.title}
                          type="button"
                          onClick={() => {
                            setMobileMenuOpen(false);
                            onQuickDemo('patient');
                          }}
                          className="block w-full text-left py-0.5 text-[#243B53] hover:text-[#149A8A]"
                        >
                          {f.title}
                        </button>
                      ))}
                    </div>
                  )}
                  {item.menuKey === 'how-it-works' && (
                    <div className="mt-1 pl-4 space-y-1 text-xs text-[#243B53]">
                      {workflowSteps.map((s) => (
                        <a
                          key={s.num}
                          href="#how-it-works"
                          onClick={() => setMobileMenuOpen(false)}
                          className="block py-0.5 hover:text-[#149A8A]"
                        >
                          {s.num} {s.title}
                        </a>
                      ))}
                    </div>
                  )}
                  {item.menuKey === 'for-doctors' && (
                    <div className="mt-1.5 pl-4 space-y-1.5">
                      <p className="text-[11px] font-semibold text-[#149A8A]">
                        Demo Physicians · Tap to Book
                      </p>
                      {doctors.map((doc) => (
                        <button
                          key={doc.id}
                          type="button"
                          onClick={() => {
                            setMobileMenuOpen(false);
                            onBookAppointment(doc.id);
                          }}
                          className="w-full flex items-center justify-between gap-2 text-left py-1 text-xs text-[#102A43] hover:text-[#149A8A]"
                        >
                          <span className="font-medium truncate">{doc.name}</span>
                          <span className="text-[11px] font-semibold text-[#149A8A] shrink-0">
                            Book
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                  {item.menuKey === 'security' && (
                    <div className="mt-1 pl-4 space-y-1 text-xs text-[#243B53]">
                      {securityItems.map((sec) => (
                        <a
                          key={sec.title}
                          href="#security"
                          onClick={() => setMobileMenuOpen(false)}
                          className="block py-0.5 hover:text-[#149A8A]"
                        >
                          {sec.title}
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
            <div className="flex items-center gap-3 pt-3 border-t border-slate-200/60">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAuth('login', 'patient');
                }}
                className="flex-1 rounded-xl border border-slate-200/80 bg-white/70 py-2.5 text-sm font-semibold text-[#102A43]"
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAuth('register', 'patient');
                }}
                className="flex-1 rounded-xl bg-[#102A43] py-2.5 text-sm font-semibold text-white"
              >
                Get Started
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Hero Section */}
      <section id="home" className="relative z-10 spatial-grid-bg">
        <div className="mx-auto max-w-7xl px-6 pt-12 pb-16 lg:pt-20 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
            {/* Left Copy */}
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-[13px] font-semibold tracking-wide text-[#149A8A] mb-3.5">
                Spatial Clinical Intelligence Platform
              </p>
              <h1
                className="font-display font-semibold tracking-[-0.025em] text-[#102A43] leading-[1.12]"
                style={{ fontSize: 'clamp(2.2rem, 3.2vw, 3.1rem)', textWrap: 'balance' }}
              >
                Your Health Journey. One Intelligent Record.
              </h1>
              <p className="mt-5 text-[15px] sm:text-base text-[#243B53]/85 leading-[1.65] max-w-xl">
                Your medical history deserves more than scattered reports. Store, understand and
                organize your medical records with AI-powered intelligence.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => onQuickDemo('patient')}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#102A43] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-[#102A43]/20 hover:bg-[#1A365D] transition-all cursor-pointer whitespace-nowrap"
                >
                  <span>Get Started</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <a
                  href="#features"
                  className="spatial-glass inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-[#102A43] hover:border-[#19B6A4] hover:text-[#149A8A] transition-colors whitespace-nowrap"
                >
                  Explore Platform
                </a>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-[#243B53]/75">
                <span>Supports PDF, X-Ray, MRI, Blood Panels &amp; ECG</span>
                <span aria-hidden="true">·</span>
                <span>Patient-Authorized Physician Sharing</span>
              </div>
            </div>

            {/* Right Interactive 3D Spatial Depth Deck */}
            <div
              className="lg:col-span-6 flex items-stretch"
              style={{ perspective: '1400px' }}
              onPointerMove={handleHeroPointerMove}
              onPointerLeave={() => setTilt({ rx: 0, ry: 0 })}
            >
              <div
                className="relative w-full transition-transform duration-300 ease-out"
                style={{
                  transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                  transformStyle: 'preserve-3d',
                }}
              >
                {/* Back Depth Plane */}
                <div
                  aria-hidden="true"
                  className="hidden sm:block absolute -inset-3 rounded-[2rem] bg-gradient-to-br from-[#19B6A4]/15 via-white/30 to-[#102A43]/10 blur-sm"
                  style={{ transform: 'translateZ(-28px)' }}
                />

                {/* Main Midground Spatial Window */}
                <div
                  className="spatial-glass-elevated relative w-full h-full rounded-3xl p-5 sm:p-6 flex flex-col justify-between"
                  style={{ transform: 'translateZ(0px)' }}
                >
                  {/* Window Top Bar */}
                  <div className="flex items-center justify-between pb-4 border-b border-slate-200/60">
                    <div>
                      <p className="text-[12px] font-medium text-[#8293A5]">Patient Spatial Vault</p>
                      <p className="font-display text-[15px] font-semibold text-[#102A43]">
                        Aarav Mehta · 34M · O+
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#149A8A]">
                        <Sparkles className="h-3.5 w-3.5" />
                        AI Structured Extraction
                      </span>
                      <p className="text-[12px] text-[#8293A5] tabular-nums">Updated Nov 2026</p>
                    </div>
                  </div>

                  {/* Elevated Foreground Cards Row */}
                  <div
                    className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-5"
                    style={{ transform: 'translateZ(26px)' }}
                  >
                    <div className="spatial-glass spatial-hover-lift rounded-2xl p-4">
                      <div className="flex items-center justify-between text-[12px] text-[#8293A5] mb-2">
                        <span>Blood Test · Quest</span>
                        <span className="font-mono tabular-nums">2026-11-18</span>
                      </div>
                      <p className="font-display text-[14px] font-semibold text-[#102A43]">
                        Lipid &amp; Metabolic Panel
                      </p>
                      <div className="mt-3 space-y-2 text-[13px]">
                        <div className="flex items-center justify-between">
                          <span className="text-[#243B53]">LDL Cholesterol</span>
                          <span className="font-mono font-semibold text-amber-700 tabular-nums">
                            118 mg/dL
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-[#243B53]">HbA1c</span>
                          <span className="font-mono font-semibold text-[#149A8A] tabular-nums">
                            5.4 %
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-[#243B53]">Vitamin D</span>
                          <span className="font-mono font-semibold text-[#149A8A] tabular-nums">
                            34 ng/mL
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="spatial-glass spatial-hover-lift rounded-2xl p-4 flex flex-col justify-between">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="text-[12px] text-[#8293A5]">LDL Trend (2025–2026)</p>
                          <p className="font-mono text-[17px] font-semibold text-[#102A43] tabular-nums mt-0.5">
                            118 mg/dL
                          </p>
                        </div>
                        <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#149A8A]">
                          <TrendingDown className="h-3.5 w-3.5" />
                          -16.9%
                        </span>
                      </div>
                      <svg viewBox="0 0 220 72" className="w-full h-16 mt-2" aria-hidden="true">
                        <rect
                          x="0"
                          y="38"
                          width="220"
                          height="28"
                          fill="#DFF7F4"
                          rx="6"
                          opacity="0.7"
                        />
                        <path
                          d="M 14 28 L 110 14 L 204 42"
                          fill="none"
                          stroke="#102A43"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                        />
                        <circle cx="14" cy="28" r="3.5" fill="#FFFFFF" stroke="#DC2626" strokeWidth="2" />
                        <circle cx="110" cy="14" r="3.5" fill="#FFFFFF" stroke="#DC2626" strokeWidth="2" />
                        <circle cx="204" cy="42" r="4" fill="#FFFFFF" stroke="#19B6A4" strokeWidth="2.2" />
                      </svg>
                      <div className="flex justify-between text-[11px] font-mono text-[#8293A5] tabular-nums">
                        <span>Jan 25 (131)</span>
                        <span>Feb 26 (142)</span>
                        <span>Nov 26 (118)</span>
                      </div>
                    </div>
                  </div>

                  {/* Floating Spatial Timeline Strip */}
                  <div
                    className="rounded-2xl bg-[#DFF7F4]/60 backdrop-blur-md border border-white/80 p-4 shadow-sm"
                    style={{ transform: 'translateZ(18px)' }}
                  >
                    <p className="text-[13px] font-semibold text-[#102A43] mb-2.5">
                      Chronological Care Timeline
                    </p>
                    <div className="space-y-2 text-[13px]">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="h-2 w-2 rounded-full bg-[#19B6A4] shrink-0" />
                          <span className="font-medium text-[#102A43] truncate">
                            Chest Radiograph (PA &amp; Lateral) — Clear lung fields
                          </span>
                        </div>
                        <span className="font-mono text-[#243B53]/75 shrink-0 tabular-nums">
                          2026-10-04
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="h-2 w-2 rounded-full bg-[#102A43] shrink-0" />
                          <span className="font-medium text-[#102A43] truncate">
                            12-Lead Resting ECG — Normal sinus rhythm (66 bpm)
                          </span>
                        </div>
                        <span className="font-mono text-[#243B53]/75 shrink-0 tabular-nums">
                          2026-08-22
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Spatial Glass Trust Strip */}
          <div className="mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-6">
            {[
              {
                icon: ShieldCheck,
                title: 'Secure Medical Records',
                desc: 'Encrypted vault architecture with patient-controlled sharing.',
              },
              {
                icon: Sparkles,
                title: 'AI-Powered Insights',
                desc: 'Factual parameter extraction separated from plain-English context.',
              },
              {
                icon: FileText,
                title: 'Long-Term Health History',
                desc: 'Continuous multi-year timeline across clinics and laboratories.',
              },
              {
                icon: Stethoscope,
                title: 'Doctor-Friendly Summaries',
                desc: 'Source-dated clinical briefs and PDF exports for rapid consults.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="spatial-glass spatial-hover-lift rounded-2xl p-5 flex items-start gap-3.5"
                >
                  <div className="rounded-xl bg-[#DFF7F4] p-2.5 text-[#102A43] shrink-0 shadow-xs">
                    <Icon className="h-4 w-4 text-[#149A8A]" />
                  </div>
                  <div>
                    <h2 className="font-display text-[15px] font-semibold text-[#102A43]">
                      {item.title}
                    </h2>
                    <p className="mt-1 text-[13px] text-[#243B53]/75 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Core Capabilities Spatial Bento */}
      <section id="features" className="relative z-10 mx-auto max-w-7xl px-6 py-20">
        <div className="max-w-2xl">
          <p className="text-[13px] font-semibold text-[#149A8A]">Platform Capabilities</p>
          <h2 className="mt-2 font-display text-[26px] sm:text-[30px] font-semibold tracking-[-0.02em] text-[#102A43] leading-[1.22]">
            Built for clarity across every lab, scan, and consultation.
          </h2>
          <p className="mt-3 text-[15px] text-[#243B53]/80 leading-[1.6]">
            MediVault AI arranges PDFs, radiology imaging, and clinical summaries into translucent,
            layered workspaces.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 spatial-glass-elevated spatial-hover-lift rounded-3xl p-7 flex flex-col justify-between">
            <div>
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#DFF7F4] text-[#102A43]">
                <FileText className="h-5 w-5 text-[#149A8A]" />
              </div>
              <h3 className="mt-5 font-display text-[19px] font-semibold text-[#102A43]">
                Dual-Pane AI Report Analysis
              </h3>
              <p className="mt-2 text-[14px] text-[#243B53]/80 leading-[1.65] max-w-xl">
                View your original PDF, X-ray, or MRI side-by-side with structured biomarker
                extractions, reference range indicators, and plain-language explanations—strictly
                distinguishing report facts from informational AI notes.
              </p>
            </div>
            <div className="mt-6 pt-5 border-t border-slate-200/60 flex flex-wrap items-center justify-between gap-4">
              <span className="text-[13px] text-[#8293A5]">
                Supports Blood Tests, Radiology, ECG, Prescriptions &amp; Discharge Summaries
              </span>
              <button
                type="button"
                onClick={() => onQuickDemo('patient')}
                className="text-[13px] font-semibold text-[#102A43] hover:text-[#19B6A4] inline-flex items-center gap-1 cursor-pointer"
              >
                Inspect Sample Analysis <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="spatial-glass spatial-hover-lift rounded-3xl p-7 flex flex-col justify-between">
            <div>
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#DFF7F4] text-[#102A43]">
                <GitCompare className="h-5 w-5 text-[#149A8A]" />
              </div>
              <h3 className="mt-5 font-display text-[19px] font-semibold text-[#102A43]">
                Longitudinal Compare Mode
              </h3>
              <p className="mt-2 text-[14px] text-[#243B53]/80 leading-[1.65]">
                Select any two lab panels across years to compare exact deltas in LDL, HbA1c,
                Hemoglobin, and Vitamin D side by side.
              </p>
            </div>
            <div className="mt-6 pt-5 border-t border-slate-200/60 text-[13px] font-mono text-[#149A8A] tabular-nums">
              LDL: 142 → 118 mg/dL (-16.9%)
            </div>
          </div>

          <div className="spatial-glass spatial-hover-lift rounded-3xl p-7">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#DFF7F4] text-[#102A43]">
              <Upload className="h-5 w-5 text-[#149A8A]" />
            </div>
            <h3 className="mt-5 font-display text-[19px] font-semibold text-[#102A43]">
              Instant Drag-and-Drop Vault
            </h3>
            <p className="mt-2 text-[14px] text-[#243B53]/80 leading-[1.65]">
              Upload PDFs, JPEGs, or PNG imaging files with category tagging, facility metadata,
              and optional live Gemini extraction.
            </p>
          </div>

          <div className="lg:col-span-2 spatial-glass-navy rounded-3xl p-7 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div>
              <p className="text-[13px] font-semibold text-[#19B6A4]">Chronological Health Timeline</p>
              <h3 className="mt-2 font-display text-[19px] font-semibold">
                Every investigation mapped across months and years.
              </h3>
              <p className="mt-2 text-[14px] text-slate-300 max-w-xl leading-[1.65]">
                Filter your complete history by year, specialty, document type, or laboratory—and
                walk into every appointment with zero missing context.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onQuickDemo('patient')}
              className="shrink-0 rounded-xl bg-[#19B6A4] px-5 py-3 text-sm font-semibold text-[#102A43] hover:bg-[#DFF7F4] transition-colors cursor-pointer whitespace-nowrap"
            >
              Open Patient Vault
            </button>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="relative z-10 mx-auto max-w-7xl px-6 py-16">
        <div className="spatial-glass rounded-3xl p-8 sm:p-12">
          <div className="max-w-xl">
            <p className="text-[13px] font-semibold text-[#149A8A]">Workflow</p>
            <h2 className="mt-2 font-display text-[26px] sm:text-[30px] font-semibold tracking-[-0.02em] text-[#102A43] leading-[1.22]">
              From scattered files to clinical clarity in three steps.
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                num: '01.',
                title: 'Upload Any Medical Document',
                desc: 'Drop blood panels, X-rays, MRI scans, ECGs, prescriptions, or hospital discharge summaries with date and facility details.',
              },
              {
                num: '02.',
                title: 'Extract Structured Facts',
                desc: 'AI parses test parameters, units, and reference ranges while keeping informational explanations clearly separate from diagnostic claims.',
              },
              {
                num: '03.',
                title: 'Authorize Your Physician',
                desc: 'Grant time-bound access so your doctor can review history, compare past results, add clinical notes, and export a PDF summary.',
              },
            ].map((step) => (
              <div
                key={step.num}
                className="spatial-well rounded-2xl p-6"
              >
                <span className="font-mono text-[13px] font-semibold text-[#19B6A4]">{step.num}</span>
                <h3 className="mt-2 font-display text-[17px] font-semibold text-[#102A43]">{step.title}</h3>
                <p className="mt-2 text-[14px] text-[#243B53]/80 leading-[1.6]">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* For Doctors Section */}
      <section id="for-doctors" className="relative z-10 mx-auto max-w-7xl px-6 py-16">
        <div className="spatial-glass-elevated grid grid-cols-1 lg:grid-cols-12 gap-10 items-center rounded-3xl p-8 sm:p-12">
          <div className="lg:col-span-7">
            <p className="text-[13px] font-semibold text-[#149A8A]">For Medical Professionals</p>
            <h2 className="mt-2 font-display text-[26px] sm:text-[30px] font-semibold tracking-[-0.02em] text-[#102A43] leading-[1.22]">
              Review years of patient history in sixty seconds.
            </h2>
            <p className="mt-3 text-[15px] text-[#243B53]/80 leading-[1.65]">
              The MediVault Doctor Portal unlocks only after explicit patient authorization. Access
              source-cited AI Clinical Summaries, compare historical abnormal findings, attach signed
              clinical notes, and download formatted PDF dossiers.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onQuickDemo('doctor')}
                className="inline-flex items-center gap-2 rounded-xl bg-[#102A43] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1A365D] transition-colors cursor-pointer"
              >
                <Stethoscope className="h-4 w-4" />
                <span>Launch Doctor Portal</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenAuth('login', 'doctor')}
                className="spatial-glass rounded-xl px-5 py-3 text-sm font-semibold text-[#102A43] hover:border-[#19B6A4] transition-colors cursor-pointer"
              >
                Physician Sign In
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 spatial-well rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200/80">
              <span className="font-display text-[14px] font-semibold text-[#102A43]">
                AI Clinical Summary · Cited
              </span>
              <span className="text-[13px] font-semibold text-[#149A8A]">Authorized</span>
            </div>
            <div className="text-[13px] space-y-2.5 text-[#243B53] leading-relaxed">
              <p>
                <strong className="text-[#102A43]">Historical Abnormal:</strong> Peak LDL 142 mg/dL{' '}
                <span className="font-mono text-[#8293A5]">(2026-02-14)</span>
              </p>
              <p>
                <strong className="text-[#102A43]">Result Delta:</strong> LDL improved -16.9% to 118
                mg/dL <span className="font-mono text-[#8293A5]">(2026-11-18)</span>
              </p>
              <p>
                <strong className="text-[#102A43]">Action Required:</strong> 1 external surgical
                discharge awaiting physician review{' '}
                <span className="font-mono text-[#8293A5]">(2023-09-08)</span>
              </p>
            </div>
          </div>
        </div>

        {/* Demo Physician Directory for Easy Patient Appointment Booking */}
        <div className="mt-6 spatial-glass rounded-3xl p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-5 border-b border-slate-200/60">
            <div>
              <p className="text-[12px] font-semibold text-[#149A8A]">
                Demo Only · Sample Physician Directory
              </p>
              <h3 className="mt-1 font-display text-[19px] font-semibold text-[#102A43]">
                Book a Demo Consultation with a Specialist
              </h3>
            </div>
            <p className="text-[13px] text-[#8293A5]">
              Select any demo clinician below to reserve an appointment slot.
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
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
                  className="spatial-well spatial-hover-lift rounded-2xl p-5 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-3">
                      {doc.avatarUrl ? (
                        <img
                          src={doc.avatarUrl}
                          alt={doc.name}
                          className="h-11 w-11 rounded-full object-cover border border-white shadow-xs shrink-0"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div className="h-11 w-11 rounded-full bg-[#DFF7F4] text-[#102A43] flex items-center justify-center font-display text-xs font-semibold shrink-0">
                          {initials}
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="font-display text-[14px] font-semibold text-[#102A43] truncate">
                          {doc.name}
                        </p>
                        <p className="text-[12px] text-[#8293A5]">Demo Physician</p>
                      </div>
                    </div>

                    <p className="mt-3 text-[13px] font-medium text-[#149A8A] leading-snug">
                      {doc.specialty}
                    </p>
                    <p className="mt-1 text-[12px] text-[#8293A5] leading-snug">{doc.hospital}</p>
                  </div>

                  <div className="pt-3 border-t border-slate-200/60 space-y-3">
                    <p className="text-[12px] font-mono text-[#243B53] tabular-nums">
                      Next: {doc.nextAvailable || 'Tomorrow · 10:00 AM'}
                    </p>
                    <button
                      type="button"
                      onClick={() => onBookAppointment(doc.id)}
                      className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#102A43] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1A365D] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Calendar className="h-3.5 w-3.5 text-[#19B6A4]" />
                      <span>Book Appointment</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Security Section */}
      <section id="security" className="relative z-10 mx-auto max-w-7xl px-6 pb-20">
        <div className="spatial-glass-navy rounded-3xl p-8 sm:p-12 text-white">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#19B6A4]">
                <Lock className="h-4 w-4" />
                <span>Clinical Privacy &amp; Governance</span>
              </div>
              <h2 className="mt-2 font-display text-[24px] sm:text-[28px] font-semibold tracking-[-0.02em] leading-[1.25]">
                Consent-gated access and transparent AI boundaries.
              </h2>
              <p className="mt-3 text-[15px] text-slate-300 leading-[1.65]">
                Doctors cannot inspect your timeline or documents until you explicitly authorize
                access, and you can revoke sharing at any moment. Every AI insight is clearly labeled
                as informational support—never an autonomous diagnosis.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenAuth('register', 'patient')}
              className="shrink-0 rounded-xl bg-white px-6 py-3.5 text-sm font-semibold text-[#102A43] hover:bg-[#DFF7F4] transition-colors cursor-pointer whitespace-nowrap shadow-lg"
            >
              Create Your Vault
            </button>
          </div>
        </div>
      </section>

      {/* Quiet Floating Glass Footer */}
      <footer className="relative z-10 mx-auto max-w-7xl px-6 pb-8">
        <div className="spatial-glass rounded-2xl px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[13px] text-[#243B53]/75">
          <BrandMark />
          <p className="text-center">
            Informational health record platform. AI analysis does not replace licensed medical
            evaluation.
          </p>
          <p className="tabular-nums font-mono">© 2026 MediVault AI</p>
        </div>
      </footer>
    </div>
  );
};

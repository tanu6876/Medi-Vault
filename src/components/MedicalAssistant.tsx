import React, { useState } from 'react';
import { Loader2, Send, ShieldAlert, Sparkles } from 'lucide-react';
import { AssistantMessage, MedicalRecord, PatientProfile } from '../types/medical';

interface MedicalAssistantProps {
  patient: PatientProfile;
  records: MedicalRecord[];
}

const STARTER_PROMPTS = [
  'Explain my November 2026 Lipid & Metabolic Panel in plain English.',
  'How have my LDL Cholesterol and Vitamin D changed from 2025 to 2026?',
  'What questions should I ask Dr. Vance at my December follow-up?',
];

export const MedicalAssistant: React.FC<MedicalAssistantProps> = ({ patient, records }) => {
  const [messages, setMessages] = useState<AssistantMessage[]>([
    {
      id: 'init-1',
      role: 'assistant',
      timestamp: 'Now',
      content: `Hello ${patient.name.split(' ')[0]}. I can help translate terminology from your ${records.length} stored medical records, summarize biomarker changes across dates, and prepare questions for your next doctor visit. Remember that all insights are informational and do not replace clinical advice.`,
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const sendQuestion = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || loading) return;

    setError('');
    const userMsg: AssistantMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: trimmed,
          patientProfile: {
            name: patient.name,
            age: patient.age,
            gender: patient.gender,
            allergies: patient.allergies,
            chronicConditions: patient.chronicConditions,
          },
          recordsContext: records.map((r) => ({
            testDate: r.testDate,
            title: r.title,
            documentType: r.documentType,
            hospitalOrLab: r.hospitalOrLab,
            keyFindingsSummary: r.keyFindingsSummary,
            extractedValues: r.extractedValues,
          })),
          history: nextMessages.slice(-6).map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Assistant failed to respond.');
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: data.reply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to reach AI Medical Assistant.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-5">
      <div>
        <h2 className="font-display text-[22px] font-semibold text-[#102A43]">AI Medical Assistant</h2>
        <p className="text-sm text-[#8293A5] mt-1">
          Ask questions grounded in your uploaded lab panels, scans, and prescriptions.
        </p>
      </div>

      {/* Disclaimer Banner */}
      <div className="spatial-glass rounded-2xl px-4 py-3 flex items-start gap-2.5 text-xs text-[#243B53]">
        <ShieldAlert className="h-4 w-4 text-[#19B6A4] shrink-0 mt-0.5" />
        <span>
          <strong className="text-[#102A43]">Informational Support Only:</strong> This assistant
          explains your documented records and never provides medical diagnoses or medication
          changes.
        </span>
      </div>

      {/* Chat Viewport */}
      <div className="spatial-glass-elevated rounded-3xl flex flex-col h-[520px] overflow-hidden">
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                  msg.role === 'user'
                    ? 'bg-[#102A43] text-white'
                    : 'bg-[#F7FAFC] border border-slate-200 text-[#243B53]'
                }`}
              >
                {msg.role === 'assistant' && (
                  <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[#149A8A] mb-1">
                    <Sparkles className="h-3 w-3" />
                    <span>MediVault Assistant · {msg.timestamp}</span>
                  </div>
                )}
                {msg.content}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="rounded-2xl border border-slate-200 bg-[#F7FAFC] px-4 py-3 text-xs text-[#8293A5] flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin text-[#19B6A4]" />
                <span>Reviewing your medical records...</span>
              </div>
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
              {error}
            </div>
          )}
        </div>

        {/* Starter Prompts */}
        <div className="border-t border-slate-100 px-5 py-2.5 flex flex-wrap gap-2 bg-[#F7FAFC]/60">
          {STARTER_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => sendQuestion(prompt)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-[#243B53] hover:border-[#19B6A4] hover:text-[#102A43] transition-colors cursor-pointer text-left"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendQuestion(input);
          }}
          className="border-t border-slate-200 p-3.5 flex items-center gap-2.5"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about a lab result, reference range, or medication history..."
            className="flex-1 rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-[#102A43] focus:border-[#19B6A4] focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#102A43] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1A365D] disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Send className="h-4 w-4" />
            <span>Ask</span>
          </button>
        </form>
      </div>
    </div>
  );
};

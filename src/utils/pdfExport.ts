import { jsPDF } from 'jspdf';
import {
  ClinicalNote,
  ClinicalSummaryData,
  ClinicalSummarySectionItem,
  PatientProfile,
} from '../types/medical';

export function exportClinicalSummaryPdf(
  patient: PatientProfile,
  summary: ClinicalSummaryData,
  doctorName: string,
  additionalNotes: ClinicalNote[]
) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 48;
  const maxLineWidth = pageWidth - margin * 2;
  let y = 52;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 54) {
      doc.addPage();
      y = 52;
    }
  };

  // Top Header Band
  doc.setFillColor(16, 42, 67); // Deep Navy #102A43
  doc.rect(0, 0, pageWidth, 84, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('MediVault AI — Clinical Summary Dossier', margin, 36);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(223, 247, 244); // Soft Cyan
  doc.text(
    `Generated: ${summary.generatedAt}   |   Synthesis: ${summary.generatedBy}   |   Reviewing Clinician: ${doctorName}`,
    margin,
    58
  );

  y = 112;

  // Patient Profile Box
  doc.setDrawColor(210, 220, 230);
  doc.setFillColor(247, 250, 252);
  doc.roundedRect(margin, y, maxLineWidth, 72, 4, 4, 'FD');

  doc.setTextColor(16, 42, 67);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(`Patient: ${patient.name}  (${patient.age}y, ${patient.gender})`, margin + 14, y + 22);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(36, 59, 83);
  doc.text(
    `Blood Group: ${patient.bloodGroup}   |   Height/Weight: ${patient.height}, ${patient.weight}   |   Primary MD: ${patient.primaryPhysician}`,
    margin + 14,
    y + 40
  );
  doc.text(
    `Allergies: ${patient.allergies.join(', ') || 'None documented'}   |   Conditions: ${patient.chronicConditions.join(', ') || 'None'}`,
    margin + 14,
    y + 56
  );

  y += 94;

  const renderSection = (title: string, items: ClinicalSummarySectionItem[]) => {
    ensureSpace(46);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11.5);
    doc.setTextColor(16, 42, 67);
    doc.text(title, margin, y);
    y += 6;
    doc.setDrawColor(25, 182, 164); // Medical Teal
    doc.setLineWidth(1);
    doc.line(margin, y, margin + 110, y);
    y += 14;

    if (!items.length) {
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(9.5);
      doc.setTextColor(130, 147, 165);
      doc.text('No documented items in this category.', margin, y);
      y += 18;
      return;
    }

    items.forEach((item) => {
      const statementLines = doc.splitTextToSize(`• ${item.statement}`, maxLineWidth);
      const sourceLine = `   Source: ${item.sourceDocument} (${item.sourceDate})`;
      ensureSpace(statementLines.length * 13 + 22);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(36, 59, 83);
      doc.text(statementLines, margin, y);
      y += statementLines.length * 13;

      doc.setFont('helvetica', 'italic');
      doc.setFontSize(8.5);
      doc.setTextColor(100, 118, 138);
      doc.text(sourceLine, margin, y);
      y += 16;
    });

    y += 6;
  };

  renderSection('1. Documented Medical History', summary.documentedMedicalHistory);
  renderSection('2. Previous Investigations', summary.previousInvestigations);
  renderSection('3. Historical Abnormal Findings', summary.historicalAbnormalFindings);
  renderSection('4. Medication History', summary.medicationHistory);
  renderSection('5. Changes in Available Test Results', summary.changesInResults);

  // Important Observations
  ensureSpace(50);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  doc.setTextColor(16, 42, 67);
  doc.text('6. Important Clinical Observations', margin, y);
  y += 18;
  summary.importantObservations.forEach((obs) => {
    const lines = doc.splitTextToSize(`• ${obs}`, maxLineWidth);
    ensureSpace(lines.length * 13 + 8);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(36, 59, 83);
    doc.text(lines, margin, y);
    y += lines.length * 13 + 5;
  });
  y += 8;

  renderSection('7. Records Requiring Doctor Review', summary.recordsRequiringReview);

  if (additionalNotes.length > 0) {
    ensureSpace(54);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11.5);
    doc.setTextColor(16, 42, 67);
    doc.text('8. Authorized Physician Clinical Notes', margin, y);
    y += 18;

    additionalNotes.forEach((n) => {
      const lines = doc.splitTextToSize(`${n.note}`, maxLineWidth);
      ensureSpace(lines.length * 13 + 26);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(20, 154, 138);
      doc.text(`${n.doctorName} (${n.specialty}) — ${n.date}`, margin, y);
      y += 13;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(36, 59, 83);
      doc.text(lines, margin, y);
      y += lines.length * 13 + 12;
    });
  }

  // Disclaimer Footer
  ensureSpace(44);
  doc.setDrawColor(220, 228, 236);
  doc.line(margin, y + 4, pageWidth - margin, y + 4);
  y += 18;
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8);
  doc.setTextColor(130, 147, 165);
  const disclaimer = doc.splitTextToSize(
    'Clinical Disclaimer: MediVault AI compiles and structures patient-provided records for authorized clinician review. AI-generated summaries are informational decision-support tools and do not constitute an autonomous medical diagnosis.',
    maxLineWidth
  );
  doc.text(disclaimer, margin, y);

  const safeName = patient.name.toLowerCase().replace(/[^a-z0-9]+/g, '_');
  doc.save(`MediVault_Clinical_Summary_${safeName}_${summary.generatedAt}.pdf`);
}

import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '15mb' }));

  app.get('/api/health', (_req, res) => {
    const hasKey = Boolean(
      process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'
    );
    res.json({ ok: true, aiConfigured: hasKey });
  });

  // 1. Analyze an uploaded or selected medical document via Gemini AI
  app.post('/api/analyze-report', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({
        error:
          'Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets to run live AI document analysis.',
      });
    }

    try {
      const {
        title,
        documentType,
        category,
        testDate,
        hospitalOrLab,
        rawDocumentText,
        fileBase64,
        mimeType,
      } = req.body ?? {};

      if (!rawDocumentText && !fileBase64) {
        return res.status(400).json({
          error: 'Please provide either an uploaded document file or report text to analyze.',
        });
      }

      const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];

      if (fileBase64 && typeof fileBase64 === 'string') {
        const normalizedMime =
          typeof mimeType === 'string' && ALLOWED_MIME_TYPES.has(mimeType.toLowerCase())
            ? mimeType.toLowerCase() === 'image/jpg'
              ? 'image/jpeg'
              : mimeType.toLowerCase()
            : null;

        if (!normalizedMime) {
          return res.status(400).json({
            error: 'Unsupported file MIME type. Accepted formats: PDF, JPG, JPEG, PNG, WEBP.',
          });
        }
        // Strip optional data URI prefix safely
        const cleanBase64 = fileBase64.includes(',') ? fileBase64.split(',')[1] : fileBase64;
        if (cleanBase64.length > 14 * 1024 * 1024) {
          return res.status(413).json({
            error: 'Uploaded file exceeds the 10MB analysis limit.',
          });
        }
        parts.push({
          inlineData: {
            mimeType: normalizedMime,
            data: cleanBase64,
          },
        });
      }

      const promptText = `You are a clinical medical record extraction assistant for MediVault AI.
Analyze the provided medical document carefully and accurately.
Context metadata supplied by user:
- Title: ${typeof title === 'string' ? title : 'Medical Document'}
- Document Type: ${typeof documentType === 'string' ? documentType : 'Unknown'}
- Category: ${typeof category === 'string' ? category : 'General Medicine'}
- Test Date: ${typeof testDate === 'string' ? testDate : 'Unknown'}
- Facility/Lab: ${typeof hospitalOrLab === 'string' ? hospitalOrLab : 'Unknown'}
${typeof rawDocumentText === 'string' && rawDocumentText.trim() ? `\nDocument Text:\n${rawDocumentText.slice(0, 12000)}` : ''}

CRITICAL CLINICAL SAFETY RULES:
1. Only extract factual parameters, measurements, or findings that actually appear in the document or image. Never invent lab values that are not visible.
2. Clearly separate factual extracted data from informational plain-language explanations.
3. Never present any AI observation as a confirmed medical diagnosis. Always frame explanations as educational information requiring licensed physician review.
4. For each extracted value, classify status strictly as 'normal', 'high', 'low', or 'borderline' based on the reference range shown (or standard adult range if applicable).`;

      parts.push({ text: promptText });

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: { parts },
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              keyFindingsSummary: {
                type: Type.STRING,
                description: 'One concise factual sentence summarizing the key content of this report.',
              },
              extractedValues: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    parameter: { type: Type.STRING },
                    value: { type: Type.STRING },
                    numericValue: { type: Type.NUMBER },
                    unit: { type: Type.STRING },
                    referenceRange: { type: Type.STRING },
                    status: {
                      type: Type.STRING,
                      description: "One of 'normal', 'high', 'low', or 'borderline'",
                    },
                  },
                  required: ['parameter', 'value', 'unit', 'referenceRange', 'status'],
                },
              },
              importantObservations: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              simpleExplanation: {
                type: Type.STRING,
                description:
                  'Plain-language informational explanation for the patient, explicitly non-diagnostic and recommending physician review.',
              },
            },
            required: [
              'keyFindingsSummary',
              'extractedValues',
              'importantObservations',
              'simpleExplanation',
            ],
          },
        },
      });

      const rawJson = (response.text ?? '{}').trim();
      const parsed = JSON.parse(rawJson);
      res.json({ analysis: parsed, source: 'Gemini AI' });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to analyze medical document.';
      res.status(500).json({ error: message });
    }
  });

  // 2. Patient AI Medical Assistant chat
  app.post('/api/assistant', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({
        error:
          'Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets to use the live AI Medical Assistant.',
      });
    }

    try {
      const { question, patientProfile, recordsContext, history } = req.body ?? {};
      if (!question || typeof question !== 'string' || !question.trim()) {
        return res.status(400).json({ error: 'Question is required.' });
      }

      const contextDigest = Array.isArray(recordsContext)
        ? recordsContext
            .slice(0, 12)
            .map(
              (r: Record<string, unknown>) =>
                `[${r.testDate}] ${r.title} (${r.documentType}, ${r.hospitalOrLab}): ${r.keyFindingsSummary}\nValues: ${JSON.stringify(
                  r.extractedValues ?? []
                )}`
            )
            .join('\n\n')
        : '';

      const conversationHistory = Array.isArray(history)
        ? history
            .slice(-6)
            .map((m: { role?: string; content?: string }) => `${m.role === 'user' ? 'Patient' : 'Assistant'}: ${m.content}`)
            .join('\n')
        : '';

      const systemInstruction = `You are the MediVault AI Medical Literacy Assistant.
Your role is to help patients understand their documented medical records, lab terminology, and longitudinal health trends in clear, calm, respectful language.
STRICT SAFETY RULES:
- Cite specific report dates and values from the patient's provided records whenever answering.
- Never fabricate test results that are not in the records provided.
- Never diagnose conditions, prescribe medications, or instruct the patient to start/stop medication.
- Always conclude with a concise reminder that these insights are informational and should be reviewed with their healthcare provider.`;

      const prompt = `Patient Profile: ${JSON.stringify(patientProfile ?? {})}

Authorized Medical Records Context:
${contextDigest || 'No records provided.'}

Recent Conversation:
${conversationHistory || 'None'}

Patient Question: ${question.trim()}`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      res.json({
        reply: response.text ?? 'I could not generate a response from the provided records.',
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Assistant request failed.';
      res.status(500).json({ error: message });
    }
  });

  // 3. Doctor AI Clinical Summary Synthesizer
  app.post('/api/clinical-summary', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({
        error:
          'Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets to synthesize a live AI clinical summary.',
      });
    }

    try {
      const { patientProfile, records, prescriptions } = req.body ?? {};
      if (!patientProfile || !Array.isArray(records)) {
        return res.status(400).json({ error: 'Patient profile and medical records are required.' });
      }

      const recordsDigest = records
        .map(
          (r: Record<string, unknown>) =>
            `- Date: ${r.testDate} | Doc: ${r.title} (${r.documentType}) | Facility: ${r.hospitalOrLab} | ReviewStatus: ${r.doctorReviewStatus}\n  Summary: ${r.keyFindingsSummary}\n  Values: ${JSON.stringify(
              r.extractedValues ?? []
            )}\n  Observations: ${JSON.stringify(r.importantObservations ?? [])}`
        )
        .join('\n');

      const prompt = `Synthesize a structured, physician-grade longitudinal clinical summary for the patient below.
Every clinical statement MUST cite its exact sourceDate (YYYY-MM-DD) and sourceDocument title from the provided records. Do not invent facts or dates.

Patient Profile: ${JSON.stringify(patientProfile)}
Prescriptions: ${JSON.stringify(prescriptions ?? [])}
Medical Records:
${recordsDigest}`;

      const itemSchema = {
        type: Type.OBJECT,
        properties: {
          statement: { type: Type.STRING },
          sourceDate: { type: Type.STRING },
          sourceDocument: { type: Type.STRING },
        },
        required: ['statement', 'sourceDate', 'sourceDocument'],
      };

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            'You are a clinical documentation synthesizer assisting an authorized physician. Produce concise, objective, source-cited clinical summaries. Highlight longitudinal deltas and unreviewed records accurately.',
          thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              documentedMedicalHistory: { type: Type.ARRAY, items: itemSchema },
              previousInvestigations: { type: Type.ARRAY, items: itemSchema },
              historicalAbnormalFindings: { type: Type.ARRAY, items: itemSchema },
              medicationHistory: { type: Type.ARRAY, items: itemSchema },
              changesInResults: { type: Type.ARRAY, items: itemSchema },
              importantObservations: { type: Type.ARRAY, items: { type: Type.STRING } },
              recordsRequiringReview: { type: Type.ARRAY, items: itemSchema },
            },
            required: [
              'documentedMedicalHistory',
              'previousInvestigations',
              'historicalAbnormalFindings',
              'medicationHistory',
              'changesInResults',
              'importantObservations',
              'recordsRequiringReview',
            ],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json({
        summary: {
          patientId: patientProfile.id,
          generatedAt: new Date().toISOString().split('T')[0],
          generatedBy: 'Gemini AI',
          ...parsed,
        },
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Clinical summary generation failed.';
      res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const PORT = 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MediVault AI server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();

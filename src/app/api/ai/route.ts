import { NextRequest, NextResponse } from 'next/server';
import { screenComplaintLocally, processCitizenAssistantMessage } from '@/lib/gemini';
import { checkRateLimit, getClientIp, rateLimitResponse } from '@/lib/rateLimit';
import { sanitizeMultiline, sanitizeSingleLine } from '@/lib/sanitize';

export async function POST(req: NextRequest) {
  const limit = await checkRateLimit(`ai:${getClientIp(req)}`, { limit: 20, windowMs: 60_000 });
  if (!limit.allowed) return rateLimitResponse(limit.resetInSeconds);

  try {
    const body = await req.json();
    const action = body?.action;
    const language = body?.language === 'te' ? 'te' : 'en';
    const text = sanitizeMultiline(body?.text, 2000);
    const title = sanitizeSingleLine(body?.title, 200);
    const description = sanitizeMultiline(body?.description, 2000);
    const existingComplaints = Array.isArray(body?.existingComplaints)
      ? body.existingComplaints.slice(0, 50)
      : [];

    const apiKey = process.env.GEMINI_API_KEY;

    if (action === 'chat') {
      if (!text) {
        return NextResponse.json({ error: 'Message text is required.' }, { status: 400 });
      }

      if (apiKey) {
        try {
          const response = await fetch(
            'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent',
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'x-goog-api-key': apiKey,
              },
              body: JSON.stringify({
                contents: [
                  {
                    parts: [
                      {
                        text: `You are the official LOKSETU GovTech Citizen Assistant for Telangana public services.
Act responsibly, respectfully, and neutrally.
Do not invent government schemes or fake links.
Help the citizen structure their grievance or find verified public services.
Citizen message: ${JSON.stringify(text)}
Language requested: ${language}`,
                      },
                    ],
                  },
                ],
                generationConfig: {
                  temperature: 0.2,
                  maxOutputTokens: 600,
                },
              }),
            }
          );

          if (response.ok) {
            const data = await response.json();
            const geminiText = data.candidates?.[0]?.content?.parts?.[0]?.text;
            if (geminiText) {
              const localResult = processCitizenAssistantMessage(text, language, existingComplaints);
              return NextResponse.json({
                success: true,
                replyText: geminiText,
                draftComplaint: localResult.draftComplaint,
                engine: 'gemini-1.5-flash',
              });
            }
          }
        } catch (err) {
          console.warn('Gemini API fetch error, falling back to local GovTech engine:', err);
        }
      }

      const result = processCitizenAssistantMessage(text, language, existingComplaints);
      return NextResponse.json({
        success: true,
        replyText: result.replyText,
        replyTextTe: result.replyTextTe,
        draftComplaint: result.draftComplaint,
        engine: 'loksetu-govtech-rules-v2',
      });
    }

    if (action === 'screen') {
      const targetTitle = title || text;
      const targetDescription = description || text;
      if (!targetTitle && !targetDescription) {
        return NextResponse.json({ error: 'Complaint text is required.' }, { status: 400 });
      }
      const assessment = screenComplaintLocally(targetTitle, targetDescription, existingComplaints);
      return NextResponse.json({
        success: true,
        assessment,
        engine: 'loksetu-screener-v1',
      });
    }

    return NextResponse.json({ error: 'Invalid action specified' }, { status: 400 });
  } catch (error) {
    console.error('AI route error:', error);
    return NextResponse.json({ error: 'Internal AI processing error' }, { status: 500 });
  }
}

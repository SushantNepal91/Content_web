export const dynamic = 'force-dynamic';
import { NextRequest, NextResponse } from 'next/server';
import { getTokenFromRequest } from '@/lib/auth/middleware';
import { verifyAccessToken } from '@/lib/auth/jwt';

function heuristicScore(text: string) {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length < 20) return { score: 0, label: 'Not enough text', confidence: 'low' };
  const sentences = text.split(/[.!?]+/).map((s) => s.trim()).filter(Boolean);
  const avgSentenceLength = words.length / Math.max(sentences.length, 1);
  const uniqueWords = new Set(words.map((w) => w.toLowerCase().replace(/[^a-z0-9]/g, ''))).size;
  const variety = uniqueWords / words.length;
  let score = 50;
  if (avgSentenceLength > 18 && avgSentenceLength < 26) score += 12;
  if (variety < 0.55) score += 18;
  if (/[—]/.test(text)) score += 4;
  if (/\b(in conclusion|additionally|moreover|furthermore|it is important to note)\b/i.test(text)) score += 8;
  score = Math.max(0, Math.min(96, Math.round(score)));
  return { score, label: score >= 70 ? 'High likelihood' : score >= 45 ? 'Possible AI patterns' : 'Low likelihood', confidence: words.length >= 100 ? 'medium' : 'low' };
}

export async function POST(req: NextRequest) {
  const token = getTokenFromRequest(req);
  if (!token) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  try {
    const user = verifyAccessToken(token);
    if (!['admin', 'super_admin'].includes(user.role)) return NextResponse.json({ success: false, error: 'Insufficient permissions' }, { status: 403 });
  } catch { return NextResponse.json({ success: false, error: 'Invalid token' }, { status: 401 }); }

  const { text } = await req.json();
  const cleanText = typeof text === 'string' ? text.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim() : '';
  if (cleanText.length < 20) return NextResponse.json({ success: false, error: 'Add at least 20 characters of content' }, { status: 400 });

  const fallback = heuristicScore(cleanText);
  const hfToken = process.env.HF_API_TOKEN;
  const hfModel = process.env.HF_AI_DETECTION_MODEL || 'openai-community/roberta-base-openai-detector';

  if (hfToken) {
    try {
      const response = await fetch(`https://api-inference.huggingface.co/models/${hfModel}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${hfToken}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ inputs: cleanText.slice(0, 4000) }),
      });
      if (response.ok) {
        const result = await response.json();
        const groups = Array.isArray(result) ? (Array.isArray(result[0]) ? result[0] : result) : [];
        const ai = groups.find((item: { label: string }) => /fake|ai|machine/i.test(item.label)) || groups[1];
        const score = ai ? Math.round(Number(ai.score || 0) * 100) : fallback.score;
        return NextResponse.json({ success: true, data: { score, label: score >= 70 ? 'High likelihood' : score >= 45 ? 'Possible AI patterns' : 'Low likelihood', confidence: 'model-assisted', method: 'huggingface-open-model' } });
      }
    } catch {}
  }

  return NextResponse.json({ success: true, data: { ...fallback, method: 'local-heuristic' } });
}

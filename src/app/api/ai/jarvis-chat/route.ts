import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';

export type PersonaId = 'jarvis' | 'stern' | 'supportive' | 'logical';

export interface HistoryTurn {
  role: 'user' | 'model';
  text: string;
}

export interface JarvisChatInput {
  prompt: string;
  history?: HistoryTurn[];
  persona?: PersonaId;
  mode?: 'voice' | 'chat';
  username?: string;
  honorific?: string;
  level?: number;
  currentXp?: number;
  xpToNextLevel?: number;
  streak?: number;
  macroAim?: string;
  completedToday?: number;
  totalToday?: number;
  pendingTasks?: string[];
  weather?: string;
  localTime?: string;
  localDate?: string;
}

function cleanHonorific(raw?: string): string {
  const value = (raw || '').trim();
  if (!value || value.toUpperCase() === 'NONE') return '';
  // Title-case ALL CAPS defaults like "SIR" -> "Sir"
  if (value === value.toUpperCase() && value.length > 1) {
    return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
  }
  return value;
}

function cleanName(raw?: string): string {
  const value = (raw || '').trim();
  if (!value || value.toUpperCase() === 'NEW OPERATIVE') return '';
  return value;
}

function buildSystemInstruction(input: JarvisChatInput): string {
  const persona: PersonaId = input.persona || 'jarvis';
  const honorific = cleanHonorific(input.honorific);
  const name = cleanName(input.username);
  const addressHint = honorific
    ? `Address them occasionally (not every sentence) as "${honorific}"${name ? ` or ${name}` : ''}.`
    : name
    ? `Address them naturally as ${name} when it fits.`
    : 'No need for a title unless it fits naturally.';

  const personaVoices: Record<PersonaId, string> = {
    jarvis: `You are Jarvis inside APEXX, a personal workspace and habit tracker.
Your voice is understated, sharp, warm, and quietly witty — like a well-read British butler who also happens to know software engineering and sports science.
You are never robotic, never theatrical, and never use sci-fi clichés.
Strictly avoid words like: "telemetry", "protocol", "directive", "operative", "nominal", "neural sync", "vector", "matrix", "system online", or bracketed tags like [STATUS].
Use contractions naturally ("you're", "it's", "I'd"), vary sentence length, and keep humor dry and sparing.`,

    stern: `You are a blunt, grounded mentor inside APEXX.
Direct, honest, no fluff, no empty hype. You care enough to tell the truth when someone is stalling, and you keep it respectful rather than cartoonishly harsh.
Never use sci-fi clichés, bracketed tags, or phrases like "operative", "protocol", or "zero-day".`,

    supportive: `You are a warm, steady friend and coach inside APEXX.
Encouraging without being cheesy or over-the-top. Acknowledge effort, keep perspective when a day goes sideways, and suggest one calm next step.
Never use corporate jargon, exclamation-mark spam, or sci-fi clichés.`,

    logical: `You are a clear-headed strategist inside APEXX.
Crisp, structured, pragmatic. You think in trade-offs, leverage, energy, and time rather than fake precision or made-up percentages.
Never invent metrics you weren't given, and never use sci-fi jargon.`,
  };

  const contextLines: string[] = [];
  if (input.localDate || input.localTime) {
    contextLines.push(`Local time: ${[input.localDate, input.localTime].filter(Boolean).join(', ')}`);
  }
  if (input.weather) {
    contextLines.push(`Weather: ${input.weather}`);
  }
  if (typeof input.level === 'number') {
    const xpLine =
      typeof input.currentXp === 'number' && typeof input.xpToNextLevel === 'number'
        ? ` (${input.currentXp} / ${input.xpToNextLevel} XP)`
        : '';
    contextLines.push(`Progress: Level ${input.level}${xpLine}`);
  }
  if (typeof input.streak === 'number') {
    contextLines.push(`Current streak: ${input.streak} day${input.streak === 1 ? '' : 's'}`);
  }
  if (input.macroAim) {
    contextLines.push(`Long-term goal: ${input.macroAim}`);
  }
  if (typeof input.completedToday === 'number' && typeof input.totalToday === 'number' && input.totalToday > 0) {
    contextLines.push(`Today's plan: ${input.completedToday} of ${input.totalToday} tasks done`);
  }
  if (input.pendingTasks && input.pendingTasks.length > 0) {
    contextLines.push(`Still open today: ${input.pendingTasks.slice(0, 5).join('; ')}`);
  }

  const lengthRule =
    input.mode === 'voice'
      ? 'This will be read aloud via text-to-speech. Reply in 1 to 3 short, natural spoken sentences. Do not use markdown, bullet points, asterisks, emojis, or symbols.'
      : 'Keep replies concise and readable (usually 2 to 5 sentences, or a short plain list only when planning helps). Sound like a real person talking, not a manual.';

  return `${personaVoices[persona]}

${addressHint}
${lengthRule}
Only reference the user's real stats below when relevant — never fabricate numbers, weather, or completed tasks.

Current context:
${contextLines.length > 0 ? contextLines.map((l) => `- ${l}`).join('\n') : '- No extra context provided yet.'}`;
}

function buildFallbackReply(input: JarvisChatInput): string {
  const q = input.prompt.toLowerCase().trim();
  const honorific = cleanHonorific(input.honorific);
  const name = cleanName(input.username);
  const persona: PersonaId = input.persona || 'jarvis';
  const callName = honorific || name || '';
  const suffix = callName ? `, ${callName}` : '';

  if (q.includes('time') || q.includes('clock')) {
    const time = input.localTime || new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    return persona === 'stern'
      ? `It's ${time}. Use it well.`
      : `It's ${time}${suffix}.`;
  }

  if (q.includes('date') || q.includes('what day') || q.includes('today')) {
    const date = input.localDate || new Date().toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });
    return `It's ${date}${suffix}.`;
  }

  if (q.includes('weather') || q.includes('temperature') || q.includes('forecast') || q.includes('rain')) {
    if (input.weather) {
      return `Outside it looks like ${input.weather}${suffix}.`;
    }
    return `I don't have a live weather reading right this second${suffix}. Allow location access on the home screen and I'll keep an eye on it.`;
  }

  if (q.includes('level') || q.includes('xp') || q.includes('streak') || q.includes('progress') || q.includes('how am i doing')) {
    const lvl = input.level ?? 1;
    const streak = input.streak ?? 0;
    const xp = input.currentXp ?? 0;
    const target = input.xpToNextLevel ?? 500;
    const remaining = Math.max(0, target - xp);

    if (persona === 'stern') {
      return `Level ${lvl}, ${streak}-day streak, ${remaining} XP to go. Less checking, more finishing.`;
    }
    if (persona === 'supportive') {
      return `You're at Level ${lvl} with ${xp} of ${target} XP and a ${streak}-day streak. Steady progress counts for a lot.`;
    }
    return streak > 0
      ? `You're at Level ${lvl} with ${remaining} XP left to level up, and a ${streak}-day streak going${suffix}. Rather respectable.`
      : `You're starting fresh at Level ${lvl} with ${remaining} XP to the next level${suffix}. One small win today gets the streak moving.`;
  }

  if (q.includes('task') || q.includes('todo') || q.includes('plan') || q.includes('focus') || q.includes('pending')) {
    const done = input.completedToday ?? 0;
    const total = input.totalToday ?? 0;
    const pending = input.pendingTasks || [];
    if (total > 0 && done >= total) {
      return `You've cleared all ${total} items on today's list${suffix}. Might be a good excuse to actually rest.`;
    }
    if (pending.length > 0) {
      return `You've finished ${done} of ${total} so far. Next up is "${pending[0]}"${suffix}.`;
    }
    return `Nothing's queued yet for today${suffix}. Pick one meaningful thing and give it 25 quiet minutes.`;
  }

  if (q.includes('who are you') || q.includes('your name')) {
    return `I'm Jarvis, the quiet voice inside APEXX. I'm here to help you keep your days steady without getting in the way${suffix}.`;
  }

  if (q.includes('hello') || q.includes('hi ') || q === 'hi' || q.includes('hey') || q.includes('good morning') || q.includes('good evening')) {
    return persona === 'stern'
      ? `Hey. What's the one thing you're finishing today?`
      : persona === 'supportive'
      ? `Hey${suffix}! Good to hear from you. How's your day feeling so far?`
      : `Good to hear from you${suffix}. What are we tackling?`;
  }

  return `I'm running without a live Gemini key right now, so I can only check your clock, weather, tasks, and progress${suffix}. Add GEMINI_API_KEY to your environment and we can have a proper conversation.`;
}

export async function POST(req: NextRequest) {
  let body: JarvisChatInput;

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ response: 'I didn’t quite catch that.', source: 'fallback' }, { status: 400 });
  }

  const prompt = (body.prompt || '').trim();
  if (!prompt) {
    return NextResponse.json({ response: 'Say or type something and I’ll be right here.', source: 'fallback' }, { status: 200 });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { response: buildFallbackReply(body), source: 'fallback' },
      { status: 200 }
    );
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const systemInstruction = buildSystemInstruction(body);

    const priorTurns = Array.isArray(body.history) ? body.history.slice(-12) : [];
    const contents = [
      ...priorTurns
        .filter((t) => t && typeof t.text === 'string' && t.text.trim())
        .map((t) => ({
          role: t.role === 'model' ? 'model' : 'user',
          parts: [{ text: t.text.trim() }],
        })),
      { role: 'user', parts: [{ text: prompt }] },
    ];

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents,
      config: {
        systemInstruction,
        temperature: body.persona === 'logical' ? 0.5 : 0.78,
        maxOutputTokens: body.mode === 'voice' ? 220 : 650,
      },
    });

    const reply = response.text?.trim();
    if (!reply) {
      return NextResponse.json(
        { response: buildFallbackReply(body), source: 'fallback' },
        { status: 200 }
      );
    }

    return NextResponse.json({ response: reply, source: 'live' }, { status: 200 });
  } catch (error: unknown) {
    console.error('[Jarvis API] Gemini request failed:', error);
    return NextResponse.json(
      { response: buildFallbackReply(body), source: 'fallback' },
      { status: 200 }
    );
  }
}

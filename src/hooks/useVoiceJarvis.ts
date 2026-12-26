'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useApexStore } from '@/store/useApexStore';
import { generateDailyQuotaForGoal } from '@/lib/targetQuotaEngine';
import { playJarvisActivate } from '@/lib/audioEngine';

export interface VoiceTurn {
  role: 'user' | 'model';
  text: string;
}

export interface VoiceJarvisState {
  isSupported: boolean;
  isListening: boolean;
  isSpeaking: boolean;
  isThinking: boolean;
  isOverlayOpen: boolean;
  transcript: string;
  jarvisResponse: string;
  statusMessage: string | null;
  source: 'live' | 'fallback' | null;
  openOverlay: () => void;
  toggleListening: () => void;
  triggerVoiceBriefing: () => void;
  stopSpeaking: () => void;
  closeOverlay: () => void;
  speakText: (text: string) => void;
  handleUserQuery: (query: string) => Promise<void>;
}

function stripForSpeech(text: string): string {
  return text
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/\*(.*?)\*/g, '$1')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/[#_~>]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function pickBestEnglishVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | undefined {
  if (!voices.length) return undefined;

  const scoreVoice = (v: SpeechSynthesisVoice): number => {
    const name = v.name.toLowerCase();
    const lang = v.lang.toLowerCase();
    if (!lang.startsWith('en')) return -100;

    let score = 0;
    // Prefer UK English for a subtle, natural Jarvis cadence
    if (lang === 'en-gb') score += 35;
    else if (lang === 'en-us') score += 15;
    else score += 10;

    // Prefer modern neural / natural voices
    if (name.includes('natural')) score += 40;
    if (name.includes('online')) score += 20;
    if (name.includes('neural')) score += 30;
    if (name.includes('google uk english male')) score += 45;
    if (name.includes('google uk english')) score += 30;
    if (name.includes('daniel') || name.includes('arthur') || name.includes('oliver') || name.includes('george') || name.includes('libby')) {
      score += 28;
    }
    if (name.includes('microsoft ryan') || name.includes('microsoft ryan online') || name.includes('microsoft alfie')) {
      score += 35;
    }
    if (name.includes('google')) score += 12;

    // Down-rank robotic legacy voices
    if (name.includes('espeak') || name.includes('compact') || name.includes('david')) score -= 10;
    return score;
  };

  return [...voices]
    .filter((v) => v.lang.toLowerCase().startsWith('en'))
    .sort((a, b) => scoreVoice(b) - scoreVoice(a))[0];
}

function formatHonorific(raw?: string): string {
  const value = (raw || '').trim();
  if (!value || value.toUpperCase() === 'NONE') return '';
  if (value === value.toUpperCase() && value.length > 1) {
    return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
  }
  return value;
}

export function useVoiceJarvis(): VoiceJarvisState {
  const [isSupported, setIsSupported] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [isOverlayOpen, setIsOverlayOpen] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [jarvisResponse, setJarvisResponse] = useState('');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [source, setSource] = useState<'live' | 'fallback' | null>(null);

  const recognitionRef = useRef<any>(null);
  const isListeningRef = useRef<boolean>(false);
  const restartTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const queryDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastProcessedQueryRef = useRef<{ text: string; at: number }>({ text: '', at: 0 });
  const historyRef = useRef<VoiceTurn[]>([]);
  const weatherCacheRef = useRef<string>('');

  const setListeningState = (active: boolean) => {
    isListeningRef.current = active;
    setIsListening(active);
  };

  // Fetch a lightweight real weather summary once per session (non-blocking)
  const ensureWeatherSummary = useCallback(async (): Promise<string> => {
    if (weatherCacheRef.current) return weatherCacheRef.current;
    try {
      const coords = await new Promise<{ lat: number; lon: number } | null>((resolve) => {
        if (typeof window === 'undefined' || !('geolocation' in navigator)) {
          resolve(null);
          return;
        }
        const timer = setTimeout(() => resolve(null), 2500);
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            clearTimeout(timer);
            resolve({ lat: pos.coords.latitude, lon: pos.coords.longitude });
          },
          () => {
            clearTimeout(timer);
            resolve(null);
          },
          { maximumAge: 600000, timeout: 2500 }
        );
      });

      if (!coords) return '';
      const res = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lon}&current=temperature_2m,relative_humidity_2m,weather_code&timezone=auto`
      );
      if (!res.ok) return '';
      const data = await res.json();
      const temp = Math.round(data.current?.temperature_2m ?? 0);
      const humidity = Math.round(data.current?.relative_humidity_2m ?? 0);
      const code = Number(data.current?.weather_code ?? 0);
      const desc =
        code === 0
          ? 'clear skies'
          : code <= 3
          ? 'partly cloudy'
          : code <= 48
          ? 'misty'
          : code <= 67
          ? 'rainy'
          : code <= 77
          ? 'snowy'
          : code <= 82
          ? 'rain showers'
          : 'stormy';
      const summary = `${temp}°C, ${desc}, ${humidity}% humidity`;
      weatherCacheRef.current = summary;
      return summary;
    } catch {
      return '';
    }
  }, []);

  const stopSpeaking = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, []);

  const speakText = useCallback((text: string) => {
    setJarvisResponse(text);
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    window.speechSynthesis.cancel();
    const cleanText = stripForSpeech(text);
    if (!cleanText) return;

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 0.98;
    utterance.pitch = 0.96;
    utterance.volume = 1.0;

    const preferredVoice = pickBestEnglishVoice(window.speechSynthesis.getVoices());
    if (preferredVoice) {
      utterance.voice = preferredVoice;
      utterance.lang = preferredVoice.lang;
    }

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  }, []);

  // Warm up browser voices list (Chrome loads them asynchronously)
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.getVoices();
    const handleVoices = () => {
      window.speechSynthesis.getVoices();
    };
    window.speechSynthesis.addEventListener?.('voiceschanged', handleVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', handleVoices);
    };
  }, []);

  const getContextPayload = useCallback(async () => {
    const state = useApexStore.getState();
    const quota = generateDailyQuotaForGoal(state.macroAim, state.level);
    const completedToday = quota.tasks.filter((t) => state.completedQuestIds.includes(t.id)).length;
    const pendingTasks = quota.tasks
      .filter((t) => !state.completedQuestIds.includes(t.id))
      .map((t) => t.title);
    const now = new Date();
    const weather = await ensureWeatherSummary();

    return {
      username: state.username,
      honorific: formatHonorific(state.honorific),
      level: state.level,
      currentXp: state.currentXp,
      xpToNextLevel: state.xpToNextLevel,
      streak: state.streak,
      macroAim: state.macroAim,
      completedToday,
      totalToday: quota.tasks.length,
      pendingTasks,
      weather,
      localTime: now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
      localDate: now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' }),
    };
  }, [ensureWeatherSummary]);

  const handleUserQuery = useCallback(
    async (queryText: string) => {
      const rawQuery = queryText.trim();
      const lower = rawQuery.toLowerCase();
      if (!lower) return;

      // Avoid double-firing the exact same phrase within 2 seconds
      const nowMs = Date.now();
      if (
        lower === lastProcessedQueryRef.current.text &&
        nowMs - lastProcessedQueryRef.current.at < 2000
      ) {
        return;
      }
      lastProcessedQueryRef.current = { text: lower, at: nowMs };

      // Fast local interrupt so user can stop speech immediately
      if (
        lower === 'stop' ||
        lower === 'quiet' ||
        lower === 'silence' ||
        lower === 'pause' ||
        lower === 'never mind' ||
        lower === 'nevermind' ||
        lower.includes('stop talking') ||
        lower.includes('be quiet') ||
        lower.includes('shut up')
      ) {
        stopSpeaking();
        const title = formatHonorific(useApexStore.getState().honorific);
        setJarvisResponse(title ? `Of course, ${title}. Standing by.` : 'Of course. Standing by.');
        return;
      }

      setIsOverlayOpen(true);
      setTranscript(rawQuery);
      setIsThinking(true);
      setStatusMessage(null);
      stopSpeaking();

      try {
        const context = await getContextPayload();
        const res = await fetch('/api/ai/jarvis-chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: rawQuery,
            history: historyRef.current.slice(-10),
            persona: 'jarvis',
            mode: 'voice',
            ...context,
          }),
        });

        const data = res.ok ? await res.json() : null;
        const reply =
          data?.response ||
          'I seem to have lost my train of thought for a moment. Mind saying that again?';

        setSource(data?.source || 'fallback');
        historyRef.current = [
          ...historyRef.current.slice(-10),
          { role: 'user', text: rawQuery },
          { role: 'model', text: reply },
        ];
        speakText(reply);
      } catch (err) {
        console.warn('[VoiceJarvis] Chat request failed:', err);
        setSource('fallback');
        speakText('Connection hiccup on my end. Try me again in a second.');
      } finally {
        setIsThinking(false);
      }
    },
    [getContextPayload, speakText, stopSpeaking]
  );

  const triggerVoiceBriefing = useCallback(async () => {
    playJarvisActivate();
    setIsOverlayOpen(true);
    setStatusMessage(null);

    const state = useApexStore.getState();
    const title = formatHonorific(state.honorific);
    const quota = generateDailyQuotaForGoal(state.macroAim, state.level);
    const completedToday = quota.tasks.filter((t) => state.completedQuestIds.includes(t.id)).length;
    const totalToday = quota.tasks.length;
    const remaining = Math.max(0, totalToday - completedToday);
    const hour = new Date().getHours();
    const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
    const address = title ? `, ${title}` : '';

    let speech = `${greeting}${address}. `;
    if (remaining === 0 && totalToday > 0) {
      speech += `You've already finished all ${totalToday} items on today's list. I'd say you've earned an easy evening.`;
    } else if (completedToday > 0) {
      speech += `You're ${completedToday} down with ${remaining} to go today, currently at Level ${state.level}.`;
    } else {
      speech += `Today's slate is clean — ${totalToday} tasks lined up, and you're at Level ${state.level}.`;
    }
    if (state.streak > 1) {
      speech += ` That streak's up to ${state.streak} days now.`;
    }

    speakText(speech);
  }, [speakText]);

  const openOverlay = useCallback(() => {
    setIsOverlayOpen(true);
    setStatusMessage(null);
    if (!jarvisResponse) {
      triggerVoiceBriefing();
    }
  }, [jarvisResponse, triggerVoiceBriefing]);

  // Speech recognition setup
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const SpeechRecognitionAPI =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognitionAPI) {
      setIsSupported(false);
      return;
    }

    setIsSupported(true);

    try {
      const recognition = new SpeechRecognitionAPI();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onresult = (event: any) => {
        let currentTranscript = '';
        let isFinalSentence = false;

        for (let i = event.resultIndex; i < event.results.length; i++) {
          currentTranscript += event.results[i][0].transcript;
          if (event.results[i].isFinal) isFinalSentence = true;
        }

        const trimmed = currentTranscript.trim();
        if (!trimmed) return;
        setTranscript(trimmed);

        if (queryDebounceRef.current) clearTimeout(queryDebounceRef.current);
        queryDebounceRef.current = setTimeout(
          () => {
            handleUserQuery(trimmed);
          },
          isFinalSentence ? 220 : 950
        );
      };

      recognition.onerror = (e: any) => {
        if (e.error === 'no-speech' || e.error === 'audio-capture' || e.error === 'network') {
          if (isListeningRef.current) {
            if (restartTimeoutRef.current) clearTimeout(restartTimeoutRef.current);
            restartTimeoutRef.current = setTimeout(() => {
              if (isListeningRef.current && recognitionRef.current) {
                try {
                  recognitionRef.current.start();
                } catch {}
              }
            }, 350);
          }
        } else if (e.error === 'not-allowed') {
          setListeningState(false);
          setStatusMessage('Microphone access is blocked. You can allow it in your browser settings or type below.');
        }
      };

      recognition.onend = () => {
        if (isListeningRef.current) {
          if (restartTimeoutRef.current) clearTimeout(restartTimeoutRef.current);
          restartTimeoutRef.current = setTimeout(() => {
            if (isListeningRef.current && recognitionRef.current) {
              try {
                recognitionRef.current.start();
              } catch {}
            }
          }, 250);
        }
      };

      recognitionRef.current = recognition;
    } catch (err) {
      console.warn('[VoiceJarvis] Init error:', err);
    }

    return () => {
      if (restartTimeoutRef.current) clearTimeout(restartTimeoutRef.current);
      if (queryDebounceRef.current) clearTimeout(queryDebounceRef.current);
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {}
      }
    };
  }, [handleUserQuery]);

  const toggleListening = useCallback(() => {
    if (!recognitionRef.current) {
      setStatusMessage('Voice input works best in Chrome, Edge, or Brave. You can still type below.');
      setIsOverlayOpen(true);
      return;
    }

    if (isListeningRef.current) {
      setListeningState(false);
      if (restartTimeoutRef.current) clearTimeout(restartTimeoutRef.current);
      try {
        recognitionRef.current.stop();
      } catch {}
      setStatusMessage(null);
    } else {
      setStatusMessage(null);
      setListeningState(true);
      setIsOverlayOpen(true);
      try {
        recognitionRef.current.start();
        playJarvisActivate();
      } catch {}
    }
  }, []);

  const closeOverlay = useCallback(() => {
    setIsOverlayOpen(false);
    setListeningState(false);
    if (restartTimeoutRef.current) clearTimeout(restartTimeoutRef.current);
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
    }
    stopSpeaking();
  }, [stopSpeaking]);

  return {
    isSupported,
    isListening,
    isSpeaking,
    isThinking,
    isOverlayOpen,
    transcript,
    jarvisResponse,
    statusMessage,
    source,
    openOverlay,
    toggleListening,
    triggerVoiceBriefing,
    stopSpeaking,
    closeOverlay,
    speakText,
    handleUserQuery,
  };
}

'use client';

import React, { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import CoachChatLog, { ChatMessage } from '@/components/coach/CoachChatLog';
import PersonaSidebar, { PersonaId, personas } from '@/components/coach/PersonaSidebar';
import { useApexStore } from '@/store/useApexStore';
import { generateDailyQuotaForGoal } from '@/lib/targetQuotaEngine';
import { playTerminalClick } from '@/lib/audioEngine';

function getGreetingForPersona(personaId: PersonaId): string {
  const { honorific, username } = useApexStore.getState();
  const cleanHon =
    honorific && honorific.toUpperCase() !== 'NONE'
      ? honorific.charAt(0).toUpperCase() + honorific.slice(1).toLowerCase()
      : '';
  const cleanName = username && username !== 'NEW OPERATIVE' ? username.trim() : '';
  const call = cleanHon || cleanName;
  const suffix = call ? `, ${call}` : '';

  switch (personaId) {
    case 'stern':
      return `Right${suffix}. What are we getting done today — and what's the distraction we're leaving off the table?`;
    case 'supportive':
      return `Hey${suffix}. How's your energy today? We can plan something ambitious or keep it light — whatever actually fits.`;
    case 'logical':
      return `Ready when you are${suffix}. Share what's on your plate and we'll sort it by impact and effort.`;
    case 'jarvis':
    default:
      return `Good to see you${suffix}. What's on the agenda today — planning, a second opinion, or just a quiet nudge to get started?`;
  }
}

export default function CoachPage() {
  const [activePersonaId, setActivePersonaId] = useState<PersonaId>('jarvis');
  const [isSending, setIsSending] = useState(false);
  const [connectionMode, setConnectionMode] = useState<'unknown' | 'live' | 'fallback'>('unknown');
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'welcome-1',
      sender: 'coach',
      personaName: 'Jarvis',
      content: getGreetingForPersona('jarvis'),
      timestamp: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
    },
  ]);

  const activePersona = personas.find((p) => p.id === activePersonaId) || personas[0];

  const handleSelectPersona = useCallback(
    (id: PersonaId) => {
      if (id === activePersonaId) return;
      playTerminalClick();
      setActivePersonaId(id);
      const nextPersona = personas.find((p) => p.id === id) || personas[0];
      setMessages((prev) => [
        ...prev,
        {
          id: `switch-${Date.now()}`,
          sender: 'system',
          content: `Switched to ${nextPersona.name}`,
          timestamp: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
        },
        {
          id: `greet-${Date.now()}`,
          sender: 'coach',
          personaName: nextPersona.name,
          content: getGreetingForPersona(id),
          timestamp: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
        },
      ]);
    },
    [activePersonaId]
  );

  const handleSendMessage = useCallback(
    async (userQuery: string) => {
      if (isSending) return;
      const now = new Date();
      const timestamp = now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

      const userMsg: ChatMessage = {
        id: `msg-${Date.now()}-u`,
        sender: 'user',
        content: userQuery,
        timestamp,
      };

      const historyPayload = messages
        .filter((m) => m.sender === 'user' || m.sender === 'coach')
        .slice(-12)
        .map((m) => ({
          role: m.sender === 'user' ? ('user' as const) : ('model' as const),
          text: m.content,
        }));

      setMessages((prev) => [...prev, userMsg]);
      setIsSending(true);

      try {
        const state = useApexStore.getState();
        const quota = generateDailyQuotaForGoal(state.macroAim, state.level);
        const completedToday = quota.tasks.filter((t) => state.completedQuestIds.includes(t.id)).length;
        const pendingTasks = quota.tasks
          .filter((t) => !state.completedQuestIds.includes(t.id))
          .map((t) => t.title);

        const res = await fetch('/api/ai/jarvis-chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: userQuery,
            history: historyPayload,
            persona: activePersonaId,
            mode: 'chat',
            username: state.username,
            honorific: state.honorific,
            level: state.level,
            currentXp: state.currentXp,
            xpToNextLevel: state.xpToNextLevel,
            streak: state.streak,
            macroAim: state.macroAim,
            completedToday,
            totalToday: quota.tasks.length,
            pendingTasks,
            localTime: now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
            localDate: now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' }),
          }),
        });

        const data = res.ok ? await res.json() : null;
        if (data?.source === 'live' || data?.source === 'fallback') {
          setConnectionMode(data.source);
        }

        const coachMsg: ChatMessage = {
          id: `msg-${Date.now()}-c`,
          sender: 'coach',
          personaName: activePersona.name,
          content:
            data?.response ||
            'Something went sideways reaching the server. Give it another go in a moment.',
          timestamp: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
        };

        setMessages((prev) => [...prev, coachMsg]);
      } catch {
        setConnectionMode('fallback');
        setMessages((prev) => [
          ...prev,
          {
            id: `msg-${Date.now()}-err`,
            sender: 'coach',
            personaName: activePersona.name,
            content: 'Lost the connection for a second there. Try sending that again.',
            timestamp: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
          },
        ]);
      } finally {
        setIsSending(false);
      }
    },
    [activePersona.name, activePersonaId, isSending, messages]
  );

  const handleClearLogs = () => {
    setMessages([
      {
        id: `msg-${Date.now()}-s`,
        sender: 'coach',
        personaName: activePersona.name,
        content: getGreetingForPersona(activePersonaId),
        timestamp: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
      },
    ]);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-5 pb-6 select-none font-sans">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="flex flex-col sm:flex-row sm:items-end justify-between gap-2"
      >
        <div>
          <h1 className="text-2xl font-semibold text-[#F3F4F6] tracking-tight">
            {activePersona.name}
          </h1>
          <p className="text-sm text-[#7C828D] mt-0.5">{activePersona.tagline}</p>
        </div>

        <div className="flex items-center gap-2 text-xs text-[#7C828D]">
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              connectionMode === 'live'
                ? 'bg-emerald-400'
                : connectionMode === 'fallback'
                ? 'bg-amber-300'
                : 'bg-[#6B7280]'
            }`}
          />
          <span>
            {connectionMode === 'live'
              ? 'Live conversation'
              : connectionMode === 'fallback'
              ? 'Local fallback (no API key)'
              : 'Ready'}
          </span>
        </div>
      </motion.div>

      {/* Mobile horizontal persona pills */}
      <div className="block lg:hidden">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
          {personas.map((p) => {
            const Icon = p.icon;
            const isActive = activePersonaId === p.id;
            return (
              <button
                key={p.id}
                onClick={() => handleSelectPersona(p.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium shrink-0 border transition-colors min-h-[38px] cursor-pointer ${
                  isActive
                    ? 'bg-[#F3F4F6] text-[#0B0C0F] border-[#F3F4F6]'
                    : 'bg-[#12141A] text-[#9CA3AF] border-white/[0.08]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{p.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2">
          <CoachChatLog
            messages={messages}
            activePersonaName={activePersona.name}
            isSending={isSending}
            onSendMessage={handleSendMessage}
          />
        </div>

        <div>
          <PersonaSidebar
            activePersonaId={activePersonaId}
            connectionMode={connectionMode}
            onSelectPersona={handleSelectPersona}
            onClearLogs={handleClearLogs}
          />
        </div>
      </div>
    </div>
  );
}

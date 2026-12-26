'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Send, Loader2 } from 'lucide-react';
import { useApexStore } from '@/store/useApexStore';
import { generateDailyQuotaForGoal } from '@/lib/targetQuotaEngine';
import { playTerminalClick } from '@/lib/audioEngine';

export interface ChatMessage {
  id: string;
  sender: 'user' | 'coach' | 'system';
  personaName?: string;
  content: string;
  timestamp: string;
}

interface CoachChatLogProps {
  messages: ChatMessage[];
  activePersonaName: string;
  isSending?: boolean;
  onSendMessage: (query: string) => void;
}

const suggestedPrompts = [
  'Help me plan the rest of today',
  'How am I actually doing this week?',
  'What should I work on next?',
  'I feel unfocused right now',
];

export const CoachChatLog: React.FC<CoachChatLogProps> = ({
  messages,
  activePersonaName,
  isSending = false,
  onSendMessage,
}) => {
  const [activeTab, setActiveTab] = useState<'CHAT' | 'SNAPSHOT'>('CHAT');
  const [inputQuery, setInputQuery] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  const { level, currentXp, xpToNextLevel, streak, macroAim, completedQuestIds, growthLedgerHistory } =
    useApexStore();

  const quota = generateDailyQuotaForGoal(macroAim, level);
  const completedToday = quota.tasks.filter((t) => completedQuestIds.includes(t.id)).length;
  const recentEntries = growthLedgerHistory.slice(-7);
  const avgConsistency =
    recentEntries.length > 0
      ? Math.round(recentEntries.reduce((sum, e) => sum + e.consistencyScore, 0) / recentEntries.length)
      : null;

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSending]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputQuery.trim() || isSending) return;
    onSendMessage(inputQuery.trim());
    setInputQuery('');
  };

  const handlePromptClick = (prompt: string) => {
    if (isSending) return;
    playTerminalClick();
    onSendMessage(prompt);
  };

  return (
    <div className="bg-[#12141A] border border-white/[0.08] rounded-2xl p-4 sm:p-5 space-y-4 font-sans flex flex-col h-[540px] sm:h-[620px] max-h-[82dvh]">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 border-b border-white/[0.07] pb-3 shrink-0">
        <span className="text-sm font-medium text-[#E5E7EB]">Conversation</span>

        <div className="flex items-center gap-1 bg-[#0E1015] p-1 rounded-lg border border-white/[0.06]">
          <button
            onClick={() => setActiveTab('CHAT')}
            className={`px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
              activeTab === 'CHAT' ? 'bg-white/[0.1] text-[#F3F4F6]' : 'text-[#7C828D] hover:text-[#D1D5DB]'
            }`}
          >
            Chat
          </button>
          <button
            onClick={() => setActiveTab('SNAPSHOT')}
            className={`px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
              activeTab === 'SNAPSHOT' ? 'bg-white/[0.1] text-[#F3F4F6]' : 'text-[#7C828D] hover:text-[#D1D5DB]'
            }`}
          >
            Context
          </button>
        </div>
      </div>

      {/* Body */}
      {activeTab === 'CHAT' ? (
        <div className="flex-1 overflow-y-auto space-y-4 pr-1 sm:pr-2">
          {messages.map((msg) => {
            if (msg.sender === 'system') {
              return (
                <div key={msg.id} className="flex justify-center py-1">
                  <span className="text-[11px] text-[#6B7280] bg-white/[0.03] px-3 py-1 rounded-full">
                    {msg.content}
                  </span>
                </div>
              );
            }

            if (msg.sender === 'user') {
              return (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.16 }}
                  className="flex flex-col items-end gap-1"
                >
                  <div className="bg-[#F3F4F6] text-[#0B0C0F] px-3.5 py-2.5 rounded-2xl rounded-tr-sm max-w-[85%] sm:max-w-lg text-[13.5px] leading-relaxed break-words">
                    {msg.content}
                  </div>
                  <span className="text-[10px] text-[#6B7280] px-1">{msg.timestamp}</span>
                </motion.div>
              );
            }

            return (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.16 }}
                className="flex flex-col items-start gap-1"
              >
                <span className="text-[11px] text-[#7C828D] px-1">
                  {msg.personaName || activePersonaName}
                </span>
                <div className="bg-[#171A22] border border-white/[0.07] text-[#E5E7EB] px-4 py-3 rounded-2xl rounded-tl-sm max-w-[90%] sm:max-w-xl text-[13.5px] leading-relaxed whitespace-pre-wrap break-words">
                  {msg.content}
                </div>
                <span className="text-[10px] text-[#6B7280] px-1">{msg.timestamp}</span>
              </motion.div>
            );
          })}

          {isSending && (
            <div className="flex flex-col items-start gap-1">
              <span className="text-[11px] text-[#7C828D] px-1">{activePersonaName}</span>
              <div className="bg-[#171A22] border border-white/[0.07] text-[#9CA3AF] px-4 py-3 rounded-2xl rounded-tl-sm text-xs flex items-center gap-2">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Thinking...
              </div>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto space-y-4">
          <p className="text-xs text-[#9CA3AF] leading-relaxed">
            Here is the live snapshot shared with {activePersonaName} so replies stay grounded in your actual progress.
          </p>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-3.5 rounded-xl bg-[#0E1015] border border-white/[0.06]">
              <p className="text-[11px] text-[#7C828D]">Current level</p>
              <p className="text-lg font-semibold text-[#F3F4F6] mt-0.5 tabular-nums">
                Level {level}
              </p>
              <p className="text-[11px] text-[#6B7280] mt-0.5 tabular-nums">
                {currentXp} / {xpToNextLevel} XP
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-[#0E1015] border border-white/[0.06]">
              <p className="text-[11px] text-[#7C828D]">Streak</p>
              <p className="text-lg font-semibold text-[#F3F4F6] mt-0.5 tabular-nums">
                {streak} day{streak === 1 ? '' : 's'}
              </p>
              <p className="text-[11px] text-[#6B7280] mt-0.5">
                {avgConsistency !== null ? `${avgConsistency}% avg (7d)` : 'No history yet'}
              </p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#0E1015] border border-white/[0.06] space-y-2">
            <p className="text-[11px] text-[#7C828D]">Long-term focus</p>
            <p className="text-sm text-[#F3F4F6]">{macroAim || 'Not set yet'}</p>
            <p className="text-xs text-[#9CA3AF] pt-1 border-t border-white/[0.06]">
              Today: {completedToday} of {quota.tasks.length} tasks done
            </p>
          </div>
        </div>
      )}

      {/* Quick prompts */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 shrink-0">
        {suggestedPrompts.map((p) => (
          <button
            key={p}
            type="button"
            disabled={isSending}
            onClick={() => handlePromptClick(p)}
            className="px-3 py-1.5 rounded-full bg-[#0E1015] hover:bg-white/[0.06] text-[#9CA3AF] hover:text-[#F3F4F6] border border-white/[0.07] text-xs whitespace-nowrap shrink-0 transition-colors cursor-pointer disabled:opacity-50"
          >
            {p}
          </button>
        ))}
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="flex items-center gap-2 shrink-0">
        <input
          type="text"
          value={inputQuery}
          onChange={(e) => setInputQuery(e.target.value)}
          disabled={isSending}
          placeholder={`Message ${activePersonaName}...`}
          className="flex-1 bg-[#0E1015] border border-white/[0.09] focus:border-white/25 rounded-xl px-4 py-3 text-base sm:text-sm text-[#F3F4F6] placeholder-[#6B7280] focus:outline-none transition-colors min-h-[44px] disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={isSending || !inputQuery.trim()}
          className="h-[44px] px-4 rounded-xl bg-[#F3F4F6] hover:bg-white text-[#0B0C0F] font-medium text-sm flex items-center justify-center gap-1.5 transition-colors shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          aria-label="Send message"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};

export default CoachChatLog;

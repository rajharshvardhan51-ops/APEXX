'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, Volume2, X, Square, Send, RotateCcw } from 'lucide-react';
import { VoiceJarvisState } from '@/hooks/useVoiceJarvis';

interface JarvisVoiceHudProps {
  voiceJarvis: VoiceJarvisState;
}

export const JarvisVoiceHud: React.FC<JarvisVoiceHudProps> = ({ voiceJarvis }) => {
  const {
    isListening,
    isSpeaking,
    isThinking,
    isOverlayOpen,
    transcript,
    jarvisResponse,
    statusMessage,
    source,
    toggleListening,
    triggerVoiceBriefing,
    stopSpeaking,
    closeOverlay,
    handleUserQuery,
  } = voiceJarvis;

  const [typedQuery, setTypedQuery] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!typedQuery.trim()) return;
    handleUserQuery(typedQuery.trim());
    setTypedQuery('');
  };

  const statusLabel = isSpeaking
    ? 'Speaking'
    : isThinking
    ? 'Thinking'
    : isListening
    ? 'Listening'
    : 'Ready';

  return (
    <AnimatePresence>
      {isOverlayOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md select-none"
          onClick={closeOverlay}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl bg-[#12141A] border border-white/[0.1] p-5 sm:p-6 shadow-2xl text-[#F3F4F6] space-y-5 font-sans"
          >
            {/* Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span
                  className={`w-2 h-2 rounded-full transition-colors ${
                    isSpeaking
                      ? 'bg-[#F3F4F6]'
                      : isListening
                      ? 'bg-emerald-400'
                      : isThinking
                      ? 'bg-amber-300'
                      : 'bg-[#6B7280]'
                  }`}
                />
                <span className="text-sm font-medium text-[#F3F4F6]">Jarvis</span>
                <span className="text-xs text-[#7C828D]">{statusLabel}</span>
              </div>

              <button
                onClick={closeOverlay}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#7C828D] hover:text-[#F3F4F6] hover:bg-white/[0.06] transition-colors cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Calm breathing orb */}
            <div className="flex flex-col items-center justify-center py-4">
              <button
                type="button"
                onClick={isSpeaking ? stopSpeaking : toggleListening}
                className="relative w-24 h-24 flex items-center justify-center rounded-full cursor-pointer focus:outline-none"
                aria-label={isSpeaking ? 'Stop speaking' : isListening ? 'Stop listening' : 'Start listening'}
              >
                <motion.div
                  animate={{
                    scale: isSpeaking ? [1, 1.22, 1] : isListening ? [1, 1.14, 1] : 1,
                    opacity: isSpeaking ? [0.22, 0.4, 0.22] : isListening ? [0.16, 0.3, 0.16] : 0.08,
                  }}
                  transition={{
                    repeat: isSpeaking || isListening ? Infinity : 0,
                    duration: isSpeaking ? 1.4 : 2.2,
                    ease: 'easeInOut',
                  }}
                  className="absolute inset-0 rounded-full bg-[#E5E7EB]"
                />
                <div
                  className={`relative w-16 h-16 rounded-full border flex items-center justify-center transition-colors ${
                    isListening
                      ? 'bg-[#F3F4F6] text-[#0B0C0F] border-[#F3F4F6]'
                      : isSpeaking
                      ? 'bg-[#1F2430] text-[#F3F4F6] border-white/25'
                      : 'bg-[#171A22] text-[#D1D5DB] border-white/12 hover:border-white/25'
                  }`}
                >
                  {isSpeaking ? (
                    <Volume2 className="w-6 h-6" />
                  ) : isListening ? (
                    <Mic className="w-6 h-6" />
                  ) : (
                    <MicOff className="w-5 h-5" />
                  )}
                </div>
              </button>
              <p className="mt-3 text-[11px] text-[#7C828D]">
                {isSpeaking
                  ? 'Tap the orb to pause'
                  : isListening
                  ? 'Listening — speak naturally'
                  : 'Tap to speak, or type below'}
              </p>
            </div>

            {/* Inline status notice (never uses alert()) */}
            {statusMessage && (
              <div className="px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-xs text-[#D1D5DB]">
                {statusMessage}
              </div>
            )}

            {/* Transcript & Response */}
            <div className="space-y-3">
              {transcript && (
                <div className="px-3.5 py-2.5 rounded-xl bg-[#0E1015] border border-white/[0.06]">
                  <p className="text-[11px] text-[#7C828D] mb-1">You</p>
                  <p className="text-sm text-[#D1D5DB] leading-relaxed">{transcript}</p>
                </div>
              )}

              <div className="px-4 py-3.5 rounded-xl bg-[#171A22] border border-white/[0.08] min-h-[76px] flex flex-col justify-center">
                <p className="text-[14px] text-[#F3F4F6] leading-relaxed">
                  {isThinking
                    ? 'Just a second...'
                    : jarvisResponse || 'Ask about your day, the weather, or what to tackle next.'}
                </p>
                {source === 'fallback' && !isThinking && jarvisResponse && (
                  <p className="mt-2 text-[10px] text-[#6B7280]">
                    Offline mode — add GEMINI_API_KEY for full conversation.
                  </p>
                )}
              </div>
            </div>

            {/* Quick text input inside HUD */}
            <form onSubmit={handleSubmit} className="flex items-center gap-2">
              <input
                type="text"
                value={typedQuery}
                onChange={(e) => setTypedQuery(e.target.value)}
                placeholder="Ask Jarvis anything..."
                className="flex-1 bg-[#0E1015] border border-white/[0.08] focus:border-white/25 rounded-xl px-3.5 py-2.5 text-sm text-[#F3F4F6] placeholder-[#6B7280] focus:outline-none transition-colors"
              />
              <button
                type="submit"
                className="w-10 h-10 rounded-xl bg-[#F3F4F6] hover:bg-white text-[#0B0C0F] flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                aria-label="Send"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>

            {/* Footer Controls */}
            <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/[0.06]">
              {isSpeaking ? (
                <button
                  type="button"
                  onClick={stopSpeaking}
                  className="flex-1 py-2.5 px-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] text-[#F3F4F6] text-xs font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Square className="w-3.5 h-3.5 fill-current" /> Stop speaking
                </button>
              ) : (
                <button
                  type="button"
                  onClick={triggerVoiceBriefing}
                  className="flex-1 py-2.5 px-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] text-[#E5E7EB] text-xs font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Catch me up
                </button>
              )}

              <button
                type="button"
                onClick={toggleListening}
                className={`px-4 py-2.5 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  isListening
                    ? 'bg-[#F3F4F6] text-[#0B0C0F]'
                    : 'bg-[#0E1015] border border-white/[0.1] text-[#D1D5DB] hover:text-[#F3F4F6]'
                }`}
              >
                {isListening ? <Mic className="w-3.5 h-3.5" /> : <MicOff className="w-3.5 h-3.5" />}
                {isListening ? 'Mic on' : 'Mic off'}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default JarvisVoiceHud;

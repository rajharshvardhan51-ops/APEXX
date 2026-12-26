'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import TimerDisplay, { FocusMode } from '@/components/focus/TimerDisplay';
import DistractionMonitor from '@/components/focus/DistractionMonitor';
import SoundscapesHUD from '@/components/focus/SoundscapesHUD';
import { useApexStore } from '@/store/useApexStore';
import { CheckCircle2 } from 'lucide-react';

export default function FocusPage() {
  const [focusMinsToday, setFocusMinsToday] = useState(0);
  const [distractionCount, setDistractionCount] = useState(0);
  const [completedSessionsCount, setCompletedSessionsCount] = useState(0);
  const [lastNotification, setLastNotification] = useState<string | null>(null);

  const handleSessionComplete = (mins: number, mode: FocusMode) => {
    const earnedXp = mins * 10;
    setFocusMinsToday((prev) => prev + mins);
    setCompletedSessionsCount((prev) => prev + 1);
    useApexStore.getState().addXp(earnedXp, 'MIND');

    setLastNotification(`Nice work — finished ${mins} min of ${mode.toLowerCase()} (+${earnedXp} XP).`);
    setTimeout(() => setLastNotification(null), 3500);
  };

  const handleLogDistraction = () => {
    setDistractionCount((prev) => prev + 1);
  };

  const handleForceComplete = () => {
    handleSessionComplete(25, 'PROGRAMMING');
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-8 font-sans select-none">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="flex flex-col sm:flex-row sm:items-end justify-between gap-3"
      >
        <div>
          <h1 className="text-2xl font-semibold text-[#F3F4F6] tracking-tight">Focus</h1>
          <p className="text-sm text-[#7C828D] mt-0.5">
            One distraction-free block at a time.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-[#9CA3AF] bg-[#12141A] px-3.5 py-2 rounded-xl border border-white/[0.08] self-start sm:self-auto tabular-nums">
          <CheckCircle2 className="w-4 h-4 text-[#D1D5DB]" />
          <span>
            {completedSessionsCount} session{completedSessionsCount === 1 ? '' : 's'} today
          </span>
        </div>
      </motion.div>

      {/* Completion Notice */}
      {lastNotification && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="px-4 py-3 rounded-xl bg-[#12141A] border border-white/[0.15] text-[#F3F4F6] text-sm"
        >
          {lastNotification}
        </motion.div>
      )}

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <TimerDisplay onSessionComplete={handleSessionComplete} />
        </div>

        <div className="space-y-6">
          <DistractionMonitor
            focusMinsToday={focusMinsToday}
            distractionCount={distractionCount}
            onLogDistraction={handleLogDistraction}
            onForceComplete={handleForceComplete}
          />
          <SoundscapesHUD />
        </div>
      </div>
    </div>
  );
}

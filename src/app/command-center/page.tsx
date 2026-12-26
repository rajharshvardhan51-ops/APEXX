'use client';

import React, { useState } from 'react';
import HeroBanner from '@/components/dashboard/HeroBanner';
import DailyMissionsPanel, { QuestItem } from '@/components/dashboard/DailyMissionsPanel';
import TelemetryWidgetsGrid from '@/components/dashboard/TelemetryWidgetsGrid';
import SummitTopology from '@/components/canvas/SummitTopology';
import GraduationModal from '@/components/dashboard/GraduationModal';
import DailyGoalMicroQuotaCard from '@/components/dashboard/DailyGoalMicroQuotaCard';
import WeeklyPerformanceDeltaReport from '@/components/analytics/WeeklyPerformanceDeltaReport';
import { useApexStore } from '@/store/useApexStore';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, X, Clock, Check, Mountain, ArrowUpRight } from 'lucide-react';

export default function CommandCenterPage() {
  const level = useApexStore((state) => state.level);
  const currentXp = useApexStore((state) => state.currentXp);
  const xpToNextLevel = useApexStore((state) => state.xpToNextLevel);
  const streakDays = useApexStore((state) => state.streak);
  const title = useApexStore((state) => state.currentTitle);
  const completionIndex = useApexStore((state) => state.completionIndex);

  const [isGraduationModalOpen, setIsGraduationModalOpen] = useState(false);
  const [activeFocusQuest, setActiveFocusQuest] = useState<QuestItem | null>(null);

  const handleQuestProgress = (_questId: string, xpDelta: number, isCompleted: boolean) => {
    if (xpDelta !== 0) {
      useApexStore.getState().addXp(xpDelta, 'DEV');
    }
    const currentComp = useApexStore.getState().completionIndex;
    if (isCompleted) {
      useApexStore.getState().setCompletionIndex(Math.min(100, Number((currentComp + 0.5).toFixed(1))));
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-8 select-none font-sans">
      <HeroBanner />

      <DailyGoalMicroQuotaCard />

      {/* 4-Year Roadmap Preview */}
      <div className="space-y-2.5">
        <button
          onClick={() => setIsGraduationModalOpen(true)}
          className="w-full flex items-center justify-between text-left bg-[#12141A] hover:bg-[#171A22] p-4 rounded-2xl border border-white/[0.08] hover:border-white/[0.16] cursor-pointer transition-colors group"
        >
          <span className="flex items-center gap-2.5 font-medium text-[#F3F4F6] text-sm">
            <Mountain className="w-4 h-4 text-[#9CA3AF] group-hover:text-[#F3F4F6] transition-colors" />
            4-year roadmap
            <ArrowUpRight className="w-3.5 h-3.5 text-[#6B7280] group-hover:text-[#D1D5DB] transition-colors" />
          </span>
          <span className="text-xs text-[#9CA3AF] tabular-nums">
            {completionIndex.toFixed(1)}% complete
          </span>
        </button>

        <SummitTopology completionIndex={completionIndex} />
      </div>

      <WeeklyPerformanceDeltaReport />

      {/* Checklist & Quick Focus */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2">
          <DailyMissionsPanel
            onQuestToggle={handleQuestProgress}
            onStartFocusQuest={(quest) => setActiveFocusQuest(quest)}
          />
        </div>

        <div>
          <div className="bg-[#12141A] border border-white/[0.08] rounded-2xl p-6 flex flex-col space-y-4">
            <div>
              <h3 className="text-base font-semibold text-[#F3F4F6] tracking-tight">
                Quick focus session
              </h3>
              <p className="text-xs text-[#7C828D] leading-relaxed mt-1.5">
                Pick one thing, silence everything else for 25 minutes, and call it a win.
              </p>
            </div>

            <button
              onClick={() =>
                setActiveFocusQuest({
                  id: `sprint-${Date.now()}`,
                  title: '25-minute deep focus session',
                  category: 'DEV',
                  xp: 250,
                  durationMins: 25,
                })
              }
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#F3F4F6] hover:bg-white text-[#0B0C0F] text-sm font-medium transition-colors min-h-[42px] cursor-pointer active-tactile"
            >
              <Play className="w-3.5 h-3.5 fill-current" /> Start 25 min
            </button>
          </div>
        </div>
      </div>

      <TelemetryWidgetsGrid
        level={level}
        currentXp={currentXp}
        nextLevelXp={xpToNextLevel}
        streakDays={streakDays}
        title={title}
      />

      <GraduationModal
        isOpen={isGraduationModalOpen}
        onClose={() => setIsGraduationModalOpen(false)}
      />

      {/* Focus Modal */}
      <AnimatePresence>
        {activeFocusQuest && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveFocusQuest(null)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.96, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.96, y: 12 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-[#12141A] border border-white/[0.1] rounded-2xl p-6 max-w-md w-full shadow-2xl relative space-y-5 font-sans"
            >
              <button
                onClick={() => setActiveFocusQuest(null)}
                className="absolute top-4 right-4 text-[#7C828D] hover:text-[#F3F4F6] transition-colors cursor-pointer w-8 h-8 rounded-lg flex items-center justify-center hover:bg-white/[0.06]"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-2 text-xs text-[#9CA3AF]">
                <Clock className="w-3.5 h-3.5" /> Focus session
              </div>

              <div className="space-y-1">
                <h3 className="text-lg font-semibold text-[#F3F4F6]">{activeFocusQuest.title}</h3>
                <p className="text-xs text-[#7C828D] tabular-nums">
                  {activeFocusQuest.durationMins || 25} min · +{activeFocusQuest.xp} XP when finished
                </p>
              </div>

              <div className="p-6 rounded-xl bg-[#0E1015] border border-white/[0.06] flex flex-col items-center justify-center space-y-1.5">
                <div className="font-mono text-4xl font-semibold text-[#F3F4F6] tracking-tight tabular-nums">
                  {String(activeFocusQuest.durationMins || 25).padStart(2, '0')}:00
                </div>
                <span className="text-xs text-[#7C828D]">Ready when you are</span>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  onClick={() => {
                    useApexStore.getState().completeQuest(activeFocusQuest.id, activeFocusQuest.xp, activeFocusQuest.category);
                    handleQuestProgress(activeFocusQuest.id, 0, true);
                    setActiveFocusQuest(null);
                  }}
                  className="flex-1 py-2.5 min-h-[42px] rounded-xl bg-[#F3F4F6] hover:bg-white text-[#0B0C0F] text-sm font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Check className="w-4 h-4" /> Mark finished
                </button>
                <button
                  onClick={() => setActiveFocusQuest(null)}
                  className="px-4 py-2.5 min-h-[42px] rounded-xl bg-[#0E1015] text-[#D1D5DB] hover:text-[#F3F4F6] text-sm border border-white/[0.08] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

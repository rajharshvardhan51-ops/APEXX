'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Play } from 'lucide-react';
import { useApexStore } from '@/store/useApexStore';
import { playQuestComplete, playTerminalClick } from '@/lib/audioEngine';

export interface QuestItem {
  id: string;
  title: string;
  category: 'DEV' | 'FITNESS' | 'ACADEMICS' | 'MIND';
  xp: number;
  completed?: boolean;
  durationMins?: number;
}

const defaultDailyItems: QuestItem[] = [
  {
    id: 'daily-deep-work',
    title: '90-minute deep work block on your main project',
    category: 'DEV',
    xp: 450,
    durationMins: 90,
  },
  {
    id: 'daily-workout',
    title: '45-minute workout or strength session',
    category: 'FITNESS',
    xp: 300,
    durationMins: 45,
  },
  {
    id: 'daily-review',
    title: 'Review today’s notes and plan tomorrow',
    category: 'MIND',
    xp: 150,
    durationMins: 15,
  },
  {
    id: 'daily-problems',
    title: 'Solve two coding practice problems',
    category: 'DEV',
    xp: 350,
    durationMins: 60,
  },
  {
    id: 'daily-reading',
    title: 'Read 30 pages of something worth remembering',
    category: 'ACADEMICS',
    xp: 250,
    durationMins: 30,
  },
];

const categoryLabels: Record<string, string> = {
  ALL: 'All',
  DEV: 'Work',
  FITNESS: 'Fitness',
  ACADEMICS: 'Study',
  MIND: 'Mind',
};

interface DailyMissionsPanelProps {
  onQuestToggle?: (questId: string, xpDelta: number, isCompleted: boolean) => void;
  onStartFocusQuest?: (quest: QuestItem) => void;
}

export const DailyMissionsPanel: React.FC<DailyMissionsPanelProps> = ({
  onQuestToggle,
  onStartFocusQuest,
}) => {
  const completedQuestIds = useApexStore((state) => state.completedQuestIds);
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<string>('ALL');

  const handleToggle = (quest: QuestItem) => {
    const isCurrentlyDone = completedQuestIds.includes(quest.id);
    if (isCurrentlyDone) return;

    playQuestComplete();
    useApexStore.getState().completeQuest(quest.id, quest.xp, quest.category);
    onQuestToggle?.(quest.id, 0, true);
  };

  const filteredQuests = defaultDailyItems.filter((q) =>
    activeCategoryFilter === 'ALL' ? true : q.category === activeCategoryFilter
  );

  const completedCount = defaultDailyItems.filter((q) => completedQuestIds.includes(q.id)).length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, delay: 0.05 }}
      className="bg-[#12141A] border border-white/[0.08] rounded-2xl p-5 sm:p-6 flex flex-col space-y-5 font-sans"
    >
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-white/[0.07] pb-4">
        <div>
          <h2 className="text-base font-semibold text-[#F3F4F6] tracking-tight">
            Daily checklist
          </h2>
          <p className="text-xs text-[#7C828D] mt-0.5 tabular-nums">
            {completedCount} of {defaultDailyItems.length} finished today
          </p>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {(['ALL', 'DEV', 'FITNESS', 'ACADEMICS', 'MIND'] as const).map((cat) => (
            <button
              key={cat}
              onClick={() => {
                playTerminalClick();
                setActiveCategoryFilter(cat);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border cursor-pointer shrink-0 ${
                activeCategoryFilter === cat
                  ? 'bg-[#F3F4F6] text-[#0B0C0F] border-[#F3F4F6]'
                  : 'bg-[#0E1015] text-[#8C929E] hover:text-[#F3F4F6] border-white/[0.07]'
              }`}
            >
              {categoryLabels[cat]}
            </button>
          ))}
        </div>
      </div>

      {/* Items */}
      <div className="space-y-2.5">
        <AnimatePresence>
          {filteredQuests.map((quest) => {
            const isDone = completedQuestIds.includes(quest.id);

            return (
              <motion.div
                key={quest.id}
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl border transition-colors ${
                  isDone
                    ? 'bg-[#0E1015]/60 border-white/[0.05] opacity-70'
                    : 'bg-[#0E1015] border-white/[0.07] hover:border-white/[0.15]'
                }`}
              >
                <div className="flex items-start sm:items-center gap-3 min-w-0">
                  <button
                    onClick={() => handleToggle(quest)}
                    disabled={isDone}
                    className={`w-6 h-6 rounded-md border flex items-center justify-center shrink-0 mt-0.5 sm:mt-0 transition-colors cursor-pointer disabled:cursor-default ${
                      isDone
                        ? 'bg-[#F3F4F6] border-[#F3F4F6] text-[#0B0C0F]'
                        : 'border-white/[0.2] hover:border-white/[0.5] text-transparent'
                    }`}
                    aria-label={`Mark "${quest.title}" complete`}
                  >
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  </button>

                  <div className="min-w-0">
                    <span
                      className={`text-sm leading-snug block ${
                        isDone ? 'line-through text-[#6B7280]' : 'text-[#F3F4F6]'
                      }`}
                    >
                      {quest.title}
                    </span>
                    <div className="flex items-center gap-2 text-xs text-[#7C828D] mt-0.5 tabular-nums">
                      <span>{categoryLabels[quest.category]}</span>
                      {quest.durationMins && (
                        <>
                          <span>·</span>
                          <span>{quest.durationMins} min</span>
                        </>
                      )}
                      <span>·</span>
                      <span>+{quest.xp} XP</span>
                    </div>
                  </div>
                </div>

                {!isDone ? (
                  <button
                    onClick={() => {
                      playTerminalClick();
                      onStartFocusQuest?.(quest);
                    }}
                    className="flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/[0.08] hover:bg-[#F3F4F6] text-[#F3F4F6] hover:text-[#0B0C0F] text-xs font-medium transition-colors shrink-0 cursor-pointer min-h-[36px]"
                  >
                    <Play className="w-3 h-3 fill-current" /> Focus
                  </button>
                ) : (
                  <span className="text-xs text-[#6B7280] shrink-0">Done</span>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

export default DailyMissionsPanel;

'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Clock, Edit3 } from 'lucide-react';
import { useApexStore } from '@/store/useApexStore';
import { generateDailyQuotaForGoal } from '@/lib/targetQuotaEngine';
import { playQuestComplete } from '@/lib/audioEngine';
import UserGoalSetupModal from '@/components/goals/UserGoalSetupModal';

export const DailyGoalMicroQuotaCard: React.FC = () => {
  const { macroAim, level, completedQuestIds, completeQuest } = useApexStore();
  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);

  const quota = generateDailyQuotaForGoal(macroAim, level);

  const completedTaskCount = quota.tasks.filter((t) => completedQuestIds.includes(t.id)).length;
  const totalTasks = quota.tasks.length;
  const progressPercent = totalTasks > 0 ? Math.min(100, Math.round((completedTaskCount / totalTasks) * 100)) : 0;

  const completedXp = quota.tasks
    .filter((t) => completedQuestIds.includes(t.id))
    .reduce((acc, t) => acc + t.xpReward, 0);

  const remainingMins = quota.tasks
    .filter((t) => !completedQuestIds.includes(t.id))
    .reduce((acc, t) => acc + t.durationMins, 0);

  const handleCompleteTask = (taskId: string, xpReward: number) => {
    if (completedQuestIds.includes(taskId)) return;
    playQuestComplete();
    // completeQuest already calls addXp internally
    completeQuest(taskId, xpReward, 'DEV');
  };

  return (
    <>
      <div className="bg-[#12141A] border border-white/[0.08] rounded-2xl p-5 sm:p-6 space-y-5 select-none font-sans">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/[0.07]">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-[#7C828D]">
              <span>Today&apos;s focus</span>
              <span>·</span>
              <span>{quota.targetHorizonYears}-year goal</span>
            </div>
            <h2 className="text-base sm:text-lg font-semibold text-[#F3F4F6] tracking-tight mt-0.5 truncate">
              {quota.goalTitle}
            </h2>
          </div>

          <button
            onClick={() => setIsGoalModalOpen(true)}
            className="flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0E1015] hover:bg-white/[0.06] text-[#D1D5DB] hover:text-[#F3F4F6] border border-white/[0.09] text-xs font-medium transition-colors cursor-pointer min-h-[38px] shrink-0"
          >
            <Edit3 className="w-3.5 h-3.5" /> Edit goal
          </button>
        </div>

        {/* Summary Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-3.5 rounded-xl bg-[#0E1015] border border-white/[0.06]">
            <span className="text-[11px] text-[#7C828D] block">Planned today</span>
            <span className="text-sm font-medium text-[#F3F4F6] tabular-nums mt-0.5 block">
              {quota.dailyRequiredMins} min · {quota.dailyRequiredXp} XP
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-[#0E1015] border border-white/[0.06]">
            <span className="text-[11px] text-[#7C828D] block">Completed</span>
            <span className="text-sm font-medium text-[#F3F4F6] tabular-nums mt-0.5 block">
              {completedXp} / {quota.dailyRequiredXp} XP ({progressPercent}%)
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-[#0E1015] border border-white/[0.06]">
            <span className="text-[11px] text-[#7C828D] block">Time left</span>
            <span className="text-sm font-medium text-[#F3F4F6] tabular-nums mt-0.5 block">
              {remainingMins === 0 ? 'All done for today' : `${remainingMins} min left`}
            </span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs text-[#7C828D]">
            <span>Daily progress</span>
            <span className="text-[#E5E7EB] font-medium tabular-nums">
              {completedTaskCount} of {totalTasks}
            </span>
          </div>
          <div className="h-1.5 w-full bg-white/[0.07] rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progressPercent}%` }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
              className="h-full bg-[#E5E7EB] rounded-full"
            />
          </div>
        </div>

        {/* Task List */}
        <div className="space-y-2">
          {quota.tasks.map((task) => {
            const isDone = completedQuestIds.includes(task.id);

            return (
              <div
                key={task.id}
                className={`p-3.5 rounded-xl border transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  isDone
                    ? 'bg-[#0E1015]/60 border-white/[0.05] opacity-70'
                    : 'bg-[#0E1015] border-white/[0.07] hover:border-white/[0.15]'
                }`}
              >
                <div className="flex items-start sm:items-center gap-3 min-w-0">
                  <button
                    onClick={() => handleCompleteTask(task.id, task.xpReward)}
                    disabled={isDone}
                    className={`w-6 h-6 rounded-md flex items-center justify-center border transition-colors shrink-0 mt-0.5 sm:mt-0 cursor-pointer disabled:cursor-default ${
                      isDone
                        ? 'bg-[#F3F4F6] border-[#F3F4F6] text-[#0B0C0F]'
                        : 'border-white/[0.2] hover:border-white/[0.5] text-transparent'
                    }`}
                    aria-label={`Mark "${task.title}" done`}
                  >
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  </button>

                  <div className="min-w-0">
                    <span
                      className={`text-sm leading-snug block ${
                        isDone ? 'line-through text-[#6B7280]' : 'text-[#F3F4F6]'
                      }`}
                    >
                      {task.title}
                    </span>
                    <div className="flex items-center gap-2 text-xs text-[#7C828D] mt-0.5 tabular-nums">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {task.durationMins} min
                      </span>
                      <span>·</span>
                      <span>+{task.xpReward} XP</span>
                    </div>
                  </div>
                </div>

                {!isDone ? (
                  <button
                    onClick={() => handleCompleteTask(task.id, task.xpReward)}
                    className="w-full sm:w-auto px-3.5 py-2 rounded-lg bg-white/[0.08] hover:bg-[#F3F4F6] text-[#F3F4F6] hover:text-[#0B0C0F] text-xs font-medium transition-colors cursor-pointer shrink-0 min-h-[36px]"
                  >
                    Mark done
                  </button>
                ) : (
                  <span className="text-xs text-[#6B7280] shrink-0">Done</span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <UserGoalSetupModal isOpen={isGoalModalOpen} onClose={() => setIsGoalModalOpen(false)} />
    </>
  );
};

export default DailyGoalMicroQuotaCard;

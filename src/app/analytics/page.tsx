'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import GrowthHeatmap from '@/components/analytics/GrowthHeatmap';
import GrowthLedgerCharts from '@/components/analytics/GrowthLedgerCharts';
import WeeklyPerformanceDeltaReport from '@/components/analytics/WeeklyPerformanceDeltaReport';
import HistoricalProgressReport from '@/components/analytics/HistoricalProgressReport';
import UserGoalSetupModal from '@/components/goals/UserGoalSetupModal';
import { Target } from 'lucide-react';
import { useApexStore } from '@/store/useApexStore';

export default function AnalyticsPage() {
  const { streak, categoryXp, growthLedgerHistory } = useApexStore();
  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);

  const codingHrs = categoryXp?.DEV ? (categoryXp.DEV / 100).toFixed(1) : '0.0';
  const readingPages = categoryXp?.ACADEMICS ? Math.floor(categoryXp.ACADEMICS / 10) : 0;

  const recentEntries = growthLedgerHistory.slice(-14);
  const consistencyScore =
    recentEntries.length > 0
      ? `${Math.round(recentEntries.reduce((sum, e) => sum + e.consistencyScore, 0) / recentEntries.length)}%`
      : '—';

  return (
    <div className="max-w-7xl mx-auto space-y-5 sm:space-y-6 pb-8 select-none font-sans">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="flex flex-col sm:flex-row sm:items-end justify-between gap-3"
      >
        <div>
          <h1 className="text-2xl font-semibold text-[#F3F4F6] tracking-tight">Analytics</h1>
          <p className="text-sm text-[#7C828D] mt-0.5">
            An honest look at how your weeks are actually going.
          </p>
        </div>

        <button
          onClick={() => setIsGoalModalOpen(true)}
          className="flex items-center gap-2 bg-[#F3F4F6] hover:bg-white text-[#0B0C0F] px-4 py-2.5 min-h-[40px] rounded-xl font-medium text-xs transition-colors cursor-pointer self-start sm:self-auto"
        >
          <Target className="w-3.5 h-3.5" /> Update goals
        </button>
      </motion.div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.04 }}
          className="bg-[#12141A] border border-white/[0.08] p-4 rounded-2xl space-y-1"
        >
          <span className="text-xs text-[#7C828D]">Consistency</span>
          <div className="text-2xl font-semibold text-[#F3F4F6] tabular-nums">{consistencyScore}</div>
          <span className="text-[11px] text-[#6B7280]">
            {recentEntries.length > 0 ? 'Last 14 logged days' : 'No history yet'}
          </span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.08 }}
          className="bg-[#12141A] border border-white/[0.08] p-4 rounded-2xl space-y-1"
        >
          <span className="text-xs text-[#7C828D]">Deep work</span>
          <div className="text-2xl font-semibold text-[#F3F4F6] tabular-nums">
            {codingHrs} <span className="text-xs font-normal text-[#7C828D]">hrs</span>
          </div>
          <span className="text-[11px] text-[#6B7280]">Estimated from work XP</span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.12 }}
          className="bg-[#12141A] border border-white/[0.08] p-4 rounded-2xl space-y-1"
        >
          <span className="text-xs text-[#7C828D]">Reading</span>
          <div className="text-2xl font-semibold text-[#F3F4F6] tabular-nums">
            {readingPages.toLocaleString()} <span className="text-xs font-normal text-[#7C828D]">pages</span>
          </div>
          <span className="text-[11px] text-[#6B7280]">
            {readingPages >= 200 ? `~${Math.floor(readingPages / 200)} books` : 'Keep going'}
          </span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.16 }}
          className="bg-[#12141A] border border-white/[0.08] p-4 rounded-2xl space-y-1"
        >
          <span className="text-xs text-[#7C828D]">Streak</span>
          <div className="text-2xl font-semibold text-[#F3F4F6] tabular-nums">
            {streak} <span className="text-xs font-normal text-[#7C828D]">day{streak === 1 ? '' : 's'}</span>
          </div>
          <span className="text-[11px] text-[#6B7280]">
            {streak > 0 ? 'Unbroken' : 'Not started'}
          </span>
        </motion.div>
      </div>

      <WeeklyPerformanceDeltaReport />
      <HistoricalProgressReport />
      <GrowthHeatmap />
      <GrowthLedgerCharts />

      <UserGoalSetupModal isOpen={isGoalModalOpen} onClose={() => setIsGoalModalOpen(false)} />
    </div>
  );
}

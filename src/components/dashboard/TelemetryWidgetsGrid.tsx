'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Flame, Award } from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { useApexStore } from '@/store/useApexStore';
import ParticleDotMatrixGraph from '../analytics/ParticleDotMatrixGraph';

interface TelemetryWidgetsGridProps {
  level: number;
  currentXp: number;
  nextLevelXp: number;
  streakDays: number;
  title: string;
}

export const TelemetryWidgetsGrid: React.FC<TelemetryWidgetsGridProps> = ({
  level,
  currentXp,
  nextLevelXp,
  streakDays,
  title,
}) => {
  const growthLedgerHistory = useApexStore((state) => state.growthLedgerHistory);
  const xpPercentage = nextLevelXp > 0 ? Math.min(100, Math.round((currentXp / nextLevelXp) * 100)) : 0;

  // Build real 7-day chart series from store history
  const last7 = growthLedgerHistory.slice(-7);
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const weeklyXpData =
    last7.length > 0
      ? last7.map((entry) => ({
          day: dayNames[new Date(entry.date).getDay()].toUpperCase(),
          xp: entry.xpEarned,
          efficiency: entry.consistencyScore,
        }))
      : [
          { day: 'MON', xp: 0, efficiency: 0 },
          { day: 'TUE', xp: 0, efficiency: 0 },
          { day: 'WED', xp: 0, efficiency: 0 },
          { day: 'THU', xp: 0, efficiency: 0 },
          { day: 'FRI', xp: 0, efficiency: 0 },
          { day: 'SAT', xp: 0, efficiency: 0 },
          { day: 'SUN', xp: 0, efficiency: 0 },
        ];

  const totalWeeklyXp = last7.reduce((sum, entry) => sum + entry.xpEarned, 0);

  const consistencySeries = last7.map((entry) => ({
    label: entry.date.slice(5),
    consistency: entry.consistencyScore,
  }));

  return (
    <div className="space-y-5 font-sans">
      {/* Top Row: Streak & Level */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.05 }}
          className="rounded-2xl bg-[#12141A] border border-white/[0.08] p-5 flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#7C828D] flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-[#D1D5DB]" /> Current streak
            </span>
            <span className="text-[11px] text-[#7C828D]">
              {streakDays > 0 ? 'Active' : 'Not started'}
            </span>
          </div>

          <div className="mt-4">
            <div className="text-3xl font-semibold text-[#F3F4F6] tabular-nums">
              {streakDays}{' '}
              <span className="text-sm font-normal text-[#7C828D]">
                day{streakDays === 1 ? '' : 's'}
              </span>
            </div>
            <p className="text-xs text-[#7C828D] mt-1">
              {streakDays > 0
                ? 'Keep checking in daily to hold the line.'
                : 'Finish one task today to start your streak.'}
            </p>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.1 }}
          className="rounded-2xl bg-[#12141A] border border-white/[0.08] p-5 flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#7C828D] flex items-center gap-1.5">
              <Award className="w-4 h-4 text-[#D1D5DB]" /> {title || 'Member'}
            </span>
            <span className="text-xs font-medium text-[#E5E7EB] tabular-nums">
              Level {level}
            </span>
          </div>

          <div className="mt-4 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#7C828D]">Progress to Level {level + 1}</span>
              <span className="text-[#F3F4F6] font-medium tabular-nums">
                {currentXp.toLocaleString()} / {nextLevelXp.toLocaleString()} XP ({xpPercentage}%)
              </span>
            </div>
            <div className="h-1.5 w-full bg-white/[0.08] rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${xpPercentage}%` }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
                className="h-full bg-[#E5E7EB] rounded-full"
              />
            </div>
          </div>
        </motion.div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.15 }}
        >
          <ParticleDotMatrixGraph
            data={weeklyXpData}
            height={230}
            title="XP earned (last 7 days)"
            totalXp={`+${totalWeeklyXp.toLocaleString()} XP`}
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.2 }}
          className="bg-[#12141A] border border-white/[0.08] rounded-2xl p-5 flex flex-col space-y-4"
        >
          <div className="flex items-center justify-between border-b border-white/[0.07] pb-3">
            <h3 className="text-sm font-medium text-[#F3F4F6]">Consistency trend</h3>
            <span className="text-xs text-[#7C828D]">Last 7 logged days</span>
          </div>

          {consistencySeries.length > 0 ? (
            <div className="h-56 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={consistencySeries} margin={{ top: 10, right: 10, left: -24, bottom: 0 }}>
                  <defs>
                    <linearGradient id="consistencyGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#E5E7EB" stopOpacity={0.28} />
                      <stop offset="100%" stopColor="#E5E7EB" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
                  <XAxis dataKey="label" stroke="#7C828D" tick={{ fontSize: 11 }} />
                  <YAxis stroke="#7C828D" tick={{ fontSize: 11 }} domain={[0, 100]} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#12141A',
                      borderColor: 'rgba(255,255,255,0.1)',
                      borderRadius: '10px',
                      fontSize: '12px',
                      color: '#F3F4F6',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="consistency"
                    name="Consistency %"
                    stroke="#E5E7EB"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#consistencyGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-56 flex items-center justify-center text-center px-6">
              <p className="text-xs text-[#7C828D] leading-relaxed max-w-xs">
                Once you finish a few days of tasks, your real consistency curve will show up here — no placeholder numbers.
              </p>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default TelemetryWidgetsGrid;

'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { MapPin, CloudSun, Flame, TrendingUp, User } from 'lucide-react';
import { useApexStore } from '@/store/useApexStore';
import { useWeatherLocation } from '@/hooks/useWeatherLocation';
import { WeatherForecastModal } from '@/components/dashboard/WeatherForecastModal';

const subtleNotes = [
  'Small, unglamorous progress beats grand plans almost every time.',
  'One quiet hour of deep work usually outperforms a noisy afternoon.',
  'Keep the streak modest if you must — just keep it unbroken.',
  'Rest counts as part of the plan, not a failure to follow it.',
];

function formatTitleCase(raw: string): string {
  if (!raw) return '';
  return raw
    .toLowerCase()
    .split(/[\s_]+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export const HeroBanner: React.FC = () => {
  const { username, honorific, avatarUrl, streak, growthLedgerHistory } = useApexStore();
  const [noteIndex, setNoteIndex] = useState(0);
  const [isWeatherModalOpen, setIsWeatherModalOpen] = useState(false);

  const weatherData = useWeatherLocation();
  const { cityName, temperature, humidity, loading } = weatherData;

  useEffect(() => {
    setNoteIndex(new Date().getDate() % subtleNotes.length);
  }, []);

  const greetingPrefix = useMemo(() => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  }, []);

  const cleanUsername = username && username !== 'NEW OPERATIVE' ? username.trim() : '';
  const cleanHonorific =
    honorific && honorific.toUpperCase() !== 'NONE' ? formatTitleCase(honorific.trim()) : '';

  const displayName = cleanUsername
    ? formatTitleCase(cleanUsername)
    : cleanHonorific || 'there';

  const recentEntries = growthLedgerHistory.slice(-7);
  const avgConsistency =
    recentEntries.length > 0
      ? `${Math.round(recentEntries.reduce((s, e) => s + e.consistencyScore, 0) / recentEntries.length)}%`
      : '—';

  const prettyCity =
    cityName && cityName !== 'DEVICE_NODE' ? formatTitleCase(cityName) : 'Local';

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: 'easeOut' }}
        className="relative rounded-2xl bg-[#12141A] border border-white/[0.08] p-5 sm:p-6"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          {/* Left: Greeting */}
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl border border-white/[0.1] bg-[#171A22] overflow-hidden shrink-0 flex items-center justify-center">
              {avatarUrl ? (
                <img src={avatarUrl} alt={displayName} className="w-full h-full object-cover" />
              ) : (
                <User className="w-6 h-6 text-[#9CA3AF]" />
              )}
            </div>

            <div className="min-w-0 space-y-1">
              <h1 className="text-xl sm:text-2xl font-semibold text-[#F3F4F6] tracking-tight truncate">
                {greetingPrefix}, {displayName}.
              </h1>
              <p className="text-xs sm:text-[13px] text-[#7C828D] leading-relaxed">
                {subtleNotes[noteIndex]}
              </p>
            </div>
          </div>

          {/* Right: Quiet Live Status Pills */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4 gap-2.5 text-xs shrink-0">
            <button
              onClick={() => setIsWeatherModalOpen(true)}
              className="flex flex-col p-3 rounded-xl bg-[#0E1015] border border-white/[0.06] hover:border-white/[0.16] text-left transition-colors cursor-pointer"
              title="View forecast"
            >
              <span className="text-[11px] text-[#7C828D] flex items-center gap-1">
                <MapPin className="w-3 h-3 shrink-0" /> Location
              </span>
              <span className="text-xs font-medium text-[#F3F4F6] mt-1 truncate">
                {loading ? 'Locating...' : prettyCity}
              </span>
            </button>

            <button
              onClick={() => setIsWeatherModalOpen(true)}
              className="flex flex-col p-3 rounded-xl bg-[#0E1015] border border-white/[0.06] hover:border-white/[0.16] text-left transition-colors cursor-pointer"
              title="View forecast"
            >
              <span className="text-[11px] text-[#7C828D] flex items-center gap-1">
                <CloudSun className="w-3 h-3 shrink-0" /> Weather
              </span>
              <span className="text-xs font-medium text-[#F3F4F6] mt-1 tabular-nums truncate">
                {loading ? '—' : `${temperature}°C · ${humidity}%`}
              </span>
            </button>

            <div className="flex flex-col p-3 rounded-xl bg-[#0E1015] border border-white/[0.06]">
              <span className="text-[11px] text-[#7C828D] flex items-center gap-1">
                <Flame className="w-3 h-3 shrink-0" /> Streak
              </span>
              <span className="text-xs font-medium text-[#F3F4F6] mt-1 tabular-nums">
                {streak} day{streak === 1 ? '' : 's'}
              </span>
            </div>

            <div className="flex flex-col p-3 rounded-xl bg-[#0E1015] border border-white/[0.06]">
              <span className="text-[11px] text-[#7C828D] flex items-center gap-1">
                <TrendingUp className="w-3 h-3 shrink-0" /> Consistency
              </span>
              <span className="text-xs font-medium text-[#F3F4F6] mt-1 tabular-nums">
                {avgConsistency}
              </span>
            </div>
          </div>
        </div>
      </motion.div>

      <WeatherForecastModal
        isOpen={isWeatherModalOpen}
        onClose={() => setIsWeatherModalOpen(false)}
        weatherData={weatherData}
      />
    </>
  );
};

export default HeroBanner;

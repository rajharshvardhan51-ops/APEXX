'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import LifeMetricsGrid from '@/components/character/LifeMetricsGrid';
import TitleRegistry from '@/components/character/TitleRegistry';
import SkillTree from '@/components/character/SkillTree';
import { User, Trophy, GitBranch, CheckCircle2, Lock } from 'lucide-react';
import { useApexStore } from '@/store/useApexStore';
import PersonnelProfileCard from '@/components/character/PersonnelProfileCard';
import { playTerminalClick } from '@/lib/audioEngine';

type CharacterTab = 'SHEET' | 'SKILL_TREE' | 'ACHIEVEMENTS';

export default function CharacterPage() {
  const { equipTitle, level, streak, categoryXp, completedQuestIds } = useApexStore();
  const [activeTab, setActiveTab] = useState<CharacterTab>('SHEET');

  const milestones = [
    {
      id: 'first-step',
      title: 'First step',
      description: 'Finish your very first task.',
      unlocked: completedQuestIds.length >= 1,
    },
    {
      id: 'deep-work',
      title: 'Steady builder',
      description: 'Earn 1,000 XP in work and projects.',
      unlocked: (categoryXp?.DEV || 0) >= 1000,
    },
    {
      id: 'week-streak',
      title: 'One full week',
      description: 'Keep your streak going for 7 days in a row.',
      unlocked: streak >= 7,
    },
    {
      id: 'month-streak',
      title: 'Thirty days straight',
      description: 'Hold a 30-day streak without missing a beat.',
      unlocked: streak >= 30,
    },
    {
      id: 'level-10',
      title: 'Double digits',
      description: 'Reach Level 10 through consistent effort.',
      unlocked: level >= 10,
    },
    {
      id: 'level-25',
      title: 'Seasoned hand',
      description: 'Reach Level 25 across your habits and goals.',
      unlocked: level >= 25,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-5 sm:space-y-6 pb-8 font-sans select-none">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
      >
        <PersonnelProfileCard />
      </motion.div>

      {/* Tabs */}
      <div className="flex items-center gap-1.5 border-b border-white/[0.07] pb-2.5 overflow-x-auto no-scrollbar">
        {[
          { id: 'SHEET' as CharacterTab, label: 'Overview', icon: User },
          { id: 'SKILL_TREE' as CharacterTab, label: 'Skill tree', icon: GitBranch },
          { id: 'ACHIEVEMENTS' as CharacterTab, label: 'Milestones', icon: Trophy },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => {
                playTerminalClick();
                setActiveTab(tab.id);
              }}
              className={`flex items-center gap-2 px-4 py-2 min-h-[40px] shrink-0 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                isActive
                  ? 'bg-[#F3F4F6] text-[#0B0C0F]'
                  : 'bg-[#12141A] text-[#9CA3AF] border border-white/[0.07] hover:text-[#F3F4F6]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" /> {tab.label}
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'SHEET' && (
          <motion.div
            key="SHEET"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="space-y-5 sm:space-y-6"
          >
            <LifeMetricsGrid />
            <TitleRegistry onEquipTitle={equipTitle} />
          </motion.div>
        )}

        {activeTab === 'SKILL_TREE' && (
          <motion.div
            key="SKILL_TREE"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
          >
            <SkillTree />
          </motion.div>
        )}

        {activeTab === 'ACHIEVEMENTS' && (
          <motion.div
            key="ACHIEVEMENTS"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="bg-[#12141A] border border-white/[0.08] rounded-2xl p-5 sm:p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-white/[0.07] pb-3">
              <h2 className="text-sm font-medium text-[#F3F4F6]">Milestones</h2>
              <span className="text-xs text-[#7C828D] tabular-nums">
                {milestones.filter((m) => m.unlocked).length} of {milestones.length} earned
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {milestones.map((m) => (
                <div
                  key={m.id}
                  className={`p-4 rounded-xl border space-y-1.5 ${
                    m.unlocked
                      ? 'bg-[#171A22] border-white/[0.16]'
                      : 'bg-[#0E1015] border-white/[0.06] opacity-65'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-sm text-[#F3F4F6]">{m.title}</span>
                    {m.unlocked ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <Lock className="w-3.5 h-3.5 text-[#6B7280]" />
                    )}
                  </div>
                  <p className="text-xs text-[#7C828D] leading-relaxed">{m.description}</p>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

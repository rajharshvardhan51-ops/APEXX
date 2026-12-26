'use client';

import React from 'react';
import { Trash2, Shield, Heart, Compass, Check, Sparkles } from 'lucide-react';

export type PersonaId = 'jarvis' | 'stern' | 'supportive' | 'logical';

export interface PersonaConfig {
  id: PersonaId;
  name: string;
  tagline: string;
  description: string;
  icon: typeof Sparkles;
}

export const personas: PersonaConfig[] = [
  {
    id: 'jarvis',
    name: 'Jarvis',
    tagline: 'Sharp, polite, quietly witty',
    description: 'Understated British calm with honest advice and just enough dry humor to keep things light.',
    icon: Sparkles,
  },
  {
    id: 'stern',
    name: 'Direct Mentor',
    tagline: 'Plain-spoken, zero fluff',
    description: 'Cuts through procrastination respectfully and pushes you to finish what actually matters.',
    icon: Shield,
  },
  {
    id: 'supportive',
    name: 'Steady Coach',
    tagline: 'Warm, grounded, sustainable',
    description: 'Helps you keep perspective on tough days and build habits without burning out.',
    icon: Heart,
  },
  {
    id: 'logical',
    name: 'Strategist',
    tagline: 'Calm trade-offs and clarity',
    description: 'Breaks big goals into realistic blocks based on your time and energy, never fake math.',
    icon: Compass,
  },
];

interface PersonaSidebarProps {
  activePersonaId: PersonaId;
  connectionMode?: 'unknown' | 'live' | 'fallback';
  onSelectPersona: (id: PersonaId) => void;
  onClearLogs: () => void;
}

export const PersonaSidebar: React.FC<PersonaSidebarProps> = ({
  activePersonaId,
  connectionMode = 'unknown',
  onSelectPersona,
  onClearLogs,
}) => {
  return (
    <div className="bg-[#12141A] border border-white/[0.08] rounded-2xl p-4 sm:p-5 space-y-5 font-sans select-none flex flex-col justify-between h-auto lg:h-[620px]">
      <div className="space-y-4">
        <div className="border-b border-white/[0.07] pb-3">
          <h3 className="text-sm font-medium text-[#F3F4F6]">Voice & tone</h3>
          <p className="text-xs text-[#7C828D] mt-0.5">Choose how replies feel.</p>
        </div>

        <div className="space-y-2">
          {personas.map((p) => {
            const Icon = p.icon;
            const isActive = activePersonaId === p.id;

            return (
              <button
                key={p.id}
                onClick={() => onSelectPersona(p.id)}
                className={`w-full p-3.5 rounded-xl border text-left flex flex-col gap-1 transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-white/[0.07] border-white/[0.2]'
                    : 'bg-[#0E1015] border-white/[0.06] hover:border-white/[0.14]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-[#F3F4F6]' : 'text-[#7C828D]'}`} />
                    <span className={`text-sm font-medium ${isActive ? 'text-[#F3F4F6]' : 'text-[#D1D5DB]'}`}>
                      {p.name}
                    </span>
                  </div>
                  {isActive && <Check className="w-4 h-4 text-[#F3F4F6]" />}
                </div>
                <span className="text-[11px] text-[#9CA3AF]">{p.tagline}</span>
                <p className="text-xs text-[#7C828D] leading-relaxed">{p.description}</p>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-3 pt-3 border-t border-white/[0.07]">
        <button
          onClick={onClearLogs}
          className="w-full py-2.5 rounded-xl bg-[#0E1015] hover:bg-white/[0.05] border border-white/[0.08] text-[#D1D5DB] hover:text-[#F3F4F6] text-xs font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5 text-[#7C828D]" /> Start fresh
        </button>

        {connectionMode === 'fallback' && (
          <p className="text-[11px] text-[#7C828D] leading-relaxed px-1">
            No <code className="text-[#D1D5DB]">GEMINI_API_KEY</code> detected. Add one in your environment for full conversational replies.
          </p>
        )}
      </div>
    </div>
  );
};

export default PersonaSidebar;

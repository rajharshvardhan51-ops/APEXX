'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  User,
  CheckSquare,
  Timer,
  Activity,
  Settings,
  ChevronLeft,
  ChevronRight,
  MessageSquare,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import ApexLogo from '@/components/brand/ApexLogo';

interface NavItem {
  name: string;
  href: string;
  icon: LucideIcon;
}

const navItems: NavItem[] = [
  { name: 'Home', href: '/', icon: LayoutDashboard },
  { name: 'Jarvis', href: '/coach', icon: MessageSquare },
  { name: 'Habits', href: '/habits', icon: CheckSquare },
  { name: 'Focus', href: '/focus', icon: Timer },
  { name: 'Analytics', href: '/analytics', icon: Activity },
  { name: 'Profile', href: '/character', icon: User },
  { name: 'Settings', href: '/settings', icon: Settings },
];

export const Sidebar: React.FC = () => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [currentTime, setCurrentTime] = useState<string>('');
  const [currentDate, setCurrentDate] = useState<string>('');
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      setIsCollapsed(true);
    }

    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      );
      setCurrentDate(
        now.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })
      );
    };

    updateTime();
    const interval = setInterval(updateTime, 15000);
    return () => clearInterval(interval);
  }, []);

  return (
    <motion.aside
      initial={false}
      animate={{ width: isCollapsed ? '72px' : '240px' }}
      transition={{ duration: 0.22, ease: [0.4, 0, 0.2, 1] }}
      className="relative hidden md:flex flex-col h-screen bg-[#0E1015] border-r border-white/[0.07] text-[#F3F4F6] z-30 select-none overflow-hidden shrink-0"
    >
      {/* Brand Header */}
      <div className="flex items-center justify-between px-4 h-16 border-b border-white/[0.07]">
        <div className="flex items-center gap-2.5 overflow-hidden">
          {!isCollapsed ? (
            <ApexLogo variant="compact" size="sm" glow={false} />
          ) : (
            <ApexLogo variant="icon-only" size="sm" glow={false} />
          )}
        </div>

        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="flex items-center justify-center w-7 h-7 rounded-lg text-[#7C828D] hover:text-[#F3F4F6] hover:bg-white/[0.06] transition-colors shrink-0 cursor-pointer"
          aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 px-2.5 space-y-1 overflow-y-auto font-sans">
        {navItems.map((item) => {
          const isActive =
            item.href === '/'
              ? pathname === '/' || pathname === '/command-center'
              : pathname === item.href;
          const Icon = item.icon;

          return (
            <Link
              key={item.name}
              href={item.href}
              title={isCollapsed ? item.name : undefined}
              className={`relative flex items-center gap-3 px-3 py-2.5 min-h-[40px] rounded-xl text-[13px] transition-colors duration-150 group ${
                isActive
                  ? 'bg-white/[0.08] text-[#F3F4F6] font-medium'
                  : 'text-[#8C929E] hover:text-[#E5E7EB] hover:bg-white/[0.04]'
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="activeIndicator"
                  className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 bg-[#E5E7EB] rounded-r-full"
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                />
              )}

              <Icon
                className={`w-[17px] h-[17px] shrink-0 transition-colors ${
                  isActive ? 'text-[#F3F4F6]' : 'text-[#6B7280] group-hover:text-[#D1D5DB]'
                }`}
              />

              <AnimatePresence mode="wait">
                {!isCollapsed && (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.12 }}
                    className="truncate"
                  >
                    {item.name}
                  </motion.span>
                )}
              </AnimatePresence>
            </Link>
          );
        })}
      </nav>

      {/* Quiet Footer Clock */}
      <div className="px-4 py-3.5 border-t border-white/[0.06]">
        {!isCollapsed ? (
          <div className="flex items-center justify-between text-[11px] text-[#7C828D]">
            <span>{currentDate || '—'}</span>
            <span className="font-mono tabular-nums text-[#9CA3AF]">{currentTime || '--:--'}</span>
          </div>
        ) : (
          <div className="flex justify-center">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400/70" title="Online" />
          </div>
        )}
      </div>
    </motion.aside>
  );
};

export default Sidebar;

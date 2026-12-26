'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  CheckSquare,
  Timer,
  MessageSquare,
  User,
  Menu,
} from 'lucide-react';

interface MobileBottomNavProps {
  onOpenDrawer: () => void;
}

const mainNavTabs = [
  { name: 'Home', href: '/', icon: LayoutDashboard },
  { name: 'Habits', href: '/habits', icon: CheckSquare },
  { name: 'Focus', href: '/focus', icon: Timer },
  { name: 'Jarvis', href: '/coach', icon: MessageSquare },
  { name: 'Profile', href: '/character', icon: User },
];

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({ onOpenDrawer }) => {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 md:hidden bg-[#0E1015]/95 backdrop-blur-2xl border-t border-white/[0.08] px-1.5 py-1.5 pb-safe flex items-center justify-around select-none">
      {mainNavTabs.map((tab) => {
        const isActive =
          tab.href === '/'
            ? pathname === '/' || pathname === '/command-center'
            : pathname === tab.href;
        const Icon = tab.icon;

        return (
          <Link
            key={tab.name}
            href={tab.href}
            className={`relative flex flex-col items-center justify-center flex-1 py-1.5 px-0.5 min-h-[48px] rounded-xl text-xs font-sans transition-colors active-tactile ${
              isActive ? 'text-[#F3F4F6]' : 'text-[#7C828D] hover:text-[#D1D5DB]'
            }`}
          >
            {isActive && (
              <motion.div
                layoutId="mobileActiveTab"
                className="absolute inset-0 bg-white/[0.07] rounded-xl"
                transition={{ type: 'spring', stiffness: 400, damping: 35 }}
              />
            )}
            <Icon className="w-[18px] h-[18px] mb-1 relative z-10" />
            <span className={`truncate text-[10px] relative z-10 ${isActive ? 'font-medium' : 'font-normal'}`}>
              {tab.name}
            </span>
          </Link>
        );
      })}

      <button
        onClick={onOpenDrawer}
        className="relative flex flex-col items-center justify-center py-1.5 px-2.5 min-h-[48px] rounded-xl text-xs font-sans text-[#7C828D] hover:text-[#D1D5DB] active-tactile transition-colors cursor-pointer shrink-0"
        aria-label="More navigation"
      >
        <Menu className="w-[18px] h-[18px] mb-1" />
        <span className="truncate text-[10px]">More</span>
      </button>
    </nav>
  );
};

export default MobileBottomNav;

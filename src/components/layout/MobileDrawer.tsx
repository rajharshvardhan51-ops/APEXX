'use client';

import React from 'react';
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
  X,
  Download,
  MessageSquare,
} from 'lucide-react';
import ApexLogo from '@/components/brand/ApexLogo';
import { useApexStore } from '@/store/useApexStore';

interface MobileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenInstall?: () => void;
}

const menuItems = [
  { name: 'Home', href: '/', icon: LayoutDashboard },
  { name: 'Jarvis', href: '/coach', icon: MessageSquare },
  { name: 'Habits', href: '/habits', icon: CheckSquare },
  { name: 'Focus', href: '/focus', icon: Timer },
  { name: 'Analytics', href: '/analytics', icon: Activity },
  { name: 'Profile', href: '/character', icon: User },
  { name: 'Settings', href: '/settings', icon: Settings },
];

export const MobileDrawer: React.FC<MobileDrawerProps> = ({ isOpen, onClose, onOpenInstall }) => {
  const pathname = usePathname();
  const username = useApexStore((state) => state.username);
  const level = useApexStore((state) => state.level);
  const currentTitle = useApexStore((state) => state.currentTitle);
  const avatarUrl = useApexStore((state) => state.avatarUrl);

  const displayName = username && username !== 'NEW OPERATIVE' ? username : 'Guest';

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm md:hidden"
          />

          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 320 }}
            className="fixed top-0 left-0 bottom-0 z-50 w-[82vw] max-w-[300px] bg-[#0E1015] border-r border-white/[0.08] text-[#F3F4F6] flex flex-col justify-between select-none md:hidden overflow-hidden shadow-2xl h-dvh"
          >
            <div className="p-4 pt-safe border-b border-white/[0.07] flex items-center justify-between">
              <ApexLogo variant="compact" size="sm" glow={false} />
              <button
                onClick={onClose}
                className="w-9 h-9 rounded-lg text-[#9CA3AF] hover:text-[#F3F4F6] hover:bg-white/[0.06] flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="px-4 py-3 border-b border-white/[0.06] flex items-center justify-between">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-full overflow-hidden border border-white/[0.15] bg-[#171A22] shrink-0 flex items-center justify-center">
                  {avatarUrl ? (
                    <img src={avatarUrl} alt={displayName} className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-4 h-4 text-[#D1D5DB]" />
                  )}
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-sm font-medium text-[#F3F4F6] truncate">{displayName}</span>
                  <span className="text-[11px] text-[#7C828D] truncate">
                    {currentTitle || 'Member'}
                  </span>
                </div>
              </div>
              <span className="text-[11px] text-[#9CA3AF] tabular-nums font-medium shrink-0">
                Lvl {level}
              </span>
            </div>

            <nav className="flex-1 p-3 space-y-1 overflow-y-auto font-sans">
              {menuItems.map((item) => {
                const isActive =
                  item.href === '/'
                    ? pathname === '/' || pathname === '/command-center'
                    : pathname === item.href;
                const Icon = item.icon;

                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={onClose}
                    className={`flex items-center gap-3 px-3.5 py-2.5 min-h-[44px] rounded-xl text-sm transition-colors ${
                      isActive
                        ? 'bg-white/[0.08] text-[#F3F4F6] font-medium'
                        : 'text-[#8C929E] hover:text-[#F3F4F6] hover:bg-white/[0.04]'
                    }`}
                  >
                    <Icon className="w-[18px] h-[18px] shrink-0" />
                    <span className="truncate">{item.name}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="p-4 border-t border-white/[0.06] space-y-3 pb-safe">
              {onOpenInstall && (
                <button
                  onClick={() => {
                    onClose();
                    onOpenInstall();
                  }}
                  className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#F3F4F6] hover:bg-white text-[#0B0C0F] text-sm font-medium transition-colors cursor-pointer min-h-[44px]"
                >
                  <Download className="w-4 h-4" />
                  <span>Install app</span>
                </button>
              )}
              <p className="text-center text-[11px] text-[#6B7280]">APEXX</p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default MobileDrawer;

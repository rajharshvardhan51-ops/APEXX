'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { RefreshCw, Check, UserCheck, LogIn, Mic, Menu } from 'lucide-react';
import { useApexStore } from '@/store/useApexStore';
import { subscribeSyncStatus, processSyncQueue, SyncStatusState } from '@/lib/storageAdapter';
import ApexLogo from '@/components/brand/ApexLogo';
import { useAuth } from '@/context/AuthContext';
import AuthModal from '@/components/auth/AuthModal';
import { useVoiceJarvis } from '@/hooks/useVoiceJarvis';
import { JarvisVoiceHud } from '@/components/voice/JarvisVoiceHud';

interface HeaderProps {
  onSyncNode?: () => void;
  onOpenDrawer?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onSyncNode, onOpenDrawer }) => {
  const level = useApexStore((state) => state.level);
  const currentXp = useApexStore((state) => state.currentXp);
  const xpToNextLevel = useApexStore((state) => state.xpToNextLevel);
  const username = useApexStore((state) => state.username);
  const avatarUrl = useApexStore((state) => state.avatarUrl);

  const { user } = useAuth();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const voiceJarvis = useVoiceJarvis();
  const { isListening, isSpeaking, openOverlay } = voiceJarvis;

  const [syncStatus, setSyncStatus] = useState<SyncStatusState>({
    isOnline: true,
    isSyncing: false,
    pendingCount: 0,
  });
  const [syncedSuccess, setSyncedSuccess] = useState(false);

  useEffect(() => {
    const unsubscribe = subscribeSyncStatus((status) => {
      setSyncStatus(status);
    });
    return () => unsubscribe();
  }, []);

  const xpPercentage = xpToNextLevel > 0 ? Math.min(100, Math.round((currentXp / xpToNextLevel) * 100)) : 0;

  const handleSync = async () => {
    if (syncStatus.isSyncing) return;
    setSyncedSuccess(false);
    if (onSyncNode) onSyncNode();
    const remaining = await processSyncQueue();
    if (remaining === 0 && syncStatus.isOnline) {
      setSyncedSuccess(true);
      setTimeout(() => setSyncedSuccess(false), 2500);
    }
  };

  const displayName =
    username && username !== 'NEW OPERATIVE'
      ? username
      : user?.email
      ? user.email.split('@')[0]
      : 'Account';

  return (
    <>
      <header className="sticky top-0 z-30 h-16 bg-[#0B0C0F]/85 backdrop-blur-xl border-b border-white/[0.07] px-3 sm:px-6 flex items-center justify-between select-none max-w-full">
        {/* Left: Mobile menu & subtle Level / XP progress */}
        <div className="flex items-center gap-2 sm:gap-4 shrink-0 min-w-0">
          <div className="md:hidden flex items-center shrink-0 pr-2 border-r border-white/[0.08] gap-1.5">
            {onOpenDrawer && (
              <button
                onClick={onOpenDrawer}
                className="w-9 h-9 rounded-lg text-[#9CA3AF] hover:text-[#F3F4F6] hover:bg-white/[0.06] flex items-center justify-center transition-colors cursor-pointer active-tactile shrink-0"
                aria-label="Open menu"
              >
                <Menu className="w-5 h-5" />
              </button>
            )}
            <ApexLogo variant="icon-only" size="sm" glow={false} />
          </div>

          {/* Level & XP Progress */}
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <span className="text-xs font-semibold text-[#F3F4F6] tabular-nums">
              Level {level}
            </span>

            <div className="flex flex-col w-20 sm:w-36 md:w-44 gap-1">
              <div className="hidden sm:flex items-center justify-between text-[11px] text-[#7C828D] tabular-nums">
                <span>{currentXp.toLocaleString()} XP</span>
                <span>{xpToNextLevel.toLocaleString()}</span>
              </div>
              <div className="h-1.5 w-full bg-white/[0.08] rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${xpPercentage}%` }}
                  transition={{ duration: 0.5, ease: 'easeOut' }}
                  className="h-full bg-[#E5E7EB] rounded-full"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right: Voice, Sync, Account */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Voice / Jarvis Trigger */}
          <button
            onClick={openOverlay}
            className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-medium transition-colors cursor-pointer min-h-[38px] active-tactile ${
              isSpeaking || isListening
                ? 'bg-[#F3F4F6] text-[#0B0C0F] border-[#F3F4F6]'
                : 'bg-[#12141A] text-[#E5E7EB] border-white/[0.09] hover:border-white/[0.2] hover:bg-[#171A22]'
            }`}
            title="Talk to Jarvis"
            aria-label="Talk to Jarvis"
          >
            <Mic className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Jarvis</span>
          </button>

          {/* Sync Trigger */}
          <button
            onClick={handleSync}
            disabled={syncStatus.isSyncing}
            className="flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl bg-[#12141A] border border-white/[0.09] hover:border-white/[0.2] hover:bg-[#171A22] text-[#D1D5DB] hover:text-[#F3F4F6] text-xs font-medium transition-colors min-h-[38px] active-tactile cursor-pointer"
            title={syncStatus.isOnline ? 'Sync data' : 'Offline'}
            aria-label="Sync data"
          >
            <motion.div
              animate={{ rotate: syncStatus.isSyncing ? 360 : 0 }}
              transition={{ repeat: syncStatus.isSyncing ? Infinity : 0, duration: 1, ease: 'linear' }}
            >
              {syncedSuccess ? (
                <Check className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <RefreshCw className="w-3.5 h-3.5" />
              )}
            </motion.div>
            <span className="hidden sm:inline">
              {syncStatus.isSyncing
                ? 'Syncing'
                : syncedSuccess
                ? 'Saved'
                : syncStatus.isOnline
                ? 'Sync'
                : 'Offline'}
            </span>
            {syncStatus.pendingCount > 0 && (
              <span className="text-[10px] bg-white/[0.1] px-1.5 py-0.5 rounded-full text-[#F3F4F6] tabular-nums">
                {syncStatus.pendingCount}
              </span>
            )}
          </button>

          {/* Account */}
          <button
            onClick={() => setIsAuthModalOpen(true)}
            className="flex items-center justify-center gap-2 px-2.5 sm:px-3 py-2 rounded-xl bg-[#12141A] border border-white/[0.09] hover:border-white/[0.2] hover:bg-[#171A22] text-[#E5E7EB] text-xs font-medium transition-colors min-h-[38px] active-tactile cursor-pointer"
            title={user ? `Signed in as ${displayName}` : 'Sign in'}
            aria-label="Account"
          >
            {user && avatarUrl ? (
              <div className="w-5 h-5 rounded-full overflow-hidden border border-white/20 shrink-0">
                <img src={avatarUrl} alt={displayName} className="w-full h-full object-cover" />
              </div>
            ) : user ? (
              <UserCheck className="w-3.5 h-3.5" />
            ) : (
              <LogIn className="w-3.5 h-3.5" />
            )}
            <span className="truncate max-w-[90px] sm:max-w-[120px] hidden sm:inline">
              {user ? displayName : 'Sign in'}
            </span>
          </button>
        </div>
      </header>

      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
      <JarvisVoiceHud voiceJarvis={voiceJarvis} />
    </>
  );
};

export default Header;

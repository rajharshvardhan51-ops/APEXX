'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ApexLogo from '@/components/brand/ApexLogo';

interface SystemBootProps {
  onComplete?: () => void;
}

export const SystemBoot: React.FC<SystemBootProps> = ({ onComplete }) => {
  const [booting, setBooting] = useState(false);

  useEffect(() => {
    const hasBooted = typeof window !== 'undefined' && sessionStorage.getItem('apexx_booted');
    if (hasBooted) return;

    setBooting(true);
    const timer = setTimeout(() => {
      setBooting(false);
      if (typeof window !== 'undefined') {
        sessionStorage.setItem('apexx_booted', 'true');
      }
      onComplete?.();
    }, 650);

    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <AnimatePresence>
      {booting && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className="fixed inset-0 z-50 bg-[#0B0C0F] flex flex-col items-center justify-center p-6 select-none"
        >
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className="flex flex-col items-center gap-4"
          >
            <ApexLogo variant="compact" size="lg" glow={false} />
            <p className="text-xs text-[#7C828D] tracking-wide">
              Good to have you back.
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default SystemBoot;

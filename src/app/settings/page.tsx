'use client';

import React from 'react';
import { motion } from 'framer-motion';
import CorePreferencesForm from '@/components/settings/CorePreferencesForm';
import BackupDisasterRecovery from '@/components/settings/BackupDisasterRecovery';

export default function SettingsPage() {
  return (
    <div className="max-w-7xl mx-auto space-y-5 sm:space-y-6 pb-8 font-sans select-none">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
      >
        <h1 className="text-2xl font-semibold text-[#F3F4F6] tracking-tight">Settings</h1>
        <p className="text-sm text-[#7C828D] mt-0.5">
          Preferences, sound, backups, and your account details.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <CorePreferencesForm />
        <BackupDisasterRecovery />
      </div>
    </div>
  );
}
